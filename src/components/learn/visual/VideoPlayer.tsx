/* eslint-disable */
"use client"

import { useState, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Sparkles, X, CheckCircle, Loader2 } from "lucide-react"
import YouTube, { YouTubeEvent, YouTubeProps } from "react-youtube"
import { auth, db } from "@/lib/firebase"
import { doc, updateDoc, increment, setDoc } from "firebase/firestore"

interface VideoPlayerProps {
  videoId: string
  title: string
  description: string
}

export function VideoPlayer({ videoId, title, description }: VideoPlayerProps) {
  const [showSummary, setShowSummary] = useState(false)
  const [summary, setSummary] = useState<string[]>([])
  const [loadingSummary, setLoadingSummary] = useState(false)
  const [completed, setCompleted] = useState(false)
  
  const playerRef = useRef<any>(null)
  const checkInterval = useRef<NodeJS.Timeout | null>(null)

  const handleGenerateSummary = async () => {
    setShowSummary(true)
    if (summary.length > 0) return

    setLoadingSummary(true)
    try {
      const res = await fetch('/api/summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description })
      })
      const data = await res.json()
      if (data.summary) setSummary(data.summary)
    } catch (error) {
      console.error('Failed to generate summary', error)
      setSummary(['Failed to load summary.'])
    } finally {
      setLoadingSummary(false)
    }
  }

  const markCompleted = async () => {
    if (completed) return
    setCompleted(true)
    
    // Add XP to user
    if (auth?.currentUser && db) {
      try {
        const userRef = doc(db, "users", auth.currentUser.uid)
        await setDoc(userRef, { 
          xp: increment(50),
          completedVideos: { [videoId]: true } 
        }, { merge: true })
      } catch (e) {
        console.error("Error updating XP", e)
      }
    }
  }

  const onStateChange: YouTubeProps['onStateChange'] = (event) => {
    playerRef.current = event.target
    
    if (event.data === YouTube.PlayerState.PLAYING) {
      // Start polling for progress
      if (!checkInterval.current) {
        checkInterval.current = setInterval(() => {
          if (playerRef.current && !completed) {
            const currentTime = playerRef.current.getCurrentTime()
            const duration = playerRef.current.getDuration()
            if (duration > 0 && (currentTime / duration) > 0.9) {
              markCompleted()
              if (checkInterval.current) clearInterval(checkInterval.current)
            }
          }
        }, 5000)
      }
    } else {
      if (checkInterval.current) {
        clearInterval(checkInterval.current)
        checkInterval.current = null
      }
    }
  }

  const opts: YouTubeProps['opts'] = {
    height: '100%',
    width: '100%',
    playerVars: {
      autoplay: 0,
    },
  }

  return (
    <div className="relative w-full aspect-video bg-black rounded-xl overflow-hidden group">
      <div className="absolute inset-0">
         <YouTube 
            videoId={videoId} 
            opts={opts} 
            onStateChange={onStateChange}
            className="w-full h-full"
            iframeClassName="w-full h-full"
         />
      </div>

      <div className="absolute top-4 right-4 z-10 flex gap-2">
        {completed && (
          <div className="bg-green-500/90 text-white px-3 py-1.5 rounded-full flex items-center gap-2 text-sm font-medium backdrop-blur-sm shadow-lg">
            <CheckCircle className="w-4 h-4" />
            Completed (+50 XP)
          </div>
        )}
        <button
          onClick={handleGenerateSummary}
          className="bg-primary/90 hover:bg-primary text-primary-foreground px-4 py-1.5 rounded-full flex items-center gap-2 text-sm font-medium transition-colors backdrop-blur-sm shadow-lg"
        >
          <Sparkles className="w-4 h-4" />
          AI Summary
        </button>
      </div>

      <AnimatePresence>
        {showSummary && (
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="absolute top-0 right-0 bottom-0 w-full sm:w-80 bg-background/95 backdrop-blur-xl border-l p-6 z-20 overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-semibold text-lg flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" />
                Key Insights
              </h3>
              <button 
                onClick={() => setShowSummary(false)}
                className="p-1 hover:bg-muted rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {loadingSummary ? (
              <div className="flex flex-col items-center justify-center h-48 gap-3 text-muted-foreground">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
                <p className="text-sm animate-pulse">Analyzing video content...</p>
              </div>
            ) : (
              <ul className="space-y-4">
                {summary.map((point, i) => (
                  <motion.li 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    key={i} 
                    className="flex gap-3 text-sm"
                  >
                    <span className="shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center font-medium text-xs">
                      {i + 1}
                    </span>
                    <span className="leading-relaxed text-foreground/90">{point}</span>
                  </motion.li>
                ))}
              </ul>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
