'use client'

import { useState } from 'react'
import { CheckSquare, Trash2, Plus, X } from 'lucide-react'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import {
    createChecklistItem,
    toggleChecklistItem,
    deleteChecklistItem,
    deleteChecklist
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

    const isItemCheckedByMe = (item: any) =>
        item.completions?.some((c: any) => (c.user_id === user?.id || c.user?.id === user?.id))

    const completedCountByMe = checklist.items.filter(isItemCheckedByMe).length
    const totalCount = checklist.items.length
    const progress = totalCount > 0 ? (completedCountByMe / totalCount) * 100 : 0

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
        if (confirm('Delete checklist?')) {
            const result = await deleteChecklist(checklist.id)
            if (result.error) {
                toast.error(result.error)
            } else {
                onUpdate()
            }
        }
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between group">
                <div className="flex items-center gap-3">
                    <CheckSquare className="h-5 w-5 text-slate-500" />
                    <h3 className="font-semibold text-slate-800 dark:text-slate-100">{checklist.title}</h3>
                </div>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleDeleteChecklist}
                    className="opacity-0 group-hover:opacity-100 transition-opacity"
                >
                    Delete
                </Button>
            </div>

            <div className="flex items-center gap-3">
                <span className="text-xs text-slate-500 w-8 text-right font-medium">{Math.round(progress)}%</span>
                <Progress value={progress} className="h-2 flex-1" />
            </div>

            <div className="space-y-1">
                {checklist.items.sort((a, b) => a.position - b.position).map((item: any) => (
                    <div key={item.id} className="flex items-center gap-3 group py-1">
                        <Checkbox
                            checked={isItemCheckedByMe(item)}
                            onCheckedChange={(checked) => handleToggleItem(item.id, !!checked)}
                            className="mt-0.5"
                        />
                        <div className="flex-1 flex items-center justify-between gap-4">
                            <span className={cn(
                                "text-sm",
                                isItemCheckedByMe(item) && "line-through text-slate-500"
                            )}>
                                {item.text}
                            </span>

                            {/* Member Progress Avatars */}
                            <div className="flex -space-x-1.5 overflow-hidden p-0.5">
                                <TooltipProvider>
                                    {item.completions?.map((completion: any) => (
                                        <Tooltip key={completion.user_id || completion.user?.id}>
                                            <TooltipTrigger asChild>
                                                <Avatar className="h-5 w-5 border border-white dark:border-slate-800 ring-1 ring-slate-200 dark:ring-slate-700">
                                                    <AvatarImage src={completion.user?.avatar_url} />
                                                    <AvatarFallback className="text-[8px] bg-slate-200 dark:bg-slate-700">
                                                        {completion.user?.full_name?.[0] || '?'}
                                                    </AvatarFallback>
                                                </Avatar>
                                            </TooltipTrigger>
                                            <TooltipContent side="top" className="text-[10px] px-2 py-1">
                                                {completion.user?.full_name} completed this
                                            </TooltipContent>
                                        </Tooltip>
                                    ))}
                                </TooltipProvider>
                            </div>
                        </div>
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteItem(item.id)}
                            className="h-8 w-8 opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-500 transition-all"
                        >
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    </div>
                ))}
            </div>

            {isAdding ? (
                <div className="pl-8 space-y-2">
                    <Input
                        value={newItemText}
                        onChange={(e) => setNewItemText(e.target.value)}
                        placeholder="Add an item"
                        autoFocus
                        onKeyDown={(e) => e.key === 'Enter' && handleAddItem()}
                    />
                    <div className="flex items-center gap-2">
                        <Button size="sm" onClick={handleAddItem}>Add</Button>
                        <Button variant="ghost" size="sm" onClick={() => setIsAdding(false)}>Cancel</Button>
                    </div>
                </div>
            ) : (
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsAdding(true)}
                    className="ml-8 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
                >
                    Add an item
                </Button>
            )}
        </div>
    )
}
