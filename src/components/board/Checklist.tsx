'use client'

import { useState, useCallback } from 'react'
import { CheckSquare, Trash2, ChevronRight, ChevronDown, Plus } from 'lucide-react'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import {
    createChecklistItem,
    toggleChecklistItem,
    deleteChecklistItem,
    deleteChecklist,
    updateChecklist,
    createSubItem,
    toggleSubItem,
    deleteSubItem,
} from '@/lib/actions/cards'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { useAuth } from '@/components/providers'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import type { Checklist as ChecklistType, ChecklistItem } from '@/types/database.types'

interface ChecklistProps {
    checklist: ChecklistType & { items: ChecklistItem[] }
    onUpdate: () => void
}

export function Checklist({ checklist, onUpdate }: ChecklistProps) {
    const { user } = useAuth()
    const [newItemText, setNewItemText] = useState('')
    const [isAdding, setIsAdding] = useState(false)
    const [isEditingTitle, setIsEditingTitle] = useState(false)
    const [title, setTitle] = useState(checklist.title)
    const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set())
    
    // Local state for immediate checkbox feedback (no flicker)
    const [localCompletions, setLocalCompletions] = useState<Record<string, boolean>>({})

    // Check if current user has completed this item
    const isItemCheckedByMe = useCallback((item: any) => {
        // Use local state if we have it (optimistic)
        if (item.id in localCompletions) {
            return localCompletions[item.id]
        }
        // Otherwise use server data
        return item.completions?.some((c: any) => (c.user_id === user?.id || c.user?.id === user?.id))
    }, [user?.id, localCompletions])

    const isSubItemCheckedByMe = useCallback((subItem: any) => {
        if (subItem.id in localCompletions) {
            return localCompletions[subItem.id]
        }
        return subItem.completions?.some((c: any) => (c.user_id === user?.id || c.user?.id === user?.id))
    }, [user?.id, localCompletions])

    // Calculate progress
    const items = checklist.items || []
    const allSubItems = items.flatMap((i: any) => i.sub_items || [])
    const totalCount = items.length + allSubItems.length
    const myCompletedCount = 
        items.filter(isItemCheckedByMe).length +
        allSubItems.filter(isSubItemCheckedByMe).length
    const myProgress = totalCount > 0 ? (myCompletedCount / totalCount) * 100 : 0

    const handleTitleSave = async () => {
        if (title.trim() && title !== checklist.title) {
            const result = await updateChecklist(checklist.id, { title: title.trim() })
            if (result?.error) {
                toast.error(result.error)
                setTitle(checklist.title)
            } else {
                onUpdate()
            }
        } else {
            setTitle(checklist.title)
        }
        setIsEditingTitle(false)
    }

    const handleAddItem = async () => {
        if (!newItemText.trim()) return
        const text = newItemText.trim()
        setNewItemText('')
        
        const result = await createChecklistItem(checklist.id, text)
        if (result.error) {
            toast.error(result.error)
        } else {
            onUpdate()
        }
    }

    const handleToggleItem = async (itemId: string, checked: boolean) => {
        // Optimistic update - set local state immediately
        setLocalCompletions(prev => ({ ...prev, [itemId]: checked }))
        
        // Server sync in background - don't call onUpdate to avoid flicker
        const result = await toggleChecklistItem(itemId, checked)
        if (result.error) {
            toast.error(result.error)
            // Revert on error
            setLocalCompletions(prev => {
                const next = { ...prev }
                delete next[itemId]
                return next
            })
        }
        // Don't call onUpdate() - let the local state persist until manual refresh
    }

    const handleDeleteItem = async (itemId: string) => {
        const result = await deleteChecklistItem(itemId)
        if (result.error) {
            toast.error(result.error)
        } else {
            onUpdate()
        }
    }

    const handleDeleteChecklist = async () => {
        const result = await deleteChecklist(checklist.id)
        if (result.error) {
            toast.error(result.error)
        } else {
            onUpdate()
        }
    }

    const toggleExpand = (itemId: string) => {
        setExpandedItems(prev => {
            const next = new Set(prev)
            if (next.has(itemId)) {
                next.delete(itemId)
            } else {
                next.add(itemId)
            }
            return next
        })
    }

    const handleToggleSubItem = async (subItemId: string, checked: boolean) => {
        // Optimistic update
        setLocalCompletions(prev => ({ ...prev, [subItemId]: checked }))
        
        const result = await toggleSubItem(subItemId, checked)
        if (result.error) {
            toast.error(result.error)
            setLocalCompletions(prev => {
                const next = { ...prev }
                delete next[subItemId]
                return next
            })
        }
    }

    const handleDeleteSubItem = async (subItemId: string) => {
        const result = await deleteSubItem(subItemId)
        if (result.error) {
            toast.error(result.error)
        } else {
            onUpdate()
        }
    }

    const handleAddSubItem = async (parentItemId: string, text: string) => {
        const result = await createSubItem(parentItemId, text)
        if (result.error) {
            toast.error(result.error)
        } else {
            onUpdate()
        }
    }

    return (
        <div className="space-y-2">
            {/* Header - Trello style */}
            <div className="flex items-center gap-3">
                <CheckSquare className="h-4 w-4 text-muted-foreground shrink-0" />
                <div className="flex-1 flex items-center justify-between">
                    {isEditingTitle ? (
                        <Input
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            onBlur={handleTitleSave}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') handleTitleSave()
                                if (e.key === 'Escape') {
                                    setTitle(checklist.title)
                                    setIsEditingTitle(false)
                                }
                            }}
                            className="h-7 text-sm font-medium max-w-[200px]"
                            autoFocus
                        />
                    ) : (
                        <span 
                            onClick={() => setIsEditingTitle(true)}
                            className="font-medium text-sm cursor-pointer hover:text-primary"
                        >
                            {checklist.title}
                        </span>
                    )}
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleDeleteChecklist}
                        className="h-7 text-xs text-muted-foreground hover:text-destructive"
                    >
                        Delete
                    </Button>
                </div>
            </div>

            {/* Progress Bar - Trello style */}
            <div className="flex items-center gap-2 ml-7">
                <span className="text-[11px] text-muted-foreground w-7">{Math.round(myProgress)}%</span>
                <Progress value={myProgress} className="h-1.5 flex-1 bg-muted" />
            </div>

            {/* Checklist Items - Trello style */}
            <div className="ml-7 space-y-0">
                {items.sort((a, b) => a.position - b.position).map((item: any) => (
                    <ChecklistItemComponent
                        key={item.id}
                        item={item}
                        isExpanded={expandedItems.has(item.id)}
                        isChecked={isItemCheckedByMe(item)}
                        isSubItemCheckedByMe={isSubItemCheckedByMe}
                        onToggle={(checked) => handleToggleItem(item.id, checked)}
                        onDelete={() => handleDeleteItem(item.id)}
                        onToggleExpand={() => toggleExpand(item.id)}
                        onToggleSubItem={handleToggleSubItem}
                        onDeleteSubItem={handleDeleteSubItem}
                        onAddSubItem={handleAddSubItem}
                    />
                ))}
            </div>

            {/* Add Item - Trello style */}
            {isAdding ? (
                <div className="ml-7 space-y-2">
                    <Input
                        value={newItemText}
                        onChange={(e) => setNewItemText(e.target.value)}
                        placeholder="Add an item"
                        autoFocus
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') handleAddItem()
                            if (e.key === 'Escape') {
                                setIsAdding(false)
                                setNewItemText('')
                            }
                        }}
                        className="h-8 text-sm"
                    />
                    <div className="flex gap-2">
                        <Button size="sm" className="h-7 text-xs" onClick={handleAddItem}>Add</Button>
                        <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => {
                            setIsAdding(false)
                            setNewItemText('')
                        }}>
                            Cancel
                        </Button>
                    </div>
                </div>
            ) : (
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsAdding(true)}
                    className="ml-7 h-7 text-xs text-muted-foreground hover:text-foreground"
                >
                    Add an item
                </Button>
            )}
        </div>
    )
}

