'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getTermDefinitions } from './actions';
import confetti from 'canvas-confetti';

interface TermPair {
  term: string;
  definition: string;
}

interface TermMatchProps {
  onComplete: (xp: number) => void;
}

export default function TermMatch({ onComplete }: TermMatchProps) {
  const [loading, setLoading] = useState(true);
  
  const [terms, setTerms] = useState<{id: string, text: string, type: 'term'|'def'}[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  
  const [timeLeft, setTimeLeft] = useState(60);
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameCompleted, setGameCompleted] = useState(false);
  const [finalScore, setFinalScore] = useState(0);

  useEffect(() => {
    async function loadData() {
      const data = await getTermDefinitions();
      
      const allItems = data.flatMap((p: TermPair, i: number) => [
        { id: `t_${i}`, text: p.term, type: 'term' as const },
        { id: `d_${i}`, text: p.definition, type: 'def' as const }
      ]).sort(() => Math.random() - 0.5);
      
      setTerms(allItems);
      setLoading(false);
    }
    loadData();
  }, []);

  const endGame = React.useCallback((success: boolean) => {
    setGameCompleted(true);
    setIsPlaying(false);
    
    if (success) {
      confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 } });
      // Base XP is 10. Multiplier up to 2x based on time left.
      const timeBonus = (timeLeft / 60); 
      const calculatedXp = Math.round(10 * (1 + timeBonus));
      setFinalScore(calculatedXp);
      onComplete(calculatedXp);
    } else {
      setFinalScore(0);
      onComplete(0);
    }
  }, [timeLeft, onComplete]);

  useEffect(() => {
    if (isPlaying && timeLeft > 0 && !gameCompleted) {
      const timer = setInterval(() => setTimeLeft(t => t - 1), 1000);
      return () => clearInterval(timer);
    } else if (timeLeft === 0 && isPlaying && !gameCompleted) {
      endGame(false);
    }
  }, [isPlaying, timeLeft, gameCompleted, endGame]);

  const handleCardClick = (id: string) => {
    if (!isPlaying || gameCompleted || matched.includes(id) || selected.includes(id)) return;

    const newSelected = [...selected, id];
    setSelected(newSelected);

    if (newSelected.length === 2) {
      const [first, second] = newSelected;
      const idx1 = first.split('_')[1];
      const idx2 = second.split('_')[1];

      if (idx1 === idx2) {
        // Match found!
        setMatched(m => [...m, first, second]);
        setSelected([]);
        if (matched.length + 2 === terms.length) {
          endGame(true);
        }
      } else {
        // No match
        setTimeout(() => setSelected([]), 1000);
      }
    }
  };

  if (loading) return <div className="p-8 text-center">Generating terms via AI...</div>;

  return (
    <div className="max-w-4xl mx-auto p-6 bg-background rounded-2xl border shadow-sm">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold">Term Match</h2>
          <p className="text-muted-foreground text-sm">Match the term with its definition before time runs out!</p>
        </div>
        <div className="text-xl font-mono bg-primary/10 px-4 py-2 rounded-lg font-bold">
          {timeLeft}s
        </div>
      </div>

      {!isPlaying && !gameCompleted && (
        <div className="text-center py-10">
          <button 
            onClick={() => setIsPlaying(true)}
            className="px-8 py-3 bg-primary text-primary-foreground rounded-full font-bold text-lg hover:bg-primary/90 transition-colors shadow-lg hover:scale-105 active:scale-95 duration-200"
          >
            Start Game
          </button>
        </div>
      )}

      {(isPlaying || gameCompleted) && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {terms.map((item) => {
            const isMatched = matched.includes(item.id);
            const isSelected = selected.includes(item.id);
            let bgColor = 'bg-card border hover:border-primary/50';
            if (isMatched) bgColor = 'bg-green-100 border-green-300 dark:bg-green-900/30 text-green-800 dark:text-green-200';
            else if (isSelected) bgColor = 'bg-primary/20 border-primary shadow-inner';

            return (
              <motion.div
                key={item.id}
                whileHover={!isMatched && !isSelected ? { scale: 1.02 } : {}}
                whileTap={!isMatched ? { scale: 0.98 } : {}}
                onClick={() => handleCardClick(item.id)}
                className={`p-4 min-h-[100px] flex items-center justify-center text-center cursor-pointer rounded-xl transition-colors duration-200 select-none ${bgColor}`}
              >
                <span className={item.type === 'term' ? 'font-bold text-lg' : 'text-sm leading-snug'}>
                  {item.text}
                </span>
              </motion.div>
            );
          })}
        </div>
      )}

      {gameCompleted && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 p-6 bg-primary/10 rounded-xl border border-primary/20 text-center"
        >
          <h3 className="text-2xl font-bold mb-2">
            {matched.length === terms.length ? 'Perfect Match!' : 'Time\'s Up!'}
          </h3>
          <p className="text-lg">
            You scored {finalScore} XP.
          </p>
        </motion.div>
      )}
    </div>
  );
}
