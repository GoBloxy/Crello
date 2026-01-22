'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Trello, Search, Bell, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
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
            <header className="h-14 bg-slate-900/95 backdrop-blur-sm border-b border-slate-700 flex items-center justify-between px-4 sticky top-0 z-50">
                {/* Left section */}
                <div className="flex items-center gap-4">
                    <Link href="/boards" className="flex items-center gap-2 text-white hover:opacity-80 transition-opacity">
                        <Trello className="h-6 w-6 text-blue-400" />
                        <span className="font-bold text-lg hidden sm:block">Trello Clone</span>
                    </Link>

                    <nav className="hidden md:flex items-center gap-1">
                        <Button
                            variant="ghost"
                            size="sm"
                            asChild
                            className={`text-slate-300 hover:text-white hover:bg-slate-700 ${pathname === '/boards' ? 'bg-slate-700 text-white' : ''
                                }`}
                        >
                            <Link href="/boards">Boards</Link>
                        </Button>
                    </nav>

                    <Tooltip>
                        <TooltipTrigger asChild>
                            <div>
                                <CreateBoardDialog variant="navbar" />
                            </div>
                        </TooltipTrigger>
                        <TooltipContent>Create new board</TooltipContent>
                    </Tooltip>
                </div>

                {/* Center section - Search */}
                <div className="flex-1 max-w-md mx-4 hidden md:block">
                    <NavbarSearch />
                </div>

                {/* Right section */}
                <div className="flex items-center gap-2">
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button variant="ghost" size="icon" className="text-slate-300 hover:text-white hover:bg-slate-700">
                                <Bell className="h-5 w-5" />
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
