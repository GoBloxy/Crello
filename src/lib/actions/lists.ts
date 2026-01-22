'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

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

    revalidatePath(`/boards/${boardId}`)
    return { data: list }
}

export async function updateList(listId: string, updates: {
    title?: string
    archived?: boolean
}) {
    const supabase = await createClient() as any

    const { data: list, error } = await supabase
        .from('lists')
        .update(updates)
        .eq('id', listId)
        .select('board_id')
        .single()

    if (error) {
        return { error: error.message }
    }

    revalidatePath(`/boards/${list.board_id}`)
    return { success: true }
}

export async function deleteList(listId: string) {
    const supabase = await createClient() as any

    // Get board_id before deleting
    const { data: list } = await supabase
        .from('lists')
        .select('board_id')
        .eq('id', listId)
        .single()

    const { error } = await supabase
        .from('lists')
        .delete()
        .eq('id', listId)

    if (error) {
        return { error: error.message }
    }

    if (list) {
        revalidatePath(`/boards/${list.board_id}`)
    }
    return { success: true }
}

export async function reorderLists(boardId: string, listIds: string[]) {
    const supabase = await createClient() as any

    // Update positions for each list
    const updates = listIds.map((id, index) => ({
        id,
        position: index + 1,
    }))

    for (const update of updates) {
        const { error } = await supabase
            .from('lists')
            .update({ position: update.position })
            .eq('id', update.id)

        if (error) {
            return { error: error.message }
        }
    }

    revalidatePath(`/boards/${boardId}`)
    return { success: true }
}

export async function copyList(listId: string, includeCards: boolean = true) {
    const supabase = await createClient() as any

    // Get the list with cards
    const { data: list, error: listError } = await supabase
        .from('lists')
        .select(`
      *,
      cards(*)
    `)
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

    revalidatePath(`/boards/${list.board_id}`)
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

    // Move each card
    for (const card of sourceCards) {
        const { error } = await supabase
            .from('cards')
            .update({ list_id: toListId, position: startPosition++ })
            .eq('id', card.id)

        if (error) {
            return { error: error.message }
        }
    }

    // Get board_id for revalidation
    const { data: list } = await supabase
        .from('lists')
        .select('board_id')
        .eq('id', fromListId)
        .single()

    if (list) {
        revalidatePath(`/boards/${list.board_id}`)
    }

    return { success: true }
}
