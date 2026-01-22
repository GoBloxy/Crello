'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { signIn } from '@/lib/actions/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Loader2, Trello, Github, Chrome } from 'lucide-react'
import { toast } from 'sonner'

export default function LoginPage() {
    const [loading, setLoading] = useState(false)
    const router = useRouter()

    async function handleSubmit(formData: FormData) {
        setLoading(true)
        try {
            const result = await signIn(formData)
            if (result?.error) {
                toast.error(result.error)
            }
        } catch (error) {
            // Redirect happens on success, so we only handle errors here
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="bg-white/10 backdrop-blur-xl rounded-3xl border border-white/20 shadow-2xl p-8 space-y-8">
            <div className="text-center space-y-2">
                <h2 className="text-2xl font-bold tracking-tight text-white">Welcome back</h2>
                <p className="text-white/60 text-sm">Enter your credentials to access your boards</p>
            </div>

            <form action={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="email" className="text-white/80 ml-1 text-xs font-semibold uppercase tracking-wider">Email Address</Label>
                    <Input
                        id="email"
                        name="email"
                        type="email"
                        placeholder="name@company.com"
                        required
                        className="h-12 bg-white/5 border-white/10 text-white placeholder:text-white/30 focus:bg-white/10 transition-all rounded-xl"
                        autoComplete="email"
                    />
                </div>

                <div className="space-y-2">
                    <div className="flex items-center justify-between ml-1">
                        <Label htmlFor="password" className="text-white/80 text-xs font-semibold uppercase tracking-wider">Password</Label>
                        <button type="button" className="text-[11px] font-bold text-blue-400 hover:text-blue-300 transition-colors">
                            Forgot password?
                        </button>
                    </div>
                    <Input
                        id="password"
                        name="password"
                        type="password"
                        placeholder="••••••••"
                        required
                        className="h-12 bg-white/5 border-white/10 text-white placeholder:text-white/30 focus:bg-white/10 transition-all rounded-xl"
                        autoComplete="current-password"
                    />
                </div>

                <Button
                    type="submit"
                    className="w-full h-12 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-lg shadow-blue-500/20 active:scale-[0.98] transition-all mt-6"
                    disabled={loading}
                >
                    {loading ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Authenticating...
                        </>
                    ) : (
                        'Sign In'
                    )}
                </Button>
            </form>

            <div className="relative">
                <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-white/10" />
                </div>
                <div className="relative flex justify-center text-[10px] uppercase font-bold tracking-widest">
                    <span className="bg-transparent px-4 text-white/40">Or continue with</span>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <Button
                    variant="outline"
                    className="h-12 border-white/10 bg-white/5 text-white hover:bg-white/10 rounded-xl"
                    onClick={() => toast.info('Google OAuth requires Supabase configuration')}
                >
                    <Chrome className="mr-2 h-4 w-4" />
                    Google
                </Button>
                <Button
                    variant="outline"
                    className="h-12 border-white/10 bg-white/5 text-white hover:bg-white/10 rounded-xl"
                    onClick={() => toast.info('GitHub OAuth requires Supabase configuration')}
                >
                    <Github className="mr-2 h-4 w-4" />
                    GitHub
                </Button>
            </div>

            <p className="text-center text-sm text-white/40">
                New here?{' '}
                <Link href="/signup" className="text-blue-400 hover:text-blue-300 font-bold transition-colors">
                    Create an account
                </Link>
            </p>
        </div>
    )
}
