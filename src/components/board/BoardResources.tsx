'use client'

import { useState, useEffect } from 'react'
import {
    BookOpen,
    FileText,
    Video,
    Link2,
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
    CheckCircle2,
    Circle,
    Users,
    Clock,
    BookMarked,
    FileQuestion,
    Presentation,
    NotebookPen,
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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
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
import { useAuth } from '@/components/providers'

// Education-focused categories
const CATEGORIES: { value: ResourceCategory; label: string; icon: React.ReactNode; color: string }[] = [
    { value: 'course', label: 'Courses', icon: <GraduationCap className="h-4 w-4" />, color: 'bg-purple-500' },
    { value: 'playlist', label: 'Lecture Series', icon: <ListVideo className="h-4 w-4" />, color: 'bg-blue-500' },
    { value: 'book', label: 'Textbooks', icon: <BookMarked className="h-4 w-4" />, color: 'bg-green-500' },
    { value: 'article', label: 'Notes & Docs', icon: <NotebookPen className="h-4 w-4" />, color: 'bg-yellow-500' },
    { value: 'video', label: 'Videos', icon: <Video className="h-4 w-4" />, color: 'bg-red-500' },
    { value: 'link', label: 'Assignments', icon: <FileQuestion className="h-4 w-4" />, color: 'bg-orange-500' },
    { value: 'other', label: 'Other', icon: <Folder className="h-4 w-4" />, color: 'bg-slate-500' },
]

interface BoardResourcesProps {
    boardId: string
}

export function BoardResources({ boardId }: BoardResourcesProps) {
    const { profile } = useAuth()
    const [open, setOpen] = useState(false)
    const [resources, setResources] = useState<BoardResource[]>([])
    const [isLoading, setIsLoading] = useState(false)
    const [showAddForm, setShowAddForm] = useState(false)
    const [editingResource, setEditingResource] = useState<BoardResource | null>(null)
    const [filterCategory, setFilterCategory] = useState<ResourceCategory | null>(null)
    const [completedResources, setCompletedResources] = useState<Set<string>>(new Set())

    // Form state
    const [category, setCategory] = useState<ResourceCategory>('course')
    const [title, setTitle] = useState('')
    const [url, setUrl] = useState('')
    const [description, setDescription] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)

    // Load completed status from localStorage
    useEffect(() => {
        const saved = localStorage.getItem(`completed_resources_${boardId}`)
        if (saved) {
            setCompletedResources(new Set(JSON.parse(saved)))
        }
    }, [boardId])

    const toggleCompleted = (resourceId: string) => {
        setCompletedResources(prev => {
            const next = new Set(prev)
            if (next.has(resourceId)) {
                next.delete(resourceId)
            } else {
                next.add(resourceId)
            }
            localStorage.setItem(`completed_resources_${boardId}`, JSON.stringify([...next]))
            return next
        })
    }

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

    const getCategoryData = (cat: ResourceCategory) => {
        return CATEGORIES.find(c => c.value === cat) || CATEGORIES[6]
    }

    const groupedResources = CATEGORIES.reduce((acc, cat) => {
        acc[cat.value] = resources.filter(r => r.category === cat.value)
        return acc
    }, {} as Record<ResourceCategory, BoardResource[]>)

    const filteredResources = filterCategory
        ? resources.filter(r => r.category === filterCategory)
        : resources

    const completedCount = [...completedResources].filter(id =>
        resources.some(r => r.id === id)
    ).length

    const progressPercent = resources.length > 0
        ? Math.round((completedCount / resources.length) * 100)
        : 0

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
                <Button variant="ghost" size="sm" className="h-8 gap-1.5 text-white/90 hover:text-white hover:bg-white/20">
                    <BookOpen className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Resources</span>
                    {resources.length > 0 && (
                        <span className="ml-1 text-xs bg-white/20 px-1.5 rounded-full">
                            {completedCount}/{resources.length}
                        </span>
                    )}
                </Button>
            </SheetTrigger>
            <SheetContent className="w-full sm:max-w-lg overflow-y-auto bg-slate-900 border-slate-700">
                <SheetHeader>
                    <SheetTitle className="flex items-center justify-between text-white">
                        <div className="flex items-center gap-2">
                            <GraduationCap className="h-5 w-5 text-purple-400" />
                            <span>Study Resources</span>
                        </div>
                        <Button
                            size="sm"
                            onClick={() => {
                                resetForm()
                                setShowAddForm(true)
                            }}
                            disabled={showAddForm}
                            className="bg-purple-600 hover:bg-purple-700"
                        >
                            <Plus className="h-4 w-4 mr-1" />
                            Add
                        </Button>
                    </SheetTitle>
                </SheetHeader>

                <div className="mt-6 space-y-4">
                    {/* Progress Overview */}
                    {resources.length > 0 && (
                        <div className="p-4 bg-gradient-to-r from-purple-900/50 to-blue-900/50 rounded-lg border border-purple-500/30">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-sm font-medium text-white">Your Progress</span>
                                <span className="text-2xl font-bold text-white">{progressPercent}%</span>
                            </div>
                            <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-gradient-to-r from-purple-500 to-blue-500 transition-all duration-500"
                                    style={{ width: `${progressPercent}%` }}
                                />
                            </div>
                            <p className="text-xs text-slate-400 mt-2">
                                {completedCount} of {resources.length} resources completed
                            </p>
                        </div>
                    )}

                    {/* Add/Edit Form */}
                    {showAddForm && (
                        <div className="p-4 bg-slate-800 rounded-lg space-y-3 border border-slate-700">
                            <div className="flex items-center justify-between">
                                <h4 className="font-medium text-sm text-white">
                                    {editingResource ? 'Edit Resource' : 'Add Resource'}
                                </h4>
                                <Button variant="ghost" size="icon" className="h-6 w-6 text-slate-400" onClick={resetForm}>
                                    <X className="h-4 w-4" />
                                </Button>
                            </div>

                            {/* Category Selector */}
                            <div className="grid grid-cols-4 gap-1">
                                {CATEGORIES.slice(0, 4).map((cat) => (
                                    <button
                                        key={cat.value}
                                        onClick={() => setCategory(cat.value)}
                                        className={cn(
                                            "flex flex-col items-center gap-1 p-2 rounded-lg text-xs transition-all",
                                            category === cat.value
                                                ? "bg-purple-600 text-white"
                                                : "bg-slate-700 text-slate-400 hover:bg-slate-600"
                                        )}
                                    >
                                        {cat.icon}
                                        <span className="truncate w-full text-center">{cat.label}</span>
                                    </button>
                                ))}
                            </div>
                            <div className="grid grid-cols-3 gap-1">
                                {CATEGORIES.slice(4).map((cat) => (
                                    <button
                                        key={cat.value}
                                        onClick={() => setCategory(cat.value)}
                                        className={cn(
                                            "flex flex-col items-center gap-1 p-2 rounded-lg text-xs transition-all",
                                            category === cat.value
                                                ? "bg-purple-600 text-white"
                                                : "bg-slate-700 text-slate-400 hover:bg-slate-600"
                                        )}
                                    >
                                        {cat.icon}
                                        <span className="truncate w-full text-center">{cat.label}</span>
                                    </button>
                                ))}
                            </div>

                            <Input
                                placeholder="Resource title (e.g., Linear Algebra Lecture 1)"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className="bg-slate-900 border-slate-600 text-white"
                            />

                            <Input
                                placeholder="URL (YouTube, Drive, etc.)"
                                value={url}
                                onChange={(e) => setUrl(e.target.value)}
                                className="bg-slate-900 border-slate-600 text-white"
                            />

                            <Textarea
                                placeholder="Notes or description (optional)"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                rows={2}
                                className="bg-slate-900 border-slate-600 text-white resize-none"
                            />

                            <div className="flex justify-end gap-2">
                                <Button variant="ghost" size="sm" onClick={resetForm} className="text-slate-400">
                                    Cancel
                                </Button>
                                <Button size="sm" onClick={handleSubmit} disabled={isSubmitting} className="bg-purple-600 hover:bg-purple-700">
                                    {isSubmitting ? 'Saving...' : editingResource ? 'Update' : 'Add'}
                                </Button>
                            </div>
                        </div>
                    )}

                    {/* Resources List */}
                    {isLoading ? (
                        <div className="py-8 text-center text-slate-500">
                            <div className="animate-spin rounded-full h-8 w-8 border-2 border-purple-500 border-t-transparent mx-auto mb-2" />
                            Loading resources...
                        </div>
                    ) : resources.length === 0 ? (
                        <div className="py-12 text-center text-slate-500">
                            <BookOpen className="h-16 w-16 mx-auto mb-3 opacity-30" />
                            <p className="text-lg font-medium text-white">No resources yet</p>
                            <p className="text-sm mt-1">Add courses, lectures, notes, and more</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {/* Filter buttons */}
                            <div className="flex flex-wrap gap-1.5">
                                <button
                                    onClick={() => setFilterCategory(null)}
                                    className={cn(
                                        "px-2.5 py-1 text-xs rounded-full transition-colors",
                                        filterCategory === null
                                            ? "bg-purple-600 text-white"
                                            : "bg-slate-800 text-slate-400 hover:bg-slate-700"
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
                                                "px-2.5 py-1 text-xs rounded-full flex items-center gap-1 transition-colors",
                                                filterCategory === cat.value
                                                    ? "bg-purple-600 text-white"
                                                    : "bg-slate-800 text-slate-400 hover:bg-slate-700"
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
                                        isCompleted={completedResources.has(resource.id)}
                                        onToggleComplete={() => toggleCompleted(resource.id)}
                                        getFaviconUrl={getFaviconUrl}
                                        getCategoryData={getCategoryData}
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
    isCompleted,
    onToggleComplete,
    getFaviconUrl,
    getCategoryData,
    onEdit,
    onDelete,
}: {
    resource: BoardResource
    isCompleted: boolean
    onToggleComplete: () => void
    getFaviconUrl: (url: string) => string | null
    getCategoryData: (cat: ResourceCategory) => { value: string; label: string; icon: React.ReactNode; color: string }
    onEdit: (resource: BoardResource) => void
    onDelete: (id: string) => void
}) {
    const faviconUrl = getFaviconUrl(resource.url)
    const catData = getCategoryData(resource.category)

    return (
        <div className={cn(
            "group flex gap-3 p-3 rounded-lg border transition-all",
            isCompleted
                ? "bg-green-900/20 border-green-500/30"
                : "bg-slate-800/50 border-slate-700 hover:border-purple-500/50"
        )}>
            {/* Completion checkbox */}
            <button
                onClick={onToggleComplete}
                className="shrink-0 mt-0.5"
            >
                {isCompleted ? (
                    <CheckCircle2 className="h-5 w-5 text-green-500" />
                ) : (
                    <Circle className="h-5 w-5 text-slate-500 hover:text-purple-400" />
                )}
            </button>

            {/* Favicon/Icon */}
            <div className={cn(
                "h-10 w-10 rounded-lg flex items-center justify-center shrink-0",
                catData.color
            )}>
                {faviconUrl ? (
                    <img src={faviconUrl} alt="" className="h-5 w-5" />
                ) : (
                    <span className="text-white">{catData.icon}</span>
                )}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                    <a
                        href={resource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={cn(
                            "font-medium text-sm transition-colors line-clamp-1",
                            isCompleted
                                ? "text-green-400 line-through"
                                : "text-white hover:text-purple-400"
                        )}
                    >
                        {resource.title}
                    </a>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <a
                            href={resource.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1 hover:bg-slate-700 rounded"
                        >
                            <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                        </a>
                        <button
                            onClick={() => onEdit(resource)}
                            className="p-1 hover:bg-slate-700 rounded"
                        >
                            <Pencil className="h-3.5 w-3.5 text-slate-400" />
                        </button>
                        <button
                            onClick={() => onDelete(resource.id)}
                            className="p-1 hover:bg-red-900/50 rounded"
                        >
                            <Trash2 className="h-3.5 w-3.5 text-red-400" />
                        </button>
                    </div>
                </div>

                {resource.description && (
                    <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">
                        {resource.description}
                    </p>
                )}

                <div className="flex items-center gap-2 mt-1.5">
                    <span className={cn(
                        "text-[10px] px-1.5 py-0.5 rounded text-white",
                        catData.color
                    )}>
                        {catData.label}
                    </span>
                    <span className="text-[10px] text-slate-500 truncate">
                        {new URL(resource.url).hostname.replace('www.', '')}
                    </span>
                </div>
            </div>
        </div>
    )
}
