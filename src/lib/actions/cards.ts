'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function createCard(listId: string, title: string) {
    const supabase = await createClient() as any

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Unauthorized')

    // Get the highest position in the list
    const { data: cards } = await supabase
        .from('cards')
        .select('position')
        .eq('list_id', listId)
        .order('position', { ascending: false })
        .limit(1)

    const newPosition = cards && cards.length > 0 ? cards[0].position + 1 : 1

    const { data: card, error } = await supabase
        .from('cards')
        .insert({
            title,
            list_id: listId,
            position: newPosition,
        })
        .select()
        .single()

    if (error) {
        return { error: error.message }
    }

    // Log activity
    const { data: list } = await supabase
        .from('lists')
        .select('board_id')
        .eq('id', listId)
        .single()

    if (list) {
        await supabase.from('activities').insert({
            action: 'card_created',
            card_id: card.id,
            board_id: list.board_id,
            user_id: user.id,
            data: { title },
        })

        revalidatePath(`/boards/${list.board_id}`)
    }

    return { data: card }
}

export async function updateCard(cardId: string, updates: {
    title?: string
    description?: string
    due_date?: string | null
    completed?: boolean
    cover_color?: string | null
    cover_image_url?: string | null
    archived?: boolean
}) {
    const supabase = await createClient() as any

    const { data: card, error } = await supabase
        .from('cards')
        .update(updates)
        .eq('id', cardId)
        .select('list_id')
        .single()

    if (error) {
        return { error: error.message }
    }

    // Get board_id for revalidation
    const { data: list } = await supabase
        .from('lists')
        .select('board_id')
        .eq('id', card.list_id)
        .single()

    if (list) {
        revalidatePath(`/boards/${list.board_id}`)
    }

    return { success: true }
}

export async function deleteCard(cardId: string) {
    const supabase = await createClient() as any

    // Get list_id before deleting
    const { data: card } = await supabase
        .from('cards')
        .select('list_id')
        .eq('id', cardId)
        .single()

    const { error } = await supabase
        .from('cards')
        .delete()
        .eq('id', cardId)

    if (error) {
        return { error: error.message }
    }

    if (card) {
        const { data: list } = await supabase
            .from('lists')
            .select('board_id')
            .eq('id', card.list_id)
            .single()

        if (list) {
            revalidatePath(`/boards/${list.board_id}`)
        }
    }

    return { success: true }
}

export async function moveCard(cardId: string, newListId: string, newPosition: number) {
    const supabase = await createClient() as any

    const { error } = await supabase
        .from('cards')
        .update({
            list_id: newListId,
            position: newPosition,
        })
        .eq('id', cardId)

    if (error) {
        return { error: error.message }
    }

    // Get board_id for revalidation
    const { data: list } = await supabase
        .from('lists')
        .select('board_id')
        .eq('id', newListId)
        .single()

    if (list) {
        revalidatePath(`/boards/${list.board_id}`)
    }

    return { success: true }
}

export async function reorderCards(listId: string, cardIds: string[]) {
    const supabase = await createClient() as any

    // Update positions for each card
    for (let i = 0; i < cardIds.length; i++) {
        const { error } = await supabase
            .from('cards')
            .update({ position: i + 1, list_id: listId })
            .eq('id', cardIds[i])

        if (error) {
            return { error: error.message }
        }
    }

    // Get board_id for revalidation
    const { data: list } = await supabase
        .from('lists')
        .select('board_id')
        .eq('id', listId)
        .single()

    if (list) {
        revalidatePath(`/boards/${list.board_id}`)
    }

    return { success: true }
}

export async function copyCard(cardId: string, targetListId: string) {
    const supabase = await createClient() as any

    // Get the original card
    const { data: originalCard, error: cardError } = await supabase
        .from('cards')
        .select('*')
        .eq('id', cardId)
        .single()

    if (cardError || !originalCard) {
        return { error: 'Card not found' }
    }

    // Get the highest position in the target list
    const { data: cards } = await supabase
        .from('cards')
        .select('position')
        .eq('list_id', targetListId)
        .order('position', { ascending: false })
        .limit(1)

    const newPosition = cards && cards.length > 0 ? cards[0].position + 1 : 1

    // Create the copy
    const { data: newCard, error } = await supabase
        .from('cards')
        .insert({
            title: originalCard.title,
            description: originalCard.description,
            position: newPosition,
            list_id: targetListId,
            cover_color: originalCard.cover_color,
            due_date: originalCard.due_date,
        })
        .select()
        .single()

    if (error) {
        return { error: error.message }
    }

    // Get board_id for revalidation
    const { data: list } = await supabase
        .from('lists')
        .select('board_id')
        .eq('id', targetListId)
        .single()

    if (list) {
        revalidatePath(`/boards/${list.board_id}`)
    }

    return { data: newCard }
}

