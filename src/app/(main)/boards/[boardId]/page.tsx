'use client'

import { useParams } from 'next/navigation'
import { BoardHeader } from '@/components/board/BoardHeader'
import { Board } from '@/components/board/Board'
import { CardModal } from '@/components/board/CardModal'
import { BoardProvider } from '@/components/providers/BoardProvider'
import { useBoard, useBoardRefresh } from '@/lib/hooks'
import { useAuth } from '@/components/providers'

// Completely client-side board page using React Query
export default function BoardPage() {
    const params = useParams()
    const boardId = params?.boardId as string
    const { loading: authLoading } = useAuth()

    // Use React Query for data fetching - only enable when auth is loaded
    const { data: board, isLoading, error, refetch } = useBoard(
        boardId && !authLoading ? boardId : undefined
    )
    const { invalidateBoard } = useBoardRefresh()

    // Refresh function for child components
    const refreshBoard = () => {
        if (boardId) invalidateBoard(boardId)
    }

    // Loading state
    if (isLoading || authLoading) {
        return (
            <div className="h-[calc(100vh-56px)] flex items-center justify-center bg-slate-900">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-500 border-t-transparent mx-auto mb-4" />
                    <p className="text-purple-400">
                        {authLoading ? 'Verifying access...' : 'Loading subject...'}
                    </p>
                </div>
            </div>
        )
    }

    // Error state
    if (error || !board) {
        return (
            <div className="h-[calc(100vh-56px)] flex items-center justify-center bg-slate-900">
                <div className="text-center text-white max-w-md px-4">
                    <h1 className="text-2xl font-bold mb-2 text-red-500">Subject Unavailable</h1>
                    <div className="bg-red-900/20 border border-red-500/30 p-4 rounded-lg mb-6 text-sm text-left">
                        <p className="font-mono break-all text-red-200">
                            {error ? (error as any).message : 'Access denied or subject not found.'}
                        </p>
                    </div>
                    <div className="flex gap-2 justify-center">
                        <button
                            onClick={() => refetch()}
                            className="px-4 py-2 bg-purple-600 text-white rounded-md font-medium hover:bg-purple-700 transition-colors"
                        >
                            Retry Loading
                        </button>
                        <a
                            href="/boards"
                            className="px-4 py-2 bg-slate-800 text-slate-300 rounded-md font-medium hover:bg-slate-700 transition-colors border border-slate-700"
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
