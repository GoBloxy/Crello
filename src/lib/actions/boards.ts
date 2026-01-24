'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function getBoards() {
    const supabase = await createClient() as any

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Unauthorized')

    const { data: boards, error } = await supabase
        .from('boards')
        .select(`
      *,
      members:board_members(
        id,
        role,
        user:profiles(id, full_name, avatar_url)
      )
    `)
        .order('starred', { ascending: false })
        .order('updated_at', { ascending: false })

    if (error) throw error
    return boards
}

export async function getBoard(boardId: string) {
    const supabase = await createClient() as any

    const { data: { user } } = await supabase.auth.getUser()
    const userId = user?.id

    const { data: board, error } = await supabase
        .from('boards')
        .select(`
      *,
      members:board_members(
        id,
        role,
        user:profiles(id, full_name, email, avatar_url)
      ),
      labels(*),
      lists(
        *,
        cards(
          *,
          labels:card_labels(label:labels(*)),
          members:card_members(user:profiles(id, full_name, avatar_url)),
          checklists(*, items:checklist_items(*, completions:user_item_completions(user:profiles(*))))
        )
      )
    `)
        .eq('id', boardId)
        .single()

    if (error) throw error

    // Sort lists and cards by position
    if (board?.lists) {
        board.lists.sort((a: any, b: any) => a.position - b.position)
        board.lists.forEach((list: any) => {
            if (list.cards) {
                list.cards.sort((a: any, b: any) => a.position - b.position)
            }
        })
    }

    return board
}

export async function createBoard(formData: FormData) {
    const supabase = await createClient() as any

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Unauthorized')

    const title = formData.get('title') as string
    const background = formData.get('background') as string || '#0079bf'

    // Fix: Ensure profile exists before creating board
    const { data: profile } = await supabase.from('profiles').select('id').eq('id', user.id).single()
    if (!profile) {
        await supabase.from('profiles').insert({
            id: user.id,
            email: user.email!,
            full_name: user.user_metadata.full_name || user.email!.split('@')[0],
        })
    }

    const { data: board, error } = await supabase
        .from('boards')
        .insert({
            title,
            background,
            owner_id: user.id,
        })
        .select()
        .single()

    if (error) {
        return { error: error.message }
    }

    // Add creator as board member
    const { error: memberError } = await supabase.from('board_members').insert({
        board_id: board.id,
        user_id: user.id,
        role: 'admin',
    })

    if (memberError) {
        console.error('Error adding creator as member:', memberError)
        // Even if member addition fails, the board was created and we have the redirect
        // but it will likely fail on the next page due to access.
    }

    revalidatePath('/boards')
    redirect(`/boards/${board.id}`)
}

export async function updateBoard(boardId: string, updates: {
    title?: string
    description?: string
    background?: string
    starred?: boolean
}) {
    const supabase = await createClient() as any

    const { error } = await supabase
        .from('boards')
        .update(updates)
        .eq('id', boardId)

    if (error) {
        return { error: error.message }
    }

    revalidatePath(`/boards/${boardId}`)
    revalidatePath('/boards')
}

export async function toggleStarBoard(boardId: string, starred: boolean) {
    const supabase = await createClient() as any

    const { error } = await supabase
        .from('boards')
        .update({ starred })
        .eq('id', boardId)

    if (error) {
        return { error: error.message }
    }

    revalidatePath('/boards')
}

export async function deleteBoard(boardId: string) {
    const supabase = await createClient() as any

    const { error } = await supabase
        .from('boards')
        .delete()
        .eq('id', boardId)

    if (error) {
        return { error: error.message }
    }

    revalidatePath('/boards')
    redirect('/boards')
}

export async function inviteMemberToBoard(boardId: string, email: string, role: 'admin' | 'member' = 'member') {
    const supabase = await createClient() as any

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Unauthorized')

    // Check if current user is admin
    const { data: currentMember } = await supabase
        .from('board_members')
        .select('role')
        .eq('board_id', boardId)
        .eq('user_id', user.id)
        .single()

    if (currentMember?.role !== 'admin') {
        return { error: 'Only admins can invite members' }
    }

    // Find user by email
    const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('id')
        .eq('email', email)
        .single()

    if (profileError || !profile) {
        return { error: 'User not found' }
    }

    // Check if already a member
    const { data: existingMember } = await supabase
        .from('board_members')
        .select('id')
        .eq('board_id', boardId)
        .eq('user_id', profile.id)
        .single()

    if (existingMember) {
        return { error: 'User is already a member of this board' }
    }

    // Add as board member
    const { error } = await supabase
        .from('board_members')
        .insert({
            board_id: boardId,
            user_id: profile.id,
            role,
        })

    if (error) {
        return { error: error.message }
    }

    revalidatePath(`/boards/${boardId}`)
    return { success: true }
}

export async function removeMemberFromBoard(boardId: string, userId: string) {
    const supabase = await createClient() as any

    const { error } = await supabase
        .from('board_members')
        .delete()
        .eq('board_id', boardId)
        .eq('user_id', userId)

    if (error) {
        return { error: error.message }
    }

    revalidatePath(`/boards/${boardId}`)
    return { success: true }
}
