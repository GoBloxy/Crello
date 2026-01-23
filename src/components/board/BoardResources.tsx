'use client'

import { useState, useEffect } from 'react'
import {
    BookOpen,
    FileText,
    Video,
    Link2,
    MoreHorizontal,
    Plus,
    Trash2,
    Pencil,
    ExternalLink,
    Globe,
    X,
    GraduationCap,
    ListVideo,
    Folder,
    ChevronDown,
} from 'lucide-react'
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import {
    getResources,
    createResource,
    updateResource,
    deleteResource,
    type ResourceCategory,
    type BoardResource,
} from '@/lib/actions/resources'

const CATEGORIES: { value: ResourceCategory; label: string; icon: React.ReactNode }[] = [
    { value: 'course', label: 'Courses', icon: <GraduationCap className="h-4 w-4" /> },
    { value: 'playlist', label: 'Playlists', icon: <ListVideo className="h-4 w-4" /> },
    { value: 'book', label: 'Books', icon: <BookOpen className="h-4 w-4" /> },
    { value: 'article', label: 'Articles', icon: <FileText className="h-4 w-4" /> },
    { value: 'video', label: 'Videos', icon: <Video className="h-4 w-4" /> },
    { value: 'link', label: 'Links', icon: <Link2 className="h-4 w-4" /> },
    { value: 'other', label: 'Other', icon: <Folder className="h-4 w-4" /> },
]

interface BoardResourcesProps {
    boardId: string
}

