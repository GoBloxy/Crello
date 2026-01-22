'use client'

import { useState } from 'react'
import Link from 'next/link'
import { signUp } from '@/lib/actions/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Loader2, Trello, Github, Chrome } from 'lucide-react'
import { toast } from 'sonner'

export default function SignUpPage() {
    const [loading, setLoading] = useState(false)

    async function handleSubmit(formData: FormData) {
        setLoading(true)
        try {
            const result = await signUp(formData)
            if (result?.error) {
                toast.error(result.error)
            }
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl p-8 space-y-6">
            <div className="text-center space-y-2">
                <div className="flex items-center justify-center gap-2 text-blue-600">
                    <Trello className="h-10 w-10" />
                    <span className="text-3xl font-bold">Trello Clone</span>
                </div>
                <p className="text-gray-500">Create your account to get started.</p>
            </div>

            <form action={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="fullName">Full Name</Label>
                    <Input
                        id="fullName"
                        name="fullName"
                        type="text"
                        placeholder="John Doe"
                        required
                        className="h-11"
                    />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                        id="email"
                        name="email"
                        type="email"
                        placeholder="you@example.com"
                        required
                        className="h-11"
                    />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <Input
                        id="password"
                        name="password"
                        type="password"
                        placeholder="••••••••"
                        required
                        minLength={6}
                        className="h-11"
                    />
                    <p className="text-xs text-gray-500">Minimum 6 characters</p>
                </div>

                <Button
                    type="submit"
                    className="w-full h-11 bg-blue-600 hover:bg-blue-700"
                    disabled={loading}
                >
                    {loading ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Creating account...
                        </>
                    ) : (
                        'Create Account'
                    )}
                </Button>
            </form>

            <div className="relative">
                <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-white px-2 text-gray-500">Or continue with</span>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <Button
                    variant="outline"
                    className="h-11"
                    onClick={() => toast.info('Google OAuth requires Supabase configuration')}
                >
                    <Chrome className="mr-2 h-4 w-4" />
                    Google
                </Button>
                <Button
                    variant="outline"
                    className="h-11"
                    onClick={() => toast.info('GitHub OAuth requires Supabase configuration')}
                >
                    <Github className="mr-2 h-4 w-4" />
                    GitHub
                </Button>
            </div>

            <p className="text-center text-sm text-gray-500">
                Already have an account?{' '}
                <Link href="/login" className="text-blue-600 hover:underline font-medium">
                    Sign in
                </Link>
            </p>
        </div>
    )
}
