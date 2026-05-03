"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { BookOpen, ArrowLeft } from "lucide-react";
import { ArticleReader, Article } from "@/components/learn/ArticleReader";
import { Button } from "@/components/ui/button";

const MOCK_ARTICLES: Article[] = [
  {
    id: "electoral-college-101",
    topic: "Electoral College",
    title: "How the Electoral College Works",
    difficulty: "intermediate",
    body: `The Electoral College is the process used in the United States to elect the President and Vice President. Instead of a direct popular vote, voters in each state choose electors who then cast their ballots for these offices.

Gerrymandering often impacts how these districts are drawn, which can influence the outcome of elections. Some critics argue this system can lead to Voter Suppression or favor the Incumbent.

During the Primary season, candidates compete for their party's nomination. In some states, this happens via a Caucus instead of a traditional ballot.

The Filibuster is another procedural tool used in the Senate that can impact election-related legislation. Ultimately, democracy relies on every citizen having access to a fair Ballot in their Constituency.`
  }
];

export default function ContextualLearningPage() {
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);

  if (selectedArticle) {
    return (
      <div className="container max-w-6xl mx-auto px-4 py-12">
        <Button 
          variant="ghost" 
          onClick={() => setSelectedArticle(null)}
          className="mb-8 hover:bg-blue-500/10 hover:text-blue-500"
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Articles
        </Button>
        <ArticleReader article={selectedArticle} userId="test-user-123" />
      </div>
    );
  }

  return (
    <div className="container max-w-6xl mx-auto px-4 py-12">
      <div className="flex items-center gap-3 mb-10">
        <div className="p-3 bg-blue-500/10 rounded-2xl text-blue-500">
           <BookOpen className="w-8 h-8" />
        </div>
        <h1 className="text-5xl font-black tracking-tight">Read</h1>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {MOCK_ARTICLES.map((article) => (
          <div 
            key={article.id} 
            onClick={() => setSelectedArticle(article)}
            className="group cursor-pointer border-2 border-muted rounded-[2rem] p-8 bg-card flex flex-col gap-6 transition-all hover:border-blue-500/50 hover:shadow-xl hover:shadow-blue-500/5"
          >
             <div className="flex justify-between items-start">
               <span className="text-sm font-bold text-muted-foreground uppercase tracking-wider">{article.topic}</span>
               <Badge variant="secondary" className="bg-blue-500/10 text-blue-500 border-none capitalize">
                 {article.difficulty}
               </Badge>
             </div>
             
             <h3 className="text-2xl font-bold group-hover:text-blue-500 transition-colors">{article.title}</h3>
             
             <p className="text-muted-foreground line-clamp-3">
               {article.body.substring(0, 150)}...
             </p>

             <div className="mt-auto pt-6 border-t border-muted flex items-center justify-between">
               <span className="text-sm font-bold text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity">READ ARTICLE →</span>
               <div className="h-8 w-8 bg-muted rounded-full flex items-center justify-center group-hover:bg-blue-500 group-hover:text-white transition-colors">
                 <BookOpen className="w-4 h-4" />
               </div>
             </div>
          </div>
        ))}
      </div>
    </div>
  );
}
