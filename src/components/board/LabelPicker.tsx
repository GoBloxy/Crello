'use client'

import { useState } from 'react'
import { Plus, Check, Tag } from 'lucide-react'
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover'
import { Button } from '@/components/ui/button'
import { addLabelToCard, removeLabelFromCard } from '@/lib/actions/cards'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import type { Label } from '@/types/database.types'

interface LabelPickerProps {
    cardId: string
    boardLabels: Label[]
    selectedLabelIds: string[]
    onUpdate: () => void
}

export function LabelPicker({ cardId, boardLabels, selectedLabelIds, onUpdate }: LabelPickerProps) {
    const [open, setOpen] = useState(false)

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

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button variant="ghost" size="sm" className="justify-start gap-2 h-9 px-2 w-full">
                    <Tag className="h-4 w-4" /> Labels
                </Button>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-60 p-3 space-y-3">
                <h4 className="text-sm font-semibold text-center text-slate-500">Labels</h4>
                <div className="space-y-1">
                    {boardLabels.map((label) => (
                        <button
                            key={label.id}
                            onClick={() => handleToggleLabel(label.id)}
                            className="flex items-center gap-2 w-full p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors group"
                        >
                            <div
                                className="h-8 flex-1 rounded text-white flex items-center px-3 font-medium text-sm text-left"
                                style={{ backgroundColor: label.color }}
                            >
                                {label.name}
                            </div>
                            {selectedLabelIds.includes(label.id) && (
                                <Check className="h-4 w-4 text-slate-500" />
                            )}
                        </button>
                    ))}
                </div>
                <Button variant="outline" size="sm" className="w-full text-xs h-8">
                    Create a new label
                </Button>
            </PopoverContent>
        </Popover>
    )
}
