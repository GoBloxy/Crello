'use client'

import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import Link from '@tiptap/extension-link'
import Underline from '@tiptap/extension-underline'
import TaskList from '@tiptap/extension-task-list'
import TaskItem from '@tiptap/extension-task-item'
import Highlight from '@tiptap/extension-highlight'
import { Bold, Italic, List, ListOrdered, Link as LinkIcon, Underline as UnderIcon, Quote, Heading2, CheckSquare } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface EditorProps {
    content: string
    onChange: (content: string) => void
    placeholder?: string
    minHeight?: string
    className?: string
}

const MenuBar = ({ editor }: { editor: any }) => {
    if (!editor) return null

    return (
        <div className="flex flex-wrap gap-1 p-1 border-b bg-slate-50 dark:bg-slate-900 rounded-t-md">
            <Button
                variant="ghost"
                size="sm"
                onClick={() => editor.chain().focus().toggleBold().run()}
                className={cn('h-8 w-8 p-0', editor.isActive('bold') && 'bg-slate-200 dark:bg-slate-700')}
            >
                <Bold className="h-4 w-4" />
            </Button>
            <Button
                variant="ghost"
                size="sm"
                onClick={() => editor.chain().focus().toggleItalic().run()}
                className={cn('h-8 w-8 p-0', editor.isActive('italic') && 'bg-slate-200 dark:bg-slate-700')}
            >
                <Italic className="h-4 w-4" />
            </Button>
            <Button
                variant="ghost"
                size="sm"
                onClick={() => editor.chain().focus().toggleUnderline().run()}
                className={cn('h-8 w-8 p-0', editor.isActive('underline') && 'bg-slate-200 dark:bg-slate-700')}
            >
                <UnderIcon className="h-4 w-4" />
            </Button>
            <Button
                variant="ghost"
                size="sm"
                onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                className={cn('h-8 w-8 p-0', editor.isActive('heading', { level: 2 }) && 'bg-slate-200 dark:bg-slate-700')}
            >
                <Heading2 className="h-4 w-4" />
            </Button>
            <div className="w-px h-6 bg-slate-300 dark:bg-slate-700 mx-1 self-center" />
            <Button
                variant="ghost"
                size="sm"
                onClick={() => editor.chain().focus().toggleBulletList().run()}
                className={cn('h-8 w-8 p-0', editor.isActive('bulletList') && 'bg-slate-200 dark:bg-slate-700')}
            >
                <List className="h-4 w-4" />
            </Button>
            <Button
                variant="ghost"
                size="sm"
                onClick={() => editor.chain().focus().toggleOrderedList().run()}
                className={cn('h-8 w-8 p-0', editor.isActive('orderedList') && 'bg-slate-200 dark:bg-slate-700')}
            >
                <ListOrdered className="h-4 w-4" />
            </Button>
            <Button
                variant="ghost"
                size="sm"
                onClick={() => editor.chain().focus().toggleTaskList().run()}
                className={cn('h-8 w-8 p-0', editor.isActive('taskList') && 'bg-slate-200 dark:bg-slate-700')}
            >
                <CheckSquare className="h-4 w-4" />
            </Button>
            <div className="w-px h-6 bg-slate-300 dark:bg-slate-700 mx-1 self-center" />
            <Button
                variant="ghost"
                size="sm"
                onClick={() => editor.chain().focus().toggleBlockquote().run()}
                className={cn('h-8 w-8 p-0', editor.isActive('blockquote') && 'bg-slate-200 dark:bg-slate-700')}
            >
                <Quote className="h-4 w-4" />
            </Button>
        </div>
    )
}

export function Editor({ content, onChange, placeholder, minHeight = '150px', className }: EditorProps) {
    const editor = useEditor({
        extensions: [
            StarterKit,
            Placeholder.configure({
                placeholder: placeholder || 'Write something...',
            }),
            Link.configure({
                openOnClick: false,
            }),
            Underline,
            Highlight,
            TaskList,
            TaskItem.configure({
                nested: true,
            }),
        ],
        content,
        onUpdate: ({ editor }) => {
            onChange(editor.getHTML())
        },
        editorProps: {
            attributes: {
                class: cn(
                    'prose prose-sm dark:prose-invert focus:outline-none max-w-none p-4',
                    className
                ),
                style: `min-height: ${minHeight}`,
            },
        },
    })

    return (
        <div className="border rounded-md overflow-hidden focus-within:ring-2 focus-within:ring-blue-500 transition-all">
            <MenuBar editor={editor} />
            <EditorContent editor={editor} />
        </div>
    )
}
