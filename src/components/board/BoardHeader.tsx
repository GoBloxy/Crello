'use client'

import { useState } from 'react'
import { Star, MoreHorizontal, Users, Lock, Globe, Settings, Share2, Trophy } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { updateBoard, toggleStarBoard, deleteBoard } from '@/lib/actions/boards'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { InviteMemberDialog } from './InviteMemberDialog'
import { InviteModal } from './InviteModal'
import { BoardActivitySidebar } from './BoardActivitySidebar'
import { BoardResources } from './BoardResources'
import { TeamPerformanceModal } from './TeamPerformanceModal'
import { useBoard } from '@/components/providers/BoardProvider'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip'
import type { BoardWithLists } from '@/types/database.types'

interface BoardHeaderProps {
    board: BoardWithLists
}

export function BoardHeader({ board }: BoardHeaderProps) {
    const { onlineUsers } = useBoard()
    const [isEditing, setIsEditing] = useState(false)
    const [title, setTitle] = useState(board.title)
    const [isSidebarOpen, setIsSidebarOpen] = useState(false)
    const [isInviteOpen, setIsInviteOpen] = useState(false)
    const [isPerformanceOpen, setIsPerformanceOpen] = useState(false)

    const handleTitleSubmit = async () => {
        if (title.trim() && title !== board.title) {
            const result = await updateBoard(board.id, { title: title.trim() })
            if (result?.error) {
                toast.error(result.error)
                setTitle(board.title)
            }
        } else {
            setTitle(board.title)
        }
        setIsEditing(false)
    }

    const handleStarClick = async () => {
        const result = await toggleStarBoard(board.id, !board.starred)
        if (result?.error) {
            toast.error(result.error)
        }
    }

    const handleDelete = async () => {
        if (confirm('Are you sure you want to delete this board? This action cannot be undone.')) {
            const result = await deleteBoard(board.id)
            if (result?.error) {
                toast.error(result.error)
            }
        }
    }

    return (
        <div className="h-12 px-2 flex items-center justify-between bg-black/30 backdrop-blur-sm">
            <div className="flex items-center gap-1">
                {/* Title */}
                {isEditing ? (
                    <Input
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        onBlur={handleTitleSubmit}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') handleTitleSubmit()
                            if (e.key === 'Escape') {
                                setTitle(board.title)
                                setIsEditing(false)
                            }
                        }}
                        className="h-8 w-48 bg-white text-slate-800 font-bold"
                        autoFocus
                    />
                ) : (
                    <h1
                        onClick={() => setIsEditing(true)}
                        className="text-lg font-bold text-white cursor-pointer hover:bg-white/20 px-2 py-1 rounded transition-colors"
                    >
                        {board.title}
                    </h1>
                )}

                {/* Star button */}
                <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-white/80 hover:text-white hover:bg-white/20"
                    onClick={handleStarClick}
                >
                    <Star
                        className={cn(
                            'h-4 w-4',
                            board.starred && 'fill-yellow-400 text-yellow-400'
                        )}
                    />
                </Button>

                <div className="h-4 w-px bg-white/20 mx-1" />

                {/* Members avatars */}
                <TooltipProvider>
                    <div className="flex items-center -space-x-1">
                        {board.members?.slice(0, 5).map((member: any) => (
                            <Tooltip key={member.user?.id || member.id}>
                                <TooltipTrigger asChild>
                                    <Avatar className="h-7 w-7 border-2 border-transparent hover:border-white/50 transition-colors cursor-pointer">
                                        <AvatarImage src={member.user?.avatar_url} />
                                        <AvatarFallback className="bg-blue-500 text-white text-xs">
                                            {member.user?.full_name?.[0] || '?'}
                                        </AvatarFallback>
                                    </Avatar>
                                </TooltipTrigger>
                                <TooltipContent side="bottom" className="text-xs">
                                    <p className="font-semibold">{member.user?.full_name}</p>
                                    <p className="text-slate-400">{member.role}</p>
                                </TooltipContent>
                            </Tooltip>
                        ))}
                        {(board.members?.length || 0) > 5 && (
                            <div className="h-7 w-7 rounded-full bg-white/20 flex items-center justify-center text-xs text-white font-medium">
                                +{(board.members?.length || 0) - 5}
                            </div>
                        )}
                    </div>
                </TooltipProvider>

                <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 ml-1 text-white/90 hover:text-white hover:bg-white/20 gap-1.5"
                    onClick={() => setIsInviteOpen(true)}
                >
                    <Share2 className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Share</span>
                </Button>

                <InviteModal
                    boardId={board.id}
                    isOpen={isInviteOpen}
                    onClose={() => setIsInviteOpen(false)}
                />
            </div>

            <div className="flex items-center gap-1">
                {/* Team Performance Button */}
                <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 text-white/90 hover:text-white hover:bg-white/20 gap-1.5"
                    onClick={() => setIsPerformanceOpen(true)}
                >
                    <Trophy className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Team</span>
                </Button>

                <BoardResources boardId={board.id} />

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 text-white/90 hover:text-white hover:bg-white/20 gap-1.5"
                        >
                            <MoreHorizontal className="h-4 w-4" />
                            <span className="hidden sm:inline">Menu</span>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                        <DropdownMenuItem onClick={() => setIsSidebarOpen(true)}>
                            Activity
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem disabled>About this board</DropdownMenuItem>
                        <DropdownMenuItem disabled>Change background</DropdownMenuItem>
                        <DropdownMenuItem disabled>Settings</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-red-600" onClick={handleDelete}>
                            Delete board
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            <BoardActivitySidebar
                boardId={board.id}
                isOpen={isSidebarOpen}
                onClose={() => setIsSidebarOpen(false)}
            />

            <TeamPerformanceModal
                isOpen={isPerformanceOpen}
                onClose={() => setIsPerformanceOpen(false)}
                boardId={board.id}
                boardMembers={board.members || []}
            />
        </div>
    )
}

