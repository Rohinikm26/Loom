"use client"

import { useState } from "react"
import { Puzzle, Gamepad2, ArrowLeft } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import VotePath from "./VotePath"
import TimelineSnap from "./TimelineSnap"
import TermMatch from "./TermMatch"
import FillBallot from "./FillBallot"

export default function PuzzleLearningPage() {
  const [activeGame, setActiveGame] = useState<string | null>(null)

  const games = [
    { id: "votepath", title: "VotePath", desc: "Order the election stages from primary to inauguration.", color: "text-blue-500", bg: "bg-blue-500/10", border: "hover:border-blue-500/50", component: VotePath },
    { id: "timeline", title: "Timeline Snap", desc: "Place historic voting rights milestones on the timeline.", color: "text-purple-500", bg: "bg-purple-500/10", border: "hover:border-purple-500/50", component: TimelineSnap },
    { id: "term", title: "Term Match", desc: "Match complex election terminology with simple definitions.", color: "text-orange-500", bg: "bg-orange-500/10", border: "hover:border-orange-500/50", component: TermMatch },
    { id: "ballot", title: "Fill the Ballot", desc: "Practice marking a ballot correctly for different scenarios.", color: "text-emerald-500", bg: "bg-emerald-500/10", border: "hover:border-emerald-500/50", component: FillBallot },
  ]

  const handleComplete = (xp: number) => {
    console.log(`Earned ${xp} XP!`)
    // Here you would typically call an API to save progress
  }

  const selectedGame = games.find(g => g.id === activeGame)

  return (
    <div className="container max-w-6xl mx-auto px-4 py-12">
      <AnimatePresence mode="wait">
        {!activeGame ? (
          <motion.div
            key="selection"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <div className="flex items-center gap-3 mb-10">
              <div className="p-3 bg-emerald-500/10 rounded-2xl text-emerald-500">
                 <Gamepad2 className="w-8 h-8" />
              </div>
              <h1 className="text-5xl font-black tracking-tight text-foreground">Play</h1>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {games.map((game) => (
                <div key={game.id} className={`group border-2 border-muted rounded-[2.5rem] p-10 bg-card flex flex-col gap-8 transition-all ${game.border} hover:shadow-2xl`}>
                   <div className="flex items-center justify-between">
                      <div className={`w-16 h-16 rounded-[1.25rem] ${game.bg} ${game.color} flex items-center justify-center transition-transform group-hover:scale-110 group-hover:rotate-6`}>
                         <Puzzle className="w-8 h-8" />
                      </div>
                      <div className="h-2 w-24 bg-muted rounded-full" />
                   </div>
                   
                   <div className="space-y-3">
                      <h3 className="text-3xl font-black text-foreground">{game.title}</h3>
                      <p className="text-muted-foreground text-xl leading-relaxed">{game.desc}</p>
                   </div>

                   <div className="mt-auto pt-4">
                      <button 
                        onClick={() => setActiveGame(game.id)}
                        className="w-full py-5 bg-foreground text-background dark:bg-muted dark:text-foreground dark:hover:bg-foreground dark:hover:text-background rounded-2xl font-black text-xl transition-all hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-3"
                      >
                         START GAME
                      </button>
                   </div>
                </div>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="game"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-8"
          >
            <button 
              onClick={() => setActiveGame(null)}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground font-bold transition-colors mb-6"
            >
              <ArrowLeft className="w-5 h-5" />
              BACK TO GAMES
            </button>

            {selectedGame && (
              <div className="bg-card rounded-[2.5rem] p-8 border-2 border-muted shadow-xl overflow-hidden">
                <div className="flex items-center gap-4 mb-8 border-b pb-6">
                  <div className={`p-3 ${selectedGame.bg} ${selectedGame.color} rounded-2xl`}>
                    <Puzzle className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-3xl font-black">{selectedGame.title}</h2>
                    <p className="text-muted-foreground font-medium">{selectedGame.desc}</p>
                  </div>
                </div>
                
                <selectedGame.component onComplete={handleComplete} />
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
