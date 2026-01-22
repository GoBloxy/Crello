'use client'

import { useState, useEffect, useRef } from 'react'
import { Search as SearchIcon, Loader2, Trello } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'

export function NavbarSearch() {
    const [query, setQuery] = useState('')
    const [results, setResults] = useState<any[]>([])
    const [loading, setLoading] = useState(false)
    const [isOpen, setIsOpen] = useState(false)
    const containerRef = useRef<HTMLDivElement>(null)
    const supabase = createClient()
    const router = useRouter()

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    useEffect(() => {
        const searchBoards = async () => {
            if (query.length < 2) {
                setResults([])
                return
            }

            setLoading(true)
            const { data } = await supabase
                .from('boards')
                .select('id, title, background')
                .ilike('title', `%${query}%`)
                .limit(5)

            setResults(data || [])
            setLoading(false)
        }

        const timer = setTimeout(searchBoards, 300)
        return () => clearTimeout(timer)
    }, [query, supabase])

    const handleSelect = (boardId: string) => {
        router.push(`/boards/${boardId}`)
        setIsOpen(false)
        setQuery('')
    }

    return (
        <div className="relative w-full max-w-md" ref={containerRef}>
            <div className="relative">
                <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                    placeholder="Search boards..."
                    value={query}
                    onChange={(e) => {
                        setQuery(e.target.value)
                        setIsOpen(true)
                    }}
                    onFocus={() => setIsOpen(true)}
                    className="w-full pl-10 bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-400 focus:bg-slate-700/50 focus:border-blue-500 rounded-xl h-10 transition-all"
                />
                {loading && (
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                        <Loader2 className="h-4 w-4 text-slate-400 animate-spin" />
                    </div>
                )}
            </div>

            {isOpen && (query.length >= 2 || results.length > 0) && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl overflow-hidden z-[100]">
                    {results.length > 0 ? (
                        <div className="py-2">
                            <p className="px-4 py-1 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Boards</p>
                            {results.map((board) => (
                                <button
                                    key={board.id}
                                    onClick={() => handleSelect(board.id)}
                                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-slate-800 transition-colors text-left"
                                >
                                    <div
                                        className="h-8 w-12 rounded bg-cover bg-center shrink-0 border border-white/10"
                                        style={{ background: board.background?.includes('gradient') ? board.background : board.background }}
                                    />
                                    <div className="flex flex-col">
                                        <span className="text-sm font-medium text-white">{board.title}</span>
                                    </div>
                                </button>
                            ))}
                        </div>
                    ) : query.length >= 2 ? (
                        <div className="p-8 text-center">
                            <p className="text-sm text-slate-400">No boards found for "{query}"</p>
                        </div>
                    ) : null}
                </div>
            )}
        </div>
    )
}
