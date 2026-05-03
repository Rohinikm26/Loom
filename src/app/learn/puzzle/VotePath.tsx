'use client';

import React, { useState, useEffect } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { CheckCircle2, GripVertical } from 'lucide-react';

const CORRECT_ORDER = [
  'Nomination',
  'Primary',
  'Convention',
  'General',
  'Electoral College',
  'Inauguration'
];

interface SortableItemProps {
  id: string;
  index: number;
}

function SortableItem({ id, index }: SortableItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
  };

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      layoutId={id}
      className={`relative flex items-center gap-4 p-4 mb-3 bg-card border rounded-xl shadow-sm
        ${isDragging ? 'shadow-lg border-primary/50' : 'hover:border-primary/30'}
      `}
    >
      <div 
        {...attributes} 
        {...listeners}
        className="cursor-grab active:cursor-grabbing p-1 text-muted-foreground hover:text-foreground"
      >
        <GripVertical className="w-5 h-5" />
      </div>
      <div className="flex-1 font-medium">
        {id}
      </div>
      <div className="text-xs font-mono text-muted-foreground bg-muted px-2 py-1 rounded-md">
        Step {index + 1}
      </div>
    </motion.div>
  );
}

interface VotePathProps {
  onComplete: (xp: number) => void;
}

export default function VotePath({ onComplete }: VotePathProps) {
  const [items, setItems] = useState<string[]>([]);
  const [isCompleted, setIsCompleted] = useState(false);

  // Shuffle on mount
  useEffect(() => {
    const shuffled = [...CORRECT_ORDER].sort(() => Math.random() - 0.5);
    setItems(shuffled);
  }, []);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const checkOrder = (currentItems: string[]) => {
    const isCorrect = currentItems.every((item, index) => item === CORRECT_ORDER[index]);
    if (isCorrect && !isCompleted) {
      setIsCompleted(true);
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
      // Award 10 XP per correct game
      onComplete(10);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setItems((items) => {
        const oldIndex = items.indexOf(active.id as string);
        const newIndex = items.indexOf(over.id as string);
        const newItems = arrayMove(items, oldIndex, newIndex);
        
        checkOrder(newItems);
        return newItems;
      });
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-background rounded-2xl border shadow-sm">
      <div className="mb-6 text-center">
        <h2 className="text-2xl font-bold mb-2">Understanding the Voting Process</h2>
        <p className="text-muted-foreground">
          Drag and drop the stages of an election into the correct chronological order.
        </p>
      </div>

      <div className="relative">
        <DndContext 
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext 
            items={items}
            strategy={verticalListSortingStrategy}
          >
            {items.map((id, index) => (
              <SortableItem key={id} id={id} index={index} />
            ))}
          </SortableContext>
        </DndContext>

        {isCompleted && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-background/80 backdrop-blur-sm rounded-xl"
          >
            <CheckCircle2 className="w-16 h-16 text-green-500 mb-4" />
            <h3 className="text-2xl font-bold text-green-600 mb-2">Perfect!</h3>
            <p className="text-lg font-medium">+10 XP Earned</p>
          </motion.div>
        )}
        
        {/* Hidden button for E2E testing to trigger completion */}
        {process.env.NODE_ENV !== 'production' && (
          <button 
            data-testid="force-complete"
            onClick={() => checkOrder(CORRECT_ORDER)}
            className="opacity-0 absolute top-0 left-0 w-1 h-1"
            aria-hidden="true"
          >
            Force Complete
          </button>
        )}
      </div>
    </div>
  );
}
