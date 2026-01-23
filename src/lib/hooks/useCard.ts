'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { updateCard as updateCardAction, deleteCard as deleteCardAction, createChecklist as createChecklistAction } from '@/lib/actions/cards'
import type { CardWithDetails } from '@/types/database.types'
import { boardKeys } from './useBoard'

// Query key factory for cards
export const cardKeys = {
    all: ['cards'] as const,
    details: () => [...cardKeys.all, 'detail'] as const,
    detail: (id: string) => [...cardKeys.details(), id] as const,
}

// Fetch function for card details
async function fetchCard(cardId: string): Promise<CardWithDetails | null> {
    const supabase = createClient()

    // Fetch card with all related data
    let { data, error } = await supabase
        .from('cards')
        .select(`
            *,
            list:lists(title),
            labels:card_labels(label:labels(*)),
            members:card_members(user:profiles(*)),
            checklists(*, items:checklist_items(*, completions:user_item_completions(*, user:profiles(*)))),
            comments(*, user:profiles(*)),
            attachments(*)
        `)
        .eq('id', cardId)
        .single()

    if (error) {
        console.error('Card fetch error:', error)
        throw new Error('Card not found')
    }

    // Try to enhance with sub_items if the table exists
    if (data) {
        try {
            const dataWithSubItems = data as any
            if (dataWithSubItems.checklists) {
                // Get all item IDs from checklists
                const itemIds = dataWithSubItems.checklists
                    .flatMap((c: any) => c.items || [])
                    .map((i: any) => i.id)

                if (itemIds.length > 0) {
                    const { data: subItemsData } = await supabase
                        .from('checklist_sub_items')
                        .select('*, completions:user_subitem_completions(*, user:profiles(*))')
                        .in('parent_item_id', itemIds)

                    if (subItemsData) {
                        for (const checklist of dataWithSubItems.checklists) {
                            if (checklist.items) {
                                for (const item of checklist.items) {
                                    item.sub_items = subItemsData.filter((si: any) => si.parent_item_id === item.id) || []
                                }
                            }
                        }
                    }
                } else {
                    // No items, so no sub-items
                    for (const checklist of dataWithSubItems.checklists) {
                        if (checklist.items) {
                            for (const item of checklist.items) {
                                item.sub_items = []
                            }
                        }
                    }
                }
                data = dataWithSubItems
            }
        } catch (err) {
            // Sub-items table doesn't exist or query failed, that's fine
            console.log('Sub-items not available:', err)
        }
    }

    return data as unknown as CardWithDetails
}

/**
 * Hook to fetch card details with React Query
 * Automatically handles caching, loading states, and refetching
 */
export function useCard(cardId: string | null) {
    return useQuery({
        queryKey: cardKeys.detail(cardId || ''),
        queryFn: () => fetchCard(cardId!),
        enabled: !!cardId, // Only fetch when cardId exists
        staleTime: 1000 * 30, // 30 seconds
        refetchOnMount: true,
        retry: 1, // Only retry once
        retryDelay: 500,
    })
}

/**
 * Hook for card mutations (update, delete, etc.)
 */
export function useCardMutations(boardId?: string) {
    const queryClient = useQueryClient()

    // Invalidate both card and board queries on success
    const invalidateQueries = (cardId: string) => {
        queryClient.invalidateQueries({ queryKey: cardKeys.detail(cardId) })
        if (boardId) {
            queryClient.invalidateQueries({ queryKey: boardKeys.detail(boardId) })
        }
    }

    const updateCardMutation = useMutation({
        mutationFn: async ({ cardId, updates }: { cardId: string; updates: Parameters<typeof updateCardAction>[1] }) => {
            return updateCardAction(cardId, updates)
        },
        onSuccess: (_, variables) => {
            invalidateQueries(variables.cardId)
        },
    })

    const deleteCardMutation = useMutation({
        mutationFn: async (cardId: string) => {
            return deleteCardAction(cardId)
        },
        onSuccess: (_, cardId) => {
            queryClient.removeQueries({ queryKey: cardKeys.detail(cardId) })
            if (boardId) {
                queryClient.invalidateQueries({ queryKey: boardKeys.detail(boardId) })
            }
        },
    })

    const createChecklistMutation = useMutation({
        mutationFn: async ({ cardId, title }: { cardId: string; title: string }) => {
            return createChecklistAction(cardId, title)
        },
        onSuccess: (_, variables) => {
            invalidateQueries(variables.cardId)
        },
    })

    return {
        updateCard: updateCardMutation,
        deleteCard: deleteCardMutation,
        createChecklist: createChecklistMutation,
        // Helper to manually refresh card data
        refreshCard: (cardId: string) => {
            queryClient.invalidateQueries({ queryKey: cardKeys.detail(cardId) })
        },
    }
}
