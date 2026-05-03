'use client';

import React, { useState, useEffect } from 'react';
import { generateClozeParagraph } from './actions';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Check, X } from 'lucide-react';

interface BlankConfig {
  correct: string;
  options: string[];
  explanation: string;
}

interface ClozeData {
  paragraph: string;
  blanks: BlankConfig[];
}

interface FillBallotProps {
  onComplete: (xp: number) => void;
}

export default function FillBallot({ onComplete }: FillBallotProps) {
  const [data, setData] = useState<ClozeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [feedback, setFeedback] = useState<Record<number, boolean>>({});
  const [gameCompleted, setGameCompleted] = useState(false);

  useEffect(() => {
    async function fetchCloze() {
      const result = await generateClozeParagraph();
      setData(result);
      setLoading(false);
    }
    fetchCloze();
  }, []);

  const handleSelect = (index: number, value: string) => {
    if (gameCompleted || !data) return;

    const isCorrect = data.blanks[index].correct === value;
    setAnswers(prev => ({ ...prev, [index]: value }));
    setFeedback(prev => ({ ...prev, [index]: isCorrect }));

    // Check if all are answered correctly
    const currentCorrectAnswers = Object.keys(feedback).filter(k => feedback[parseInt(k)]).length;
    // If this new answer is correct, and previously all but one were correct...
    if (isCorrect && currentCorrectAnswers + 1 === data.blanks.length) {
      handleComplete();
    }
  };

  const handleComplete = () => {
    setGameCompleted(true);
    confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
    onComplete(10);
  };

  if (loading) return <div className="p-8 text-center">Generating scenario via AI...</div>;
  if (!data) return <div className="p-8 text-center">Failed to load scenario.</div>;

  const parts = data.paragraph.split('_____');

  return (
    <div className="max-w-3xl mx-auto p-6 bg-background rounded-2xl border shadow-sm">
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-2">Fill the Ballot</h2>
        <p className="text-muted-foreground">
          Read the scenario and fill in the blanks with the correct election terms.
        </p>
      </div>

      <div className="text-lg leading-loose p-6 bg-card border rounded-xl shadow-inner">
        {parts.map((part, index) => (
          <React.Fragment key={index}>
            <span>{part}</span>
            {index < data.blanks.length && (
              <span className="inline-block mx-1 relative">
                <select
                  value={answers[index] || ''}
                  onChange={(e) => handleSelect(index, e.target.value)}
                  disabled={feedback[index] === true || gameCompleted}
                  className={`px-3 py-1 bg-background border rounded-md shadow-sm outline-none appearance-none font-medium cursor-pointer min-w-[120px] transition-colors
                    ${feedback[index] === true ? 'border-green-500 text-green-700 bg-green-50 dark:bg-green-950/30' : 
                      feedback[index] === false ? 'border-red-500 text-red-700 bg-red-50 dark:bg-red-950/30' : 
                      'border-primary/30 hover:border-primary/60'}
                  `}
                >
                  <option value="" disabled>Select...</option>
                  {data.blanks[index].options.sort().map(opt => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
                
                {/* Immediate Feedback Icons */}
                {feedback[index] === true && (
                  <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute -right-6 top-2">
                    <Check className="w-5 h-5 text-green-500" />
                  </motion.span>
                )}
                {feedback[index] === false && (
                  <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute -right-6 top-2">
                    <X className="w-5 h-5 text-red-500" />
                  </motion.span>
                )}

                {/* Explanation tooltip could go here, but inline block makes it tricky. We show below instead. */}
              </span>
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Explanations Section */}
      {Object.keys(answers).length > 0 && (
        <div className="mt-6 space-y-3">
          {data.blanks.map((blank, index) => {
            if (answers[index] === undefined) return null;
            return (
              <motion.div 
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-3 rounded-lg border text-sm ${feedback[index] ? 'bg-green-50/50 border-green-200' : 'bg-red-50/50 border-red-200'}`}
              >
                <span className="font-semibold mr-2">Blank {index + 1}:</span>
                {blank.explanation}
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
          <h3 className="text-2xl font-bold text-primary mb-2">Scenario Completed!</h3>
          <p className="text-lg">You earned +10 XP.</p>
        </motion.div>
      )}
    </div>
  );
}
