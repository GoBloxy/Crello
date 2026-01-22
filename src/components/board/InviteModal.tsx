'use client'

import { useState } from 'react'
import { Copy, Check, Link } from 'lucide-react'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label' // Assuming Label exists, if not I'll just use a div/label tag
import { createInvitation } from '@/lib/actions/invitations'
import { toast } from 'sonner'

interface InviteModalProps {
    boardId: string
    isOpen: boolean
    onClose: () => void
}

export function InviteModal({ boardId, isOpen, onClose }: InviteModalProps) {
    const [inviteLink, setInviteLink] = useState('')
    const [loading, setLoading] = useState(false)
    const [copied, setCopied] = useState(false)
    const [role, setRole] = useState<'admin' | 'member'>('member')

    const handleCreateLink = async () => {
        setLoading(true)
        const result = await createInvitation(boardId, role)
        setLoading(false)

        if (result.error) {
            toast.error(result.error)
        } else if (result.data) {
            const link = `${window.location.origin}/invite/${result.data.invite_code}`
            setInviteLink(link)
        }
    }

    const handleCopy = () => {
        navigator.clipboard.writeText(inviteLink)
        setCopied(true)
        toast.success('Link copied to clipboard')
        setTimeout(() => setCopied(false), 2000)
    }

    const handleReset = () => {
        setInviteLink('')
        setRole('member')
    }

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Share this board</DialogTitle>
                    <DialogDescription>
                        Create a link to share this board. {role === 'admin' ? 'Admins have full access.' : 'Members can edit content.'}
                    </DialogDescription>
                </DialogHeader>

                <div className="flex flex-col gap-4 py-4">
                    {!inviteLink ? (
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Role for joined users</label>
                                <select
                                    value={role}
                                    onChange={(e) => setRole(e.target.value as 'admin' | 'member')}
                                    className="flex h-9 w-full items-center justify-between rounded-md border border-slate-200 bg-transparent px-3 py-2 text-sm shadow-sm ring-offset-white placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-950 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-800 dark:ring-offset-slate-950 dark:focus:ring-slate-300"
                                >
                                    <option value="member">Member (Edit Content)</option>
                                    <option value="admin">Admin (Full Control)</option>
                                </select>
                            </div>
                            <Button onClick={handleCreateLink} disabled={loading} className="w-full">
                                {loading ? 'Creating link...' : 'Create Invite Link'}
                            </Button>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <div className="flex items-center gap-2">
                                <div className="relative flex-1">
                                    <Link className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                                    <Input
                                        value={inviteLink}
                                        readOnly
                                        className="pl-9 pr-4"
                                    />
                                </div>
                                <Button size="icon" variant="outline" onClick={handleCopy}>
                                    {copied ? (
                                        <Check className="h-4 w-4 text-green-600" />
                                    ) : (
                                        <Copy className="h-4 w-4" />
                                    )}
                                </Button>
                            </div>
                            <Button variant="ghost" className="w-full" onClick={handleReset}>
                                Create another link
                            </Button>
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    )
}
