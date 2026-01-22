'use client'

import { useState, useRef } from 'react'
import { Paperclip, Trash2, ExternalLink, FileIcon, ImageIcon, FileTextIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/client'
import { createAttachment, deleteAttachment } from '@/lib/actions/cards'
import { toast } from 'sonner'
import { formatDistanceToNow } from 'date-fns'

interface AttachmentManagerProps {
    cardId: string
    attachments: any[]
    onUpdate: () => void
}

export function AttachmentManager({ cardId, attachments, onUpdate }: AttachmentManagerProps) {
    const [isUploading, setIsUploading] = useState(false)
    const fileInputRef = useRef<HTMLInputElement>(null)

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        setIsUploading(true)
        const supabase = createClient()

        // 1. Upload to Storage
        const fileName = `${Date.now()}-${file.name}`
        const { data: uploadData, error: uploadError } = await supabase.storage
            .from('attachments')
            .upload(`${cardId}/${fileName}`, file)

        if (uploadError) {
            toast.error('Failed to upload file')
            setIsUploading(false)
            return
        }

        // 2. Get Public URL
        const { data: { publicUrl } } = supabase.storage
            .from('attachments')
            .getPublicUrl(`${cardId}/${fileName}`)

        // 3. Save to Database
        const result = await createAttachment(cardId, publicUrl, file.name, file.type)

        if (result.error) {
            toast.error(result.error)
        } else {
            toast.success('File attached')
            onUpdate()
        }

        setIsUploading(false)
        if (fileInputRef.current) fileInputRef.current.value = ''
    }

    const handleDeleteAttachment = async (id: string, url: string) => {
        if (confirm('Delete attachment?')) {
            const result = await deleteAttachment(id)
            if (result.error) {
                toast.error(result.error)
            } else {
                // Optionally delete from storage too
                onUpdate()
            }
        }
    }

    const getFileIcon = (type?: string) => {
        if (type?.startsWith('image/')) return <ImageIcon className="h-5 w-5" />
        if (type === 'application/pdf') return <FileTextIcon className="h-5 w-5" />
        return <FileIcon className="h-5 w-5" />
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center gap-4">
                <Paperclip className="h-6 w-6 text-slate-500" />
                <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">Attachments</h3>
            </div>

            <div className="pl-10 space-y-3">
                {attachments.map((attachment) => (
                    <div key={attachment.id} className="flex gap-4 group hover:bg-slate-100 dark:hover:bg-slate-800 p-2 rounded-md transition-all">
                        <div className="h-16 w-24 bg-slate-200 dark:bg-slate-700 rounded flex items-center justify-center overflow-hidden shrink-0">
                            {attachment.file_type?.startsWith('image/') ? (
                                <img src={attachment.url} alt={attachment.file_name} className="h-full w-full object-cover" />
                            ) : (
                                getFileIcon(attachment.file_type)
                            )}
                        </div>
                        <div className="flex-1 py-1 space-y-1 min-w-0">
                            <div className="flex items-center gap-2">
                                <span className="font-semibold text-sm truncate">{attachment.file_name}</span>
                                <a href={attachment.url} target="_blank" rel="noopener noreferrer">
                                    <ExternalLink className="h-3 w-3 text-slate-400 hover:text-slate-600" />
                                </a>
                            </div>
                            <p className="text-xs text-slate-500">
                                Added {formatDistanceToNow(new Date(attachment.created_at), { addSuffix: true })}
                            </p>
                            <div className="flex items-center gap-3">
                                <button
                                    onClick={() => handleDeleteAttachment(attachment.id, attachment.url)}
                                    className="text-xs text-slate-500 hover:underline hover:text-red-500"
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    </div>
                ))}

                <div className="pt-2">
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileUpload}
                        className="hidden"
                    />
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isUploading}
                    >
                        {isUploading ? 'Uploading...' : 'Add attachment'}
                    </Button>
                </div>
            </div>
        </div>
    )
}
