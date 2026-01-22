'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/components/providers'

export type PresenceUser = {
    user_id: string
    full_name: string
    avatar_url: string
    online_at: string
}

export function usePresence(boardId: string) {
    const { profile } = useAuth()
    const [onlineUsers, setOnlineUsers] = useState<Record<string, PresenceUser>>({})
    const supabase = createClient()

    useEffect(() => {
        if (!profile) return

        const channel = supabase.channel(`presence:${boardId}`, {
            config: {
                presence: {
                    key: profile.id,
                },
            },
        })

        channel
            .on('presence', { event: 'sync' }, () => {
                const newState = channel.presenceState<PresenceUser>()
                const flattened = Object.entries(newState).reduce((acc, [key, value]) => {
                    acc[key] = value[0]
                    return acc
                }, {} as Record<string, PresenceUser>)
                setOnlineUsers(flattened)
            })
            .on('presence', { event: 'join' }, ({ key, newPresences }) => {
                setOnlineUsers((prev) => ({ ...prev, [key]: newPresences[0] as unknown as PresenceUser }))
            })
            .on('presence', { event: 'leave' }, ({ key }) => {
                setOnlineUsers((prev) => {
                    const newState = { ...prev }
                    delete newState[key]
                    return newState
                })
            })
            .subscribe(async (status) => {
                if (status === 'SUBSCRIBED') {
                    await channel.track({
                        user_id: profile.id,
                        full_name: profile.full_name,
                        avatar_url: profile.avatar_url,
                        online_at: new Date().toISOString(),
                    })
                }
            })

        return () => {
            supabase.removeChannel(channel)
        }
    }, [boardId, profile, supabase])

    return { onlineUsers: Object.values(onlineUsers) }
}
