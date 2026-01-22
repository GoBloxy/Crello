import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
    const requestUrl = new URL(request.url)
    const code = requestUrl.searchParams.get('code')

    if (code) {
        const supabase = await createClient()

        const { data, error } = await supabase.auth.exchangeCodeForSession(code)

        if (!error && data.user) {
            // Check if profile exists, if not create one
            const { data: existingProfile } = await supabase
                .from('profiles')
                .select('id')
                .eq('id', data.user.id)
                .single()

            if (!existingProfile) {
                await (supabase as any).from('profiles').insert({
                    id: data.user.id,
                    email: data.user.email!,
                    full_name: data.user.user_metadata.full_name || data.user.user_metadata.name || null,
                    avatar_url: data.user.user_metadata.avatar_url || null,
                })
            }
        }
    }

    return NextResponse.redirect(new URL('/boards', requestUrl.origin))
}
