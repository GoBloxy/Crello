'use client'

import { useState, useRef, useCallback } from 'react'
import { Paperclip, Trash2, ExternalLink, FileIcon, ImageIcon, FileTextIcon, Upload, ImagePlus, Link2, Globe } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { createClient } from '@/lib/supabase/client'
import { createAttachment, deleteAttachment, updateCard } from '@/lib/actions/cards'
import { toast } from 'sonner'
import { formatDistanceToNow } from 'date-fns'
import { cn } from '@/lib/utils'

interface AttachmentManagerProps {
    cardId: string
    attachments: any[]
    currentCoverUrl?: string | null
    onUpdate: () => void
}

export function AttachmentManager({ cardId, attachments, currentCoverUrl, onUpdate }: AttachmentManagerProps) {
    const [isUploading, setIsUploading] = useState(false)
    const [isDragging, setIsDragging] = useState(false)
    const [showLinkForm, setShowLinkForm] = useState(false)
    const [linkUrl, setLinkUrl] = useState('')
    const [linkName, setLinkName] = useState('')
    const [isAddingLink, setIsAddingLink] = useState(false)
    const fileInputRef = useRef<HTMLInputElement>(null)

    const handleFileUpload = async (files: FileList | null) => {
        if (!files || files.length === 0) return

        setIsUploading(true)
        const supabase = createClient()

        try {
            for (const file of Array.from(files)) {
                // Generate unique filename
                const fileExt = file.name.split('.').pop()
                const fileName = `${cardId}/${Date.now()}-${Math.random().toString(36).substr(2, 9)}.${fileExt}`

                // Upload to Supabase Storage
                const { data: uploadData, error: uploadError } = await supabase.storage
                    .from('attachments')
                    .upload(fileName, file, {
                        cacheControl: '3600',
                        upsert: false
                    })

                if (uploadError) {
                    toast.error(`Failed to upload ${file.name}: ${uploadError.message}`)
                    continue
                }

                // Get public URL
                const { data: urlData } = supabase.storage
                    .from('attachments')
                    .getPublicUrl(fileName)

                // Create attachment record with file_size
                const result = await createAttachment(
                    cardId,
                    urlData.publicUrl,
                    file.name,
                    file.type,
                    file.size
                )

                if (result.error) {
                    toast.error(`Failed to save ${file.name}: ${result.error}`)
                } else {
                    toast.success(`Uploaded ${file.name}`)
                }
            }

            onUpdate()
        } catch (error: any) {
            toast.error('Upload failed: ' + error.message)
        } finally {
            setIsUploading(false)
            if (fileInputRef.current) fileInputRef.current.value = ''
        }
    }

    const handleDeleteAttachment = async (id: string, fileUrl: string) => {
        if (confirm('Delete attachment?')) {
            // If this was the cover, remove it
            if (currentCoverUrl === fileUrl) {
                await updateCard(cardId, { cover_image_url: null })
            }

            const result = await deleteAttachment(id)
            if (result.error) {
                toast.error(result.error)
            } else {
                toast.success('Attachment deleted')
                onUpdate()
            }
        }
    }

    const handleSetAsCover = async (fileUrl: string, fileType?: string) => {
        if (!fileType?.startsWith('image/')) {
            toast.error('Only images can be set as cover')
            return
        }

        const result = await updateCard(cardId, { cover_image_url: fileUrl })
        if (result.error) {
            toast.error(result.error)
        } else {
            toast.success('Cover image updated')
            onUpdate()
        }
    }

    const handleRemoveCover = async () => {
        const result = await updateCard(cardId, { cover_image_url: null })
        if (result.error) {
            toast.error(result.error)
        } else {
            toast.success('Cover removed')
            onUpdate()
        }
    }

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault()
        setIsDragging(true)
    }, [])

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault()
        setIsDragging(false)
    }, [])

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault()
        setIsDragging(false)
        handleFileUpload(e.dataTransfer.files)
    }, [])

    const handleAddLink = async () => {
        if (!linkUrl.trim()) {
            toast.error('Please enter a URL')
            return
        }

        // Validate URL
        let url = linkUrl.trim()
        if (!url.startsWith('http://') && !url.startsWith('https://')) {
            url = 'https://' + url
        }

        try {
            new URL(url)
        } catch {
            toast.error('Please enter a valid URL')
            return
        }

        setIsAddingLink(true)

        // Extract domain for display name if not provided
        const displayName = linkName.trim() || new URL(url).hostname.replace('www.', '')

        const result = await createAttachment(
            cardId,
            url,
            displayName,
            'link',  // Use 'link' as file_type to identify URL attachments
            0
        )

        setIsAddingLink(false)

        if (result.error) {
            toast.error(result.error)
        } else {
            toast.success('Link attached')
            setLinkUrl('')
            setLinkName('')
            setShowLinkForm(false)
            onUpdate()
        }
    }

    const getFileIcon = (type?: string) => {
        if (type === 'link') return <Globe className="h-5 w-5" />
        if (type?.startsWith('image/')) return <ImageIcon className="h-5 w-5" />
        if (type === 'application/pdf') return <FileTextIcon className="h-5 w-5" />
        return <FileIcon className="h-5 w-5" />
    }

    const getFaviconUrl = (url: string) => {
        try {
            const domain = new URL(url).hostname
            return `https://www.google.com/s2/favicons?domain=${domain}&sz=32`
        } catch {
            return null
        }
    }

    const formatFileSize = (bytes?: number) => {
        if (!bytes) return ''
        if (bytes < 1024) return `${bytes} B`
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    }

    const imageAttachments = attachments.filter(a => a.file_type?.startsWith('image/'))
    const linkAttachments = attachments.filter(a => a.file_type === 'link')
    const otherAttachments = attachments.filter(a => !a.file_type?.startsWith('image/') && a.file_type !== 'link')

    return (
        <div className="space-y-4">
            <div className="flex items-center gap-4">
                <Paperclip className="h-5 w-5 text-slate-500" />
                <h3 className="font-medium text-slate-800 dark:text-slate-100">
                    Attachments {attachments.length > 0 && <span className="text-slate-400">({attachments.length})</span>}
                </h3>
            </div>

            <div className="pl-9 space-y-4">
                {/* Upload / Link buttons */}
                <div className="flex gap-2">
                    <div
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        className={cn(
                            "flex-1 border-2 border-dashed rounded-lg p-4 text-center transition-colors cursor-pointer",
                            isDragging
                                ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                                : "border-slate-300 dark:border-slate-600 hover:border-blue-400 hover:bg-slate-50 dark:hover:bg-slate-800/50",
                            isUploading && "opacity-50 pointer-events-none"
                        )}
                        onClick={() => fileInputRef.current?.click()}
                    >
                        <input
                            type="file"
                            ref={fileInputRef}
                            multiple
                            onChange={(e) => handleFileUpload(e.target.files)}
                            className="hidden"
                        />
                        <Upload className="h-5 w-5 mx-auto text-slate-400 mb-1" />
                        <p className="text-xs text-slate-500">
                            {isUploading ? 'Uploading...' : 'Upload files'}
                        </p>
                    </div>
                    <button
                        onClick={() => setShowLinkForm(!showLinkForm)}
                        className={cn(
                            "flex-1 border-2 border-dashed rounded-lg p-4 text-center transition-colors",
                            "border-slate-300 dark:border-slate-600 hover:border-blue-400 hover:bg-slate-50 dark:hover:bg-slate-800/50",
                            showLinkForm && "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                        )}
                    >
                        <Link2 className="h-5 w-5 mx-auto text-slate-400 mb-1" />
                        <p className="text-xs text-slate-500">Attach a link</p>
                    </button>
                </div>

                {/* Link Form */}
                {showLinkForm && (
                    <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-lg space-y-2">
                        <Input
                            placeholder="Paste any link here..."
                            value={linkUrl}
                            onChange={(e) => setLinkUrl(e.target.value)}
                            className="h-9 text-sm"
                            autoFocus
                        />
                        <Input
                            placeholder="Link name (optional)"
                            value={linkName}
                            onChange={(e) => setLinkName(e.target.value)}
                            className="h-9 text-sm"
                        />
                        <div className="flex gap-2 justify-end">
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                    setShowLinkForm(false)
                                    setLinkUrl('')
                                    setLinkName('')
                                }}
                            >
                                Cancel
                            </Button>
                            <Button
                                size="sm"
                                onClick={handleAddLink}
                                disabled={isAddingLink || !linkUrl.trim()}
                            >
                                {isAddingLink ? 'Adding...' : 'Attach'}
                            </Button>
                        </div>
                    </div>
                )}

                {/* Image Gallery */}
                {imageAttachments.length > 0 && (
                    <div className="space-y-2">
                        <h4 className="text-xs font-medium text-slate-500 uppercase">Images</h4>
                        <div className="grid grid-cols-3 gap-2">
                            {imageAttachments.map((attachment) => (
                                <div
                                    key={attachment.id}
                                    className={cn(
                                        "relative group aspect-video rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 border-2",
                                        currentCoverUrl === attachment.file_url
                                            ? "border-blue-500"
                                            : "border-transparent hover:border-slate-300 dark:hover:border-slate-600"
                                    )}
                                >
                                    <img
                                        src={attachment.file_url}
                                        alt={attachment.filename}
                                        className="w-full h-full object-cover"
                                    />

                                    {/* Cover badge */}
                                    {currentCoverUrl === attachment.file_url && (
                                        <div className="absolute top-1 left-1 px-1.5 py-0.5 bg-blue-500 text-white text-[10px] rounded font-medium">
                                            Cover
                                        </div>
                                    )}

                                    {/* Action overlay */}
                                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1">
                                        {currentCoverUrl === attachment.file_url ? (
                                            <Button
                                                size="sm"
                                                variant="secondary"
                                                className="h-6 text-xs px-2"
                                                onClick={(e) => {
                                                    e.stopPropagation()
                                                    handleRemoveCover()
                                                }}
                                            >
                                                Remove
                                            </Button>
                                        ) : (
                                            <Button
                                                size="sm"
                                                variant="secondary"
                                                className="h-6 text-xs px-2"
                                                onClick={(e) => {
                                                    e.stopPropagation()
                                                    handleSetAsCover(attachment.file_url, attachment.file_type)
                                                }}
                                            >
                                                <ImagePlus className="h-3 w-3 mr-1" />
                                                Cover
                                            </Button>
                                        )}
                                        <Button
                                            size="sm"
                                            variant="destructive"
                                            className="h-6 text-xs px-2"
                                            onClick={(e) => {
                                                e.stopPropagation()
                                                handleDeleteAttachment(attachment.id, attachment.file_url)
                                            }}
                                        >
                                            <Trash2 className="h-3 w-3" />
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Links Section */}
                {linkAttachments.length > 0 && (
                    <div className="space-y-2">
                        <h4 className="text-xs font-medium text-slate-500 uppercase">Links</h4>
                        {linkAttachments.map((attachment) => {
                            const faviconUrl = getFaviconUrl(attachment.file_url)
                            return (
                                <div key={attachment.id} className="flex gap-3 group hover:bg-slate-100 dark:hover:bg-slate-800 p-2 rounded-md transition-all">
                                    <div className="h-12 w-16 bg-slate-200 dark:bg-slate-700 rounded flex items-center justify-center shrink-0">
                                        {faviconUrl ? (
                                            <img src={faviconUrl} alt="" className="h-5 w-5" />
                                        ) : (
                                            <Globe className="h-5 w-5 text-slate-500" />
                                        )}
                                    </div>
                                    <div className="flex-1 py-0.5 min-w-0">
                                        <a
                                            href={attachment.file_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-2 hover:text-blue-600 transition-colors"
                                        >
                                            <span className="font-medium text-sm truncate">{attachment.filename}</span>
                                            <ExternalLink className="h-3 w-3 text-slate-400" />
                                        </a>
                                        <p className="text-xs text-slate-500 truncate">
                                            {attachment.file_url}
                                        </p>
                                    </div>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-500"
                                        onClick={() => handleDeleteAttachment(attachment.id, attachment.file_url)}
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            )
                        })}
                    </div>
                )}

                {/* Other Files List */}
                {otherAttachments.length > 0 && (
                    <div className="space-y-2">
                        <h4 className="text-xs font-medium text-slate-500 uppercase">Files</h4>
                        {otherAttachments.map((attachment) => (
                            <div key={attachment.id} className="flex gap-3 group hover:bg-slate-100 dark:hover:bg-slate-800 p-2 rounded-md transition-all">
                                <div className="h-12 w-16 bg-slate-200 dark:bg-slate-700 rounded flex items-center justify-center shrink-0">
                                    {getFileIcon(attachment.file_type)}
                                </div>
                                <div className="flex-1 py-0.5 min-w-0">
                                    <div className="flex items-center gap-2">
                                        <span className="font-medium text-sm truncate">{attachment.filename}</span>
                                        <a href={attachment.file_url} target="_blank" rel="noopener noreferrer">
                                            <ExternalLink className="h-3 w-3 text-slate-400 hover:text-slate-600" />
                                        </a>
                                    </div>
                                    <p className="text-xs text-slate-500">
                                        {formatFileSize(attachment.file_size)} • Added {formatDistanceToNow(new Date(attachment.created_at), { addSuffix: true })}
                                    </p>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-500"
                                    onClick={() => handleDeleteAttachment(attachment.id, attachment.file_url)}
                                >
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
