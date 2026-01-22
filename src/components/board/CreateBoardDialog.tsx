'use client'

import { useState } from 'react'
import { createBoard } from '@/lib/actions/boards'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog'
import { Plus, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

const BACKGROUND_OPTIONS = [
    { color: '#0079bf', name: 'Blue' },
    { color: '#d29034', name: 'Orange' },
    { color: '#519839', name: 'Green' },
    { color: '#b04632', name: 'Red' },
    { color: '#89609e', name: 'Purple' },
    { color: '#cd5a91', name: 'Pink' },
    { color: '#4bbf6b', name: 'Light Green' },
    { color: '#00aecc', name: 'Cyan' },
    { color: '#838c91', name: 'Grey' },
]

const GRADIENT_OPTIONS = [
    { gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', name: 'Purple Blue' },
    { gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', name: 'Pink' },
    { gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', name: 'Sky' },
    { gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)', name: 'Mint' },
    { gradient: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)', name: 'Sunset' },
    { gradient: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)', name: 'Pastel' },
]

interface CreateBoardDialogProps {
    isCard?: boolean
    variant?: 'default' | 'card' | 'navbar'
}

export function CreateBoardDialog({ isCard = false, variant = 'default' }: CreateBoardDialogProps) {
    const [open, setOpen] = useState(false)
    const [loading, setLoading] = useState(false)
    const [selectedBackground, setSelectedBackground] = useState(BACKGROUND_OPTIONS[0].color)

    async function handleSubmit(formData: FormData) {
        setLoading(true)
        formData.append('background', selectedBackground)

        try {
            const result = await createBoard(formData)
            if (result?.error) {
                toast.error(result.error)
            } else {
                setOpen(false)
            }
        } catch (error) {
            // Redirect happens on success
        } finally {
            setLoading(false)
        }
    }

    let triggerButton
    if (variant === 'card' || isCard) {
        triggerButton = (
            <div className="h-24 rounded-lg bg-slate-200 dark:bg-slate-700 flex items-center justify-center cursor-pointer hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors">
                <span className="text-slate-600 dark:text-slate-300 font-medium">
                    Create new board
                </span>
            </div>
        )
    } else if (variant === 'navbar') {
        triggerButton = (
            <Button
                size="sm"
                className="bg-blue-600 hover:bg-blue-700 text-white"
            >
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline ml-1">Create</span>
            </Button>
        )
    } else {
        triggerButton = (
            <Button>
                <Plus className="h-4 w-4 mr-2" />
                Create board
            </Button>
        )
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>{triggerButton}</DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Create board</DialogTitle>
                    <DialogDescription>
                        Create a new board to organize your tasks
                    </DialogDescription>
                </DialogHeader>

                <form action={handleSubmit} className="space-y-4">
                    {/* Preview */}
                    <div
                        className="h-28 rounded-lg flex items-center justify-center transition-all"
                        style={{
                            background: selectedBackground.includes('gradient')
                                ? selectedBackground
                                : selectedBackground,
                            backgroundColor: !selectedBackground.includes('gradient')
                                ? selectedBackground
                                : undefined,
                        }}
                    >
                        <div className="w-32 h-6 bg-white/30 rounded" />
                    </div>

                    {/* Background Colors */}
                    <div className="space-y-2">
                        <Label>Background</Label>
                        <div className="flex flex-wrap gap-2">
                            {BACKGROUND_OPTIONS.map((option) => (
                                <button
                                    key={option.color}
                                    type="button"
                                    onClick={() => setSelectedBackground(option.color)}
                                    className={cn(
                                        'w-10 h-8 rounded transition-all',
                                        selectedBackground === option.color && 'ring-2 ring-offset-2 ring-blue-500'
                                    )}
                                    style={{ backgroundColor: option.color }}
                                    title={option.name}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Gradients */}
                    <div className="space-y-2">
                        <Label>Gradients</Label>
                        <div className="flex flex-wrap gap-2">
                            {GRADIENT_OPTIONS.map((option) => (
                                <button
                                    key={option.gradient}
                                    type="button"
                                    onClick={() => setSelectedBackground(option.gradient)}
                                    className={cn(
                                        'w-10 h-8 rounded transition-all',
                                        selectedBackground === option.gradient && 'ring-2 ring-offset-2 ring-blue-500'
                                    )}
                                    style={{ background: option.gradient }}
                                    title={option.name}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Title */}
                    <div className="space-y-2">
                        <Label htmlFor="title">Board title *</Label>
                        <Input
                            id="title"
                            name="title"
                            placeholder="Enter board title"
                            required
                            autoFocus
                        />
                    </div>

                    <Button type="submit" className="w-full" disabled={loading}>
                        {loading ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Creating...
                            </>
                        ) : (
                            'Create'
                        )}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    )
}
