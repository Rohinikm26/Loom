"use client"

import { BarChart2, ArrowRight, Loader2 } from "lucide-react"
import Link from "next/link"
import { useAuth } from "@/components/AuthProvider"

export default function DashboardPage() {
  const { user, loading } = useAuth()

  const modules = [
    { title: "Contextual Learning", href: "/learn/contextual", color: "bg-blue-500", desc: "Read and analyze election articles." },
    { title: "Visual Learning", href: "/learn/visual", color: "bg-red-500", desc: "Watch curated educational videos." },
    { title: "Interactive Puzzles", href: "/learn/puzzle", color: "bg-emerald-500", desc: "Test your knowledge with games." },
    { title: "AI Mind Maps", href: "/learn/mindmap", color: "bg-purple-500", desc: "Visualize connections with AI." },
  ]

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="container max-w-6xl mx-auto px-4 py-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-6">
        <div className="flex items-center gap-4">
          <div className="p-4 bg-primary/10 rounded-[1.5rem] text-primary shadow-inner">
             <BarChart2 className="w-10 h-10" />
          </div>
          <div>
            <h1 className="text-5xl font-black tracking-tight text-foreground">Progress</h1>
            <p className="text-muted-foreground font-medium mt-1">
              Welcome back, {user?.displayName || "Learner"}!
            </p>
          </div>
        </div>
        
        <div className="flex gap-4">
           <div className="px-6 py-4 bg-card border-2 border-muted rounded-2xl flex flex-col items-center justify-center shadow-sm">
              <span className="text-2xl font-black">0</span>
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">XP Earned</span>
           </div>
           <div className="px-6 py-4 bg-card border-2 border-muted rounded-2xl flex flex-col items-center justify-center shadow-sm">
              <span className="text-2xl font-black">0</span>
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Badges</span>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {modules.map((m, i) => (
          <div key={m.title} className="group border-2 border-muted rounded-[2.5rem] p-10 bg-card flex flex-col gap-8 transition-all hover:border-primary/40 hover:shadow-2xl hover:shadow-primary/5">
             <div className="space-y-4">
                <h3 className="text-2xl font-black leading-tight text-foreground group-hover:text-primary transition-colors">{m.title}</h3>
                <p className="text-muted-foreground text-sm font-medium leading-relaxed">{m.desc}</p>
             </div>
             
             <div className="space-y-3 mt-auto">
                <div className="flex justify-between text-sm font-black">
                   <span className="text-muted-foreground/60 uppercase tracking-tighter">Completion</span>
                   <span className="text-primary">0%</span>
                </div>
                <div className="h-4 w-full bg-muted rounded-full overflow-hidden p-1 shadow-inner">
                   <div className={`${m.color} h-full w-0 rounded-full transition-all duration-1000`} />
                </div>
             </div>

             <Link href={m.href} className="flex items-center justify-center gap-2 w-full py-4 bg-muted text-foreground font-black rounded-2xl transition-all hover:bg-primary hover:text-primary-foreground">
                START LEARNING <ArrowRight className="w-4 h-4" />
             </Link>
          </div>
        ))}
      </div>

      {!user && (
        <div className="mt-12 p-8 bg-amber-500/10 border-2 border-amber-500/20 rounded-[2.5rem] text-center">
           <p className="text-amber-700 dark:text-amber-400 font-bold text-lg">
             Sign in to save your progress and earn special rewards!
           </p>
        </div>
      )}
    </div>
  )
}
