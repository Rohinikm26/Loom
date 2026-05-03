"use client"

import { createContext, useContext, useEffect, useState } from "react"
import { User, onAuthStateChanged, getRedirectResult } from "firebase/auth"
import { auth } from "@/lib/firebase"

type AuthContextType = {
  user: User | null
  loading: boolean
}

const AuthContext = createContext<AuthContextType>({ user: null, loading: true })

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Support for E2E testing mock user
    const isTesting = typeof window !== 'undefined' && ((window as any).__E2E__ || process.env.NEXT_PUBLIC_E2E_TESTING === 'true');
    
    const getCookie = (name: string) => {
      const value = `; ${document.cookie}`;
      const parts = value.split(`; ${name}=`);
      if (parts.length === 2) return parts.pop()?.split(';').shift();
      return null;
    }
    const mockUserCookie = typeof document !== 'undefined' ? getCookie('__MOCK_USER__') : null
    const mockUser = mockUserCookie ? JSON.parse(decodeURIComponent(mockUserCookie)) : ((window as any).__MOCK_USER__ || null)
    
    if (isTesting && mockUser) {
      setUser(mockUser)
      setLoading(false)
      return
    }

    if (!auth) {
      setLoading(false)
      return
    }

    // Check for redirect result (in case signInWithRedirect was used)
    getRedirectResult(auth).catch((error) => {
      console.error("Error getting redirect result:", error);
    });
    
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user)
      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
