'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { User } from '@supabase/supabase-js'
import type { Profile } from '@/types/database.types'

type AuthContextType = {
    user: User | null
    profile: Profile | null
    loading: boolean
    signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    profile: null,
    loading: true,
    signOut: async () => { },
})

const supabase = createClient()

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null)
    const [profile, setProfile] = useState<Profile | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        let isMounted = true

        const initializeAuth = async (retries = 3) => {
            try {
                // Use getSession for initial check
                const { data: { session }, error: sessionError } = await supabase.auth.getSession()

                if (sessionError) throw sessionError

                if (!isMounted) return

                const currentUser = session?.user ?? null
                setUser(currentUser)

                if (currentUser) {
                    // Start profile fetch in background
                    supabase
                        .from('profiles')
                        .select('*')
                        .eq('id', currentUser.id)
                        .single()
                        .then(({ data, error }) => {
                            if (!error && isMounted) setProfile(data)
                        })
                } else {
                    // No session found, ensure we are clean
                    if (isMounted) {
                        setUser(null)
                        setProfile(null)
                    }
                }
            } catch (err: any) {
                console.error('Auth initialization error:', err)
                // If it's an AbortError and we have retries left, try again after a delay
                const shouldRetry = err.name === 'AbortError' || err.message?.includes('abort')
                if (shouldRetry && retries > 0 && isMounted) {
                    setTimeout(() => initializeAuth(retries - 1), 500)
                    return
                }
            } finally {
                if (isMounted) setLoading(false)
            }
        }

        initializeAuth()

        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            async (event, session) => {
                const currentUser = session?.user ?? null
                if (!isMounted) return

                setUser(currentUser)

                if (currentUser) {
                    const { data: profileData } = await supabase
                        .from('profiles')
                        .select('*')
                        .eq('id', currentUser.id)
                        .single()
                    if (isMounted) setProfile(profileData)
                } else {
                    if (isMounted) setProfile(null)
                }
                if (isMounted) setLoading(false)
            }
        )

        return () => {
            isMounted = false
            subscription.unsubscribe()
        }
    }, [])

    const signOut = async () => {
        await supabase.auth.signOut()
        setUser(null)
        setProfile(null)
    }

    return (
        <AuthContext.Provider value={{ user, profile, loading, signOut }}>
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => {
    const context = useContext(AuthContext)
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider')
    }
    return context
}
