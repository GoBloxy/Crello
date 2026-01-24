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
                <div className="text-center text-white max-w-md px-4">
                    <h1 className="text-2xl font-bold mb-2">Access Denied or Board Missing</h1>
                    <div className="bg-black/20 p-4 rounded-lg mb-6 text-sm text-left">
                        <p className="font-mono break-all">{error ? (error as any).message : 'Board not found'}</p>
                    </div>
                    <div className="flex gap-2 justify-center">
                        <button
                            onClick={() => refetch()}
                            className="px-4 py-2 bg-white text-red-600 rounded-md font-medium hover:bg-white/90 transition-colors"
                        >
                            Retry Loading
                        </button>
                        <a
                            href="/boards"
                            className="px-4 py-2 bg-red-700 text-white rounded-md font-medium hover:bg-red-800 transition-colors"
                        >
                            Back to Subjects
                        </a>
                    </div>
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