function ChecklistItemComponent({
    item, isExpanded, isChecked, isSubItemCheckedByMe,
    onToggle, onDelete, onToggleExpand,
    onToggleSubItem, onDeleteSubItem, onAddSubItem
}: {
    item: any
    isExpanded: boolean
    isChecked: boolean
    isSubItemCheckedByMe: (sub: any) => boolean
    onToggle: (checked: boolean) => void
    onDelete: () => void
    onToggleExpand: () => void
    onToggleSubItem: (id: string, checked: boolean) => void
    onDeleteSubItem: (id: string) => void
    onAddSubItem: (parentId: string, text: string) => void
}) {
    const [isAddingSub, setIsAddingSub] = useState(false)
    const [subItemText, setSubItemText] = useState('')
    const [isHovered, setIsHovered] = useState(false)

    const subItems = item.sub_items || []
    const hasSubItems = subItems.length > 0

    const handleAddSub = () => {
        if (subItemText.trim()) {
            onAddSubItem(item.id, subItemText.trim())
            setSubItemText('')
            setIsAddingSub(false)
        }
    }

    return (
        <div 
            className="group"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            {/* Main Item Row - Trello style */}
            <div className={cn(
                "flex items-start gap-2 py-1.5 px-2 -mx-2 rounded-sm",
                isHovered && "bg-muted/50"
            )}>
                <Checkbox
                    checked={isChecked}
                    onCheckedChange={(checked) => onToggle(!!checked)}
                    className="mt-0.5 rounded-sm"
                />
                <div className="flex-1 min-w-0">
                    <span className={cn(
                        "text-sm leading-tight",
                        isChecked && "line-through text-muted-foreground"
                    )}>
                        {item.text}
                    </span>
                    
                    {/* Completion badges */}
                    {item.completions && item.completions.length > 0 && (
                        <div className="flex gap-1 mt-1">
                            {item.completions.slice(0, 3).map((c: any) => (
                                <Avatar key={c.user_id || c.user?.id} className="h-4 w-4">
                                    <AvatarImage src={c.user?.avatar_url} />
                                    <AvatarFallback className="text-[6px] bg-green-500 text-white">
                                        ✓
                                    </AvatarFallback>
                                </Avatar>
                            ))}
                        </div>
                    )}
                </div>
                
                {/* Item actions */}
                <div className={cn(
                    "flex items-center gap-0.5 transition-opacity",
                    isHovered ? "opacity-100" : "opacity-0"
                )}>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setIsAddingSub(true)}
                        className="h-6 w-6 text-muted-foreground hover:text-primary"
                        title="Add sub-item"
                    >
                        <Plus className="h-3 w-3" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={onDelete}
                        className="h-6 w-6 text-muted-foreground hover:text-destructive"
                    >
                        <Trash2 className="h-3 w-3" />
                    </Button>
                </div>
            </div>

            {/* Sub-items */}
            {(hasSubItems || isAddingSub) && (
                <div className="ml-6 border-l-2 border-muted pl-3">
                    {hasSubItems && (
                        <button
                            onClick={onToggleExpand}
                            className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground py-1"
                        >
                            {isExpanded ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
                            {subItems.length} sub-item{subItems.length !== 1 ? 's' : ''}
                        </button>
                    )}

                    {isExpanded && subItems.sort((a: any, b: any) => a.position - b.position).map((sub: any) => {
                        const subChecked = isSubItemCheckedByMe(sub)
                        return (
                            <div key={sub.id} className="flex items-center gap-2 py-1 group/sub">
                                <Checkbox
                                    checked={subChecked}
                                    onCheckedChange={(checked) => onToggleSubItem(sub.id, !!checked)}
                                    className="h-3.5 w-3.5 rounded-sm"
                                />
                                <span className={cn(
                                    "text-xs flex-1",
                                    subChecked && "line-through text-muted-foreground"
                                )}>
                                    {sub.text}
                                </span>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => onDeleteSubItem(sub.id)}
                                    className="h-5 w-5 opacity-0 group-hover/sub:opacity-100 text-muted-foreground hover:text-destructive"
                                >
                                    <Trash2 className="h-2.5 w-2.5" />
                                </Button>
                            </div>
                        )
                    })}

                    {isAddingSub && (
                        <div className="flex gap-2 py-1">
                            <Input
                                value={subItemText}
                                onChange={(e) => setSubItemText(e.target.value)}
                                placeholder="Add sub-item..."
                                className="h-6 text-xs flex-1"
                                autoFocus
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') handleAddSub()
                                    if (e.key === 'Escape') {
                                        setIsAddingSub(false)
                                        setSubItemText('')
                                    }
                                }}
                            />
                            <Button size="sm" className="h-6 px-2 text-[10px]" onClick={handleAddSub}>Add</Button>
                            <Button variant="ghost" size="sm" className="h-6 px-2 text-[10px]" onClick={() => {
                                setIsAddingSub(false)
                                setSubItemText('')
                            }}>×</Button>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}
