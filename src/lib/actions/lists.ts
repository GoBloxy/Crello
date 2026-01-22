'use server'

import { createClient } from '@/lib/supabase/server'

export async function createList(boardId: string, title: string) {
    const supabase = await createClient() as any

    // Get the highest position in the board
    const { data: lists } = await supabase
        .from('lists')
        .select('position')
        .eq('board_id', boardId)
        .order('position', { ascending: false })
        .limit(1)

    const newPosition = lists && lists.length > 0 ? lists[0].position + 1 : 1

    const { data: list, error } = await supabase
        .from('lists')
        .insert({
            title,
            board_id: boardId,
            position: newPosition,
        })
        .select()
        .single()

    if (error) {
        return { error: error.message }
    }

    return { data: list }
}

export async function updateList(listId: string, updates: {
    title?: string
    archived?: boolean
}) {
    const supabase = await createClient() as any

    const { error } = await supabase
        .from('lists')
        .update(updates)
        .eq('id', listId)

    if (error) {
        return { error: error.message }
    }

    return { success: true }
}

export async function deleteList(listId: string) {
    const supabase = await createClient() as any

    const { error } = await supabase
        .from('lists')
        .delete()
        .eq('id', listId)

    if (error) {
        return { error: error.message }
    }

    return { success: true }
}

export async function reorderLists(boardId: string, listIds: string[]) {
    const supabase = await createClient() as any

    // Update positions for each list in parallel
    const updates = listIds.map((id, index) =>
        supabase
            .from('lists')
            .update({ position: index + 1 })
            .eq('id', id)
    )

    const results = await Promise.all(updates)
    const error = results.find(r => r.error)?.error

    if (error) {
        return { error: error.message }
    }

    return { success: true }
}

export async function copyList(listId: string, includeCards: boolean = true) {
    const supabase = await createClient() as any

    // Get the list with cards
    const { data: list, error: listError } = await supabase
        .from('lists')
        .select(`*, cards(*)`)
        .eq('id', listId)
        .single()

    if (listError || !list) {
        return { error: 'List not found' }
    }

    // Get new position
    const { data: lists } = await supabase
        .from('lists')
        .select('position')
        .eq('board_id', list.board_id)
        .order('position', { ascending: false })
        .limit(1)

    const newPosition = lists && lists.length > 0 ? lists[0].position + 1 : 1

    // Create new list
    const { data: newList, error: newListError } = await supabase
        .from('lists')
        .insert({
            title: `${list.title} (copy)`,
            board_id: list.board_id,
            position: newPosition,
        })
        .select()
        .single()

    if (newListError || !newList) {
        return { error: 'Failed to copy list' }
    }

    // Copy cards if requested
    if (includeCards && list.cards && list.cards.length > 0) {
        const cardsCopy = list.cards.map((card: any, index: number) => ({
            title: card.title,
            description: card.description,
            position: index + 1,
            list_id: newList.id,
            cover_color: card.cover_color,
            due_date: card.due_date,
        }))

        const { error: cardsError } = await supabase
            .from('cards')
            .insert(cardsCopy)

        if (cardsError) {
            return { error: 'Failed to copy cards' }
        }
    }

    return { data: newList }
}

export async function moveAllCards(fromListId: string, toListId: string) {
    const supabase = await createClient() as any

    // Get the highest position in the target list
    const { data: targetCards } = await supabase
        .from('cards')
        .select('position')
        .eq('list_id', toListId)
        .order('position', { ascending: false })
        .limit(1)

    let startPosition = targetCards && targetCards.length > 0 ? targetCards[0].position + 1 : 1

    // Get cards from source list
    const { data: sourceCards } = await supabase
        .from('cards')
        .select('id')
        .eq('list_id', fromListId)
        .order('position', { ascending: true })

    if (!sourceCards || sourceCards.length === 0) {
        return { success: true }
    }

    // Move cards in parallel
    const updates = sourceCards.map((card: any, index: number) =>
        supabase
            .from('cards')
            .update({ list_id: toListId, position: startPosition + index })
            .eq('id', card.id)
    )

    const results = await Promise.all(updates)
    const error = results.find(r => r.error)?.error

    if (error) {
        return { error: error.message }
    }

    return { success: true }
}
