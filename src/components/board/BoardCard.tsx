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
                className="relative h-24 rounded-lg overflow-hidden group cursor-pointer transition-transform hover:scale-[1.02]"
                style={bgStyle}
            >
                {/* Overlay */}
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors" />

                {/* Content */}
                <div className="relative h-full p-3 flex flex-col justify-between">
                    <h3 className="font-semibold text-white line-clamp-2">{board.title}</h3>

                    {/* Star button */}
                    <button
                        onClick={handleStarClick}
                        className="absolute bottom-2 right-2 p-1 rounded hover:bg-white/20 transition-colors"
                    >
                        <Star
                            className={cn(
                                'h-4 w-4 transition-colors',
                                board.starred
                                    ? 'text-yellow-400 fill-yellow-400'
                                    : 'text-white/70 hover:text-white'
                            )}
                        />
                    </button>
                </div>
            </div>
        </Link>
    )
}
