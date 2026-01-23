'use server'

import { createClient } from '@/lib/supabase/server'

// Rate a team member
export async function rateMember(
    boardId: string,
    ratedUserId: string,
    rating: number,
    comment?: string
) {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        return { error: 'Not authenticated' }
    }

    // Can't rate yourself
    if (user.id === ratedUserId) {
        return { error: "You can't rate yourself" }
    }

    // Validate rating
    if (rating < 1 || rating > 5) {
        return { error: 'Rating must be between 1 and 5' }
    }

    // Upsert rating - use type casting since table may not be in generated types yet
    const { error } = await (supabase as any)
        .from('member_ratings')
        .upsert({
            board_id: boardId,
            rated_user_id: ratedUserId,
            rater_user_id: user.id,
            rating,
            comment: comment?.trim() || null,
            updated_at: new Date().toISOString()
        }, {
            onConflict: 'board_id,rated_user_id,rater_user_id'
        })

    if (error) {
        console.error('Rate member error:', error)
        return { error: error.message }
    }

    return { success: true }
}

// Get ratings for a specific member
export async function getMemberRatings(boardId: string, userId: string) {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        return { error: 'Not authenticated', data: null }
    }

    const { data, error } = await (supabase as any)
        .from('member_ratings')
        .select(`
            *,
            rater:profiles!member_ratings_rater_user_id_fkey(id, full_name, avatar_url)
        `)
        .eq('board_id', boardId)
        .eq('rated_user_id', userId)
        .order('created_at', { ascending: false })

    if (error) {
        console.error('Get ratings error:', error)
        return { error: error.message, data: null }
    }

    return { data, error: null }
}

// Get my rating for a specific member
export async function getMyRatingForMember(boardId: string, ratedUserId: string) {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        return { error: 'Not authenticated', data: null }
    }

    const { data, error } = await (supabase as any)
        .from('member_ratings')
        .select('*')
        .eq('board_id', boardId)
        .eq('rated_user_id', ratedUserId)
        .eq('rater_user_id', user.id)
        .single()

    if (error && error.code !== 'PGRST116') {
        console.error('Get my rating error:', error)
        return { error: error.message, data: null }
    }

    return { data, error: null }
}

// Get performance stats for all board members
export async function getBoardMemberStats(boardId: string) {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        return { error: 'Not authenticated', data: null }
    }

    // First, update stats for all members
    const { data: members } = await supabase
        .from('board_members')
        .select('user_id')
        .eq('board_id', boardId) as { data: { user_id: string }[] | null }

    if (members) {
        // Recalculate stats for each member (this function may not exist yet)
        for (const member of members) {
            try {
                await (supabase as any).rpc('recalculate_member_stats', {
                    p_board_id: boardId,
                    p_user_id: member.user_id
                })
            } catch (e) {
                // RPC function may not exist yet if migration not applied
                console.log('recalculate_member_stats not available')
            }
        }
    }

    // Fetch updated performance stats
    const { data, error } = await (supabase as any)
        .from('member_performance')
        .select(`
            *,
            user:profiles(id, full_name, email, avatar_url)
        `)
        .eq('board_id', boardId)
        .order('avg_rating', { ascending: false })

    if (error) {
        // Table may not exist yet - return empty array
        if (error.message?.includes('does not exist')) {
            return { data: [], error: null }
        }
        console.error('Get member stats error:', error)
        return { error: error.message, data: null }
    }

    return { data: data || [], error: null }
}

// Delete a rating
export async function deleteRating(ratingId: string) {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        return { error: 'Not authenticated' }
    }

    const { error } = await (supabase as any)
        .from('member_ratings')
        .delete()
        .eq('id', ratingId)
        .eq('rater_user_id', user.id)

    if (error) {
        console.error('Delete rating error:', error)
        return { error: error.message }
    }

    return { success: true }
}

