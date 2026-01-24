import { getBoards } from '@/lib/actions/boards'
import { BoardCard } from '@/components/board/BoardCard'
import { CreateBoardDialog } from '@/components/board/CreateBoardDialog'
import { Star, Clock, GraduationCap, BookOpen } from 'lucide-react'

// Force dynamic rendering - this page uses auth/cookies
export const dynamic = 'force-dynamic'

export default async function BoardsPage() {
    let boards: any[] | null = null
    let errorMsg: string | null = null

    try {
        boards = await getBoards() as any[] | null
    } catch (e: any) {
        console.error('Error fetching boards:', e)
        errorMsg = e.message || 'An unexpected error occurred while fetching boards.'
    }

    if (errorMsg) {
        return (
            <div className="max-w-4xl mx-auto px-4 py-12 text-center">
                <div className="bg-red-900/20 border border-red-800 rounded-lg p-6 max-w-md mx-auto">
                    <h2 className="text-red-400 font-bold mb-2">Failed to load boards</h2>
                    <p className="text-red-300 text-sm">{errorMsg}</p>
                    <p className="mt-4 text-xs text-slate-500">
                        Make sure you have run the database migrations in your Supabase SQL Editor.
                    </p>
                </div>
            </div>
        )
    }

    const starredBoards = boards?.filter((b) => b.starred) || []
    const recentBoards = boards?.slice(0, 4) || []

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
            <div className="max-w-6xl mx-auto px-4 py-6">
                {/* Header */}
                <div className="flex items-center gap-3 mb-8">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-blue-600 rounded-xl flex items-center justify-center">
                        <GraduationCap className="h-6 w-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-white">Study Dashboard</h1>
                        <p className="text-slate-400 text-sm">Track courses, resources, and team progress</p>
                    </div>
                </div>

                {/* Starred Boards */}
                {starredBoards.length > 0 && (
                    <section className="mb-8">
                        <div className="flex items-center gap-2 mb-3">
                            <Star className="h-4 w-4 text-yellow-500" />
                            <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wide">
                                Pinned Subjects
                            </h2>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                            {starredBoards.map((board) => (
                                <BoardCard key={board.id} board={board} />
                            ))}
                        </div>
                    </section>
                )}

                {/* Recently viewed */}
                {recentBoards.length > 0 && (
                    <section className="mb-8">
                        <div className="flex items-center gap-2 mb-3">
                            <Clock className="h-4 w-4 text-blue-400" />
                            <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wide">
                                Recent Activity
                            </h2>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                            {recentBoards.map((board) => (
                                <BoardCard key={board.id} board={board} />
                            ))}
                        </div>
                    </section>
                )}

                {/* All Boards */}
                <section>
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                            <BookOpen className="h-4 w-4 text-purple-400" />
                            <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wide">
                                All Subjects
                            </h2>
                        </div>
                    </div>

                    {boards && boards.length > 0 ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                            {boards.map((board) => (
                                <BoardCard key={board.id} board={board} />
                            ))}
                            <CreateBoardDialog isCard />
                        </div>
                    ) : (
                        <div className="text-center py-16 bg-slate-800/50 rounded-xl border-2 border-dashed border-slate-700">
                            <GraduationCap className="h-12 w-12 text-purple-500/50 mx-auto mb-3" />
                            <h3 className="text-lg font-medium text-white mb-1">
                                No subjects yet
                            </h3>
                            <p className="text-sm text-slate-400 mb-6">
                                Create your first subject board to start tracking progress
                            </p>
                            <CreateBoardDialog />
                        </div>
                    )}
                </section>
            </div>
        </div>
    )
}
