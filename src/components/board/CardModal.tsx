'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter, useSearchParams, usePathname, useParams } from 'next/navigation'
import {
    AlignLeft, CheckSquare, Clock, Trash2, User, Tag, Calendar, Paperclip
} from 'lucide-react'
import {
    Dialog, DialogContent, DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Editor } from '@/components/ui/editor'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { format } from 'date-fns'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { Checklist } from './Checklist'
import { Comments } from './Comments'
import { LabelPicker } from './LabelPicker'
import { MemberPicker } from './MemberPicker'
import { DueDatePicker } from './DueDatePicker'
import { AttachmentManager } from './AttachmentManager'
import { useCard, useCardMutations } from '@/lib/hooks'
import type { Label } from '@/types/database.types'

interface CardModalProps {
    boardLabels: Label[]
    boardMembers: any[]
    onRefresh?: () => void
}

export function CardModal({ boardLabels, boardMembers, onRefresh }: CardModalProps) {
    const router = useRouter()
    const pathname = usePathname()
    const searchParams = useSearchParams()
    const params = useParams()
    const cardId = searchParams.get('cardId')
    const boardId = params?.boardId as string | undefined

    const [mounted, setMounted] = useState(false)
    const [isClosing, setIsClosing] = useState(false) // For instant close
    const [isEditingTitle, setIsEditingTitle] = useState(false)
    const [title, setTitle] = useState('')
    const [description, setDescription] = useState('')
    const [isEditingDescription, setIsEditingDescription] = useState(false)
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

    // React Query hooks for data fetching and mutations
    const { data: card, isLoading, error, refetch } = useCard(cardId)
    const { updateCard, deleteCard, createChecklist, refreshCard } = useCardMutations(boardId)

    // Only render after client mount to avoid hydration issues
    useEffect(() => {
        setMounted(true)
    }, [])

    // Reset isClosing when cardId changes (new card opened)
    useEffect(() => {
        if (cardId) {
            setIsClosing(false)
        }
    }, [cardId])

    // Sync local state when card data changes
    useEffect(() => {
        if (card) {
            setTitle(card.title || '')
            setDescription(card.description || '')
        }
    }, [card])

    const handleClose = useCallback(() => {
        // Instantly hide the modal
        setIsClosing(true)
        
        // Update URL in background
        const newParams = new URLSearchParams(searchParams.toString())
        newParams.delete('cardId')
        const newUrl = `${pathname}${newParams.toString() ? `?${newParams.toString()}` : ''}`
        router.replace(newUrl, { scroll: false })
    }, [pathname, router, searchParams])

    // Refresh handler for child components
    const handleRefresh = useCallback(() => {
        if (cardId) {
            refreshCard(cardId)
        }
        onRefresh?.()
    }, [cardId, refreshCard, onRefresh])

    const handleTitleUpdate = async () => {
        if (!card || !title.trim() || title === card.title) {
            setIsEditingTitle(false)
            return
        }
        
        const result = await updateCard.mutateAsync({ 
            cardId: card.id, 
            updates: { title: title.trim() } 
        })
        
        if (result?.error) {
            toast.error(result.error)
            setTitle(card.title)
        }
        setIsEditingTitle(false)
    }

    const handleDescriptionSave = async () => {
        if (!card) return
        
        const result = await updateCard.mutateAsync({ 
            cardId: card.id, 
            updates: { description } 
        })
        
        if (result?.error) {
            toast.error(result.error)
        } else {
            setIsEditingDescription(false)
            toast.success('Saved')
        }
    }

    const handleAddChecklist = async () => {
        if (!card) return

        const result = await createChecklist.mutateAsync({ 
            cardId: card.id, 
            title: 'Checklist'  // Default name, can be edited inline
        })
        
        if (result?.error) {
            toast.error(result.error)
        }
        // No success toast - the checklist appearing is feedback enough
    }

    const handleDelete = async () => {
        if (!card) return
        const result = await deleteCard.mutateAsync(card.id)
        
        if (result?.error) {
            toast.error(result.error)
        } else {
            handleClose()
            toast.success('Card deleted')
            onRefresh?.()
        }
    }

    // Don't render until client is mounted (prevents hydration mismatch)
    if (!mounted) return null
    if (!cardId) return null

    return (
        <Dialog open={!!cardId && !isClosing} onOpenChange={(open) => !open && handleClose()}>
            <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogTitle className="sr-only">Card: {card?.title}</DialogTitle>

                {isLoading && !card ? (
                    <div className="py-12 flex items-center justify-center">
                        <div className="animate-spin rounded-full h-6 w-6 border-2 border-blue-600 border-t-transparent" />
                    </div>
                ) : error ? (
                    <div className="py-12 text-center">
                        <p className="text-red-500 mb-2">Failed to load card</p>
                        <Button variant="outline" size="sm" onClick={() => refetch()}>
                            Try again
                        </Button>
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
                                                <Button size="sm" onClick={handleDescriptionSave} disabled={updateCard.isPending}>
                                                    {updateCard.isPending ? 'Saving...' : 'Save'}
                                                </Button>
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
                                                onUpdate={handleRefresh}
                                            />
                                        ))}
                                    </div>
                                )}

                                {/* Attachments */}
                                <AttachmentManager
                                    cardId={card.id}
                                    attachments={card.attachments || []}
                                    currentCoverUrl={card.cover_image_url}
                                    onUpdate={handleRefresh}
                                />

                                {/* Comments */}
                                <Comments
                                    cardId={card.id}
                                    comments={card.comments || []}
                                    onUpdate={handleRefresh}
                                />
                            </div>

                            {/* Sidebar */}
                            <div className="space-y-4">
                                <div>
                                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-2">Add to card</p>
                                    <div className="flex flex-col gap-1">
                                        <MemberPicker
                                            cardId={card.id}
                                            boardMembers={boardMembers}
                                            selectedMemberIds={card.members?.map((m: any) => m.user.id) || []}
                                            onUpdate={handleRefresh}
                                        />
                                        <LabelPicker
                                            cardId={card.id}
                                            boardId={boardId || ''}
                                            boardLabels={boardLabels}
                                            selectedLabelIds={(card.labels as any)?.map((l: any) => l.label.id) || []}
                                            onUpdate={handleRefresh}
                                            onLabelsChange={onRefresh}
                                        />
                                        <Button 
                                            variant="secondary" 
                                            size="sm" 
                                            onClick={handleAddChecklist} 
                                            className="justify-start text-xs h-8 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700"
                                            disabled={createChecklist.isPending}
                                        >
                                            <CheckSquare className="h-3.5 w-3.5 mr-2" /> Checklist
                                        </Button>
                                        <DueDatePicker
                                            cardId={card.id}
                                            dueDate={card.due_date}
                                            onUpdate={handleRefresh}
                                        />
                                    </div>
                                </div>

                                <p className="text-xs text-muted-foreground pt-2">Actions</p>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setShowDeleteConfirm(true)}
                                    className="justify-start text-xs w-full text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/50"
                                    disabled={deleteCard.isPending}
                                >
                                    <Trash2 className="h-3 w-3 mr-2" /> 
                                    Delete card
                                </Button>
                            </div>
                        </div>
                    </div>
                ) : null}

                <ConfirmDialog
                    open={showDeleteConfirm}
                    onOpenChange={setShowDeleteConfirm}
                    title="Delete card?"
                    description="This will permanently delete this card and all its contents. This action cannot be undone."
                    confirmText="Delete"
                    variant="destructive"
                    onConfirm={handleDelete}
                    loading={deleteCard.isPending}
                />
            </DialogContent>
        </Dialog>
    )
}
