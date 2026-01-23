'use client'

import { useState } from 'react'
import { Check, Tag, Pencil, Trash2, X, ChevronLeft } from 'lucide-react'
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { addLabelToCard, removeLabelFromCard, createLabel, updateLabel, deleteLabel } from '@/lib/actions/cards'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import type { Label } from '@/types/database.types'

const LABEL_COLORS = [
    '#61bd4f', '#f2d600', '#ff9f1a', '#eb5a46', '#c377e0',
    '#0079bf', '#00c2e0', '#51e898', '#ff78cb', '#344563',
]

interface LabelPickerProps {
    cardId: string
    boardId: string
    boardLabels: Label[]
    selectedLabelIds: string[]
    onUpdate: () => void
    onLabelsChange?: () => void
}

type ViewState = 'list' | 'create' | 'edit'

export function LabelPicker({ cardId, boardId, boardLabels, selectedLabelIds, onUpdate, onLabelsChange }: LabelPickerProps) {
    const [open, setOpen] = useState(false)
    const [view, setView] = useState<ViewState>('list')
    const [editingLabel, setEditingLabel] = useState<Label | null>(null)
    const [newLabelName, setNewLabelName] = useState('')
    const [selectedColor, setSelectedColor] = useState(LABEL_COLORS[0])
    const [isLoading, setIsLoading] = useState(false)

    const handleToggleLabel = async (labelId: string) => {
        const isSelected = selectedLabelIds.includes(labelId)

        if (isSelected) {
            const result = await removeLabelFromCard(cardId, labelId)
            if (result.error) toast.error(result.error)
        } else {
            const result = await addLabelToCard(cardId, labelId)
            if (result.error) toast.error(result.error)
        }

        onUpdate()
    }

    const handleCreateLabel = async () => {
        if (!newLabelName.trim()) {
            toast.error('Please enter a label name')
            return
        }
        setIsLoading(true)
        const result = await createLabel(boardId, newLabelName.trim(), selectedColor)
        setIsLoading(false)
        
        if (result.error) {
            toast.error(result.error)
            return
        }
        
        toast.success('Label created')
        setNewLabelName('')
        setSelectedColor(LABEL_COLORS[0])
        setView('list')
        onLabelsChange?.()
    }

    const handleUpdateLabel = async () => {
        if (!editingLabel || !newLabelName.trim()) return
        setIsLoading(true)
        const result = await updateLabel(editingLabel.id, { name: newLabelName.trim(), color: selectedColor })
        setIsLoading(false)
        
        if (result.error) {
            toast.error(result.error)
            return
        }
        
        toast.success('Label updated')
        setEditingLabel(null)
        setNewLabelName('')
        setView('list')
        onLabelsChange?.()
    }

    const handleDeleteLabel = async () => {
        if (!editingLabel) return
        setIsLoading(true)
        const result = await deleteLabel(editingLabel.id)
        setIsLoading(false)
        
        if (result.error) {
            toast.error(result.error)
            return
        }
        
        toast.success('Label deleted')
        setEditingLabel(null)
        setNewLabelName('')
        setView('list')
        onLabelsChange?.()
    }

    const startEdit = (label: Label, e: React.MouseEvent) => {
        e.stopPropagation()
        setEditingLabel(label)
        setNewLabelName(label.name || '')
        setSelectedColor(label.color)
        setView('edit')
    }

    const startCreate = () => {
        setEditingLabel(null)
        setNewLabelName('')
        setSelectedColor(LABEL_COLORS[0])
        setView('create')
    }

    const goBack = () => {
        setView('list')
        setEditingLabel(null)
        setNewLabelName('')
    }

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button variant="ghost" size="sm" className="justify-start gap-2 h-9 px-2 w-full">
                    <Tag className="h-4 w-4" /> Labels
                </Button>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-72 p-0">
                {view === 'list' && (
                    <div className="p-3 space-y-3">
                        <h4 className="text-sm font-semibold text-center text-slate-500">Labels</h4>
                        <div className="space-y-1">
                            {boardLabels.map((label) => (
                                <div
                                    key={label.id}
                                    className="flex items-center gap-2 p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors group"
                                >
                                    <button
                                        onClick={() => handleToggleLabel(label.id)}
                                        className="h-8 flex-1 rounded text-white flex items-center justify-between px-3 font-medium text-sm"
                                        style={{ backgroundColor: label.color }}
                                    >
                                        <span>{label.name}</span>
                                        {selectedLabelIds.includes(label.id) && (
                                            <Check className="h-4 w-4" />
                                        )}
                                    </button>
                                    <button
                                        onClick={(e) => startEdit(label, e)}
                                        className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                        <Pencil className="h-3.5 w-3.5 text-slate-500" />
                                    </button>
                                </div>
                            ))}
                        </div>
                        <Button 
                            variant="secondary" 
                            size="sm" 
                            className="w-full text-xs h-8"
                            onClick={startCreate}
                        >
                            Create a new label
                        </Button>
                    </div>
                )}

                {(view === 'create' || view === 'edit') && (
                    <div className="p-3 space-y-3">
                        <div className="flex items-center justify-between">
                            <button onClick={goBack} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded">
                                <ChevronLeft className="h-4 w-4" />
                            </button>
                            <h4 className="text-sm font-semibold text-slate-500">
                                {view === 'create' ? 'Create label' : 'Edit label'}
                            </h4>
                            <div className="w-6" />
                        </div>

                        {/* Preview */}
                        <div
                            className="h-10 rounded flex items-center px-3 text-white font-medium"
                            style={{ backgroundColor: selectedColor }}
                        >
                            {newLabelName || 'Label preview'}
                        </div>

                        {/* Name input */}
                        <div className="space-y-1">
                            <label className="text-xs font-semibold text-slate-500">Title</label>
                            <Input
                                value={newLabelName}
                                onChange={(e) => setNewLabelName(e.target.value)}
                                placeholder="Enter label name..."
                                className="h-8 text-sm"
                                autoFocus
                            />
                        </div>

                        {/* Color picker */}
                        <div className="space-y-1">
                            <label className="text-xs font-semibold text-slate-500">Select a color</label>
                            <div className="grid grid-cols-5 gap-2">
                                {LABEL_COLORS.map((color) => (
                                    <button
                                        key={color}
                                        onClick={() => setSelectedColor(color)}
                                        className={cn(
                                            "h-8 rounded transition-all",
                                            selectedColor === color && "ring-2 ring-offset-2 ring-blue-500"
                                        )}
                                        style={{ backgroundColor: color }}
                                    />
                                ))}
                            </div>
                        </div>

                        {/* Action buttons */}
                        <div className="flex items-center gap-2 pt-2">
                            <Button
                                size="sm"
                                className="flex-1"
                                onClick={view === 'create' ? handleCreateLabel : handleUpdateLabel}
                                disabled={isLoading}
                            >
                                {isLoading ? 'Saving...' : view === 'create' ? 'Create' : 'Save'}
                            </Button>
                            {view === 'edit' && (
                                <Button
                                    size="sm"
                                    variant="destructive"
                                    onClick={handleDeleteLabel}
                                    disabled={isLoading}
                                >
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            )}
                        </div>
                    </div>
                )}
            </PopoverContent>
        </Popover>
    )
}
