'use client'

import { format } from 'date-fns'
import { Calendar as CalendarIcon, Clock } from 'lucide-react'
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { updateCard } from '@/lib/actions/cards'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

interface DueDatePickerProps {
    cardId: string
    dueDate: string | null
    onUpdate: () => void
}

export function DueDatePicker({ cardId, dueDate, onUpdate }: DueDatePickerProps) {
    const handleSelect = async (date: Date | undefined) => {
        const result = await updateCard(cardId, { due_date: date ? date.toISOString() : null })
        if (result.error) {
            toast.error(result.error)
        } else {
            onUpdate()
        }
    }

    return (
        <Popover>
            <PopoverTrigger asChild>
                <Button variant="ghost" size="sm" className="justify-start gap-2 h-9 px-2 w-full">
                    <Clock className="h-4 w-4" /> Dates
                </Button>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-auto p-0">
                <Calendar
                    mode="single"
                    selected={dueDate ? new Date(dueDate) : undefined}
                    onSelect={handleSelect}
                    initialFocus
                />
                <div className="p-3 border-t">
                    <Button
                        variant="ghost"
                        size="sm"
                        className="w-full text-red-600 hover:text-red-700 hover:bg-red-50"
                        onClick={() => handleSelect(undefined)}
                    >
                        Remove due date
                    </Button>
                </div>
            </PopoverContent>
        </Popover>
    )
}
