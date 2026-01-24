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

const supabase = createClient()

// Fetch function for board data
async function fetchBoard(boardId: string, retries = 3): Promise<BoardWithLists | null> {
    try {
        const { data: boardData, error: boardError } = await supabase
            .from('boards')
            .select(`
                *,
                lists(
                    *,
                    cards(*)
                ),
                labels(*),
                members:board_members(*)
            `)
            .eq('id', boardId)
            .single()

        if (boardError) {
            // Check for abort error
            if (boardError.message?.includes('aborted') || boardError.code === 'ABORT' || boardError.name === 'AbortError') {
                if (retries > 0) {
                    await new Promise(resolve => setTimeout(resolve, 500))
                    return fetchBoard(boardId, retries - 1)
                }
            }
            console.error('Board fetch error:', boardError)
            throw new Error(boardError.message || 'Board not found')
        }

        if (!boardData) {
            throw new Error('This subject could not be found.')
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
    } catch (err: any) {
        if (err.name === 'AbortError' && retries > 0) {
            await new Promise(resolve => setTimeout(resolve, 500))
            return fetchBoard(boardId, retries - 1)
        }
        throw err
    }
}

/**
 * Hook to fetch board data with React Query
 * Automatically handles caching, loading states, and refetching
 */
export function useBoard(boardId: string | undefined) {
    return useQuery({
        queryKey: boardKeys.detail(boardId || ''),
        queryFn: () => {
            if (!boardId) return null
            return fetchBoard(boardId)
        },
        enabled: !!boardId, // Only fetch when boardId exists
        staleTime: 1000 * 30, // 30 seconds
        refetchOnMount: true,
        retry: 1,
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
