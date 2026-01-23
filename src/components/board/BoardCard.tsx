'use client'

import Link from 'next/link'
import { Star } from 'lucide-react'
import { toggleStarBoard } from '@/lib/actions/boards'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import type { Board } from '@/types/database.types'

interface BoardCardProps {
    board: Board & {
        members?: Array<{
            id: string
            role: string
            user: { id: string; full_name: string | null; avatar_url: string | null }
        }>
    }
}

export function BoardCard({ board }: BoardCardProps) {
    const handleStarClick = async (e: React.MouseEvent) => {
        e.preventDefault()
        e.stopPropagation()

        const result = await toggleStarBoard(board.id, !board.starred)
        if (result?.error) {
            toast.error(result.error)
        }
    }

    // Check if background is a gradient or color
    const isGradient = board.background?.includes('gradient')
    const bgStyle = isGradient
        ? { background: board.background }
        : { backgroundColor: board.background || '#0079bf' }

    return (
        <Link href={`/boards/${board.id}`}>
            <div
                className="relative h-24 rounded-md overflow-hidden group cursor-pointer hover:opacity-90 transition-opacity"
                style={bgStyle}
            >
                {/* Overlay */}
                <div className="absolute inset-0 bg-black/20" />

                {/* Content */}
                <div className="relative h-full p-2 flex flex-col">
                    <h3 className="font-bold text-white text-sm line-clamp-2">
                        {board.title}
                    </h3>

                    {/* Star button */}
                    <button
                        onClick={handleStarClick}
                        className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                        <Star
                            className={cn(
                                'h-4 w-4 transition-colors',
                                board.starred
                                    ? 'text-yellow-400 fill-yellow-400 opacity-100'
                                    : 'text-white/80 hover:text-white'
                            )}
                        />
                    </button>
                </div>
            </div>
        </Link>
    )
}
