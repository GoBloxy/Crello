import { notFound } from 'next/navigation'
import { getBoard } from '@/lib/actions/boards'
import { BoardHeader } from '@/components/board/BoardHeader'
import { Board } from '@/components/board/Board'
import { CardModal } from '@/components/board/CardModal'
import { Suspense } from 'react'

interface BoardPageProps {
    params: Promise<{ boardId: string }>
}

export default async function BoardPage({ params }: BoardPageProps) {
    const { boardId } = await params

    let board: any
    try {
        board = await getBoard(boardId)
    } catch (error) {
        notFound()
    }

    if (!board) {
        notFound()
    }

    // Check if background is gradient or color
    const isGradient = board.background?.includes('gradient')
    const bgStyle = isGradient
        ? { background: board.background }
        : { backgroundColor: board.background || '#0079bf' }

    return (
        <div
            className="h-[calc(100vh-56px)] flex flex-col"
            style={bgStyle}
        >
            <BoardHeader board={board} />
            <Board board={board} />
            <Suspense fallback={null}>
                <CardModal
                    boardLabels={board.labels || []}
                    boardMembers={board.members || []}
                />
            </Suspense>
        </div>
    )
}
