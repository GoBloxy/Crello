'use client'

import { useState } from 'react'
import { inviteMemberToBoard } from '@/lib/actions/boards'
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
import { UserPlus, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

interface InviteMemberDialogProps {
    boardId: string
}

export function InviteMemberDialog({ boardId }: InviteMemberDialogProps) {
    const [open, setOpen] = useState(false)
    const [loading, setLoading] = useState(false)
    const [email, setEmail] = useState('')

    const handleInvite = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!email.trim()) return

        setLoading(true)
        const result = await inviteMemberToBoard(boardId, email.trim())

        if (result.error) {
            toast.error(result.error)
        } else {
            toast.success('Member invited successfully')
            setEmail('')
            setOpen(false)
        }
        setLoading(false)
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="ghost" size="sm" className="hidden sm:flex text-white hover:bg-white/20 gap-2">
                    <UserPlus className="h-4 w-4" />
                    <span>Invite</span>
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Invite to board</DialogTitle>
                    <DialogDescription>
                        Invite someone to this board by entering their email address.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleInvite} className="space-y-4 pt-2">
                    <div className="space-y-2">
                        <Label htmlFor="email">Email address</Label>
                        <Input
                            id="email"
                            type="email"
                            placeholder="user@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            autoFocus
                        />
                    </div>
                    <Button type="submit" className="w-full" disabled={loading}>
                        {loading ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Sending invite...
                            </>
                        ) : (
                            'Send invitation'
                        )}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    )
}
