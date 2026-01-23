'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export type ResourceCategory = 'course' | 'playlist' | 'book' | 'article' | 'video' | 'link' | 'other'

export interface BoardResource {
    id: string
    board_id: string
    category: ResourceCategory
    title: string
    url: string
    description?: string
    thumbnail_url?: string
    added_by?: string
    created_at: string
    updated_at: string
}

export async function getResources(boardId: string) {
    const supabase = await createClient() as any

    const { data, error } = await supabase
        .from('board_resources')
        .select('*')
        .eq('board_id', boardId)
        .order('created_at', { ascending: false })

    if (error) {
        console.error('Error fetching resources:', error)
        return { error: error.message }
    }

    return { data }
}

export async function createResource(
    boardId: string,
    category: ResourceCategory,
    title: string,
    url: string,
    description?: string,
    thumbnailUrl?: string
) {
    const supabase = await createClient() as any

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        return { error: 'Unauthorized' }
    }

    const { data, error } = await supabase
        .from('board_resources')
        .insert({
            board_id: boardId,
            category,
            title,
            url,
            description,
            thumbnail_url: thumbnailUrl,
            added_by: user.id,
        })
        .select()
        .single()

    if (error) {
        console.error('Error creating resource:', error)
        return { error: error.message }
    }

    revalidatePath(`/boards/${boardId}`)
    return { data }
}

export async function updateResource(
    resourceId: string,
    updates: {
        category?: ResourceCategory
        title?: string
        url?: string
        description?: string
        thumbnail_url?: string
    }
) {
    const supabase = await createClient() as any

    const { error } = await supabase
        .from('board_resources')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', resourceId)

    if (error) {
        console.error('Error updating resource:', error)
        return { error: error.message }
    }

    return { success: true }
}

export async function deleteResource(resourceId: string) {
    const supabase = await createClient() as any

    const { error } = await supabase
        .from('board_resources')
        .delete()
        .eq('id', resourceId)

    if (error) {
        console.error('Error deleting resource:', error)
        return { error: error.message }
    }

    return { success: true }
}
