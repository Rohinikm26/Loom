"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { BookOpen, Play, Puzzle, Network, BarChart2, Vote } from "lucide-react"
import { cn } from "@/lib/utils"
import { useAuth } from "@/components/AuthProvider"
import { auth } from "@/lib/firebase"

const navItems = [
  { href: "/learn/contextual", label: "Read", icon: BookOpen },
  { href: "/learn/visual", label: "Watch", icon: Play },
  { href: "/learn/puzzle", label: "Play", icon: Puzzle },
  { href: "/learn/mindmap", label: "Explore", icon: Network },
  { href: "/dashboard", label: "Progress", icon: BarChart2 },
]

export function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const { user, loading: authLoading } = useAuth()
  const [signingIn, setSigningIn] = useState(false)

  if (pathname === "/") return null

  return (
    <div className="flex h-screen w-64 flex-col border-r bg-background/50 backdrop-blur-xl">
      <div className="flex h-16 items-center gap-2 border-b px-6">
        <Vote className="h-6 w-6 text-primary" aria-hidden="true" />
        <span className="text-xl font-bold tracking-tight">Loom</span>
      </div>
      <nav className="flex-1 space-y-1 p-4">
        {navItems.map((item) => {
          const isActive = pathname.startsWith(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors hover:text-foreground",
                isActive ? "text-foreground" : "text-muted-foreground"
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="active-nav"
                  className="absolute inset-0 rounded-xl bg-primary/10"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                />
              )}
              <item.icon className={cn("h-4 w-4", isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground")} aria-hidden="true" />
              <span className="relative z-10">{item.label}</span>
            </Link>
          )
        })}
      </nav>
      <div className="p-4 border-t">
          {user ? (
            <div className="flex items-center gap-3 px-2">
              <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold overflow-hidden border border-primary/20">
                {user.photoURL ? (
                  <img src={user.photoURL} alt="" className="h-full w-full object-cover" />
                ) : (
                  user.displayName?.[0] || user.email?.[0] || 'U'
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold truncate leading-tight">{user.displayName || 'Learner'}</p>
                <button 
                  onClick={() => auth?.signOut()}
                  className="text-[10px] text-muted-foreground hover:text-foreground underline font-medium"
                >
                  Sign Out
                </button>
              </div>
            </div>
          ) : (
            <button
              disabled={signingIn || authLoading}
              onClick={async () => {
                setSigningIn(true)
                const isTesting = typeof window !== 'undefined' && ((window as any).__E2E__ || process.env.NEXT_PUBLIC_E2E_TESTING === 'true');
                if (isTesting) {
                  const mockUser = { uid: 'test-user-123', email: 'test@loom.edu', displayName: 'Test Learner' };
                  document.cookie = `__MOCK_USER__=${encodeURIComponent(JSON.stringify(mockUser))}; path=/`;
                  setTimeout(() => {
                    router.push('/dashboard');
                    setSigningIn(false)
                  }, 100);
                  return;
                }
                const { GoogleAuthProvider, signInWithPopup, signInWithRedirect } = await import('firebase/auth')
                const provider = new GoogleAuthProvider()
                try {
                  if (!auth) throw new Error("Auth not initialized");
                  await signInWithPopup(auth, provider)
                  router.push('/dashboard')
                } catch (err: any) {
                  if (err.code === 'auth/popup-blocked') {
                    // Fallback to redirect if popup is blocked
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
              }}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-bold text-primary-foreground hover:bg-primary/90 transition-all active:scale-[0.98] disabled:opacity-50"
            >
              {signingIn ? (
                <div className="h-4 w-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
              ) : (
                <>Sign in with Google</>
              )}
            </button>
          )}
          <div className="text-[10px] text-muted-foreground text-center mt-4 uppercase tracking-widest">
            Election Education
          </div>
      </div>
    </div>
  )
}
