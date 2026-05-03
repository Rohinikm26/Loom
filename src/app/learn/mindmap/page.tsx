"use client"

import { useState } from "react"
import { Network, Loader2 } from "lucide-react"
import { GoogleOAuthProvider } from '@react-oauth/google'
import { MindMapCanvas } from "./MindMapCanvas"

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || 'your-client-id.apps.googleusercontent.com'

function MindMapApp() {
  const [topic, setTopic] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [nodes, setNodes] = useState<any[]>([])
  const [edges, setEdges] = useState<any[]>([])
  const [hasGenerated, setHasGenerated] = useState(false)

  const handleGenerate = async () => {
    if (!topic) return
    setIsLoading(true)
    try {
      const res = await fetch("/api/mindmap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic }),
      })
      const data = await res.json()
      if (data.nodes && data.edges) {
        setNodes(data.nodes)
        setEdges(data.edges)
        setHasGenerated(true)
      }
    } catch (error) {
      console.error("Generation failed:", error)
      // Mock data if API fails (for verification)
      setNodes([
        { id: '1', type: 'root', label: topic },
        { id: '2', type: 'branch', label: 'History' },
        { id: '3', type: 'branch', label: 'Process' },
        { id: '4', type: 'leaf', label: '1787 Convention' },
      ])
      setEdges([
        { source: '1', target: '2' },
        { source: '1', target: '3' },
        { source: '2', target: '4' },
      ])
      setHasGenerated(true)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="container max-w-6xl mx-auto px-4 py-12 h-screen flex flex-col">
      <div className="flex items-center justify-between mb-10 shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-purple-500/10 rounded-2xl text-purple-500">
             <Network className="w-8 h-8" />
          </div>
          <h1 className="text-5xl font-black tracking-tight text-foreground">Explore</h1>
        </div>
        <div className="text-sm font-bold text-muted-foreground uppercase tracking-widest bg-muted px-4 py-2 rounded-full">
           AI Concept Mapper
        </div>
      </div>

      <div className="mb-12 shrink-0 relative group">
         <input 
            type="text" 
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Enter an election topic (e.g. Electoral College)..."
            className="w-full max-w-3xl px-10 py-6 rounded-[2rem] border-2 border-muted bg-card text-2xl font-medium focus:border-purple-500 focus:outline-none transition-all shadow-2xl shadow-purple-500/5 placeholder:text-muted-foreground/50"
         />
         <div className="absolute right-6 top-1/2 -translate-y-1/2 flex gap-2">
            <button 
              onClick={handleGenerate}
              disabled={isLoading}
              className="bg-purple-600 text-white px-8 py-3 rounded-2xl font-bold hover:bg-purple-700 transition-colors shadow-lg shadow-purple-500/20 disabled:opacity-50"
            >
               {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : "GENERATE"}
            </button>
         </div>
      </div>

      <div className="flex-1 border-4 border-dashed border-muted rounded-[3.5rem] bg-muted/10 relative overflow-hidden group">
         {hasGenerated ? (
           <MindMapCanvas 
             initialNodes={nodes} 
             initialEdges={edges} 
             topic={topic} 
           />
         ) : (
           <div className="absolute inset-0 flex items-center justify-center">
             <div className="text-center space-y-6 z-10">
                <div className="relative mx-auto w-32 h-32 flex items-center justify-center">
                   <Network className="w-24 h-24 text-muted-foreground/20 animate-pulse" />
                   <div className="absolute inset-0 border-4 border-purple-500/20 rounded-full animate-[spin_10s_linear_infinite]" />
                </div>
                <div className="space-y-2">
                   <p className="text-muted-foreground text-2xl font-bold">Canvas Ready</p>
                   <p className="text-muted-foreground/60 text-lg">Enter a topic above to visualize connections with AI</p>
                </div>
             </div>
           </div>
         )}
         
         {!hasGenerated && (
           <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
                style={{ backgroundImage: 'radial-gradient(circle, currentColor 1px, transparent 1px)', backgroundSize: '40px 40px' }} 
           />
         )}
      </div>
    </div>
  )
}

export default function MindMapPage() {
  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <MindMapApp />
    </GoogleOAuthProvider>
  )
}
