"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { BookOpen, Play, Puzzle, Network, ArrowRight } from "lucide-react"
import { auth } from "@/lib/firebase"
import { GoogleAuthProvider, signInWithPopup, signInWithRedirect } from "firebase/auth"
import { useState } from "react"

export default function Home() {
  const router = useRouter()
  const [signingIn, setSigningIn] = useState(false)

  const handleSignIn = async () => {
    // E2E Mock check
    const isTesting = typeof window !== 'undefined' && ((window as any).__E2E__ || process.env.NEXT_PUBLIC_E2E_TESTING === 'true');
    if (isTesting) {
      const mockUser = { uid: 'test-user-123', email: 'test@loom.edu', displayName: 'Test Learner' };
      document.cookie = `__MOCK_USER__=${encodeURIComponent(JSON.stringify(mockUser))}; path=/`;
      setTimeout(() => {
        router.push('/dashboard');
      }, 100);
      return;
    }

    if (!auth) {
      console.error("Firebase Auth is not initialized")
      return
    }

    const provider = new GoogleAuthProvider()
    setSigningIn(true)
    try {
      await signInWithPopup(auth, provider)
      router.push("/dashboard")
    } catch (err: any) {
      if (err.code === 'auth/popup-blocked') {
        try {
          await signInWithRedirect(auth, provider)
        } catch (reErr) {
          console.error("Redirect sign in failed:", reErr)
          alert("Sign in failed. Please check your browser settings.")
        }
      } else {
        console.error(err)
      }
    } finally {
      setSigningIn(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12 md:px-8">
      {/* Hero Section */}
      <section className="mb-20 flex flex-col items-center text-center">
        <div className="flex flex-col md:flex-row items-center gap-6 mb-8">
           {/* Animated Ballot SVG */}
           <motion.div
              animate={{ rotate: [0, -5, 5, 0], y: [0, -5, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              className="relative"
           >
              <svg 
                width="80" height="80" viewBox="0 0 24 24" fill="none" 
                className="text-[#7F77DD]"
              >
                <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2" />
                <path d="M9 12l2 2 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M12 3v-2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                <motion.circle 
                  cx="12" cy="12" r="9" 
                  stroke="currentColor" strokeWidth="0.5" strokeDasharray="2 2"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                />
              </svg>
              <div className="absolute -inset-4 bg-[#7F77DD]/10 blur-3xl rounded-full -z-10" />
           </motion.div>
           <h1 className="text-4xl font-extrabold tracking-tight sm:text-7xl text-foreground">
             Understand Elections.<br/>
             <span className="text-[#7F77DD]">Vote Informed.</span>
           </h1>
        </div>
        <p className="max-w-2xl text-xl md:text-2xl text-muted-foreground font-medium">
          Learn how democracy works through articles, videos, puzzles and mind maps.
        </p>
      </section>

      {/* Feature Cards Grid */}
      <div className="grid w-full max-w-5xl grid-cols-1 gap-6 sm:grid-cols-2 lg:gap-8">
        {[
          {
            title: "Read",
            desc: "Articles & context",
            href: "/learn/contextual",
            icon: BookOpen,
            color: "border-blue-500",
            bg: "bg-blue-50/50 dark:bg-blue-900/10",
          },
          {
            title: "Watch",
            desc: "Videos & infographics",
            href: "/learn/visual",
            icon: Play,
            color: "border-red-500",
            bg: "bg-red-50/50 dark:bg-red-900/10",
          },
          {
            title: "Play",
            desc: "Puzzles & games",
            href: "/learn/puzzle",
            icon: Puzzle,
            color: "border-green-500",
            bg: "bg-green-50/50 dark:bg-green-900/10",
          },
          {
            title: "Explore",
            desc: "Mind maps",
            href: "/learn/mindmap",
            icon: Network,
            color: "border-[#7F77DD]",
            bg: "bg-purple-50/50 dark:bg-purple-900/10",
          },
        ].map((feature, i) => (
          <motion.div
            key={feature.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Link 
              href={feature.href}
              className={`group relative flex flex-col h-full overflow-hidden rounded-3xl border-l-[6px] ${feature.color} border-y border-r bg-card p-8 shadow-sm transition-all hover:-translate-y-2 hover:shadow-2xl hover:shadow-primary/5`}
            >
              <div className={`mb-6 flex h-14 w-14 items-center justify-center rounded-2xl ${feature.bg} transition-transform group-hover:scale-110`}>
                <feature.icon className="h-7 w-7 text-foreground" />
              </div>
              <h3 className="mb-2 text-3xl font-bold text-foreground">{feature.title}</h3>
              <p className="text-lg text-muted-foreground leading-relaxed">{feature.desc}</p>
              <div className="mt-8 flex items-center text-sm font-bold text-[#7F77DD] opacity-0 transition-all group-hover:opacity-100 group-hover:translate-x-1">
                 START LEARNING <ArrowRight className="ml-2 h-4 w-4" />
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Auth Section */}
      <section className="mt-20 text-center">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleSignIn}
          disabled={signingIn}
          className="group relative flex items-center justify-center gap-4 rounded-full bg-foreground px-10 py-5 text-xl font-bold text-background shadow-2xl transition-all hover:bg-foreground/90 disabled:opacity-50"
        >
          {signingIn ? (
            <div className="h-6 w-6 border-4 border-background/30 border-t-background rounded-full animate-spin" />
          ) : (
            <>
              <svg className="h-6 w-6" viewBox="0 0 24 24">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
              </svg>
              Sign in with Google
            </>
          )}
        </motion.button>
        <p className="mt-4 text-sm text-muted-foreground">Track your progress and earn badges</p>
      </section>

      {/* Footer */}
      <footer className="mt-32 w-full border-t py-12 text-center text-xs font-bold uppercase tracking-[0.3em] text-muted-foreground/60">
        ELECTION EDUCATION · Loom · 2026
      </footer>
    </div>
  )
}
