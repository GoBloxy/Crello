'use client'

import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Calendar, CheckSquare, MessageSquare, Paperclip } from 'lucide-react'
import { format, isPast, isToday, isTomorrow } from 'date-fns'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { useAuth } from '@/components/providers'
import type { CardWithDetails, Label } from '@/types/database.types'

interface CardProps {
    card: CardWithDetails
    listId?: string
    boardLabels?: Label[]
    isOverlay?: boolean
}

export function Card({ card, listId, boardLabels, isOverlay }: CardProps) {
    const { user } = useAuth()
    const router = useRouter()
    const pathname = usePathname()
    const searchParams = useSearchParams()

    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({
        id: card.id,
        data: {
            type: 'card',
            card,
            listId,
        },
    })

    const handleOpenModal = (e: React.MouseEvent) => {
        // Only open if not dragging and not clicking on a specific button/link
        if (isDragging) return

        const params = new URLSearchParams(searchParams.toString())
        params.set('cardId', card.id)
        router.push(`${pathname}?${params.toString()}`)
    }

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    }

    // Get card labels - handle both direct labels array and nested structure
    const cardLabels = (card.labels as any)?.map((cl: any) => cl.label || cl).filter(Boolean) || []

    // Calculate checklist progress
    const allItems = card.checklists?.flatMap((c: any) => c.items || []) || []
    const totalItems = allItems.length
    const completedItems = allItems.filter((item: any) =>
        item.completions?.some((c: any) => (c.user_id === user?.id || c.user?.id === user?.id))
    ).length

    // Format due date
    const getDueDateBadge = () => {
        if (!card.due_date) return null

        const dueDate = new Date(card.due_date)
        const isOverdue = isPast(dueDate) && !card.completed
        const isDueToday = isToday(dueDate)
        const isDueTomorrow = isTomorrow(dueDate)

        let bgColor = 'bg-slate-200 dark:bg-slate-600'
        let textColor = 'text-slate-600 dark:text-slate-300'

        if (card.completed) {
            bgColor = 'bg-green-100 dark:bg-green-900'
            textColor = 'text-green-700 dark:text-green-300'
        } else if (isOverdue) {
            bgColor = 'bg-red-100 dark:bg-red-900'
            textColor = 'text-red-700 dark:text-red-300'
        } else if (isDueToday) {
            bgColor = 'bg-yellow-100 dark:bg-yellow-900'
            textColor = 'text-yellow-700 dark:text-yellow-300'
        } else if (isDueTomorrow) {
            bgColor = 'bg-orange-100 dark:bg-orange-900'
            textColor = 'text-orange-700 dark:text-orange-300'
        }

        return (
            <span className={cn('flex items-center gap-1 text-xs px-1.5 py-0.5 rounded', bgColor, textColor)}>
                <Calendar className="h-3 w-3" />
                {format(dueDate, 'MMM d')}
            </span>
        )
    }

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...listeners}
            onClick={handleOpenModal}
            className={cn(
                'bg-white dark:bg-slate-700 rounded-lg shadow-sm cursor-pointer hover:ring-2 hover:ring-blue-400 transition-all group',
                isDragging && 'opacity-50',
                isOverlay && 'shadow-lg rotate-3'
            )}
        >
            {/* Card cover */}
            {card.cover_color && (
                <div
                    className="h-8 rounded-t-lg"
                    style={{ backgroundColor: card.cover_color }}
                />
            )}
            {card.cover_image_url && (
                <div
                    className="h-28 rounded-t-lg bg-cover bg-center"
                    style={{ backgroundImage: `url(${card.cover_image_url})` }}
                />
            )}

            <div className="p-2 space-y-2">
                {/* Labels */}
                {cardLabels.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                        {cardLabels.map((label: any) => (
                            <span
                                key={label.id}
                                className="h-2 w-8 rounded-full"
                                style={{ backgroundColor: label.color }}
                                title={label.name || ''}
                            />
                        ))}
                    </div>
                )}

                {/* Title */}
                <p className="text-sm text-slate-700 dark:text-slate-200">{card.title}</p>

                {/* Badges */}
                <div className="flex items-center gap-2 flex-wrap">
                    {getDueDateBadge()}

                    {card.description && (
                        <span className="text-slate-400" title="This card has a description">
                            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M4 6h16M4 12h16M4 18h10" />
                            </svg>
                        </span>
                    )}

                    {totalItems > 0 && (
                        <span
                            className={cn(
                                'flex items-center gap-1 text-xs',
                                completedItems === totalItems
                                    ? 'text-green-600 dark:text-green-400'
                                    : 'text-slate-500 dark:text-slate-400'
                            )}
                        >
                            <CheckSquare className="h-3 w-3" />
                            {completedItems}/{totalItems}
                        </span>
                    )}

                    {card.comments && card.comments.length > 0 && (
                        <span className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                            <MessageSquare className="h-3 w-3" />
                            {card.comments.length}
                        </span>
                    )}

                    {card.attachments && card.attachments.length > 0 && (
                        <span className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                            <Paperclip className="h-3 w-3" />
                            {card.attachments.length}
                        </span>
                    )}

                    {/* Members */}
                    {card.members && card.members.length > 0 && (
                        <div className="flex -space-x-1 ml-auto">
                            {card.members.slice(0, 3).map((member) => (
                                <Avatar key={member.id} className="h-6 w-6 border-2 border-white dark:border-slate-700">
                                    <AvatarImage src={member.avatar_url || undefined} />
                                    <AvatarFallback className="text-xs bg-blue-600 text-white">
                                        {member.full_name?.[0] || '?'}
                                    </AvatarFallback>
                                </Avatar>
                            ))}
                            {card.members.length > 3 && (
                                <div className="h-6 w-6 rounded-full bg-slate-300 dark:bg-slate-600 flex items-center justify-center text-xs border-2 border-white dark:border-slate-700">
                                    +{card.members.length - 3}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
