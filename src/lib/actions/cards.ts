'use server'

import { createClient } from '@/lib/supabase/server'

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

    return { success: true }
}

export async function deleteCard(cardId: string) {
    const supabase = await createClient() as any

    const { error } = await supabase
        .from('cards')
        .delete()
        .eq('id', cardId)

    if (error) {
        return { error: error.message }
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

    return { success: true }
}

export async function reorderCards(listId: string, cardIds: string[]) {
    const supabase = await createClient() as any

    // Update positions for each card in parallel
    const updates = cardIds.map((id, index) =>
        supabase
            .from('cards')
            .update({ position: index + 1, list_id: listId })
            .eq('id', id)
    )

    const results = await Promise.all(updates)
    const error = results.find(r => r.error)?.error

    if (error) {
        return { error: error.message }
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

export async function createLabel(boardId: string, name: string, color: string) {
    const supabase = await createClient() as any

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Unauthorized')

    const { data, error } = await supabase
        .from('labels')
        .insert({ board_id: boardId, name, color })
        .select()
        .single()

    if (error) {
        return { error: error.message }
    }

    return { data }
}

export async function updateLabel(labelId: string, updates: { name?: string; color?: string }) {
    const supabase = await createClient() as any

    const { error } = await supabase
        .from('labels')
        .update(updates)
        .eq('id', labelId)

    if (error) {
        return { error: error.message }
    }

    return { success: true }
}

export async function deleteLabel(labelId: string) {
    const supabase = await createClient() as any

    // First delete all card_labels associations
    await supabase
        .from('card_labels')
        .delete()
        .eq('label_id', labelId)

    // Then delete the label itself
    const { error } = await supabase
        .from('labels')
        .delete()
        .eq('id', labelId)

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

export async function updateChecklist(checklistId: string, updates: { title?: string }) {
    const supabase = await createClient() as any

    const { error } = await supabase
        .from('checklists')
        .update(updates)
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
            .upsert({ item_id: itemId, user_id: user.id }, { onConflict: 'user_id,item_id' })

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
export async function createAttachment(
    cardId: string,
    fileUrl: string,
    filename: string,
    fileType?: string,
    fileSize?: number
) {
    const supabase = await createClient() as any

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Unauthorized')

    const { data, error } = await supabase
        .from('attachments')
        .insert({
            card_id: cardId,
            file_url: fileUrl,
            filename: filename,
            file_type: fileType,
            file_size: fileSize,
            uploaded_by: user.id,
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

// ============================================
// SUB-ITEM ACTIONS (Nested Checklists)
// ============================================

export async function createSubItem(parentItemId: string, text: string) {
    const supabase = await createClient() as any

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Unauthorized')

    // Get the highest position
    const { data: subItems } = await supabase
        .from('checklist_sub_items')
        .select('position')
        .eq('parent_item_id', parentItemId)
        .order('position', { ascending: false })
        .limit(1)

    const newPosition = subItems && subItems.length > 0 ? subItems[0].position + 1 : 1

    const { data, error } = await supabase
        .from('checklist_sub_items')
        .insert({
            text,
            parent_item_id: parentItemId,
            position: newPosition,
        })
        .select()
        .single()

    if (error) {
        return { error: error.message }
    }

    return { data }
}

export async function toggleSubItem(subItemId: string, checked: boolean) {
    const supabase = await createClient() as any

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Unauthorized')

    if (checked) {
        // Add completion record for this user
        const { error } = await supabase
            .from('user_subitem_completions')
            .upsert({
                user_id: user.id,
                sub_item_id: subItemId,
                completed_at: new Date().toISOString(),
            }, {
                onConflict: 'user_id,sub_item_id'
            })

        if (error) {
            return { error: error.message }
        }
    } else {
        // Remove completion record for this user
        const { error } = await supabase
            .from('user_subitem_completions')
            .delete()
            .eq('user_id', user.id)
            .eq('sub_item_id', subItemId)

        if (error) {
            return { error: error.message }
        }
    }

    return { success: true }
}

export async function deleteSubItem(subItemId: string) {
    const supabase = await createClient() as any

    const { error } = await supabase
        .from('checklist_sub_items')
        .delete()
        .eq('id', subItemId)

    if (error) {
        return { error: error.message }
    }

    return { success: true }
}

export async function updateSubItem(subItemId: string, text: string) {
    const supabase = await createClient() as any

    const { error } = await supabase
        .from('checklist_sub_items')
        .update({ text })
        .eq('id', subItemId)

    if (error) {
        return { error: error.message }
    }

    return { success: true }
}