// Label actions
export async function addLabelToCard(cardId: string, labelId: string) {
    const supabase = await createClient() as any

    const { error } = await supabase
        .from('card_labels')
        .insert({ card_id: cardId, label_id: labelId })

    if (error) {
        return { error: error.message }
    }

    return { success: true }
}

export async function removeLabelFromCard(cardId: string, labelId: string) {
    const supabase = await createClient() as any

    const { error } = await supabase
        .from('card_labels')
        .delete()
        .eq('card_id', cardId)
        .eq('label_id', labelId)

    if (error) {
        return { error: error.message }
    }

    return { success: true }
}

// Member actions
export async function addMemberToCard(cardId: string, userId: string) {
    const supabase = await createClient() as any

    const { error } = await supabase
        .from('card_members')
        .insert({ card_id: cardId, user_id: userId })

    if (error) {
        return { error: error.message }
    }

    return { success: true }
}

export async function removeMemberFromCard(cardId: string, userId: string) {
    const supabase = await createClient() as any

    const { error } = await supabase
        .from('card_members')
        .delete()
        .eq('card_id', cardId)
        .eq('user_id', userId)

    if (error) {
        return { error: error.message }
    }

    return { success: true }
}

// Checklist actions
export async function createChecklist(cardId: string, title: string) {
    const supabase = await createClient() as any

    const { data: checklists } = await supabase
        .from('checklists')
        .select('position')
        .eq('card_id', cardId)
        .order('position', { ascending: false })
        .limit(1)

    const newPosition = checklists && checklists.length > 0 ? checklists[0].position + 1 : 1

    const { data, error } = await supabase
        .from('checklists')
        .insert({ title, card_id: cardId, position: newPosition })
        .select()
        .single()

    if (error) {
        return { error: error.message }
    }

    return { data }
}

export async function deleteChecklist(checklistId: string) {
    const supabase = await createClient() as any

    const { error } = await supabase
        .from('checklists')
        .delete()
        .eq('id', checklistId)

    if (error) {
        return { error: error.message }
    }

    return { success: true }
}

export async function createChecklistItem(checklistId: string, text: string) {
    const supabase = await createClient() as any

    const { data: items } = await supabase
        .from('checklist_items')
        .select('position')
        .eq('checklist_id', checklistId)
        .order('position', { ascending: false })
        .limit(1)

    const newPosition = items && items.length > 0 ? items[0].position + 1 : 1

    const { data, error } = await supabase
        .from('checklist_items')
        .insert({ text, checklist_id: checklistId, position: newPosition })
        .select()
        .single()

    if (error) {
        return { error: error.message }
    }

    return { data }
}

export async function toggleChecklistItem(itemId: string, checked: boolean) {
    const supabase = await createClient() as any

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Unauthorized')

    if (checked) {
        const { error } = await supabase
            .from('user_item_completions')
            .upsert({ item_id: itemId, user_id: user.id })

        if (error) return { error: error.message }
    } else {
        const { error } = await supabase
            .from('user_item_completions')
            .delete()
            .eq('item_id', itemId)
            .eq('user_id', user.id)

        if (error) return { error: error.message }
    }

    return { success: true }
}

export async function deleteChecklistItem(itemId: string) {
    const supabase = await createClient() as any

    const { error } = await supabase
        .from('checklist_items')
        .delete()
        .eq('id', itemId)

    if (error) {
        return { error: error.message }
    }

    return { success: true }
}

// Comment actions
export async function createComment(cardId: string, text: string) {
    const supabase = await createClient() as any

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Unauthorized')

    const { data, error } = await supabase
        .from('comments')
        .insert({ text, card_id: cardId, user_id: user.id })
        .select(`
      *,
      user:profiles(id, full_name, avatar_url)
    `)
        .single()

    if (error) {
        return { error: error.message }
    }

    return { data }
}

export async function deleteComment(commentId: string) {
    const supabase = await createClient() as any

    const { error } = await supabase
        .from('comments')
        .delete()
        .eq('id', commentId)

    if (error) {
        return { error: error.message }
    }

    return { success: true }
}

// Attachment actions
export async function createAttachment(cardId: string, url: string, fileName: string, fileType?: string) {
    const supabase = await createClient() as any

    const { data, error } = await supabase
        .from('attachments')
        .insert({
            card_id: cardId,
            url,
            file_name: fileName,
            file_type: fileType,
        })
        .select()
        .single()

    if (error) {
        return { error: error.message }
    }

    return { data }
}

export async function deleteAttachment(attachmentId: string) {
    const supabase = await createClient() as any

    const { error } = await supabase
        .from('attachments')
        .delete()
        .eq('id', attachmentId)

    if (error) {
        return { error: error.message }
    }

    return { success: true }
}
