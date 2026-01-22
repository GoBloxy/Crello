'use client'

import { useEffect, useRef, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export function useRealtimeBoard(boardId: string) {
    const router = useRouter()
    const supabase = createClient()
    const refreshTimeoutRef = useRef<NodeJS.Timeout | null>(null)

    // Debounced refresh to avoid multiple rapid refreshes
    const debouncedRefresh = useCallback(() => {
        if (refreshTimeoutRef.current) {
            clearTimeout(refreshTimeoutRef.current)
        }
        refreshTimeoutRef.current = setTimeout(() => {
            router.refresh()
        }, 500) // Wait 500ms before refreshing
    }, [router])

    useEffect(() => {
        const channel = supabase
            .channel(`board:${boardId}`)
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'lists',
                    filter: `board_id=eq.${boardId}`,
                },
                debouncedRefresh
            )
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'cards',
                },
                debouncedRefresh
            )
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'comments',
                },
                debouncedRefresh
            )
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'checklists',
                },
                debouncedRefresh
            )
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'checklist_items',
                },
                debouncedRefresh
            )
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'user_item_completions',
                },
                debouncedRefresh
            )
            .subscribe()

        return () => {
            if (refreshTimeoutRef.current) {
                clearTimeout(refreshTimeoutRef.current)
            }
            supabase.removeChannel(channel)
        }
    }, [boardId, debouncedRefresh, supabase])
}
