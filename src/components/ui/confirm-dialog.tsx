'use client'

import { useState } from 'react'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { AlertTriangle } from 'lucide-react'

interface ConfirmDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    title: string
    description: string
    confirmText?: string
    cancelText?: string
    variant?: 'default' | 'destructive'
    onConfirm: () => void | Promise<void>
    loading?: boolean
}

export function ConfirmDialog({
    open,
    onOpenChange,
    title,
    description,
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    variant = 'default',
    onConfirm,
    loading = false,
}: ConfirmDialogProps) {
    const [isLoading, setIsLoading] = useState(false)

    const handleConfirm = async () => {
        setIsLoading(true)
        try {
            await onConfirm()
            onOpenChange(false)
        } catch (error) {
            console.error(error)
        } finally {
            setIsLoading(false)
        }
    }

    const isProcessing = loading || isLoading

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[400px]">
                <DialogHeader>
                    <div className="flex items-start gap-3">
                        {variant === 'destructive' && (
                            <div className="shrink-0 w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                                <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400" />
                            </div>
                        )}
                        <div className="space-y-1">
                            <DialogTitle>{title}</DialogTitle>
                            <DialogDescription>{description}</DialogDescription>
                        </div>
                    </div>
                </DialogHeader>
                <DialogFooter className="gap-2 sm:gap-0">
                    <Button
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        disabled={isProcessing}
                    >
                        {cancelText}
                    </Button>
                    <Button
                        variant={variant === 'destructive' ? 'destructive' : 'default'}
                        onClick={handleConfirm}
                        disabled={isProcessing}
                    >
                        {isProcessing ? 'Please wait...' : confirmText}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

// Hook for easier usage
export function useConfirmDialog() {
    const [dialogState, setDialogState] = useState<{
        open: boolean
        title: string
        description: string
        confirmText?: string
        variant?: 'default' | 'destructive'
        onConfirm: () => void | Promise<void>
    }>({
        open: false,
        title: '',
        description: '',
        onConfirm: () => {},
    })

    const confirm = (options: {
        title: string
        description: string
        confirmText?: string
        variant?: 'default' | 'destructive'
    }): Promise<boolean> => {
        return new Promise((resolve) => {
            setDialogState({
                open: true,
                ...options,
                onConfirm: () => {
                    resolve(true)
                },
            })
        })
    }

    const handleOpenChange = (open: boolean) => {
        setDialogState((prev) => ({ ...prev, open }))
    }

    const DialogComponent = () => (
        <ConfirmDialog
            open={dialogState.open}
            onOpenChange={handleOpenChange}
            title={dialogState.title}
            description={dialogState.description}
            confirmText={dialogState.confirmText}
            variant={dialogState.variant}
            onConfirm={dialogState.onConfirm}
        />
    )

    return { confirm, ConfirmDialog: DialogComponent }
}
