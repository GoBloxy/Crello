import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { ProfileForm } from '@/components/profile/ProfileForm'
import { User, Shield, Bell } from 'lucide-react'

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
        <div className="container mx-auto px-4 py-12">
            <div className="max-w-4xl mx-auto">
                <div className="mb-10">
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Account Settings</h1>
                    <p className="text-slate-500 dark:text-slate-400">
                        Manage your profile information and account preferences.
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                    {/* Sidebar Nav */}
                    <aside className="lg:col-span-1 space-y-1">
                        <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-4 lg:pb-0">
                            {[
                                { name: 'Profile', icon: User, active: true },
                                { name: 'Security', icon: Shield, active: false },
                                { name: 'Notifications', icon: Bell, active: false },
                            ].map((item) => (
                                <button
                                    key={item.name}
                                    disabled={!item.active}
                                    className={`
                                        flex items-center gap-3 px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap
                                        ${item.active
                                            ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/40 dark:text-blue-200'
                                            : 'text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800 cursor-not-allowed opacity-50'}
                                    `}
                                >
                                    <item.icon className="h-4 w-4" />
                                    {item.name}
                                </button>
                            ))}
                        </nav>
                    </aside>

                    {/* Main Content */}
                    <main className="lg:col-span-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 shadow-sm">
                        <div className="mb-8">
                            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Public Profile</h2>
                            <p className="text-sm text-slate-500 mt-1">This information will be displayed to other members in boards.</p>
                        </div>
                        <ProfileForm profile={profile} />
                    </main>
                </div>
            </div>
        </div>
    )
}
