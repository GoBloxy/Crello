export default function AuthLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <div className="min-h-screen relative flex items-center justify-center bg-slate-950 overflow-hidden">
            {/* Animated Gradient Background */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 via-indigo-950 to-slate-950" />

            {/* Decorative Elements */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/20 rounded-full blur-[120px] animate-pulse" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/20 rounded-full blur-[120px] animate-pulse delay-700" />

            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-from)_0%,_transparent_70%)] from-blue-500/5 pointer-events-none" />

            <div className="relative z-10 w-full max-w-md px-6 py-12">
                <div className="flex justify-center mb-8">
                    <div className="p-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 shadow-xl">
                        <div className="bg-blue-600 rounded-xl p-2.5 shadow-inner">
                            <svg className="h-8 w-8 text-white fill-current" viewBox="0 0 24 24">
                                <path d="M20,2H4C2.9,2,2,2.9,2,4v16c0,1.1,0.9,2,2,2h16c0,1.1,0.9,2,2,-2V4C22,2.9,21.1,2,20,2z M10,17c0,0.55-0.45,1-1,1H5 c-0.55,0-1-0.45-1-1V5c0-0.55,0.45-1,1-1h4c0.55,0,1,0.45,1,1V17z M19,13c0,0.55-0.45,1-1,1h-4c-0.55,0-1-0.45-1-1V5 c0-0.55,0.45-1,1-1h4c0.55,0,1,0.45,1,1V13z" />
                            </svg>
                        </div>
                    </div>
                </div>
                {children}
            </div>
        </div>
    )
}
