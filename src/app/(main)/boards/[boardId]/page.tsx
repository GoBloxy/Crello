'use client'

import { useEffect, useState } from 'react'
import { useParams, notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { BoardHeader } from '@/components/board/BoardHeader'
import { Board } from '@/components/board/Board'
import { CardModal } from '@/components/board/CardModal'
import { BoardProvider } from '@/components/providers/BoardProvider'
import type { BoardWithLists } from '@/types/database.types'

// Completely client-side board page - no SSR, no hydration issues
export default function BoardPage() {
    const params = useParams()
    const boardId = params?.boardId as string

    const [board, setBoard] = useState<BoardWithLists | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    // Fetch board data client-side
    useEffect(() => {
        if (!boardId) return

        const fetchBoard = async () => {
            setLoading(true)
            setError(null)

            const supabase = createClient()

            try {
                // Fetch board with all related data (simplified for speed)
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
                    setError('Board not found')
                    return
                }

                // Sort lists and cards by position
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

                setBoard(data as BoardWithLists)
            } catch (err) {
                console.error('Error:', err)
                setError('Failed to load board')
            } finally {
                setLoading(false)
            }
        }

        fetchBoard()
    }, [boardId])

    // Refresh function for child components
    const refreshBoard = async () => {
        if (!boardId) return

        const supabase = createClient()

        const { data: boardData } = await supabase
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

        setBoard(data as BoardWithLists)
    }

    // Loading state
    if (loading) {
        return (
            <div className="h-[calc(100vh-56px)] flex items-center justify-center bg-gradient-to-br from-blue-600 to-blue-800">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-4 border-white border-t-transparent mx-auto mb-4" />
                    <p className="text-white/80">Loading board...</p>
                </div>
            </div>
        )
    }

    // Error state
    if (error || !board) {
        return (
            <div className="h-[calc(100vh-56px)] flex items-center justify-center bg-gradient-to-br from-red-600 to-red-800">
                <div className="text-center text-white">
                    <h1 className="text-2xl font-bold mb-2">Board not found</h1>
                    <p className="text-white/80">{error || 'This board does not exist or you do not have access.'}</p>
                </div>
            </div>
        )
    }

    // Determine background style
    const isGradient = board.background?.includes('gradient')
    const bgStyle = isGradient
        ? { background: board.background }
        : { backgroundColor: board.background || '#0079bf' }

    return (
        <BoardProvider board={board}>
            <div
                className="h-[calc(100vh-56px)] flex flex-col"
                style={bgStyle}
            >
                <BoardHeader board={board} />
                <Board board={board} onRefresh={refreshBoard} />
                <CardModal
                    boardLabels={board.labels || []}
                    boardMembers={board.members || []}
                    onRefresh={refreshBoard}
                />
            </div>
        </BoardProvider>
    )
}
