import { getBoards } from '@/lib/actions/boards'
import { BoardCard } from '@/components/board/BoardCard'
import { CreateBoardDialog } from '@/components/board/CreateBoardDialog'
import { Star, Clock } from 'lucide-react'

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
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6 max-w-md mx-auto">
                    <h2 className="text-red-800 dark:text-red-400 font-bold mb-2">Failed to load boards</h2>
                    <p className="text-red-600 dark:text-red-300 text-sm">{errorMsg}</p>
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
        <div className="max-w-6xl mx-auto px-4 py-6">
            {/* Starred Boards */}
            {starredBoards.length > 0 && (
                <section className="mb-8">
                    <div className="flex items-center gap-2 mb-3">
                        <Star className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                        <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
                            Starred boards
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
                        <Clock className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                        <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
                            Recently viewed
                        </h2>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                        {recentBoards.map((board) => (
                            <BoardCard key={board.id} board={board} />
                        ))}
                    </div>
                </section>
            )}

            {/* Your Workspaces */}
            <section>
                <div className="flex items-center justify-between mb-3">
                    <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
                        Your boards
                    </h2>
                </div>

                {boards && boards.length > 0 ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                        {boards.map((board) => (
                            <BoardCard key={board.id} board={board} />
                        ))}
                        <CreateBoardDialog isCard />
                    </div>
                ) : (
                    <div className="text-center py-10 bg-slate-50 dark:bg-slate-800/50 rounded-lg border-2 border-dashed border-slate-200 dark:border-slate-700">
                        <h3 className="text-base font-medium text-slate-700 dark:text-slate-300 mb-1">
                            No boards yet
                        </h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
                            Create your first board to get started
                        </p>
                        <CreateBoardDialog />
                    </div>
                )}
            </section>
        </div>
    )
}
