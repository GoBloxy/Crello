'use client'

import { useState, useEffect, useCallback } from 'react'
import { BoardHeader } from '@/components/board/BoardHeader'
import { Board } from '@/components/board/Board'
import { CardModal } from '@/components/board/CardModal'
import { BoardProvider } from '@/components/providers/BoardProvider'
import type { BoardWithLists } from '@/types/database.types'

interface ClientBoardPageProps {
    initialBoard: BoardWithLists
}

export function ClientBoardPage({ initialBoard }: ClientBoardPageProps) {
    const [board, setBoard] = useState<BoardWithLists>(initialBoard)
    const [mounted, setMounted] = useState(false)

    // Only render after mount to ensure consistent client-side rendering
    useEffect(() => {
        setMounted(true)
    }, [])

    // Check if background is gradient or color
    const isGradient = board.background?.includes('gradient')
    const bgStyle = isGradient
        ? { background: board.background }
        : { backgroundColor: board.background || '#0079bf' }

    // Show minimal loading state before mount
    if (!mounted) {
        return (
            <div
                className="h-[calc(100vh-56px)] flex flex-col"
                style={bgStyle}
            >
                <div className="h-14 bg-black/20 backdrop-blur-sm" />
                <div className="flex-1 flex items-center justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-2 border-white border-t-transparent" />
                </div>
            </div>
        )
    }

    return (
        <BoardProvider board={board}>
            <div
                className="h-[calc(100vh-56px)] flex flex-col"
                style={bgStyle}
            >
                <BoardHeader board={board} />
                <Board board={board} />
                <CardModal
                    boardLabels={board.labels || []}
                    boardMembers={board.members || []}
                />
            </div>
        </BoardProvider>
    )
}
