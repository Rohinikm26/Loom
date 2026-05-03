"use client";

import { useState } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Loader2 } from "lucide-react";

interface TermPopoverProps {
  term: string;
  children: React.ReactNode;
}

export function TermPopover({ term, children }: TermPopoverProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [definition, setDefinition] = useState<string | null>(null);
  const [wikiUrl, setWikiUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDefinition = async () => {
    if (definition || isLoading) return; // Already fetched or fetching

    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/define", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ term }),
      });

      if (!res.ok) {
        throw new Error("Failed to fetch definition");
      }

      const data = await res.json();
      setDefinition(data.definition);
      setWikiUrl(data.wikiUrl);
    } catch (err) {
      console.error(err);
      setError("Could not load definition.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Popover open={isOpen} onOpenChange={(open) => {
      setIsOpen(open);
      if (open) {
        fetchDefinition();
      }
    }}>
      <PopoverTrigger
        render={
          <span
            className="underline decoration-dashed decoration-primary/50 underline-offset-4 cursor-help hover:decoration-primary transition-colors"
            onMouseEnter={() => {
              setIsOpen(true);
              fetchDefinition();
            }}
          />
        }
      >
        {children}
      </PopoverTrigger>
      <PopoverContent
        className="w-80 p-4"
        onMouseEnter={() => setIsOpen(true)}
        onMouseLeave={() => setIsOpen(false)}
      >
        <div className="space-y-3">
          <h4 className="font-medium leading-none capitalize">{term}</h4>
          
          {isLoading ? (
            <div className="flex items-center justify-center py-4">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          ) : error ? (
            <p className="text-sm text-destructive">{error}</p>
          ) : (
            <>
              <p className="text-sm text-muted-foreground">{definition}</p>
              {wikiUrl && (
                <a
                  href={wikiUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-primary hover:underline block"
                >
                  Read more on Wikipedia →
                </a>
              )}
            </>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
