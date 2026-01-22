'use client'

import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { useState, useEffect } from 'react'
import { GripVertical, MoreHorizontal, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Card } from './Card'
import { AddCardButton } from './AddCardButton'
import { updateList, deleteList, copyList } from '@/lib/actions/lists'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import type { ListWithCards, Label, Profile } from '@/types/database.types'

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
        if (confirm('Are you sure you want to delete this list and all its cards?')) {
            const result = await deleteList(list.id)
            if (result?.error) {
                toast.error(result.error)
            } else {
                onRefresh?.()
            }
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

    const [localCards, setLocalCards] = useState(list.cards || [])

    // Sync with props
    useEffect(() => {
        setLocalCards(list.cards || [])
    }, [list.cards])

    const handleCardAdd = (newCard: any) => {
        setLocalCards(prev => [...prev, newCard])
        onRefresh?.()
    }

    const cards = localCards.filter((c) => !c.archived) || []

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={cn(
                'w-72 shrink-0 bg-slate-100/90 dark:bg-slate-900/90 backdrop-blur-sm rounded-xl border border-white/10 dark:border-white/5 flex flex-col max-h-full shadow-lg',
                isDragging && 'opacity-20',
                isOverlay && 'shadow-2xl'
            )}
        >
            {/* List Header */}
            <div className="px-3 py-2 flex items-center gap-2">
                <button
                    {...attributes}
                    {...listeners}
                    className="cursor-grab active:cursor-grabbing text-slate-400 hover:text-blue-500 transition-colors"
                >
                    <GripVertical className="h-4 w-4" />
                </button>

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
                        className="h-7 text-sm font-semibold"
                        autoFocus
                    />
                ) : (
                    <h3
                        onClick={() => setIsEditing(true)}
                        className="flex-1 font-semibold text-sm text-slate-700 dark:text-slate-200 cursor-pointer truncate"
                    >
                        {list.title}
                    </h3>
                )}

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-7 w-7">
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
                        <DropdownMenuItem className="text-red-600" onClick={handleDelete}>
                            Delete list
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            {/* Cards */}
            <div className="px-2 pb-2 max-h-[calc(100vh-220px)] overflow-y-auto">
                <SortableContext
                    items={cards.map((c) => c.id)}
                    strategy={verticalListSortingStrategy}
                >
                    <div className="space-y-2">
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

                <AddCardButton listId={list.id} onAdd={handleCardAdd} />
            </div>
        </div>
    )
}
