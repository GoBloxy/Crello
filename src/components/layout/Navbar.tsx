'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutGrid, Bell, ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { UserMenu } from './UserMenu'
import { NavbarSearch } from './NavbarSearch'
import { CreateBoardDialog } from '@/components/board/CreateBoardDialog'
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip'

export function Navbar() {
    const pathname = usePathname()

    return (
        <TooltipProvider>
            <header className="h-11 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-3 sticky top-0 z-50">
                {/* Left section */}
                <div className="flex items-center gap-2">
                    <Link 
                        href="/boards" 
                        className="flex items-center gap-2 px-2 py-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                        <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-blue-600 rounded flex items-center justify-center">
                            <LayoutGrid className="h-3.5 w-3.5 text-white" />
                        </div>
                        <span className="font-bold text-slate-800 dark:text-white hidden sm:block">Trello</span>
                    </Link>

                    <div className="hidden md:flex items-center">
                        <Button
                            variant="ghost"
                            size="sm"
                            asChild
                            className={`h-8 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 ${
                                pathname === '/boards' ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white' : ''
                            }`}
                        >
                            <Link href="/boards">Boards</Link>
                        </Button>
                    </div>

                    <CreateBoardDialog variant="navbar" />
                </div>

                {/* Center section - Search */}
                <div className="flex-1 max-w-lg mx-4 hidden md:block">
                    <NavbarSearch />
                </div>

                {/* Right section */}
                <div className="flex items-center gap-1">
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-8 w-8 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                            >
                                <Bell className="h-4 w-4" />
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>Notifications</TooltipContent>
                    </Tooltip>

                    <UserMenu />
                </div>
            </header>
        </TooltipProvider>
    )
}
