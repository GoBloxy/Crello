'use client'

import { useState, useRef, useEffect } from 'react'
import { Plus, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { createList } from '@/lib/actions/lists'
import { toast } from 'sonner'

interface AddListButtonProps {
    boardId: string
    onRefresh?: () => void
}

export function AddListButton({ boardId, onRefresh }: AddListButtonProps) {
    const [isAdding, setIsAdding] = useState(false)
    const [title, setTitle] = useState('')
    const [loading, setLoading] = useState(false)
    const inputRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
        if (isAdding && inputRef.current) {
            inputRef.current.focus()
        }
    }, [isAdding])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!title.trim() || loading) return

        setLoading(true)
        const result = await createList(boardId, title.trim())
        setLoading(false)

        if (result?.error) {
            toast.error(result.error)
        } else {
            setTitle('')
            toast.success('List created')
            onRefresh?.()
            // Keep form open for adding more lists
            inputRef.current?.focus()
        }
    }

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Escape') {
            setIsAdding(false)
            setTitle('')
        }
    }

    if (!isAdding) {
        return (
            <button
                onClick={() => setIsAdding(true)}
                className="w-72 shrink-0 h-12 bg-white/20 hover:bg-white/30 rounded-xl flex items-center justify-center gap-2 text-white transition-colors"
            >
                <Plus className="h-4 w-4" />
                <span>Add another list</span>
            </button>
        )
    }

    return (
        <div className="w-72 shrink-0 bg-slate-100 dark:bg-slate-800 rounded-xl p-2">
            <form onSubmit={handleSubmit}>
                <Input
                    ref={inputRef}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Enter list title..."
                    className="mb-2"
                    disabled={loading}
                />
                <div className="flex items-center gap-2">
                    <Button type="submit" size="sm" disabled={loading || !title.trim()}>
                        {loading ? 'Adding...' : 'Add list'}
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
