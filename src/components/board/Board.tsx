'use client'

import { useState, useCallback } from 'react'
import {
    DndContext,
    DragEndEvent,
    DragOverEvent,
    DragOverlay,
    DragStartEvent,
    PointerSensor,
    useSensor,
    useSensors,
    closestCorners,
} from '@dnd-kit/core'
import {
    SortableContext,
    horizontalListSortingStrategy,
} from '@dnd-kit/sortable'
import { List } from './List'
import { Card } from './Card'
import { AddListButton } from './AddListButton'
import { reorderLists } from '@/lib/actions/lists'
import { reorderCards, moveCard } from '@/lib/actions/cards'
import type { BoardWithLists, ListWithCards, CardWithDetails } from '@/types/database.types'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { useRealtimeBoard } from '@/lib/hooks/useRealtimeBoard'
import { useEffect } from 'react'

interface BoardProps {
    board: BoardWithLists
}

export function Board({ board }: BoardProps) {
    const [lists, setLists] = useState<ListWithCards[]>(board.lists || [])
    const [activeId, setActiveId] = useState<string | null>(null)
    const [activeType, setActiveType] = useState<'list' | 'card' | null>(null)

    // Enable realtime
    useRealtimeBoard(board.id)

    // Sync state with props when realtime refresh triggers or props change
    useEffect(() => {
        setLists(board.lists || [])
    }, [board.lists])

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8,
            },
        })
    )

    // Find active item for overlay
    const activeList = activeType === 'list'
        ? lists.find((l) => l.id === activeId)
        : null
    const activeCard = activeType === 'card'
        ? lists.flatMap((l) => l.cards || []).find((c) => c.id === activeId)
        : null

    const handleDragStart = (event: DragStartEvent) => {
        const { active } = event
        setActiveId(active.id as string)
        setActiveType(active.data.current?.type as 'list' | 'card')
    }

    const handleDragOver = (event: DragOverEvent) => {
        const { active, over } = event
        if (!over) return

        const activeId = active.id as string
        const overId = over.id as string

        if (activeId === overId) return

        const activeType = active.data.current?.type
        const overType = over.data.current?.type

        // Only handle card movements
        if (activeType !== 'card') return

        const activeListId = active.data.current?.listId
        let overListId = overType === 'list' ? overId : over.data.current?.listId

        if (!activeListId || !overListId) return
        if (activeListId === overListId) return

        // Move card to new list
        setLists((prev) => {
            const activeListIndex = prev.findIndex((l) => l.id === activeListId)
            const overListIndex = prev.findIndex((l) => l.id === overListId)

            if (activeListIndex === -1 || overListIndex === -1) return prev

            const newLists = [...prev]
            const activeList = { ...newLists[activeListIndex] }
            const overList = { ...newLists[overListIndex] }

            const cardIndex = activeList.cards?.findIndex((c) => c.id === activeId) ?? -1
            if (cardIndex === -1) return prev

            const [movedCard] = (activeList.cards || []).splice(cardIndex, 1)
            overList.cards = [...(overList.cards || []), movedCard]

            newLists[activeListIndex] = activeList
            newLists[overListIndex] = overList

            return newLists
        })
    }

    const handleDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event

        setActiveId(null)
        setActiveType(null)

        if (!over) return

        const activeId = active.id as string
        const overId = over.id as string

        if (activeId === overId) return

        const activeType = active.data.current?.type

        if (activeType === 'list') {
            // Reorder lists
            const oldIndex = lists.findIndex((l) => l.id === activeId)
            const newIndex = lists.findIndex((l) => l.id === overId)

            if (oldIndex !== newIndex) {
                const newLists = [...lists]
                const [removed] = newLists.splice(oldIndex, 1)
                newLists.splice(newIndex, 0, removed)
                setLists(newLists)

                await reorderLists(board.id, newLists.map((l) => l.id))
            }
        } else if (activeType === 'card') {
            // Find the card and its new position
            const listId = active.data.current?.listId || over.data.current?.listId
            const list = lists.find((l) => l.cards?.some((c) => c.id === activeId))

            if (list) {
                const cardIds = list.cards?.map((c) => c.id) || []
                await reorderCards(list.id, cardIds)
            }
        }
    }

    return (
        <div className="flex-1 overflow-hidden">
            <ScrollArea className="h-full">
                <div className="flex gap-3 p-4 h-full items-start">
                    <DndContext
                        sensors={sensors}
                        collisionDetection={closestCorners}
                        onDragStart={handleDragStart}
                        onDragOver={handleDragOver}
                        onDragEnd={handleDragEnd}
                    >
                        <SortableContext
                            items={lists.map((l) => l.id)}
                            strategy={horizontalListSortingStrategy}
                        >
                            {lists.map((list) => (
                                <List
                                    key={list.id}
                                    list={list}
                                    boardLabels={board.labels || []}
                                    boardMembers={board.members || []}
                                />
                            ))}
                        </SortableContext>

                        <DragOverlay>
                            {activeList && (
                                <div className="opacity-80">
                                    <List
                                        list={activeList}
                                        boardLabels={board.labels || []}
                                        boardMembers={board.members || []}
                                        isOverlay
                                    />
                                </div>
                            )}
                            {activeCard && (
                                <div className="opacity-80">
                                    <Card card={activeCard as any} isOverlay />
                                </div>
                            )}
                        </DragOverlay>
                    </DndContext>

                    <AddListButton boardId={board.id} />
                </div>
                <ScrollBar orientation="horizontal" />
            </ScrollArea>
        </div>
    )
}
