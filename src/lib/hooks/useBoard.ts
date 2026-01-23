'use client'

import { useQuery, useQueryClient } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import type { BoardWithLists } from '@/types/database.types'

// Query key factory for boards
export const boardKeys = {
    all: ['boards'] as const,
    lists: () => [...boardKeys.all, 'list'] as const,
    list: (filters: string) => [...boardKeys.lists(), { filters }] as const,
    details: () => [...boardKeys.all, 'detail'] as const,
    detail: (id: string) => [...boardKeys.details(), id] as const,
}

// Fetch function for board data
async function fetchBoard(boardId: string): Promise<BoardWithLists | null> {
    const supabase = createClient()

    const { data: boardData, error: boardError } = await supabase
        .from('boards')
        .select(`
            *,
            lists(
                *,
                cards(
                    *,
                    labels:card_labels(label:labels(*)),
                    members:card_members(user:profiles(*)),
                    checklists(id, title),
                    comments(count),
                    attachments(count)
                )
            ),
            labels(*),
            members:board_members(*, user:profiles(*))
        `)
        .eq('id', boardId)
        .single()

    if (boardError) {
        console.error('Board fetch error:', boardError)
        throw new Error('Board not found')
    }

    // Sort lists and cards by position, filter archived
    const data = boardData as any
    if (data?.lists) {
        data.lists = data.lists
            .filter((l: any) => !l.archived)
            .sort((a: any, b: any) => a.position - b.position)
            .map((list: any) => ({
                ...list,
                cards: (list.cards || [])
                    .filter((c: any) => !c.archived)
                    .sort((a: any, b: any) => a.position - b.position)
            }))
    }

    return data as BoardWithLists
}

/**
 * Hook to fetch board data with React Query
 * Automatically handles caching, loading states, and refetching
 */
export function useBoard(boardId: string | undefined) {
    return useQuery({
        queryKey: boardKeys.detail(boardId || ''),
        queryFn: () => fetchBoard(boardId!),
        enabled: !!boardId, // Only fetch when boardId exists
        staleTime: 1000 * 30, // 30 seconds - board data updates frequently
        refetchOnMount: true,
    })
}

/**
 * Hook to get the query client for manual invalidation
 */
export function useBoardRefresh() {
    const queryClient = useQueryClient()

    return {
        // Invalidate a specific board (triggers refetch)
        invalidateBoard: (boardId: string) => {
            queryClient.invalidateQueries({ queryKey: boardKeys.detail(boardId) })
        },
        // Invalidate all boards
        invalidateAllBoards: () => {
            queryClient.invalidateQueries({ queryKey: boardKeys.all })
        },
        // Optimistically update board data in cache
        setBoard: (boardId: string, updater: (old: BoardWithLists | undefined) => BoardWithLists | undefined) => {
            queryClient.setQueryData(boardKeys.detail(boardId), updater)
        },
    }
}
