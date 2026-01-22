'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { ScrollArea } from '@/components/ui/scroll-area'
import { formatDistanceToNow } from 'date-fns'
import { Activity } from 'lucide-react'

interface BoardActivitySidebarProps {
    boardId: string
    isOpen: boolean
    onClose: () => void
}

export function BoardActivitySidebar({ boardId, isOpen, onClose }: BoardActivitySidebarProps) {
    const [activities, setActivities] = useState<any[]>([])
    const [loading, setLoading] = useState(false)
    const supabase = createClient()

    const fetchActivities = async () => {
        setLoading(true)
        const { data } = await supabase
            .from('activities')
            .select('*, user:profiles(*), card:cards(title)')
            .eq('board_id', boardId)
            .order('created_at', { ascending: false })
            .limit(50)

        setActivities(data || [])
        setLoading(false)
    }

    useEffect(() => {
        if (isOpen) {
            fetchActivities()

            // Subscribe to real-time updates for activities
            const channel = supabase
                .channel(`activities:${boardId}`)
                .on(
                    'postgres_changes',
                    {
                        event: 'INSERT',
                        schema: 'public',
                        table: 'activities',
                        filter: `board_id=eq.${boardId}`,
                    },
                    () => {
                        fetchActivities()
                    }
                )
                .subscribe()

            return () => {
                supabase.removeChannel(channel)
            }
        }
    }, [isOpen, boardId, supabase])

    const renderActionDescription = (activity: any) => {
        const userName = activity.user?.full_name || 'Someone'
        const cardTitle = activity.card?.title || activity.data?.title || 'a card'

        switch (activity.action) {
            case 'card_created':
                return <span><strong>{userName}</strong> created board <strong>{cardTitle}</strong></span>
            case 'card_moved':
                return <span><strong>{userName}</strong> moved <strong>{cardTitle}</strong> from {activity.data?.fromList} to {activity.data?.toList}</span>
            case 'comment_added':
                return <span><strong>{userName}</strong> commented on <strong>{cardTitle}</strong></span>
            case 'checklist_added':
                return <span><strong>{userName}</strong> added a checklist to <strong>{cardTitle}</strong></span>
            case 'member_added':
                return <span><strong>{userName}</strong> added <strong>{activity.data?.memberName}</strong> to the board</span>
            default:
                return <span><strong>{userName}</strong> performed an action: {activity.action}</span>
        }
    }

    return (
        <Sheet open={isOpen} onOpenChange={onClose}>
            <SheetContent className="w-[350px] sm:w-[400px] p-0 border-l border-slate-200 dark:border-slate-800">
                <SheetHeader className="p-6 border-b border-slate-100 dark:border-slate-800">
                    <SheetTitle className="flex items-center gap-2">
                        <Activity className="h-5 w-5 text-blue-600" />
                        Menu
                    </SheetTitle>
                </SheetHeader>

                <ScrollArea className="h-[calc(100vh-80px)]">
                    <div className="p-6">
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Activity</h3>
                        <div className="space-y-6">
                            {activities.length === 0 && !loading && (
                                <p className="text-sm text-slate-500 text-center py-8">No activity yet</p>
                            )}

                            {activities.map((activity) => (
                                <div key={activity.id} className="flex gap-3">
                                    <Avatar className="h-8 w-8 shrink-0">
                                        <AvatarImage src={activity.user?.avatar_url} />
                                        <AvatarFallback className="bg-slate-200 dark:bg-slate-800 text-[10px]">
                                            {activity.user?.full_name?.[0] || '?'}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="flex flex-col gap-1">
                                        <p className="text-sm text-slate-700 dark:text-slate-300 leading-snug">
                                            {renderActionDescription(activity)}
                                        </p>
                                        <span className="text-[11px] text-slate-500">
                                            {formatDistanceToNow(new Date(activity.created_at), { addSuffix: true })}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </ScrollArea>
            </SheetContent>
        </Sheet>
    )
}
