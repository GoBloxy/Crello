'use client'

import { useState } from 'react'
import { CheckSquare, Trash2, Plus, CornerDownRight, ChevronRight, ChevronDown } from 'lucide-react'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import {
    createChecklistItem,
    toggleChecklistItem,
    deleteChecklistItem,
    deleteChecklist,
    createSubItem,
    toggleSubItem,
    deleteSubItem,
    updateSubItem
} from '@/lib/actions/cards'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { useAuth } from '@/components/providers'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip'
import type { Checklist as ChecklistType, ChecklistItem } from '@/types/database.types'

interface ChecklistProps {
    checklist: ChecklistType & { items: ChecklistItem[] }
    onUpdate: () => void
}

export function Checklist({ checklist, onUpdate }: ChecklistProps) {
    const { user } = useAuth()
    const [newItemText, setNewItemText] = useState('')
    const [isAdding, setIsAdding] = useState(false)
    const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set())

    // Check if current user has completed this item
    const isItemCheckedByMe = (item: any) =>
        item.completions?.some((c: any) => (c.user_id === user?.id || c.user?.id === user?.id))

    const isSubItemCheckedByMe = (subItem: any) =>
        subItem.completions?.some((c: any) => (c.user_id === user?.id || c.user?.id === user?.id))

    // Calculate MY progress (not global)
    // Progress includes both main items and sub-items
    const allItems = checklist.items || []
    const allSubItems = allItems.flatMap((i: any) => i.sub_items || [])

    const totalCount = allItems.length + allSubItems.length
    const myCompletedCount =
        allItems.filter(isItemCheckedByMe).length +
        allSubItems.filter(isSubItemCheckedByMe).length

    const myProgress = totalCount > 0 ? (myCompletedCount / totalCount) * 100 : 0

    const handleAddItem = async () => {
        if (!newItemText.trim()) return
        const result = await createChecklistItem(checklist.id, newItemText.trim())
        if (result.error) {
            toast.error(result.error)
        } else {
            setNewItemText('')
            setIsAdding(false)
            onUpdate()
        }
    }

    const handleToggleItem = async (itemId: string, checked: boolean) => {
        const result = await toggleChecklistItem(itemId, checked)
        if (result.error) {
            toast.error(result.error)
        } else {
            onUpdate()
        }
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
        if (confirm('Delete this checklist?')) {
            const result = await deleteChecklist(checklist.id)
            if (result.error) {
                toast.error(result.error)
            } else {
                onUpdate()
            }
        }
    }

    const toggleExpand = (itemId: string) => {
        const newExpanded = new Set(expandedItems)
        if (newExpanded.has(itemId)) {
            newExpanded.delete(itemId)
        } else {
            newExpanded.add(itemId)
        }
        setExpandedItems(newExpanded)
    }

    return (
        <div className="space-y-3">
            {/* Header */}
            <div className="flex items-center justify-between group">
                <div className="flex items-center gap-2">
                    <CheckSquare className="h-5 w-5 text-slate-500" />
                    <h3 className="font-medium text-slate-800 dark:text-slate-100">{checklist.title}</h3>
                </div>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleDeleteChecklist}
                    className="opacity-0 group-hover:opacity-100 text-xs text-red-500 hover:text-red-600 hover:bg-red-50"
                >
                    Delete checklist
                </Button>
            </div>

            {/* Progress Bar - Shows YOUR progress including subtasks */}
            <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500 w-8">{Math.round(myProgress)}%</span>
                <Progress value={myProgress} className="h-2 flex-1" />
            </div>

            {/* Checklist Items */}
            <div className="space-y-1">
                {checklist.items.sort((a, b) => a.position - b.position).map((item: any) => (
                    <ChecklistItem
                        key={item.id}
                        item={item}
                        isExpanded={expandedItems.has(item.id)}
                        onToggleExpand={() => toggleExpand(item.id)}
                        onUpdate={onUpdate}
                        isItemCheckedByMe={isItemCheckedByMe}
                        isSubItemCheckedByMe={isSubItemCheckedByMe}
                        onToggle={handleToggleItem}
                        onDelete={handleDeleteItem}
                    />
                ))}
            </div>

            {/* Add Item */}
            {isAdding ? (
                <div className="pl-6 space-y-2 mt-2">
                    <Input
                        value={newItemText}
                        onChange={(e) => setNewItemText(e.target.value)}
                        placeholder="Add an item"
                        autoFocus
                        onKeyDown={(e) => e.key === 'Enter' && handleAddItem()}
                    />
                    <div className="flex gap-2">
                        <Button size="sm" onClick={handleAddItem}>Add</Button>
                        <Button variant="ghost" size="sm" onClick={() => setIsAdding(false)}>Cancel</Button>
                    </div>
                </div>
            ) : (
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsAdding(true)}
                    className="ml-6 text-slate-500 mt-2"
                >
                    Add an item
                </Button>
            )}
        </div>
    )
}

