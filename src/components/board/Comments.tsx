'use client'

import { useState } from 'react'
import { MessageSquare } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { formatDistanceToNow } from 'date-fns'
import { createComment, deleteComment } from '@/lib/actions/cards'
import { toast } from 'sonner'
import type { Comment, Profile } from '@/types/database.types'

interface CommentsProps {
    cardId: string
    comments: (Comment & { user: Profile })[]
    onUpdate: () => void
}

export function Comments({ cardId, comments, onUpdate }: CommentsProps) {
    const [newComment, setNewComment] = useState('')
    const [isAdding, setIsAdding] = useState(false)

    const handleAddComment = async () => {
        if (!newComment.trim()) return
        const result = await createComment(cardId, newComment.trim())
        if (result.error) {
            toast.error(result.error)
        } else {
            setNewComment('')
            setIsAdding(false)
            onUpdate()
        }
    }

    const handleDeleteComment = async (commentId: string) => {
        if (confirm('Delete comment?')) {
            const result = await deleteComment(commentId)
            if (result.error) {
                toast.error(result.error)
            } else {
                onUpdate()
            }
        }
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-slate-500" />
                <h3 className="font-medium text-slate-800 dark:text-slate-100">Activity</h3>
            </div>

            {/* New Comment */}
            <div className="flex gap-3">
                <Avatar className="h-7 w-7">
                    <AvatarFallback className="bg-blue-600 text-white text-xs">U</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                    {isAdding ? (
                        <div className="space-y-2">
                            <Textarea
                                value={newComment}
                                onChange={(e) => setNewComment(e.target.value)}
                                placeholder="Write a comment..."
                                className="min-h-[80px]"
                                autoFocus
                            />
                            <div className="flex gap-2">
                                <Button size="sm" onClick={handleAddComment}>Save</Button>
                                <Button variant="ghost" size="sm" onClick={() => setIsAdding(false)}>Cancel</Button>
                            </div>
                        </div>
                    ) : (
                        <div
                            onClick={() => setIsAdding(true)}
                            className="bg-white dark:bg-slate-800 border rounded p-2 cursor-pointer hover:border-slate-400 text-sm text-slate-500"
                        >
                            Write a comment...
                        </div>
                    )}
                </div>
            </div>

            {/* Comments List */}
            <div className="space-y-4 pl-10">
                {comments.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).map((comment) => (
                    <div key={comment.id} className="space-y-1">
                        <div className="flex items-center gap-2">
                            <span className="font-medium text-sm">{comment.user.full_name}</span>
                            <span className="text-xs text-slate-500">
                                {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
                            </span>
                        </div>
                        <div className="bg-white dark:bg-slate-800 border rounded p-2 text-sm group">
                            <p>{comment.text}</p>
                            <div className="mt-1 opacity-0 group-hover:opacity-100">
                                <button
                                    onClick={() => handleDeleteComment(comment.id)}
                                    className="text-xs text-slate-500 hover:text-red-500"
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
