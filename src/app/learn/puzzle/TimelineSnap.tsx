'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { db } from '@/lib/firebase';
import { collection, getDocs } from 'firebase/firestore';
import confetti from 'canvas-confetti';
import { CheckCircle2, AlertCircle } from 'lucide-react';

interface TimelineEvent {
  id: string;
  title: string;
  year: number;
}

const FALLBACK_EVENTS: TimelineEvent[] = [
  { id: '1', title: 'First US Presidential Election', year: 1789 },
  { id: '2', title: '15th Amendment (Black Men Vote)', year: 1870 },
  { id: '3', title: '19th Amendment (Women Vote)', year: 1920 },
  { id: '4', title: 'Voting Rights Act', year: 1965 },
  { id: '5', title: '26th Amendment (Voting Age 18)', year: 1971 },
];

interface TimelineSnapProps {
  onComplete: (xp: number) => void;
}

export default function TimelineSnap({ onComplete }: TimelineSnapProps) {
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeEvent, setActiveEvent] = useState<TimelineEvent | null>(null);
  const [placedEvents, setPlacedEvents] = useState<{ event: TimelineEvent, guessedYear: number, score: number }[]>([]);
  const [gameCompleted, setGameCompleted] = useState(false);
  const [guessSlider, setGuessSlider] = useState<number>(1900);

  useEffect(() => {
    async function fetchEvents() {
      try {
        if (!db) {
           setEvents(FALLBACK_EVENTS);
           setLoading(false);
           return;
        }
        const querySnapshot = await getDocs(collection(db, 'timelineEvents'));
        const fetchedEvents: TimelineEvent[] = [];
        querySnapshot.forEach((doc) => {
          const data = doc.data();
          fetchedEvents.push({ id: doc.id, title: data.title, year: data.year });
        });
        
        if (fetchedEvents.length > 0) {
          setEvents(fetchedEvents.sort(() => Math.random() - 0.5).slice(0, 10)); // Pick 10 max
        } else {
          setEvents(FALLBACK_EVENTS.sort(() => Math.random() - 0.5));
        }
      } catch (error) {
        console.error("Error fetching timeline events:", error);
        setEvents(FALLBACK_EVENTS.sort(() => Math.random() - 0.5));
      } finally {
        setLoading(false);
      }
    }
    fetchEvents();
  }, []);

  const handleGameComplete = React.useCallback(() => {
    setGameCompleted(true);
    confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
    
    // Calculate total score. Full credit = 2 XP per event, partial = 1 XP.
    let totalXp = 0;
    placedEvents.forEach(p => {
        totalXp += p.score;
    });
    
    // Scale up to 10 XP max for consistency if possible, or just use the calculated XP.
    // Assuming 5 fallback events * 2 = 10 XP. If 10 events, then max 20 XP.
    onComplete(totalXp);
  }, [placedEvents, onComplete]);

  useEffect(() => {
    if (!loading && events.length > 0 && !activeEvent && placedEvents.length < events.length) {
      setActiveEvent(events[placedEvents.length]);
      setGuessSlider(1900); // Reset slider
    } else if (events.length > 0 && placedEvents.length === events.length && !gameCompleted) {
      handleGameComplete();
    }
  }, [loading, events, placedEvents, activeEvent, gameCompleted, handleGameComplete]);


  const handleGuessSubmit = () => {
    if (!activeEvent) return;

    const diff = Math.abs(activeEvent.year - guessSlider);
    let score = 0;
    
    if (diff === 0) {
      score = 2; // Perfect
    } else if (diff <= 10) {
      score = 1; // Partial
    }

    setPlacedEvents([...placedEvents, { event: activeEvent, guessedYear: guessSlider, score }]);
    setActiveEvent(null); // Will trigger next event
  };

  if (loading) return <div className="p-8 text-center">Loading timeline events...</div>;

  return (
    <div className="max-w-3xl mx-auto p-6 bg-background rounded-2xl border shadow-sm">
      <div className="mb-6 text-center">
        <h2 className="text-2xl font-bold mb-2">Timeline Snap</h2>
        <p className="text-muted-foreground">
          Place historical election events on the timeline. (±10 years for partial credit)
        </p>
      </div>

      {!gameCompleted && activeEvent && (
        <div className="bg-primary/5 border border-primary/20 rounded-xl p-6 mb-8 text-center">
          <h3 className="text-xl font-semibold text-primary mb-4">{activeEvent.title}</h3>
          
          <div className="max-w-md mx-auto space-y-6">
            <div className="text-4xl font-mono font-bold">
              {guessSlider}
            </div>
            
            <input 
              type="range" 
              min="1750" 
              max="2025" 
              value={guessSlider} 
              onChange={(e) => setGuessSlider(parseInt(e.target.value))}
              className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer accent-primary"
            />
            
            <button 
              onClick={handleGuessSubmit}
              className="w-full py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors"
            >
              Lock in Year
            </button>
          </div>
        </div>
      )}

      {/* Timeline Display */}
      <div className="space-y-4">
        <h4 className="font-semibold border-b pb-2">Placed Events ({placedEvents.length}/{events.length})</h4>
        
        <div className="grid gap-3">
          {placedEvents.map((p, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className={`flex items-center justify-between p-4 rounded-lg border ${
                p.score === 2 ? 'bg-green-50 border-green-200 dark:bg-green-950/20' : 
                p.score === 1 ? 'bg-yellow-50 border-yellow-200 dark:bg-yellow-950/20' : 
                'bg-red-50 border-red-200 dark:bg-red-950/20'
              }`}
            >
              <div className="font-medium">{p.event.title}</div>
              <div className="flex items-center gap-4">
                <div className="text-sm text-muted-foreground">
                  Your guess: {p.guessedYear} | Actual: {p.event.year}
                </div>
                <div className="flex items-center font-bold">
                  {p.score === 2 && <CheckCircle2 className="w-5 h-5 text-green-500 mr-1" />}
                  {p.score === 1 && <AlertCircle className="w-5 h-5 text-yellow-500 mr-1" />}
                  {p.score === 0 && <AlertCircle className="w-5 h-5 text-red-500 mr-1" />}
                  +{p.score} XP
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {gameCompleted && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 p-6 bg-primary/10 rounded-xl border border-primary/20 text-center"
        >
          <h3 className="text-2xl font-bold text-primary mb-2">Timeline Complete!</h3>
          <p className="text-lg">
            You scored {placedEvents.reduce((acc, curr) => acc + curr.score, 0)} XP out of a possible {events.length * 2} XP.
          </p>
        </motion.div>
      )}
    </div>
  );
}
