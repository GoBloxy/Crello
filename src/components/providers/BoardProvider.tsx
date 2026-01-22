'use client'

import React, { createContext, useContext } from 'react'
import { usePresence, PresenceUser } from '@/lib/hooks/usePresence'
import { BoardWithLists } from '@/types/database.types'

interface BoardContextType {
    board: BoardWithLists
    onlineUsers: PresenceUser[]
}

const BoardContext = createContext<BoardContextType | undefined>(undefined)

export function BoardProvider({ board, children }: { board: BoardWithLists; children: React.ReactNode }) {
    const { onlineUsers } = usePresence(board.id)

    return (
        <BoardContext.Provider value={{ board, onlineUsers }}>
            {children}
        </BoardContext.Provider>
    )
}

export function useBoard() {
    const context = useContext(BoardContext)
    if (context === undefined) {
        throw new Error('useBoard must be used within a BoardProvider')
    }
    return context
}
