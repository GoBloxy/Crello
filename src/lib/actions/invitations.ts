'use server'

import { createClient } from '@/lib/supabase/server'
import { nanoid } from 'nanoid'

export async function createInvitation(boardId: string, role: 'admin' | 'member' = 'member') {
    const supabase = await createClient() as any

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Unauthorized')

    // Check if user is admin
    const { data: member } = await supabase
        .from('board_members')
        .select('role')
        .eq('board_id', boardId)
        .eq('user_id', user.id)
        .single()

    if (member?.role !== 'admin') {
        return { error: 'Only admins can invite members' }
    }

    const inviteCode = nanoid(10)

    const { data, error } = await supabase
        .from('board_invitations')
        .insert({
            board_id: boardId,
            invite_code: inviteCode,
            created_by: user.id,
            role: role
        })
        .select()
        .single()

    if (error) {
        return { error: error.message }
    }

    return { data }
}

export async function getInvitation(code: string) {
    const supabase = await createClient() as any

    const { data, error } = await supabase
        .from('board_invitations')
        .select(`
            *,
            board:boards(title, description, background)
        `)
        .eq('invite_code', code)
        .eq('is_active', true)
        .single()

    if (error || !data) {
        return { error: 'Invalid or expired invitation' }
    }

    return { data }
}

export async function joinBoard(code: string) {
    const supabase = await createClient() as any

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        return { error: 'Please login to join the board' }
    }

    // Get invitation
    const { data: invite } = await supabase
        .from('board_invitations')
        .select('*')
        .eq('invite_code', code)
        .eq('is_active', true)
        .single()

    if (!invite) {
        return { error: 'Invalid or expired invitation' }
    }

    // Check if invitation has expired
    if (invite.expires_at) {
        const expiresAt = new Date(invite.expires_at)
        if (expiresAt < new Date()) {
            return { error: 'This invitation has expired' }
        }
    }

    // Check if max uses reached
    if (invite.max_uses && invite.use_count >= invite.max_uses) {
        return { error: 'This invitation has reached its maximum number of uses' }
    }

    // Check if already a member
    const { data: existingMember } = await supabase
        .from('board_members')
        .select('id')
        .eq('board_id', invite.board_id)
        .eq('user_id', user.id)
        .single()

    if (existingMember) {
        return { success: true, boardId: invite.board_id }
    }

    // Add member
    const { error: joinError } = await supabase
        .from('board_members')
        .insert({
            board_id: invite.board_id,
            user_id: user.id,
            role: invite.role || 'member'
        })

    if (joinError) {
        return { error: joinError.message }
    }

    // Increment usage
    await supabase.from('board_invitations').update({
        use_count: (invite.use_count || 0) + 1
    }).eq('id', invite.id)

    return { success: true, boardId: invite.board_id }
}
