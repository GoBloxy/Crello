'use client'

import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { useState } from 'react'
import { MoreHorizontal } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { Card } from './Card'
import { AddCardButton } from './AddCardButton'
import { updateList, deleteList, copyList } from '@/lib/actions/lists'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import type { ListWithCards, Label } from '@/types/database.types'

interface ListProps {
    list: ListWithCards
    boardLabels: Label[]
    boardMembers: any[]
    isOverlay?: boolean
    onRefresh?: () => void
}

export function List({ list, boardLabels, boardMembers, isOverlay, onRefresh }: ListProps) {
    const [isEditing, setIsEditing] = useState(false)
    const [title, setTitle] = useState(list.title)
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
    const [isDeleting, setIsDeleting] = useState(false)

    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({
        id: list.id,
        data: {
            type: 'list',
            list,
        },
    })

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    }

    const handleTitleSubmit = async () => {
        if (title.trim() && title !== list.title) {
            const result = await updateList(list.id, { title: title.trim() })
            if (result?.error) {
                toast.error(result.error)
                setTitle(list.title)
            } else {
                onRefresh?.()
            }
        } else {
            setTitle(list.title)
        }
        setIsEditing(false)
    }

    const handleDelete = async () => {
        setIsDeleting(true)
        const result = await deleteList(list.id)
        setIsDeleting(false)
        if (result?.error) {
            toast.error(result.error)
        } else {
            onRefresh?.()
        }
    }

    const handleCopy = async () => {
        const result = await copyList(list.id, true)
        if (result?.error) {
            toast.error(result.error)
        } else {
            toast.success('List copied')
            onRefresh?.()
        }
    }

    const handleCardAdd = () => {
        // Just trigger a refresh to get the new card
        onRefresh?.()
    }

    const cards = (list.cards || []).filter((c) => !c.archived)

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={cn(
                'w-[272px] shrink-0 bg-[#f1f2f4] dark:bg-slate-800 rounded-xl flex flex-col max-h-full',
                isDragging && 'opacity-50',
                isOverlay && 'shadow-xl ring-2 ring-blue-500 rotate-3'
            )}
        >
            {/* List Header */}
            <div 
                className="px-2 pt-2 pb-1 flex items-center gap-1"
                {...attributes}
                {...listeners}
            >
                {isEditing ? (
                    <Input
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        onBlur={handleTitleSubmit}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') handleTitleSubmit()
                            if (e.key === 'Escape') {
                                setTitle(list.title)
                                setIsEditing(false)
                            }
                        }}
                        className="h-7 text-sm font-semibold bg-white"
                        autoFocus
                    />
                ) : (
                    <h3
                        onClick={() => setIsEditing(true)}
                        className="flex-1 font-semibold text-sm text-slate-800 dark:text-slate-100 cursor-pointer py-1.5 px-1.5 rounded hover:bg-black/5 dark:hover:bg-white/10 truncate"
                    >
                        {list.title}
                    </h3>
                )}

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-black/5 dark:hover:bg-white/10">
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                        <DropdownMenuItem onClick={() => setIsEditing(true)}>
                            Rename
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={handleCopy}>
                            Copy list
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem 
                            className="text-red-600 focus:text-red-600" 
                            onClick={() => setShowDeleteConfirm(true)}
                        >
                            Delete list
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>

                <ConfirmDialog
                    open={showDeleteConfirm}
                    onOpenChange={setShowDeleteConfirm}
                    title="Delete list?"
                    description={`This will permanently delete "${list.title}" and all its cards. This action cannot be undone.`}
                    confirmText="Delete"
                    variant="destructive"
                    onConfirm={handleDelete}
                    loading={isDeleting}
                />
            </div>

            {/* Cards */}
            <div className="px-1 pb-1 flex-1 overflow-y-auto min-h-0" style={{ maxHeight: 'calc(100vh - 180px)' }}>
                <SortableContext
                    items={cards.map((c) => c.id)}
                    strategy={verticalListSortingStrategy}
                >
                    <div className="flex flex-col gap-1.5 px-1">
                        {cards.map((card) => (
                            <Card
                                key={card.id}
                                card={card}
                                listId={list.id}
                                boardLabels={boardLabels}
                            />
                        ))}
                    </div>
                </SortableContext>

                <div className="px-1">
                    <AddCardButton listId={list.id} onAdd={handleCardAdd} />
                </div>
            </div>
        </div>
    )
}
