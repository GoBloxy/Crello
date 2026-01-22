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

        setLoading(true)
        const result = await createCard(listId, title.trim())
        setLoading(false)

        if (result?.error) {
            toast.error(result.error)
        } else {
            setTitle('')
            toast.success('Card created')
            if (result.data) {
                onAdd?.(result.data)
            }
            // Keep form open for adding more cards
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
                className="w-full mt-2 p-2 text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg flex items-center gap-1 transition-colors"
            >
                <Plus className="h-4 w-4" />
                <span>Add a card</span>
            </button>
        )
    }

    return (
        <div className="mt-2">
            <form onSubmit={handleSubmit}>
                <Textarea
                    ref={textareaRef}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Enter a title for this card..."
                    className="min-h-[60px] resize-none mb-2"
                    disabled={loading}
                />
                <div className="flex items-center gap-2">
                    <Button type="submit" size="sm" disabled={loading || !title.trim()}>
                        {loading ? 'Adding...' : 'Add card'}
                    </Button>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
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