export function BoardResources({ boardId }: BoardResourcesProps) {
    const [open, setOpen] = useState(false)
    const [resources, setResources] = useState<BoardResource[]>([])
    const [isLoading, setIsLoading] = useState(false)
    const [showAddForm, setShowAddForm] = useState(false)
    const [editingResource, setEditingResource] = useState<BoardResource | null>(null)
    const [filterCategory, setFilterCategory] = useState<ResourceCategory | null>(null)
    
    // Form state
    const [category, setCategory] = useState<ResourceCategory>('course')
    const [title, setTitle] = useState('')
    const [url, setUrl] = useState('')
    const [description, setDescription] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)

    const fetchResources = async () => {
        setIsLoading(true)
        const result = await getResources(boardId)
        if (result.data) {
            setResources(result.data)
        }
        setIsLoading(false)
    }

    useEffect(() => {
        if (open) {
            fetchResources()
        }
    }, [open, boardId])

    const resetForm = () => {
        setCategory('course')
        setTitle('')
        setUrl('')
        setDescription('')
        setEditingResource(null)
        setShowAddForm(false)
    }

    const handleSubmit = async () => {
        if (!title.trim() || !url.trim()) {
            toast.error('Please enter title and URL')
            return
        }

        // Validate URL
        let validUrl = url.trim()
        if (!validUrl.startsWith('http://') && !validUrl.startsWith('https://')) {
            validUrl = 'https://' + validUrl
        }

        setIsSubmitting(true)

        if (editingResource) {
            const result = await updateResource(editingResource.id, {
                category,
                title: title.trim(),
                url: validUrl,
                description: description.trim() || undefined,
            })
            if (result.error) {
                toast.error(result.error)
            } else {
                toast.success('Resource updated')
                fetchResources()
                resetForm()
            }
        } else {
            const result = await createResource(
                boardId,
                category,
                title.trim(),
                validUrl,
                description.trim() || undefined
            )
            if (result.error) {
                toast.error(result.error)
            } else {
                toast.success('Resource added')
                fetchResources()
                resetForm()
            }
        }

        setIsSubmitting(false)
    }

    const handleEdit = (resource: BoardResource) => {
        setEditingResource(resource)
        setCategory(resource.category)
        setTitle(resource.title)
        setUrl(resource.url)
        setDescription(resource.description || '')
        setShowAddForm(true)
    }

    const handleDelete = async (resourceId: string) => {
        if (confirm('Delete this resource?')) {
            const result = await deleteResource(resourceId)
            if (result.error) {
                toast.error(result.error)
            } else {
                toast.success('Resource deleted')
                fetchResources()
            }
        }
    }

    const getFaviconUrl = (url: string) => {
        try {
            const domain = new URL(url).hostname
            return `https://www.google.com/s2/favicons?domain=${domain}&sz=32`
        } catch {
            return null
        }
    }

    const getCategoryIcon = (cat: ResourceCategory) => {
        return CATEGORIES.find(c => c.value === cat)?.icon || <Globe className="h-4 w-4" />
    }

    const groupedResources = CATEGORIES.reduce((acc, cat) => {
        acc[cat.value] = resources.filter(r => r.category === cat.value)
        return acc
    }, {} as Record<ResourceCategory, BoardResource[]>)

    const filteredResources = filterCategory
        ? resources.filter(r => r.category === filterCategory)
        : resources

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
                <Button variant="ghost" size="sm" className="h-8 gap-1.5 text-white/90 hover:text-white hover:bg-white/20">
                    <BookOpen className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Resources</span>
                </Button>
            </SheetTrigger>
            <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
                <SheetHeader>
                    <SheetTitle className="flex items-center justify-between">
                        <span>Board Resources</span>
                        <Button
                            size="sm"
                            onClick={() => {
                                resetForm()
                                setShowAddForm(true)
                            }}
                            disabled={showAddForm}
                        >
                            <Plus className="h-4 w-4 mr-1" />
                            Add
                        </Button>
                    </SheetTitle>
                </SheetHeader>

                <div className="mt-6 space-y-4">
                    {/* Add/Edit Form */}
                    {showAddForm && (
                        <div className="p-4 bg-slate-100 dark:bg-slate-800 rounded-lg space-y-3">
                            <div className="flex items-center justify-between">
                                <h4 className="font-medium text-sm">
                                    {editingResource ? 'Edit Resource' : 'Add Resource'}
                                </h4>
                                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={resetForm}>
                                    <X className="h-4 w-4" />
                                </Button>
                            </div>

                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="outline" className="w-full justify-between">
                                        <span className="flex items-center gap-2">
                                            {CATEGORIES.find(c => c.value === category)?.icon}
                                            {CATEGORIES.find(c => c.value === category)?.label}
                                        </span>
                                        <ChevronDown className="h-4 w-4 opacity-50" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent className="w-full">
                                    {CATEGORIES.map((cat) => (
                                        <DropdownMenuItem 
                                            key={cat.value} 
                                            onClick={() => setCategory(cat.value)}
                                            className="flex items-center gap-2"
                                        >
                                            {cat.icon}
                                            {cat.label}
                                        </DropdownMenuItem>
                                    ))}
                                </DropdownMenuContent>
                            </DropdownMenu>

                            <Input
                                placeholder="Title"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                            />

                            <Input
                                placeholder="URL"
                                value={url}
                                onChange={(e) => setUrl(e.target.value)}
                            />

                            <Textarea
                                placeholder="Description (optional)"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                rows={2}
                            />

                            <div className="flex justify-end gap-2">
                                <Button variant="ghost" size="sm" onClick={resetForm}>
                                    Cancel
                                </Button>
                                <Button size="sm" onClick={handleSubmit} disabled={isSubmitting}>
                                    {isSubmitting ? 'Saving...' : editingResource ? 'Update' : 'Add'}
                                </Button>
                            </div>
                        </div>
                    )}

                    {/* Resources List */}
                    {isLoading ? (
                        <div className="py-8 text-center text-slate-500">
                            Loading resources...
                        </div>
                    ) : resources.length === 0 ? (
                        <div className="py-8 text-center text-slate-500">
                            <BookOpen className="h-12 w-12 mx-auto mb-2 opacity-30" />
                            <p>No resources yet</p>
                            <p className="text-sm">Add courses, playlists, books, and more</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {/* Filter buttons */}
                            <div className="flex flex-wrap gap-1">
                                <button
                                    onClick={() => setFilterCategory(null)}
                                    className={cn(
                                        "px-2 py-1 text-xs rounded-md transition-colors",
                                        filterCategory === null
                                            ? "bg-blue-600 text-white"
                                            : "bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700"
                                    )}
                                >
                                    All ({resources.length})
                                </button>
                                {CATEGORIES.map((cat) => {
                                    const count = groupedResources[cat.value]?.length || 0
                                    if (count === 0) return null
                                    return (
                                        <button
                                            key={cat.value}
                                            onClick={() => setFilterCategory(cat.value)}
                                            className={cn(
                                                "px-2 py-1 text-xs rounded-md flex items-center gap-1 transition-colors",
                                                filterCategory === cat.value
                                                    ? "bg-blue-600 text-white"
                                                    : "bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700"
                                            )}
                                        >
                                            {cat.icon}
                                            {count}
                                        </button>
                                    )
                                })}
                            </div>

                            {/* Resource cards */}
                            <div className="space-y-2">
                                {filteredResources.map((resource) => (
                                    <ResourceCard
                                        key={resource.id}
                                        resource={resource}
                                        getFaviconUrl={getFaviconUrl}
                                        getCategoryIcon={getCategoryIcon}
                                        onEdit={handleEdit}
                                        onDelete={handleDelete}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </SheetContent>
        </Sheet>
    )
}

function ResourceCard({
    resource,
    getFaviconUrl,
    getCategoryIcon,
    onEdit,
    onDelete,
}: {
    resource: BoardResource
    getFaviconUrl: (url: string) => string | null
    getCategoryIcon: (cat: ResourceCategory) => React.ReactNode
    onEdit: (resource: BoardResource) => void
    onDelete: (id: string) => void
}) {
    const faviconUrl = getFaviconUrl(resource.url)

    return (
        <div className="group flex gap-3 p-3 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500 transition-colors">
            <div className="h-10 w-10 bg-slate-100 dark:bg-slate-700 rounded-lg flex items-center justify-center shrink-0">
                {faviconUrl ? (
                    <img src={faviconUrl} alt="" className="h-5 w-5" />
                ) : (
                    getCategoryIcon(resource.category)
                )}
            </div>

            <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                    <a
                        href={resource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-sm hover:text-blue-600 dark:hover:text-blue-400 transition-colors line-clamp-1"
                    >
                        {resource.title}
                    </a>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <a
                            href={resource.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded"
                        >
                            <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                        </a>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <button className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded">
                                    <MoreHorizontal className="h-3.5 w-3.5 text-slate-400" />
                                </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => onEdit(resource)}>
                                    <Pencil className="h-4 w-4 mr-2" />
                                    Edit
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                    onClick={() => onDelete(resource.id)}
                                    className="text-red-600"
                                >
                                    <Trash2 className="h-4 w-4 mr-2" />
                                    Delete
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>

                {resource.description && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5">
                        {resource.description}
                    </p>
                )}

                <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] px-1.5 py-0.5 bg-slate-100 dark:bg-slate-700 rounded text-slate-500 dark:text-slate-400 capitalize">
                        {resource.category}
                    </span>
                    <span className="text-[10px] text-slate-400 truncate">
                        {new URL(resource.url).hostname.replace('www.', '')}
                    </span>
                </div>
            </div>
        </div>
    )
}
