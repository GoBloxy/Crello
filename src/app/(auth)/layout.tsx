import { LayoutGrid } from 'lucide-react'
import Link from 'next/link'

export default function AuthLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
            {/* Header */}
            <header className="py-6 px-4">
                <div className="max-w-6xl mx-auto">
                    <Link href="/" className="inline-flex items-center gap-2">
                        <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                            <LayoutGrid className="h-4 w-4 text-white" />
                        </div>
                        <span className="font-bold text-lg text-slate-800 dark:text-white">Trello</span>
                    </Link>
                </div>
            </header>

            {/* Content */}
            <main className="flex-1 flex items-center justify-center px-4 py-8">
                {children}
            </main>

            {/* Footer */}
            <footer className="py-6 px-4 text-center">
                <p className="text-sm text-slate-500">
                    © 2026 Trello Clone. A college team project.
                </p>
            </footer>
        </div>
    )
}
