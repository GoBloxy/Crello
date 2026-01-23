'use client'

import { useState, useRef, useEffect } from 'react'
import { Plus, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { createCard } from '@/lib/actions/cards'
import { toast } from 'sonner'

interface AddCardButtonProps {
    listId: string
    onAdd?: (card: any) => void
}

export function AddCardButton({ listId, onAdd }: AddCardButtonProps) {
    const [isAdding, setIsAdding] = useState(false)
    const [title, setTitle] = useState('')
    const [loading, setLoading] = useState(false)
    const textareaRef = useRef<HTMLTextAreaElement>(null)

    useEffect(() => {
        if (isAdding && textareaRef.current) {
            textareaRef.current.focus()
        }
    }, [isAdding])

    const handleSubmit = async (e?: React.FormEvent) => {
        e?.preventDefault()
        if (!title.trim() || loading) return

        const cardTitle = title.trim()
        setTitle('') // Clear immediately for better UX
        setLoading(true)
        
        const result = await createCard(listId, cardTitle)
        setLoading(false)

        if (result?.error) {
            toast.error(result.error)
            setTitle(cardTitle) // Restore on error
        } else if (result.data) {
            onAdd?.(result.data)
            // Keep form open and focus for adding more cards
            textareaRef.current?.focus()
        }
    }

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            handleSubmit()
        }
        if (e.key === 'Escape') {
            setIsAdding(false)
            setTitle('')
        }
    }

    if (!isAdding) {
        return (
            <button
                onClick={() => setIsAdding(true)}
                className="w-full mt-1 py-1.5 px-2 text-sm text-slate-600 dark:text-slate-400 hover:bg-black/5 dark:hover:bg-white/10 rounded-lg flex items-center gap-1 transition-colors"
            >
                <Plus className="h-4 w-4" />
                <span>Add a card</span>
            </button>
        )
    }

    return (
        <div className="mt-1">
            <form onSubmit={handleSubmit}>
                <Textarea
                    ref={textareaRef}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Enter a title for this card..."
                    className="min-h-[54px] resize-none mb-1.5 bg-white dark:bg-slate-700 shadow-sm text-sm"
                    disabled={loading}
                />
                <div className="flex items-center gap-1">
                    <Button type="submit" size="sm" className="h-8" disabled={loading || !title.trim()}>
                        {loading ? 'Adding...' : 'Add card'}
                    </Button>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => {
                            setIsAdding(false)
                            setTitle('')
                        }}
                    >
                        <X className="h-4 w-4" />
                    </Button>
                </div>
            </form>
        </div>
    )
}
