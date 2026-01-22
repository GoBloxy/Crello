import { getBoards } from '@/lib/actions/boards'
import { BoardCard } from '@/components/board/BoardCard'
import { CreateBoardDialog } from '@/components/board/CreateBoardDialog'
import { Star, LayoutGrid } from 'lucide-react'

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
            <div className="container mx-auto px-4 py-12 text-center">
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
    const otherBoards = boards?.filter((b) => !b.starred) || []

    return (
        <div className="container mx-auto px-4 py-8">
            {/* Starred Boards */}
            {starredBoards.length > 0 && (
                <section className="mb-8">
                    <div className="flex items-center gap-2 mb-4">
                        <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
                        <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
                            Starred boards
                        </h2>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {starredBoards.map((board) => (
                            <BoardCard key={board.id} board={board} />
                        ))}
                    </div>
                </section>
            )}

            {/* All Boards */}
            <section>
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                        <LayoutGrid className="h-5 w-5 text-slate-600 dark:text-slate-400" />
                        <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
                            Your boards
                        </h2>
                    </div>
                    <CreateBoardDialog />
                </div>

                {boards && boards.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {otherBoards.map((board) => (
                            <BoardCard key={board.id} board={board} />
                        ))}
                        <CreateBoardDialog isCard />
                    </div>
                ) : (
                    <div className="text-center py-12 bg-slate-100 dark:bg-slate-800 rounded-lg">
                        <LayoutGrid className="h-12 w-12 mx-auto text-slate-400 mb-4" />
                        <h3 className="text-lg font-medium text-slate-700 dark:text-slate-300 mb-2">
                            No boards yet
                        </h3>
                        <p className="text-slate-500 dark:text-slate-400 mb-4">
                            Create your first board to get started
                        </p>
                        <CreateBoardDialog />
                    </div>
                )}
            </section>
        </div>
    )
}
