'use client'

import { useState, useEffect } from 'react'
import { X, Trophy, TrendingUp, CheckCircle2, Users, Star, MessageSquare } from 'lucide-react'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Textarea } from '@/components/ui/textarea'
import { StarRating } from '@/components/ui/star-rating'
import { toast } from 'sonner'
import { rateMember, getBoardMemberStats, getMyRatingForMember } from '@/lib/actions/ratings'
import { useAuth } from '@/components/providers'
import { cn } from '@/lib/utils'

interface TeamPerformanceModalProps {
    isOpen: boolean
    onClose: () => void
    boardId: string
    boardMembers: any[]
}

type MemberStat = {
    user: {
        id: string
        full_name: string | null
        email: string
        avatar_url: string | null
    }
    tasks_assigned: number
    tasks_completed: number
    checklist_items_completed: number
    avg_rating: number
    total_ratings: number
}

export function TeamPerformanceModal({ isOpen, onClose, boardId, boardMembers }: TeamPerformanceModalProps) {
    const { profile } = useAuth()
    const [loading, setLoading] = useState(true)
    const [stats, setStats] = useState<MemberStat[]>([])
    const [selectedMember, setSelectedMember] = useState<string | null>(null)
    const [myRating, setMyRating] = useState(0)
    const [myComment, setMyComment] = useState('')
    const [submitting, setSubmitting] = useState(false)

    useEffect(() => {
        if (isOpen) {
            loadStats()
        }
    }, [isOpen, boardId])

    const loadStats = async () => {
        setLoading(true)
        const result = await getBoardMemberStats(boardId)
        if (result.data) {
            setStats(result.data as MemberStat[])
        }
        setLoading(false)
    }

    const handleSelectMember = async (userId: string) => {
        if (userId === profile?.id) {
            toast.error("You can't rate yourself")
            return
        }
        setSelectedMember(userId)
        // Load my existing rating for this member
        const result = await getMyRatingForMember(boardId, userId)
        if (result.data) {
            const data = result.data as { rating: number; comment: string | null }
            setMyRating(data.rating)
            setMyComment(data.comment || '')
        } else {
            setMyRating(0)
            setMyComment('')
        }
    }

    const handleSubmitRating = async () => {
        if (!selectedMember || myRating === 0) {
            toast.error('Please select a rating')
            return
        }

        setSubmitting(true)
        const result = await rateMember(boardId, selectedMember, myRating, myComment)
        setSubmitting(false)

        if (result.error) {
            toast.error(result.error)
        } else {
            toast.success('Rating submitted!')
            setSelectedMember(null)
            loadStats() // Refresh stats
        }
    }

    const getCompletionRate = (completed: number, assigned: number) => {
        if (assigned === 0) return 0
        return Math.round((completed / assigned) * 100)
    }

    const getRankBadge = (index: number) => {
        if (index === 0) return { icon: '🥇', color: 'text-yellow-500' }
        if (index === 1) return { icon: '🥈', color: 'text-gray-400' }
        if (index === 2) return { icon: '🥉', color: 'text-amber-600' }
        return null
    }

    const selectedMemberData = boardMembers.find(m => m.user?.id === selectedMember)

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto bg-slate-900 border-slate-700">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-white">
                        <Trophy className="h-5 w-5 text-yellow-500" />
                        Team Performance & Ratings
                    </DialogTitle>
                </DialogHeader>

                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-500 border-t-transparent" />
                    </div>
                ) : (
                    <div className="space-y-4">
                        {/* Leaderboard */}
                        <div className="space-y-2">
                            <h3 className="text-sm font-medium text-slate-400 flex items-center gap-2">
                                <Users className="h-4 w-4" />
                                Team Leaderboard
                            </h3>

                            <div className="space-y-2">
                                {boardMembers.map((member, index) => {
                                    const memberStats = stats.find(s => s.user?.id === member.user?.id)
                                    const badge = getRankBadge(index)
                                    const completionRate = getCompletionRate(
                                        memberStats?.tasks_completed || 0,
                                        memberStats?.tasks_assigned || 0
                                    )
                                    const isMe = member.user?.id === profile?.id
                                    const isSelected = selectedMember === member.user?.id

                                    return (
                                        <div
                                            key={member.id}
                                            onClick={() => handleSelectMember(member.user?.id)}
                                            className={cn(
                                                "flex items-center gap-3 p-3 rounded-lg transition-all cursor-pointer",
                                                isSelected
                                                    ? "bg-blue-600/20 border border-blue-500"
                                                    : "bg-slate-800/50 hover:bg-slate-800 border border-transparent",
                                                isMe && "ring-1 ring-green-500/50"
                                            )}
                                        >
                                            {/* Rank Badge */}
                                            <div className="w-6 text-center">
                                                {badge ? (
                                                    <span className="text-lg">{badge.icon}</span>
                                                ) : (
                                                    <span className="text-slate-500 text-sm">{index + 1}</span>
                                                )}
                                            </div>

                                            {/* Avatar */}
                                            <Avatar className="h-10 w-10">
                                                <AvatarImage src={member.user?.avatar_url} />
                                                <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white">
                                                    {member.user?.full_name?.[0] || member.user?.email?.[0] || '?'}
                                                </AvatarFallback>
                                            </Avatar>

                                            {/* Info */}
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-medium text-white truncate">
                                                        {member.user?.full_name || member.user?.email}
                                                    </span>
                                                    {isMe && (
                                                        <span className="text-xs bg-green-500/20 text-green-400 px-1.5 py-0.5 rounded">
                                                            You
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-3 text-xs text-slate-400 mt-0.5">
                                                    <span className="flex items-center gap-1">
                                                        <CheckCircle2 className="h-3 w-3" />
                                                        {memberStats?.tasks_completed || 0}/{memberStats?.tasks_assigned || 0} tasks
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <TrendingUp className="h-3 w-3" />
                                                        {completionRate}%
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Rating */}
                                            <div className="text-right">
                                                <div className="flex items-center gap-1">
                                                    <StarRating
                                                        value={memberStats?.avg_rating || 0}
                                                        readonly
                                                        size="sm"
                                                    />
                                                    <span className="text-sm text-slate-400">
                                                        ({memberStats?.total_ratings || 0})
                                                    </span>
                                                </div>
                                                {/* Progress bar */}
                                                <div className="h-1.5 w-24 bg-slate-700 rounded-full mt-1 overflow-hidden">
                                                    <div
                                                        className={cn(
                                                            "h-full rounded-full transition-all",
                                                            completionRate >= 80 ? "bg-green-500" :
                                                                completionRate >= 50 ? "bg-yellow-500" :
                                                                    completionRate >= 20 ? "bg-orange-500" : "bg-red-500"
                                                        )}
                                                        style={{ width: `${completionRate}%` }}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>

                        {/* Rating Panel */}
                        {selectedMember && selectedMemberData && (
                            <div className="border-t border-slate-700 pt-4 mt-4">
                                <h3 className="text-sm font-medium text-slate-400 mb-3 flex items-center gap-2">
                                    <Star className="h-4 w-4" />
                                    Rate {selectedMemberData.user?.full_name || selectedMemberData.user?.email}
                                </h3>

                                <div className="bg-slate-800/50 rounded-lg p-4 space-y-4">
                                    {/* Star Rating */}
                                    <div className="flex items-center gap-3">
                                        <span className="text-sm text-slate-400 w-20">Rating:</span>
                                        <StarRating
                                            value={myRating}
                                            onChange={setMyRating}
                                            size="lg"
                                        />
                                        {myRating > 0 && (
                                            <span className="text-sm text-slate-400">
                                                {myRating === 5 ? 'Excellent!' :
                                                    myRating === 4 ? 'Great' :
                                                        myRating === 3 ? 'Good' :
                                                            myRating === 2 ? 'Fair' : 'Poor'}
                                            </span>
                                        )}
                                    </div>

                                    {/* Comment */}
                                    <div>
                                        <label className="text-sm text-slate-400 mb-1.5 block flex items-center gap-1">
                                            <MessageSquare className="h-3 w-3" />
                                            Comment (optional)
                                        </label>
                                        <Textarea
                                            value={myComment}
                                            onChange={(e) => setMyComment(e.target.value)}
                                            placeholder="Share your thoughts about their work..."
                                            className="bg-slate-900 border-slate-700 text-white resize-none h-20"
                                        />
                                    </div>

                                    {/* Actions */}
                                    <div className="flex justify-end gap-2">
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => setSelectedMember(null)}
                                            className="text-slate-400 hover:text-white"
                                        >
                                            Cancel
                                        </Button>
                                        <Button
                                            size="sm"
                                            onClick={handleSubmitRating}
                                            disabled={submitting || myRating === 0}
                                            className="bg-blue-600 hover:bg-blue-700"
                                        >
                                            {submitting ? 'Saving...' : 'Submit Rating'}
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </DialogContent>
        </Dialog>
    )
}
