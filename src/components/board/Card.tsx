'use client'

import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Calendar, CheckSquare, MessageSquare, Paperclip, Image } from 'lucide-react'
import { format, isPast, isToday, isTomorrow } from 'date-fns'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip'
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

    // Check for urgent/priority labels
    const hasUrgentLabel = cardLabels.some((l: any) =>
        l.name?.toLowerCase().includes('urgent') || l.color === '#eb5a46'
    )
    const hasDoneLabel = cardLabels.some((l: any) =>
        l.name?.toLowerCase().includes('done') || l.color === '#61bd4f'
    )

    // Calculate checklist progress
    const allItems = card.checklists?.flatMap((c: any) => c.items || []) || []
    const totalItems = allItems.length
    const completedItems = allItems.filter((item: any) =>
        item.completions?.some((c: any) => (c.user_id === user?.id || c.user?.id === user?.id))
    ).length

    // Count image attachments
    const imageAttachments = card.attachments?.filter((a: any) =>
        a.file_type?.startsWith('image/')
    ) || []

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

    // Generate label strip styles
    const getLabelStripStyle = () => {
        if (cardLabels.length === 0) return null
        if (cardLabels.length === 1) {
            return { backgroundColor: cardLabels[0].color }
        }
        // Multiple labels - create gradient
        const colors = cardLabels.map((l: any) => l.color)
        const gradient = colors.map((c: string, i: number) =>
            `${c} ${(i / colors.length) * 100}%, ${c} ${((i + 1) / colors.length) * 100}%`
        ).join(', ')
        return { background: `linear-gradient(90deg, ${gradient})` }
    }

    const labelStripStyle = getLabelStripStyle()

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...listeners}
            onClick={handleOpenModal}
            className={cn(
                'group relative bg-white dark:bg-slate-800 rounded-lg shadow-sm hover:shadow-md cursor-pointer transition-shadow duration-150',
                isDragging && 'opacity-50 rotate-2 scale-105',
                isOverlay && 'shadow-lg ring-2 ring-blue-500',
                hasUrgentLabel && 'border-l-4 border-l-red-500',
                hasDoneLabel && 'opacity-60'
            )}
        >
            {/* Card cover image */}
            {card.cover_image_url && (
                <div
                    className="h-36 rounded-t-lg bg-cover bg-center"
                    style={{ backgroundImage: `url(${card.cover_image_url})` }}
                />
            )}

            {/* Card cover color */}
            {card.cover_color && !card.cover_image_url && (
                <div
                    className="h-9 rounded-t-lg"
                    style={{ backgroundColor: card.cover_color }}
                />
            )}

            <div className="p-2.5 space-y-1.5">
                {/* Labels */}
                {cardLabels.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                        {cardLabels.slice(0, 4).map((label: any) => (
                            <span
                                key={label.id}
                                className="h-2 w-8 rounded-sm hover:h-4 transition-all duration-150 cursor-pointer"
                                style={{ backgroundColor: label.color }}
                                title={label.name || ''}
                            />
                        ))}
                        {cardLabels.length > 4 && (
                            <span className="h-2 w-4 rounded-sm bg-slate-300 dark:bg-slate-600 text-[8px] flex items-center justify-center">
                                +{cardLabels.length - 4}
                            </span>
                        )}
                    </div>
                )}

                {/* Title */}
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-snug">
                    {card.title}
                </p>

                {/* Badges */}
                {(getDueDateBadge() || card.description || totalItems > 0 || (card.comments && card.comments.length > 0) || (card.attachments && card.attachments.length > 0) || (card.members && card.members.length > 0)) && (
                    <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                        {getDueDateBadge()}

                        {card.description && (
                            <span className="text-slate-400 dark:text-slate-500" title="Has description">
                                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M4 6h16M4 12h16M4 18h10" />
                                </svg>
                            </span>
                        )}

                        {totalItems > 0 && (
                            <span
                                className={cn(
                                    'flex items-center gap-0.5 text-[11px] px-1 py-0.5 rounded',
                                    completedItems === totalItems
                                        ? 'bg-green-500 text-white'
                                        : 'text-slate-500 dark:text-slate-400'
                                )}
                            >
                                <CheckSquare className="h-3 w-3" />
                                {completedItems}/{totalItems}
                            </span>
                        )}

                        {card.comments && card.comments.length > 0 && (
                            <span className="flex items-center gap-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                                <MessageSquare className="h-3 w-3" />
                                {card.comments.length}
                            </span>
                        )}

                        {card.attachments && card.attachments.length > 0 && (
                            <span className="flex items-center gap-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                                <Paperclip className="h-3 w-3" />
                                {card.attachments.length}
                            </span>
                        )}

                        {/* Members */}
                        {card.members && card.members.length > 0 && (
                            <div className="flex -space-x-1 ml-auto">
                                {card.members.slice(0, 2).map((member: any) => (
                                    <Avatar key={member.user?.id || member.id} className="h-5 w-5 border border-white dark:border-slate-800">
                                        <AvatarImage src={member.user?.avatar_url || member.avatar_url || undefined} />
                                        <AvatarFallback className="text-[9px] bg-blue-500 text-white">
                                            {(member.user?.full_name || member.full_name)?.[0] || '?'}
                                        </AvatarFallback>
                                    </Avatar>
                                ))}
                                {card.members.length > 2 && (
                                    <div className="h-5 w-5 rounded-full bg-slate-300 dark:bg-slate-600 flex items-center justify-center text-[9px] font-medium border border-white dark:border-slate-800">
                                        +{card.members.length - 2}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}
