import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { ProfileForm } from '@/components/profile/ProfileForm'
import { User, Shield, Bell, ChevronRight } from 'lucide-react'

// Force dynamic rendering - this page uses auth/cookies
export const dynamic = 'force-dynamic'

export default async function ProfilePage() {
    const supabase = await createClient() as any
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

    if (!profile) {
        return <div>Profile not found. Please try logging in again.</div>
    }

    return (
        <div className="max-w-4xl mx-auto px-4 py-8">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Settings</h1>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                {/* Sidebar Nav */}
                <aside className="lg:col-span-1">
                    <nav className="flex lg:flex-col gap-0.5 overflow-x-auto pb-4 lg:pb-0">
                        {[
                            { name: 'Profile', icon: User, active: true },
                            { name: 'Security', icon: Shield, active: false },
                            { name: 'Notifications', icon: Bell, active: false },
                        ].map((item) => (
                            <button
                                key={item.name}
                                disabled={!item.active}
                                className={`
                                    flex items-center justify-between gap-2 px-3 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap w-full
                                    ${item.active
                                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white'
                                        : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50 disabled:opacity-40 disabled:cursor-not-allowed'}
                                `}
                            >
                                <span className="flex items-center gap-2">
                                    <item.icon className="h-4 w-4" />
                                    {item.name}
                                </span>
                                {item.active && <ChevronRight className="h-4 w-4 lg:hidden" />}
                            </button>
                        ))}
                    </nav>
                </aside>

                {/* Main Content */}
                <main className="lg:col-span-3">
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
                        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
                            <h2 className="text-base font-semibold text-slate-900 dark:text-white">Profile Information</h2>
                            <p className="text-sm text-slate-500 mt-0.5">Update your personal details and profile picture.</p>
                        </div>
                        <div className="p-6">
                            <ProfileForm profile={profile} />
                        </div>
                    </div>
                </main>
            </div>
        </div>
    )
}
