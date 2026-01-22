'use client'

import { useState } from 'react'
import { User, Check } from 'lucide-react'
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { addMemberToCard, removeMemberFromCard } from '@/lib/actions/cards'
import { toast } from 'sonner'
import type { Profile } from '@/types/database.types'

interface MemberPickerProps {
    cardId: string
    boardMembers: any[]
    selectedMemberIds: string[]
    onUpdate: () => void
}

export function MemberPicker({ cardId, boardMembers, selectedMemberIds, onUpdate }: MemberPickerProps) {
    const [open, setOpen] = useState(false)

    const handleToggleMember = async (userId: string) => {
        const isSelected = selectedMemberIds.includes(userId)

        if (isSelected) {
            const result = await removeMemberFromCard(cardId, userId)
            if (result.error) toast.error(result.error)
        } else {
            const result = await addMemberToCard(cardId, userId)
            if (result.error) toast.error(result.error)
        }

        onUpdate()
    }

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button variant="ghost" size="sm" className="justify-start gap-2 h-9 px-2 w-full">
                    <User className="h-4 w-4" /> Members
                </Button>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-64 p-3 space-y-3">
                <h4 className="text-sm font-semibold text-center text-slate-500">Board members</h4>
                <div className="space-y-1 max-h-60 overflow-y-auto">
                    {boardMembers.map((member: any) => {
                        const user = member.user || member.profile
                        if (!user) return null

                        return (
                            <button
                                key={user.id}
                                onClick={() => handleToggleMember(user.id)}
                                className="flex items-center gap-2 w-full p-2 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            >
                                <Avatar className="h-7 w-7">
                                    <AvatarImage src={user.avatar_url} />
                                    <AvatarFallback className="bg-blue-600 text-xs text-white">
                                        {user.full_name?.[0] || '?'}
                                    </AvatarFallback>
                                </Avatar>
                                <span className="flex-1 text-sm text-left font-medium">
                                    {user.full_name}
                                </span>
                                {selectedMemberIds.includes(user.id) && (
                                    <Check className="h-4 w-4 text-blue-600" />
                                )}
                            </button>
                        )
                    })}
                </div>
            </PopoverContent>
        </Popover>
    )
}