function ChecklistItem({
    item, isExpanded, onToggleExpand, onUpdate,
    isItemCheckedByMe, isSubItemCheckedByMe, onToggle, onDelete
}: any) {
    const [isAddingSub, setIsAddingSub] = useState(false)
    const [subItemText, setSubItemText] = useState('')

    const handleAddSubItem = async () => {
        if (!subItemText.trim()) return
        const result = await createSubItem(item.id, subItemText.trim())
        if (result.error) {
            toast.error(result.error)
        } else {
            setSubItemText('')
            setIsAddingSub(false)
            if (!isExpanded) onToggleExpand()
            onUpdate()
        }
    }

    const handleToggleSubItem = async (subItemId: string, checked: boolean) => {
        const result = await toggleSubItem(subItemId, checked)
        if (result.error) {
            toast.error(result.error)
        } else {
            onUpdate()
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

    const subItems = item.sub_items || []
    const hasSubItems = subItems.length > 0

    return (
        <div className="group/item">
            <div className="flex items-start gap-2 py-1.5 px-2 -mx-2 rounded hover:bg-slate-100 dark:hover:bg-slate-800">
                <Checkbox
                    checked={isItemCheckedByMe(item)}
                    onCheckedChange={(checked) => onToggle(item.id, !!checked)}
                    className="mt-0.5"
                />
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                        <span className={cn(
                            "text-sm break-words flex-1",
                            isItemCheckedByMe(item) && "line-through text-slate-400"
                        )}>
                            {item.text}
                        </span>

                        {/* Avatar stack for completions */}
                        {item.completions && item.completions.length > 0 && (
                            <TooltipProvider>
                                <div className="flex -space-x-1 shrink-0">
                                    {item.completions.map((c: any) => (
                                        <Tooltip key={c.user_id || c.user?.id}>
                                            <TooltipTrigger asChild>
                                                <Avatar className="h-5 w-5 border border-white dark:border-slate-800 ring-1 ring-white dark:ring-slate-900">
                                                    <AvatarImage src={c.user?.avatar_url} />
                                                    <AvatarFallback className="text-[8px] bg-green-500 text-white">
                                                        {c.user?.full_name?.[0] || '✓'}
                                                    </AvatarFallback>
                                                </Avatar>
                                            </TooltipTrigger>
                                            <TooltipContent side="top" className="text-xs">
                                                {c.user?.full_name}
                                            </TooltipContent>
                                        </Tooltip>
                                    ))}
                                </div>
                            </TooltipProvider>
                        )}

                        <div className="flex items-center opacity-0 group-hover/item:opacity-100 transition-opacity">
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setIsAddingSub(true)}
                                className="h-6 w-6 text-slate-400 hover:text-blue-500"
                                title="Add sub-item"
                            >
                                <CornerDownRight className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => onDelete(item.id)}
                                className="h-6 w-6 text-slate-400 hover:text-red-500"
                            >
                                <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                        </div>
                    </div>

                    {/* Sub-items area */}
                    {(hasSubItems || isAddingSub) && (
                        <div className="mt-2 ml-1">
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={onToggleExpand}
                                className="h-6 px-1 text-xs text-slate-500 flex items-center gap-1 mb-1"
                            >
                                {isExpanded ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
                                {subItems.length} sub-item{subItems.length !== 1 ? 's' : ''}
                            </Button>

                            {isExpanded && (
                                <div className="space-y-1 ml-2 pl-2 border-l-2 border-slate-200 dark:border-slate-700">
                                    {subItems.sort((a: any, b: any) => a.position - b.position).map((sub: any) => (
                                        <div key={sub.id} className="flex items-center gap-2 group/sub py-1">
                                            <Checkbox
                                                checked={isSubItemCheckedByMe(sub)}
                                                onCheckedChange={(checked) => handleToggleSubItem(sub.id, !!checked)}
                                                className="h-3.5 w-3.5"
                                            />
                                            <span className={cn(
                                                "text-xs flex-1",
                                                isSubItemCheckedByMe(sub) && "line-through text-slate-400"
                                            )}>
                                                {sub.text}
                                            </span>

                                            {/* Sub-item completions */}
                                            {sub.completions && sub.completions.length > 0 && (
                                                <div className="flex -space-x-1 shrink-0 scale-75">
                                                    {sub.completions.map((c: any) => (
                                                        <Avatar key={c.user_id} className="h-5 w-5 border border-white dark:border-slate-800">
                                                            <AvatarImage src={c.user?.avatar_url} />
                                                            <AvatarFallback className="bg-green-500 text-white text-[8px]">
                                                                {c.user?.full_name?.[0] || '✓'}
                                                            </AvatarFallback>
                                                        </Avatar>
                                                    ))}
                                                </div>
                                            )}

                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => handleDeleteSubItem(sub.id)}
                                                className="h-5 w-5 opacity-0 group-hover/sub:opacity-100 text-slate-400 hover:text-red-500"
                                            >
                                                <Trash2 className="h-3 w-3" />
                                            </Button>
                                        </div>
                                    ))}

                                    {isAddingSub && (
                                        <div className="flex gap-2 mt-2">
                                            <Input
                                                value={subItemText}
                                                onChange={(e) => setSubItemText(e.target.value)}
                                                placeholder="Sub-item..."
                                                className="h-7 text-xs"
                                                autoFocus
                                                onKeyDown={(e) => e.key === 'Enter' && handleAddSubItem()}
                                            />
                                            <Button size="sm" className="h-7 px-2 text-xs" onClick={handleAddSubItem}>Add</Button>
                                            <Button variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={() => setIsAddingSub(false)}>X</Button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
