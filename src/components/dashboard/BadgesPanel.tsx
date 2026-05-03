"use client"

import { Award, Lock, BookOpen, Puzzle, Map, Languages } from "lucide-react";
import { cn } from "@/lib/utils";

export interface BadgeData {
  id: string;
  name: string;
  description: string;
  icon: React.ElementType;
  unlocked: boolean;
  unlockedAt?: Date;
}

interface BadgesPanelProps {
  badges: BadgeData[];
}

export const ALL_BADGES: Omit<BadgeData, 'unlocked'>[] = [
  {
    id: "first_vote",
    name: "First Vote",
    description: "Complete 1 Contextual Learning article",
    icon: BookOpen,
  },
  {
    id: "puzzle_master",
    name: "Puzzle Master",
    description: "Score 100 in all 4 games",
    icon: Puzzle,
  },
  {
    id: "map_maker",
    name: "Map Maker",
    description: "Create 3 mind maps",
    icon: Map,
  },
  {
    id: "polyglot",
    name: "Polyglot",
    description: "Use Translate in 3 languages",
    icon: Languages,
  }
];

export function BadgesPanel({ badges }: BadgesPanelProps) {
  return (
    <div className="flex flex-col p-6 border rounded-xl bg-card text-card-foreground shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Award className="w-5 h-5 text-yellow-500" />
            Achievements
          </h3>
          <p className="text-sm text-muted-foreground">Unlock badges as you learn</p>
        </div>
        <div className="text-2xl font-bold">
          {badges.filter(b => b.unlocked).length} <span className="text-muted-foreground text-sm font-normal">/ {ALL_BADGES.length}</span>
        </div>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {ALL_BADGES.map((baseBadge) => {
          const userBadge = badges.find(b => b.id === baseBadge.id);
          const isUnlocked = userBadge?.unlocked || false;
          const Icon = baseBadge.icon;

          return (
            <div 
              key={baseBadge.id} 
              className={cn(
                "flex flex-col items-center p-4 rounded-xl border text-center transition-all",
                isUnlocked 
                  ? "bg-primary/5 border-primary/20 shadow-sm" 
                  : "bg-muted/30 border-dashed border-muted-foreground/30 opacity-70 grayscale"
              )}
            >
              <div className={cn(
                "w-12 h-12 rounded-full flex items-center justify-center mb-3",
                isUnlocked ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
              )}>
                {isUnlocked ? <Icon className="w-6 h-6" /> : <Lock className="w-5 h-5" />}
              </div>
              <h4 className="font-semibold text-sm mb-1">{baseBadge.name}</h4>
              <p className="text-xs text-muted-foreground line-clamp-2">
                {baseBadge.description}
              </p>
              {isUnlocked && userBadge?.unlockedAt && (
                <span className="text-[10px] text-muted-foreground mt-2 font-medium">
                  {new Date(userBadge.unlockedAt).toLocaleDateString()}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
