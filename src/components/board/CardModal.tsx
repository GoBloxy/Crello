'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import {
    X, AlignLeft, CheckSquare, MessageSquare, Paperclip,
    Clock, Tag, User, Trash2, Copy, Move, Archive,
    Eye, Layout, MoreHorizontal
} from 'lucide-react'
import {
    Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Editor } from '@/components/ui/editor'
import { updateCard, deleteCard } from '@/lib/actions/cards'
import { createClient } from '@/lib/supabase/client'
import { format } from 'date-fns'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { Checklist } from './Checklist'
import { Comments } from './Comments'
import { LabelPicker } from './LabelPicker'
import { MemberPicker } from './MemberPicker'
import { DueDatePicker } from './DueDatePicker'
import { AttachmentManager } from './AttachmentManager'
import { createChecklist } from '@/lib/actions/cards'
import type { CardWithDetails, Label } from '@/types/database.types'

interface CardModalProps {
    boardLabels: Label[]
    boardMembers: any[]
}

export function CardModal({ boardLabels, boardMembers }: CardModalProps) {
    const router = useRouter()
    const pathname = usePathname()
    const searchParams = useSearchParams()
    const cardId = searchParams.get('cardId')

    const [card, setCard] = useState<CardWithDetails | null>(null)
    const [loading, setLoading] = useState(false)
    const [isEditingTitle, setIsEditingTitle] = useState(false)
    const [title, setTitle] = useState('')
    const [description, setDescription] = useState('')
    const [isEditingDescription, setIsEditingDescription] = useState(false)

    const fetchCardDetails = useCallback(async () => {
        if (!cardId) return

        setLoading(true)
        const supabase = createClient()

        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        const { data, error } = await supabase
            .from('cards')
            .select(`
        *,
        list:lists(title),
        labels:card_labels(label:labels(*)),
        members:card_members(user:profiles(*)),
        checklists(*, items:checklist_items(*, completions:user_item_completions(user:profiles(*)))),
        comments(*, user:profiles(*)),
        attachments(*)
      `)
            .eq('id', cardId)
            .single()

        if (error) {
            toast.error('Failed to load card details')
            router.push(pathname)
        } else {
            const formattedCard = data as any
            // Format nested data if needed (depending on how your types are defined)
            setCard(formattedCard)
            setTitle(formattedCard.title)
            setDescription(formattedCard.description || '')
        }
        setLoading(false)
    }, [cardId, pathname, router])

    useEffect(() => {
        if (cardId) {
            fetchCardDetails()
        } else {
            setCard(null)
        }
    }, [cardId, fetchCardDetails])

    const handleClose = () => {
        const params = new URLSearchParams(searchParams.toString())
        params.delete('cardId')
        router.push(`${pathname}${params.toString() ? `?${params.toString()}` : ''}`)
    }

    const handleTitleUpdate = async () => {
        if (!card || !title.trim() || title === card.title) {
            setIsEditingTitle(false)
            return
        }

        const result = await updateCard(card.id, { title: title.trim() })
        if (result.error) {
            toast.error(result.error)
            setTitle(card.title)
        }
        setIsEditingTitle(false)
    }

    const handleDescriptionSave = async () => {
        if (!card) return

        const result = await updateCard(card.id, { description })
        if (result.error) {
            toast.error(result.error)
        } else {
            setIsEditingDescription(false)
            toast.success('Description updated')
            fetchCardDetails()
        }
    }

    const handleAddChecklist = async () => {
        if (!card) return
        const title = prompt('Checklist title', 'Checklist')
        if (!title) return

        const result = await createChecklist(card.id, title)
        if (result.error) {
            toast.error(result.error)
        } else {
            toast.success('Checklist added')
            fetchCardDetails()
        }
    }

    const handleDelete = async () => {
        if (!card) return
        if (confirm('Are you sure you want to delete this card?')) {
            const result = await deleteCard(card.id)
            if (result.error) {
                toast.error(result.error)
            } else {
                handleClose()
                toast.success('Card deleted')
            }
        }
    }

    if (!cardId) return null

    return (
        <Dialog open={!!cardId} onOpenChange={(open) => !open && handleClose()}>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto p-0 gap-0 border-none shadow-2xl">
                <DialogTitle className="sr-only">Card details: {card?.title}</DialogTitle>
                {loading && !card ? (
                    <div className="h-96 flex items-center justify-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
                    </div>
                ) : card ? (
                    <div className="bg-slate-50 dark:bg-slate-900">
                        {/* Cover Color */}
                        {card.cover_color && (
                            <div className="h-32 w-full" style={{ backgroundColor: card.cover_color }} />
                        )}

                        <div className="p-6 grid grid-cols-1 md:grid-cols-[1fr_200px] gap-6">
                            {/* Main Content */}
                            <div className="space-y-8">
                                {/* Header */}
                                <div className="flex gap-4">
                                    <Layout className="h-6 w-6 text-slate-500 mt-1 shrink-0" />
                                    <div className="flex-1">
                                        {isEditingTitle ? (
                                            <Input
                                                value={title}
                                                onChange={(e) => setTitle(e.target.value)}
                                                onBlur={handleTitleUpdate}
                                                onKeyDown={(e) => e.key === 'Enter' && handleTitleUpdate()}
                                                className="text-xl font-bold bg-white dark:bg-slate-800"
                                                autoFocus
                                            />
                                        ) : (
                                            <h2
                                                onClick={() => setIsEditingTitle(true)}
                                                className="text-xl font-bold text-slate-800 dark:text-slate-100 cursor-pointer py-1"
                                            >
                                                {card.title}
                                            </h2>
                                        )}
                                        <p className="text-sm text-slate-500">
                                            in list <span className="underline cursor-pointer">{(card as any).list?.title || '...'}</span>
                                        </p>
                                    </div>
                                </div>

                                {/* Metadata (Labels, Members, Dates) */}
                                <div className="flex flex-wrap gap-6 pl-10">
                                    {card.members && card.members.length > 0 && (
                                        <div className="space-y-1">
                                            <h4 className="text-xs font-semibold text-slate-500 uppercase">Members</h4>
                                            <div className="flex -space-x-1">
                                                {card.members.map((m: any) => (
                                                    <Avatar key={m.user.id} className="h-8 w-8 border-2 border-slate-50">
                                                        <AvatarImage src={m.user.avatar_url} />
                                                        <AvatarFallback className="bg-blue-600 text-white text-xs">
                                                            {m.user.full_name?.[0] || '?'}
                                                        </AvatarFallback>
                                                    </Avatar>
                                                ))}
                                                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full bg-slate-200 dark:bg-slate-800">
                                                    <X className="h-4 w-4 rotate-45" />
                                                </Button>
                                            </div>
                                        </div>
                                    )}

                                    {card.labels && (card.labels as any).length > 0 && (
                                        <div className="space-y-1">
                                            <h4 className="text-xs font-semibold text-slate-500 uppercase">Labels</h4>
                                            <div className="flex flex-wrap gap-1">
                                                {(card.labels as any).map((l: any) => (
                                                    <Badge
                                                        key={l.label.id}
                                                        style={{ backgroundColor: l.label.color }}
                                                        className="text-white border-none px-3 py-1"
                                                    >
                                                        {l.label.name}
                                                    </Badge>
                                                ))}
                                                <Button variant="ghost" size="icon" className="h-8 w-8 rounded bg-slate-200 dark:bg-slate-800">
                                                    <X className="h-4 w-4 rotate-45" />
                                                </Button>
                                            </div>
                                        </div>
                                    )}

                                    {card.due_date && (
                                        <div className="space-y-1">
                                            <h4 className="text-xs font-semibold text-slate-500 uppercase">Due Date</h4>
                                            <div className="flex items-center gap-2">
                                                <Badge variant="outline" className="flex items-center gap-2 px-3 py-1 bg-white dark:bg-slate-800">
                                                    <CheckSquare className="h-3 w-3" />
                                                    {format(new Date(card.due_date), 'MMM d, yyyy')}
                                                    <Badge variant="secondary" className="ml-1 text-[10px] h-4 px-1">In Progress</Badge>
                                                </Badge>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Description */}
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <AlignLeft className="h-6 w-6 text-slate-500" />
                                            <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">Description</h3>
                                        </div>
                                        {!isEditingDescription && card.description && (
                                            <Button variant="outline" size="sm" onClick={() => setIsEditingDescription(true)}>
                                                Edit
                                            </Button>
                                        )}
                                    </div>

                                    <div className="pl-10">
                                        {isEditingDescription ? (
                                            <div className="space-y-2">
                                                <Editor
                                                    content={description}
                                                    onChange={setDescription}
                                                    placeholder="Add a more detailed description..."
                                                />
                                                <div className="flex items-center gap-2">
                                                    <Button onClick={handleDescriptionSave} size="sm">Save</Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => {
                                                            setDescription(card.description || '')
                                                            setIsEditingDescription(false)
                                                        }}
                                                    >
                                                        Cancel
                                                    </Button>
                                                </div>
                                            </div>
                                        ) : (
                                            <div
                                                onClick={() => setIsEditingDescription(true)}
                                                className={cn(
                                                    "min-h-[60px] p-4 rounded-md cursor-pointer transition-colors",
                                                    card.description
                                                        ? "hover:bg-slate-100 dark:hover:bg-slate-800 prose prose-sm dark:prose-invert max-w-none"
                                                        : "bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-750"
                                                )}
                                                dangerouslySetInnerHTML={{
                                                    __html: card.description || '<p class="text-slate-500">Add a more detailed description...</p>'
                                                }}
                                            />
                                        )}
                                    </div>
                                </div>

                                {/* Checklists */}
                                {card.checklists && card.checklists.length > 0 && (
                                    <div className="space-y-8">
                                        {card.checklists.sort((a, b) => a.position - b.position).map((checklist: any) => (
                                            <Checklist
                                                key={checklist.id}
                                                checklist={checklist}
                                                onUpdate={fetchCardDetails}
                                            />
                                        ))}
                                    </div>
                                )}

                                {/* Attachments */}
                                <AttachmentManager
                                    cardId={card.id}
                                    attachments={card.attachments || []}
                                    onUpdate={fetchCardDetails}
                                />

                                {/* Activity / Comments */}
                                <Comments
                                    cardId={card.id}
                                    comments={card.comments || []}
                                    onUpdate={fetchCardDetails}
                                />
                            </div>

                            {/* Sidebar Actions */}
                            <div className="space-y-8">
                                <div className="space-y-2">
                                    <h4 className="text-xs font-semibold text-slate-500 uppercase px-2">Add to card</h4>
                                    <div className="flex flex-col gap-1">
                                        <MemberPicker
                                            cardId={card.id}
                                            boardMembers={boardMembers}
                                            selectedMemberIds={card.members?.map((m: any) => m.user.id) || []}
                                            onUpdate={fetchCardDetails}
                                        />
                                        <LabelPicker
                                            cardId={card.id}
                                            boardLabels={boardLabels}
                                            selectedLabelIds={(card.labels as any)?.map((l: any) => l.label.id) || []}
                                            onUpdate={fetchCardDetails}
                                        />
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={handleAddChecklist}
                                            className="justify-start gap-2 h-9 px-2"
                                        >
                                            <CheckSquare className="h-4 w-4" /> Checklist
                                        </Button>
                                        <DueDatePicker
                                            cardId={card.id}
                                            dueDate={card.due_date}
                                            onUpdate={fetchCardDetails}
                                        />
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="justify-start gap-2 h-9 px-2"
                                        >
                                            <Paperclip className="h-4 w-4" /> Attachment
                                        </Button>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <h4 className="text-xs font-semibold text-slate-500 uppercase px-2">Actions</h4>
                                    <div className="flex flex-col gap-1">
                                        <Button variant="ghost" size="sm" className="justify-start gap-2 h-9 px-2">
                                            <Move className="h-4 w-4" /> Move
                                        </Button>
                                        <Button variant="ghost" size="sm" className="justify-start gap-2 h-9 px-2">
                                            <Copy className="h-4 w-4" /> Copy
                                        </Button>
                                        <Button variant="ghost" size="sm" className="justify-start gap-2 h-9 px-2">
                                            <Layout className="h-4 w-4" /> Make template
                                        </Button>
                                        <Button variant="ghost" size="sm" className="justify-start gap-2 h-9 px-2">
                                            <Archive className="h-4 w-4" /> Archive
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={handleDelete}
                                            className="justify-start gap-2 h-9 px-2 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/10"
                                        >
                                            <Trash2 className="h-4 w-4" /> Delete
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : null}
            </DialogContent>
        </Dialog>
    )
}
