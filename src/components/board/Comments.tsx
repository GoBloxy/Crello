'use client'

import { useState } from 'react'
import { MessageSquare, Trash2, Smile } from 'lucide-react'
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
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <MessageSquare className="h-6 w-6 text-slate-500" />
                <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">Activity</h3>
            </div>

            <div className="flex gap-4">
                <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-blue-600 text-white text-xs">M</AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-2">
                    {isAdding ? (
                        <>
                            <Textarea
                                value={newComment}
                                onChange={(e) => setNewComment(e.target.value)}
                                placeholder="Write a comment..."
                                className="min-h-[100px] bg-white dark:bg-slate-800"
                                autoFocus
                            />
                            <div className="flex items-center gap-2">
                                <Button size="sm" onClick={handleAddComment}>Save</Button>
                                <Button variant="ghost" size="sm" onClick={() => setIsAdding(false)}>Cancel</Button>
                            </div>
                        </>
                    ) : (
                        <div
                            onClick={() => setIsAdding(true)}
                            className="bg-white dark:bg-slate-800 border rounded-md p-3 shadow-sm cursor-pointer hover:border-slate-400 transition-all text-sm text-slate-500"
                        >
                            Write a comment...
                        </div>
                    )}
                </div>
            </div>

            <div className="space-y-6 pl-12">
                {comments.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).map((comment) => (
                    <div key={comment.id} className="space-y-2">
                        <div className="flex items-center gap-2">
                            <span className="font-semibold text-sm text-slate-800 dark:text-slate-100">{comment.user.full_name}</span>
                            <span className="text-xs text-slate-500">
                                {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
                            </span>
                        </div>
                        <div className="bg-white dark:bg-slate-800 border rounded-lg p-3 text-sm shadow-sm relative group">
                            <p>{comment.text}</p>
                            <div className="mt-2 flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button className="text-xs text-slate-500 hover:underline">Edit</button>
                                <button
                                    onClick={() => handleDeleteComment(comment.id)}
                                    className="text-xs text-slate-500 hover:underline hover:text-red-500"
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
