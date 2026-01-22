'use client'

import { useState } from 'react'
import { Star, MoreHorizontal, Users, Lock, Globe, Settings, Share2 } from 'lucide-react'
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
        <div className="h-14 px-4 flex items-center justify-between bg-black/20 backdrop-blur-sm">
            <div className="flex items-center gap-3">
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
                        className="h-8 w-48 bg-white/90 text-slate-800 font-semibold"
                        autoFocus
                    />
                ) : (
                    <h1
                        onClick={() => setIsEditing(true)}
                        className="text-lg font-semibold text-white cursor-pointer hover:bg-white/20 px-2 py-1 rounded"
                    >
                        {board.title}
                    </h1>
                )}

                {/* Star button */}
                <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-white hover:bg-white/20"
                    onClick={handleStarClick}
                >
                    <Star
                        className={cn(
                            'h-4 w-4',
                            board.starred && 'fill-yellow-400 text-yellow-400'
                        )}
                    />
                </Button>

                <InviteMemberDialog boardId={board.id} />

                <div className="flex items-center gap-1 text-white/80 text-sm">
                    <Lock className="h-3.5 w-3.5" />
                    <span>Private</span>
                </div>

                <Button
                    variant="secondary"
                    size="sm"
                    className="ml-2 gap-2 text-blue-700 font-semibold"
                    onClick={() => setIsInviteOpen(true)}
                >
                    <Share2 className="h-4 w-4" />
                    Share
                </Button>

                <InviteModal
                    boardId={board.id}
                    isOpen={isInviteOpen}
                    onClose={() => setIsInviteOpen(false)}
                />
            </div>

            <div className="flex items-center gap-4">
                {/* Presence */}
                <div className="flex items-center -space-x-2">
                    <TooltipProvider>
                        {onlineUsers.map((user) => (
                            <Tooltip key={user.user_id}>
                                <TooltipTrigger asChild>
                                    <Avatar className="h-8 w-8 border-2 border-slate-900 ring-2 ring-green-500/50">
                                        <AvatarImage src={user.avatar_url} />
                                        <AvatarFallback className="bg-blue-600 text-white text-xs">
                                            {user.full_name?.[0] || '?'}
                                        </AvatarFallback>
                                    </Avatar>
                                </TooltipTrigger>
                                <TooltipContent side="bottom" className="text-xs">
                                    <p className="font-semibold">{user.full_name}</p>
                                    <p className="text-slate-400">Currently online</p>
                                </TooltipContent>
                            </Tooltip>
                        ))}
                    </TooltipProvider>
                </div>

                <div className="w-[1px] h-6 bg-white/10 mx-1" />

                {/* Members Count */}
                <div className="flex items-center gap-2">
                    <div className="flex items-center justify-center h-8 px-2 rounded bg-white/10 hover:bg-white/20 transition-colors cursor-default">
                        <Users className="h-4 w-4 text-white/80 mr-1.5" />
                        <span className="text-sm font-medium text-white/90">
                            {board.members?.length || 1}
                        </span>
                    </div>
                </div>

                <div className="w-[1px] h-6 bg-white/10 mx-1" />

                <Button
                    variant="ghost"
                    size="sm"
                    className="text-white hover:bg-white/20 gap-2"
                    onClick={() => setIsSidebarOpen(true)}
                >
                    <MoreHorizontal className="h-4 w-4" />
                    <span className="hidden sm:inline">Show menu</span>
                </Button>

                {/* More options (legacy dropdown, maybe merge later) */}
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="text-white hover:bg-white/20 h-8 w-8"
                        >
                            <Settings className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                        <DropdownMenuItem disabled>About this board</DropdownMenuItem>
                        <DropdownMenuItem disabled>Change background</DropdownMenuItem>
                        <DropdownMenuItem disabled>Settings</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem disabled>Copy board</DropdownMenuItem>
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
        </div>
    )
}

