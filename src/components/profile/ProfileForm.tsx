'use client'

import { useState } from 'react'
import { updateProfile, uploadAvatar } from '@/lib/actions/profiles'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { toast } from 'sonner'
import { Loader2, Camera, User } from 'lucide-react'
import type { Profile } from '@/types/database.types'

interface ProfileFormProps {
    profile: Profile
}

export function ProfileForm({ profile }: ProfileFormProps) {
    const [loading, setLoading] = useState(false)
    const [fullName, setFullName] = useState(profile.full_name || '')
    const [avatarUrl, setAvatarUrl] = useState(profile.avatar_url || '')
    const [uploading, setUploading] = useState(false)

    const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        setUploading(true)
        const formData = new FormData()
        formData.append('file', file)

        const result = await uploadAvatar(formData)
        if (result.error) {
            toast.error(result.error)
        } else if (result.publicUrl) {
            setAvatarUrl(result.publicUrl)
            toast.success('Avatar uploaded! Save changes to apply.')
        }
        setUploading(false)
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)

        const formData = new FormData()
        formData.append('fullName', fullName)
        formData.append('avatarUrl', avatarUrl)

        const result = await updateProfile(formData)
        if (result.error) {
            toast.error(result.error)
        } else {
            toast.success('Profile updated successfully')
        }
        setLoading(false)
    }

    const initials = profile.full_name
        ?.split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase() || profile.email?.[0].toUpperCase() || '?'

    return (
        <form onSubmit={handleSubmit} className="space-y-8 max-w-2xl">
            <div className="flex flex-col sm:flex-row items-center gap-6">
                <div className="relative group">
                    <Avatar className="h-24 w-24">
                        <AvatarImage src={avatarUrl || undefined} alt={fullName} />
                        <AvatarFallback className="text-2xl bg-blue-600 text-white font-bold">
                            {initials}
                        </AvatarFallback>
                    </Avatar>
                    <label
                        htmlFor="avatar-upload"
                        className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity"
                    >
                        {uploading ? (
                            <Loader2 className="h-6 w-6 text-white animate-spin" />
                        ) : (
                            <Camera className="h-6 w-6 text-white" />
                        )}
                        <input
                            id="avatar-upload"
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleAvatarUpload}
                            disabled={uploading}
                        />
                    </label>
                </div>
                <div className="flex-1 text-center sm:text-left">
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">Profile Photo</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                        Click the photo to change it. PNG, JPG or GIF.
                    </p>
                </div>
            </div>

            <div className="grid gap-6">
                <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                        id="email"
                        value={profile.email}
                        disabled
                        className="bg-slate-50 dark:bg-slate-800/50 cursor-not-allowed"
                    />
                    <p className="text-[12px] text-slate-500">Email cannot be changed.</p>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="fullName">Full Name</Label>
                    <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <Input
                            id="fullName"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="Your full name"
                            className="pl-10"
                            required
                        />
                    </div>
                </div>
            </div>

            <Button type="submit" className="w-full sm:w-auto px-8" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Changes
            </Button>
        </form>
    )
}
