import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Trello, ArrowRight, CheckCircle2, Zap, Users, Shield } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800">
      {/* Header */}
      <header className="container mx-auto px-4 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2 text-white">
          <Trello className="h-8 w-8" />
          <span className="font-bold text-xl">Trello Clone</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/login">
            <Button variant="ghost" className="text-white hover:bg-white/10">
              Log in
            </Button>
          </Link>
          <Link href="/signup">
            <Button className="bg-white text-blue-600 hover:bg-blue-50">
              Get started free
            </Button>
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="container mx-auto px-4 py-20 text-center">
        <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight">
          Organize your projects<br />
          <span className="text-blue-200">with ease</span>
        </h1>
        <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
          A powerful Trello clone with drag-and-drop kanban boards, real-time collaboration,
          and all the features you need to manage your college team projects.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/signup">
            <Button size="lg" className="bg-white text-blue-600 hover:bg-blue-50 text-lg px-8">
              Start for free <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
          <Link href="/login">
            <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10 text-lg px-8">
              Log in
            </Button>
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="container mx-auto px-4 py-20">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            {
              icon: CheckCircle2,
              title: 'Task Management',
              description: 'Create, organize, and track tasks with intuitive kanban boards.',
            },
            {
              icon: Users,
              title: 'Team Collaboration',
              description: 'Invite team members, assign tasks, and see real-time updates.',
            },
            {
              icon: Zap,
              title: 'Real-time Sync',
              description: 'Changes appear instantly for all team members. No refresh needed.',
            },
            {
              icon: Shield,
              title: 'Secure & Private',
              description: 'Your data is protected with row-level security and encryption.',
            },
          ].map((feature, i) => (
            <div key={i} className="bg-white/10 backdrop-blur-sm rounded-xl p-6 text-white">
              <feature.icon className="h-10 w-10 text-blue-300 mb-4" />
              <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
              <p className="text-blue-100 text-sm">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-4 py-20 text-center">
        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-12">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to get started?
          </h2>
          <p className="text-blue-100 mb-8">
            Join your team and start organizing projects today.
          </p>
          <Link href="/signup">
            <Button size="lg" className="bg-white text-blue-600 hover:bg-blue-50 text-lg px-8">
              Create your free account
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="container mx-auto px-4 py-8 text-center text-blue-200 text-sm">
        <p>Built with Next.js, Supabase, and Tailwind CSS</p>
        <p className="mt-2">© 2026 Trello Clone. A college team project.</p>
      </footer>
    </div>
  )
}
