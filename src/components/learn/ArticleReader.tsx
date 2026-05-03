"use client";

import { useState, useEffect, useRef } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { TermPopover } from "./TermPopover";
import { Languages, Loader2 } from "lucide-react";
import { doc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

export interface Article {
  id: string;
  topic: string;
  title: string;
  body: string;
  difficulty: "beginner" | "intermediate" | "advanced";
}

interface ArticleReaderProps {
  article: Article;
  userId?: string;
}

const ELECTION_TERMS = [
  "Electoral College",
  "Gerrymandering",
  "Filibuster",
  "Ballot",
  "Constituency",
  "Incumbent",
  "Voter Suppression",
  "Democracy",
  "Primary",
  "Caucus"
];

const difficultyColor = {
  beginner: "bg-green-500 hover:bg-green-600 text-white",
  intermediate: "bg-amber-500 hover:bg-amber-600 text-white",
  advanced: "bg-red-500 hover:bg-red-600 text-white",
};

export function ArticleReader({ article, userId }: ArticleReaderProps) {
  const [progress, setProgress] = useState(0);
  const [isTranslating, setIsTranslating] = useState(false);
  const [translatedBody, setTranslatedBody] = useState<string | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  // Intersection Observer for Progress Tracking
  useEffect(() => {
    const handleScroll = () => {
      if (!contentRef.current) return;
      
      const { scrollTop, scrollHeight, clientHeight } = document.documentElement;
      const windowHeight = scrollHeight - clientHeight;
      const currentProgress = windowHeight > 0 ? (scrollTop / windowHeight) * 100 : 100;
      
      setProgress(Math.min(100, Math.max(0, currentProgress)));
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Save progress to Firestore
  useEffect(() => {
    if (!userId || progress === 0) return;

    const saveProgress = async () => {
      try {
        if (!db) {
          console.error("Firestore is not initialized");
          return;
        }
        const progressRef = doc(db, "reading_progress", `${userId}_${article.id}`);
        await setDoc(progressRef, {
          userId,
          articleId: article.id,
          percentRead: Math.round(progress),
          completedAt: progress > 90 ? new Date().toISOString() : null,
          lastUpdated: new Date().toISOString()
        }, { merge: true });
      } catch (error) {
        console.error("Error saving progress:", error);
      }
    };

    const timeoutId = setTimeout(saveProgress, 2000); // Debounce
    return () => clearTimeout(timeoutId);
  }, [progress, userId, article.id]);

  const handleTranslate = async () => {
    if (translatedBody) {
      setTranslatedBody(null); // Toggle off
      return;
    }

    setIsTranslating(true);
    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Use browser language
        body: JSON.stringify({ 
          text: article.body, 
          targetLanguage: navigator.language.split('-')[0] || 'es' 
        }),
      });
      const data = await res.json();
      if (data.translatedText) {
        setTranslatedBody(data.translatedText);
      }
    } catch (error) {
      console.error("Translation failed:", error);
    } finally {
      setIsTranslating(false);
    }
  };

  const highlightTerms = (text: string) => {
    // Simple approach: split by words and wrap matches
    let result: React.ReactNode[] = [text];
    
    ELECTION_TERMS.forEach((term) => {
      const newResult: React.ReactNode[] = [];
      const regex = new RegExp(`\\b(${term})\\b`, 'gi');
      
      result.forEach((part) => {
        if (typeof part === 'string') {
          const splitPart = part.split(regex);
          splitPart.forEach((chunk) => {
            if (chunk.toLowerCase() === term.toLowerCase()) {
              newResult.push(<TermPopover key={`${term}-${Math.random()}`} term={term}>{chunk}</TermPopover>);
            } else if (chunk) {
              newResult.push(chunk);
            }
          });
        } else {
          newResult.push(part);
        }
      });
      result = newResult;
    });

    return result;
  };

  const renderContent = (text: string) => {
    return text.split('\n\n').map((paragraph, idx) => (
      <p key={idx} className="mb-4 text-lg leading-relaxed text-foreground/90">
        {highlightTerms(paragraph)}
      </p>
    ));
  };

  const renderTranslatedContent = (text: string) => {
    return text.split('\n\n').map((paragraph, idx) => (
      <p key={`trans-${idx}`} className="mb-4 text-lg leading-relaxed text-foreground/90">
        <span dangerouslySetInnerHTML={{ __html: paragraph }} />
      </p>
    ));
  };

  return (
    <div className="min-h-screen pb-24">
      <div className="fixed top-0 left-0 w-full z-50">
        <Progress value={progress} className="h-1.5 rounded-none" />
        {progress >= 100 && (
          <div className="absolute top-2 right-4 bg-green-700 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm animate-in fade-in zoom-in duration-300">
            100% Read
          </div>
        )}
      </div>

      <div className="max-w-6xl mx-auto px-4 pt-12" ref={contentRef}>
        <div className="flex flex-col items-center text-center mb-12 space-y-4">
          <Badge className={difficultyColor[article.difficulty]}>
            {article.difficulty.charAt(0).toUpperCase() + article.difficulty.slice(1)}
          </Badge>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground">
            {article.title}
          </h1>
          <p className="text-muted-foreground uppercase tracking-widest text-sm font-semibold">
            {article.topic}
          </p>

          <Button 
            variant="outline" 
            onClick={handleTranslate} 
            disabled={isTranslating}
            className="mt-4"
          >
            {isTranslating ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Languages className="w-4 h-4 mr-2" />
            )}
            {translatedBody ? "Hide Translation" : "Translate"}
          </Button>
        </div>

        <div className={`grid gap-8 ${translatedBody ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1 max-w-3xl mx-auto'}`}>
          <div className="prose prose-lg max-w-none dark:prose-invert">
            {renderContent(article.body)}
          </div>
          
          {translatedBody && (
            <div className="prose prose-lg max-w-none dark:prose-invert pl-8 border-l border-border bg-muted/20 p-6 rounded-r-xl">
              <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-4 border-b pb-2">Translated to {navigator.language}</h3>
              {renderTranslatedContent(translatedBody)}
            </div>
          )}
        </div>

        <div className="mt-24 text-center pb-12 border-t pt-12">
          <h3 className="text-2xl font-bold mb-4">Done reading?</h3>
          <p className="text-muted-foreground mb-6">Test your knowledge with a quick puzzle about {article.topic}.</p>
          <Button 
            size="lg" 
            className="rounded-full px-8 py-6 text-lg" 
            render={<a href={`/learn/puzzle?topic=${encodeURIComponent(article.topic)}`} />}
          >
            Test My Understanding
          </Button>
        </div>
      </div>
    </div>
  );
}
