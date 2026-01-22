'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { getInvitation, joinBoard } from '@/lib/actions/invitations'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { Loader2 } from 'lucide-react'

export default function InvitePage() {
    const params = useParams()
    const router = useRouter()
    const code = params?.code as string

    const [invite, setInvite] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const [joining, setJoining] = useState(false)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        if (!code) return

        const fetchInvite = async () => {
            const result = await getInvitation(code)
            if (result.error) {
                setError(result.error)
            } else {
                setInvite(result.data)
            }
            setLoading(false)
        }

        fetchInvite()
    }, [code])

    const handleJoin = async () => {
        setJoining(true)
        const result = await joinBoard(code)

        if (result.error) {
            if (result.error.includes('login')) {
                // Redirect to login
                toast.error('Please login to join the board')
                router.push('/login')
            } else {
                toast.error(result.error)
                setJoining(false)
            }
        } else if (result.success && result.boardId) {
            toast.success('Joined board successfully!')
            router.push(`/boards/${result.boardId}`)
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            </div>
        )
    }

    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
                <div className="bg-white dark:bg-slate-800 p-8 rounded-xl shadow-lg text-center max-w-md w-full">
                    <h1 className="text-xl font-bold text-red-600 mb-2">Invitation Error</h1>
                    <p className="text-slate-600 dark:text-slate-300 mb-6">{error}</p>
                    <Button onClick={() => router.push('/')}>Go Home</Button>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900 p-4">
            <div className="bg-white dark:bg-slate-800 p-8 rounded-xl shadow-lg text-center max-w-md w-full space-y-6">
                <div className="space-y-2">
                    <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">You're invited to join</h2>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                        {invite?.board?.title || 'Unknown Board'}
                    </h1>
                </div>

                <div
                    className="h-32 rounded-lg bg-cover bg-center mx-auto"
                    style={{
                        backgroundImage: invite?.board?.background?.startsWith('http') || invite?.board?.background?.startsWith('url')
                            ? invite?.board?.background
                            : 'none',
                        backgroundColor: invite?.board?.background?.startsWith('#')
                            ? invite?.board?.background
                            : '#0079bf'
                    }}
                />

                <p className="text-slate-600 dark:text-slate-300">
                    Join this board to start collaborating with the team.
                </p>

                <div className="flex flex-col gap-3">
                    <Button
                        size="lg"
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold"
                        onClick={handleJoin}
                        disabled={joining}
                    >
                        {joining ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Joining...
                            </>
                        ) : (
                            'Join Board'
                        )}
                    </Button>
                    <Button variant="ghost" onClick={() => router.push('/')}>
                        Cancel
                    </Button>
                </div>
            </div>
        </div>
    )
}
