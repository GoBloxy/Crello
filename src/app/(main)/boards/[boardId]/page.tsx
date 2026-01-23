'use client'

import { useParams } from 'next/navigation'
import { BoardHeader } from '@/components/board/BoardHeader'
import { Board } from '@/components/board/Board'
import { CardModal } from '@/components/board/CardModal'
import { BoardProvider } from '@/components/providers/BoardProvider'
import { useBoard, useBoardRefresh } from '@/lib/hooks'

// Completely client-side board page using React Query
export default function BoardPage() {
    const params = useParams()
    const boardId = params?.boardId as string

    // Use React Query for data fetching - handles caching, loading, errors automatically
    const { data: board, isLoading, error, refetch } = useBoard(boardId)
    const { invalidateBoard } = useBoardRefresh()

    // Refresh function for child components - now uses React Query invalidation
    const refreshBoard = () => {
        invalidateBoard(boardId)
    }

    // Loading state
    if (isLoading) {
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
                    <p className="text-white/80">
                        {error?.message || 'This board does not exist or you do not have access.'}
                    </p>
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
