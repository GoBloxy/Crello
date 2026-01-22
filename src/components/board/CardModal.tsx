'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import {
    X, AlignLeft, CheckSquare, MessageSquare, Paperclip,
    Clock, Trash2
} from 'lucide-react'
import {
    Dialog, DialogContent, DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Editor } from '@/components/ui/editor'
import { updateCard, deleteCard, createChecklist } from '@/lib/actions/cards'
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
import type { CardWithDetails, Label } from '@/types/database.types'

interface CardModalProps {
    boardLabels: Label[]
    boardMembers: any[]
    onRefresh?: () => void
}

export function CardModal({ boardLabels, boardMembers, onRefresh }: CardModalProps) {
    const router = useRouter()
    const pathname = usePathname()
    const searchParams = useSearchParams()
    const cardId = searchParams.get('cardId')

    const [card, setCard] = useState<CardWithDetails | null>(null)
    const [loading, setLoading] = useState(false)
    const [mounted, setMounted] = useState(false)
    const [isEditingTitle, setIsEditingTitle] = useState(false)
    const [title, setTitle] = useState('')
    const [description, setDescription] = useState('')
    const [isEditingDescription, setIsEditingDescription] = useState(false)

    const abortControllerRef = useRef<AbortController | null>(null)

    // Only render after client mount to avoid hydration issues
    useEffect(() => {
        setMounted(true)
        return () => {
            // Cleanup any pending requests on unmount
            if (abortControllerRef.current) {
                abortControllerRef.current.abort()
            }
        }
    }, [])

    const handleClose = useCallback(() => {
        // Cancel any pending requests before closing
        if (abortControllerRef.current) {
            abortControllerRef.current.abort()
        }
        const params = new URLSearchParams(searchParams.toString())
        params.delete('cardId')
        router.push(`${pathname}${params.toString() ? `?${params.toString()}` : ''}`)
    }, [pathname, router, searchParams])

    const fetchCardDetails = useCallback(async () => {
        if (!cardId) return

        // Cancel previous request if exists
        if (abortControllerRef.current) {
            abortControllerRef.current.abort()
        }

        abortControllerRef.current = new AbortController()

        setLoading(true)
        try {
            const supabase = createClient()

            // Try full query with sub_items first (requires migration 010)
            let { data, error } = await supabase
                .from('cards')
                .select(`
                    *,
                    list:lists(title),
                    labels:card_labels(label:labels(*)),
                    members:card_members(user:profiles(*)),
                    checklists(*, items:checklist_items(*, completions:user_item_completions(*, user:profiles(*)), sub_items:checklist_sub_items(*, completions:user_subitem_completions(*, user:profiles(*))))),
                    comments(*, user:profiles(*)),
                    attachments(*)
                `)
                .eq('id', cardId)
                .single()

            // If query failed (likely missing sub_items table), try simpler query
            if (error && error.message?.includes('sub_items')) {
                console.warn('Sub-items table not found, using fallback query')
                const fallback = await supabase
                    .from('cards')
                    .select(`
                        *,
                        list:lists(title),
                        labels:card_labels(label:labels(*)),
                        members:card_members(user:profiles(*)),
                        checklists(*, items:checklist_items(*, completions:user_item_completions(*, user:profiles(*)))),
                        comments(*, user:profiles(*)),
                        attachments(*)
                    `)
                    .eq('id', cardId)
                    .single()
                data = fallback.data
                error = fallback.error
            }

            if (error) {
                console.error('Card fetch error:', error)
                if (error.code !== 'PGRST116') {
                    toast.error('Failed to load card')
                }
                handleClose()
                return
            }

            if (data) {
                const cardData = data as unknown as CardWithDetails
                setCard(cardData)
                setTitle(cardData.title || '')
                setDescription(cardData.description || '')
            }
        } catch (err: any) {
            // Don't show error if it's just an abort
            if (err?.name !== 'AbortError') {
                console.error('Error:', err)
                toast.error('Failed to load card details')
            }
            handleClose()
        } finally {
            setLoading(false)
        }
    }, [cardId, handleClose])

    useEffect(() => {
        if (mounted && cardId) {
            fetchCardDetails()
        } else if (!cardId) {
            setCard(null)
        }
    }, [cardId, fetchCardDetails, mounted])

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
            toast.success('Saved')
            fetchCardDetails()
        }
    }

    const handleAddChecklist = async () => {
        if (!card) return
        const checklistTitle = prompt('Checklist title', 'Checklist')
        if (!checklistTitle) return

        const result = await createChecklist(card.id, checklistTitle)
        if (result.error) {
            toast.error(result.error)
        } else {
            toast.success('Checklist added')
            fetchCardDetails()
        }
    }

    const handleDelete = async () => {
        if (!card) return
        if (confirm('Delete this card?')) {
            const result = await deleteCard(card.id)
            if (result.error) {
                toast.error(result.error)
            } else {
                handleClose()
                toast.success('Card deleted')
                onRefresh?.()
            }
        }
    }

    // Don't render until client is mounted (prevents hydration mismatch)
    if (!mounted) return null
    if (!cardId) return null

    return (
        <Dialog open={!!cardId} onOpenChange={(open) => !open && handleClose()}>
            <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
                <DialogTitle className="sr-only">Card: {card?.title}</DialogTitle>

                {loading && !card ? (
                    <div className="py-12 flex items-center justify-center">
                        <div className="animate-spin rounded-full h-6 w-6 border-2 border-blue-600 border-t-transparent" />
                    </div>
                ) : card ? (
                    <div className="space-y-4">
                        {/* Cover Image */}
                        {card.cover_image_url && (
                            <div
                                className="h-32 -mx-6 -mt-6 rounded-t-lg bg-cover bg-center"
                                style={{ backgroundImage: `url(${card.cover_image_url})` }}
                            />
                        )}
                        {/* Cover Color (fallback if no image) */}
                        {!card.cover_image_url && card.cover_color && (
                            <div className="h-16 -mx-6 -mt-6 rounded-t-lg" style={{ backgroundColor: card.cover_color }} />
                        )}

                        {/* Title */}
                        <div className="flex gap-3">
                            <CheckSquare className="h-5 w-5 text-muted-foreground mt-0.5 shrink-0" />
                            <div className="flex-1">
                                {isEditingTitle ? (
                                    <Input
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        onBlur={handleTitleUpdate}
                                        onKeyDown={(e) => e.key === 'Enter' && handleTitleUpdate()}
                                        className="text-lg font-semibold"
                                        autoFocus
                                    />
                                ) : (
                                    <h2
                                        onClick={() => setIsEditingTitle(true)}
                                        className="text-lg font-semibold cursor-pointer hover:bg-muted rounded px-1 -mx-1"
                                    >
                                        {card.title}
                                    </h2>
                                )}
                                <p className="text-sm text-muted-foreground">
                                    in list <span className="font-medium">{(card as any).list?.title}</span>
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-[1fr_150px] gap-4">
                            {/* Main Content */}
                            <div className="space-y-4">
                                {/* Quick Info Row */}
                                <div className="flex flex-wrap gap-3">
                                    {card.members && card.members.length > 0 && (
                                        <div>
                                            <p className="text-xs text-muted-foreground mb-1">Members</p>
                                            <div className="flex -space-x-1">
                                                {card.members.map((m: any) => (
                                                    <Avatar key={m.user.id} className="h-6 w-6 border-2 border-background">
                                                        <AvatarImage src={m.user.avatar_url} />
                                                        <AvatarFallback className="text-[10px]">
                                                            {m.user.full_name?.[0] || '?'}
                                                        </AvatarFallback>
                                                    </Avatar>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                    {card.labels && (card.labels as any).length > 0 && (
                                        <div>
                                            <p className="text-xs text-muted-foreground mb-1">Labels</p>
                                            <div className="flex flex-wrap gap-1">
                                                {(card.labels as any).map((l: any) => (
                                                    <Badge
                                                        key={l.label.id}
                                                        style={{ backgroundColor: l.label.color }}
                                                        className="text-white text-[10px] px-2 py-0"
                                                    >
                                                        {l.label.name}
                                                    </Badge>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                    {card.due_date && (
                                        <div>
                                            <p className="text-xs text-muted-foreground mb-1">Due</p>
                                            <Badge variant="outline" className="text-xs">
                                                <Clock className="h-3 w-3 mr-1" />
                                                {format(new Date(card.due_date), 'MMM d')}
                                            </Badge>
                                        </div>
                                    )}
                                </div>

                                {/* Description */}
                                <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                        <AlignLeft className="h-4 w-4 text-muted-foreground" />
                                        <span className="text-sm font-medium">Description</span>
                                        {!isEditingDescription && card.description && (
                                            <Button variant="ghost" size="sm" className="h-6 text-xs" onClick={() => setIsEditingDescription(true)}>
                                                Edit
                                            </Button>
                                        )}
                                    </div>
                                    {isEditingDescription ? (
                                        <div className="space-y-2">
                                            <Editor
                                                content={description}
                                                onChange={setDescription}
                                                placeholder="Add description..."
                                            />
                                            <div className="flex gap-2">
                                                <Button size="sm" onClick={handleDescriptionSave}>Save</Button>
                                                <Button variant="ghost" size="sm" onClick={() => {
                                                    setDescription(card.description || '')
                                                    setIsEditingDescription(false)
                                                }}>
                                                    Cancel
                                                </Button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div
                                            onClick={() => setIsEditingDescription(true)}
                                            className={cn(
                                                "min-h-[40px] p-2 rounded text-sm cursor-pointer",
                                                card.description
                                                    ? "hover:bg-muted prose prose-sm dark:prose-invert max-w-none"
                                                    : "bg-muted text-muted-foreground"
                                            )}
                                            dangerouslySetInnerHTML={{
                                                __html: card.description || 'Add description...'
                                            }}
                                        />
                                    )}
                                </div>

                                {/* Checklists - INDIVIDUAL PROGRESS PER USER */}
                                {card.checklists && card.checklists.length > 0 && (
                                    <div className="space-y-3">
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
                                    currentCoverUrl={card.cover_image_url}
                                    onUpdate={fetchCardDetails}
                                />

                                {/* Comments */}
                                <Comments
                                    cardId={card.id}
                                    comments={card.comments || []}
                                    onUpdate={fetchCardDetails}
                                />
                            </div>

                            {/* Sidebar */}
                            <div className="space-y-3">
                                <p className="text-xs text-muted-foreground">Add to card</p>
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
                                    <Button variant="secondary" size="sm" onClick={handleAddChecklist} className="justify-start text-xs">
                                        <CheckSquare className="h-3 w-3 mr-2" /> Checklist
                                    </Button>
                                    <DueDatePicker
                                        cardId={card.id}
                                        dueDate={card.due_date}
                                        onUpdate={fetchCardDetails}
                                    />
                                </div>

                                <p className="text-xs text-muted-foreground pt-2">Actions</p>
                                <Button
                                    variant="destructive"
                                    size="sm"
                                    onClick={handleDelete}
                                    className="justify-start text-xs w-full"
                                >
                                    <Trash2 className="h-3 w-3 mr-2" /> Delete
                                </Button>
                            </div>
                        </div>
                    </div>
                ) : null}
            </DialogContent>
        </Dialog>
    )
}
