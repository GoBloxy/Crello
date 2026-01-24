import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { GraduationCap, ArrowRight, BookOpen, Users, Trophy, CheckCircle2 } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-slate-900/80 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-blue-600 rounded-lg flex items-center justify-center">
              <GraduationCap className="h-4 w-4 text-white" />
            </div>
            <span className="font-bold text-lg text-white">StudyHub</span>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/login">
              <Button variant="ghost" size="sm" className="text-slate-300 hover:text-white">
                Log in
              </Button>
            </Link>
            <Link href="/signup">
              <Button size="sm" className="bg-purple-600 hover:bg-purple-700 text-white">
                Sign up
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="pt-32 pb-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-purple-500/20 rounded-full text-purple-300 text-sm font-medium mb-6 border border-purple-500/30">
            <Users className="h-4 w-4" />
            <span>For our study group</span>
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight tracking-tight">
            Track Your<br />
            <span className="bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
              Study Progress
            </span>
          </h1>
          <p className="text-lg text-slate-400 mb-8 max-w-2xl mx-auto leading-relaxed">
            Organize courses, share resources, track progress, and rate teammates.
            Built for our college study group.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/login">
              <Button size="lg" className="bg-purple-600 hover:bg-purple-700 text-white px-8 h-12">
                Enter Dashboard <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-16 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="grid md:grid-cols-2 gap-4">
            {[
              {
                icon: BookOpen,
                title: 'Resource Library',
                description: 'Organize courses, lectures, notes, and study materials in one place.',
                color: 'from-blue-500 to-cyan-500',
              },
              {
                icon: CheckCircle2,
                title: 'Progress Tracking',
                description: 'Mark resources as completed and see your overall progress.',
                color: 'from-green-500 to-emerald-500',
              },
              {
                icon: Trophy,
                title: 'Team Ratings',
                description: 'Rate teammates based on their contribution and progress.',
                color: 'from-yellow-500 to-orange-500',
              },
              {
                icon: Users,
                title: 'Collaboration',
                description: 'Work together on tasks and share resources with the team.',
                color: 'from-purple-500 to-pink-500',
              },
            ].map((feature, i) => (
              <div
                key={i}
                className="bg-slate-800/50 backdrop-blur rounded-xl p-6 border border-slate-700 hover:border-purple-500/50 transition-colors"
              >
                <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4`}>
                  <feature.icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
                <p className="text-slate-400 text-sm">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-16 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <div className="bg-gradient-to-r from-purple-900/50 to-blue-900/50 rounded-2xl p-8 border border-purple-500/30">
            <h2 className="text-2xl font-bold text-white mb-4">
              Our Study Group
            </h2>
            <p className="text-slate-400 mb-6">
              A private workspace for our team of 6 to collaborate and track academic progress together.
            </p>
            <div className="flex justify-center -space-x-2">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div
                  key={i}
                  className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 border-2 border-slate-900 flex items-center justify-center text-white text-sm font-medium"
                >
                  {i}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-slate-800">
        <div className="max-w-6xl mx-auto text-center text-slate-500 text-sm">
          <p>Built with Next.js, Supabase, and Tailwind CSS</p>
          <p className="mt-2">© 2026 StudyHub - College Team Project</p>
        </div>
      </footer>
    </div>
  )
}
