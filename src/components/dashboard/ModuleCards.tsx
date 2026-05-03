"use client"

import { BookOpen, MonitorPlay, Puzzle, Map, ArrowRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export interface ModuleData {
  id: string;
  name: string;
  description: string;
  progress: number;
  lastActivity: string;
  href: string;
  icon: React.ElementType;
  colorClass: string;
  bgClass: string;
}

const DEFAULT_MODULES: ModuleData[] = [
  {
    id: "contextual",
    name: "Contextual Learning",
    description: "Read articles and learn concepts",
    progress: 0,
    lastActivity: "Not started",
    href: "/learn/contextual",
    icon: BookOpen,
    colorClass: "text-blue-500",
    bgClass: "bg-blue-500/10",
  },
  {
    id: "visual",
    name: "Visual Learning",
    description: "Watch educational videos",
    progress: 0,
    lastActivity: "Not started",
    href: "/learn/visual",
    icon: MonitorPlay,
    colorClass: "text-purple-500",
    bgClass: "bg-purple-500/10",
  },
  {
    id: "puzzle",
    name: "Games & Puzzles",
    description: "Test your knowledge interactively",
    progress: 0,
    lastActivity: "Not started",
    href: "/learn/puzzle",
    icon: Puzzle,
    colorClass: "text-green-500",
    bgClass: "bg-green-500/10",
  },
  {
    id: "mindmap",
    name: "Mind Maps",
    description: "Visualize connections",
    progress: 0,
    lastActivity: "Not started",
    href: "/learn/mindmap",
    icon: Map,
    colorClass: "text-orange-500",
    bgClass: "bg-orange-500/10",
  }
];

interface ModuleCardsProps {
  moduleData?: Partial<ModuleData>[];
}

export function ModuleCards({ moduleData = [] }: ModuleCardsProps) {
  // Merge default modules with any provided progress data
  const modules = DEFAULT_MODULES.map(def => {
    const userMod = moduleData.find(m => m.id === def.id);
    return { ...def, ...userMod };
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {modules.map((mod) => {
        const Icon = mod.icon;
        return (
          <div key={mod.id} className="flex flex-col p-6 border rounded-xl bg-card text-card-foreground shadow-sm group hover:border-primary/50 transition-colors">
            <div className="flex items-start justify-between mb-4">
              <div className={cn("p-3 rounded-lg", mod.bgClass, mod.colorClass)}>
                <Icon className="w-6 h-6" />
              </div>
              <span className="text-sm font-medium text-muted-foreground">
                {mod.progress}%
              </span>
            </div>
            
            <div className="mb-4 flex-1">
              <h4 className="font-semibold mb-1">{mod.name}</h4>
              <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
                {mod.description}
              </p>
              
              {/* Progress bar */}
              <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                <div 
                  className={cn("h-full rounded-full", mod.progress === 100 ? "bg-green-500" : "bg-primary")} 
                  style={{ width: `${mod.progress}%` }} 
                />
              </div>
            </div>

            <div className="flex items-center justify-between mt-auto pt-4 border-t">
              <span className="text-xs text-muted-foreground">
                {mod.lastActivity}
              </span>
              <Link 
                href={mod.href}
                className="text-xs font-medium text-primary flex items-center gap-1 group-hover:translate-x-1 transition-transform"
              >
                {mod.progress === 100 ? "Review" : mod.progress > 0 ? "Continue" : "Start"}
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        );
      })}
    </div>
  );
}
