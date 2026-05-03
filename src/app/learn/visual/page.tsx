"use client"

import { useState } from "react"
import { Play, ArrowLeft } from "lucide-react"
import { VideoPlayer } from "@/components/learn/visual/VideoPlayer"
import { InfographicCard, NodeData, EdgeData } from "@/components/learn/visual/InfographicCard"
import { Button } from "@/components/ui/button"

const MOCK_VIDEOS = [
  {
    id: "v1",
    youtubeId: "YhSRVInpT8M", // How the US Presidential Election Works
    title: "How the Presidential Election Works",
    chapters: [
      { id: "c1", title: "Introduction", startTime: 0 },
      { id: "c2", title: "Primaries & Caucuses", startTime: 45 },
      { id: "c3", title: "National Conventions", startTime: 120 },
      { id: "c4", title: "The General Election", startTime: 180 },
    ],
    summary: [
      "The US election follows a complex indirect process.",
      "Voters participate in primaries to select party nominees.",
      "National conventions officially announce candidates.",
      "The general election occurs every four years in November.",
      "The Electoral College ultimately decides the winner."
    ]
  }
]

const MOCK_GRAPH: { nodes: NodeData[], edges: EdgeData[] } = {
  nodes: [
    { id: "n1", label: "Voters", x: 300, y: 50 },
    { id: "n2", label: "Electors", x: 300, y: 200 },
    { id: "n3", label: "President", x: 300, y: 350 },
  ],
  edges: [
    { source: "n1", target: "n2" },
    { source: "n2", target: "n3" },
  ]
}

export default function VisualLearningPage() {
  const [selectedVideo, setSelectedVideo] = useState<typeof MOCK_VIDEOS[0] | null>(null)

  if (selectedVideo) {
    return (
      <div className="container max-w-6xl mx-auto px-4 py-12">
        <Button 
          variant="ghost" 
          onClick={() => setSelectedVideo(null)}
          className="mb-8 hover:bg-red-500/10 hover:text-red-500"
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Videos
        </Button>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <VideoPlayer 
              videoId={selectedVideo.youtubeId} 
              title={selectedVideo.title}
              chapters={selectedVideo.chapters}
              summary={selectedVideo.summary}
            />
          </div>
          <div className="lg:col-span-1">
            <InfographicCard 
              title="Election Flow" 
              nodes={MOCK_GRAPH.nodes} 
              edges={MOCK_GRAPH.edges} 
            />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container max-w-6xl mx-auto px-4 py-12">
      <div className="flex items-center gap-3 mb-10">
        <div className="p-3 bg-red-500/10 rounded-2xl text-red-500">
           <Play className="w-8 h-8 fill-current" />
        </div>
        <h1 className="text-5xl font-black tracking-tight text-foreground">Watch</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
        {MOCK_VIDEOS.map((video) => (
          <div 
            key={video.id} 
            onClick={() => setSelectedVideo(video)}
            className="group cursor-pointer space-y-5"
          >
             <div className="aspect-video bg-muted rounded-[2rem] border-2 border-muted overflow-hidden flex items-center justify-center relative transition-all group-hover:border-red-500/40 group-hover:shadow-2xl group-hover:shadow-red-500/5">
                <Play className="w-14 h-14 text-muted-foreground/30 group-hover:text-red-500 group-hover:scale-110 transition-all duration-300" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="absolute bottom-5 right-5 h-6 w-14 bg-black/60 backdrop-blur-md rounded-full text-[10px] text-white flex items-center justify-center font-bold tracking-wider">
                   05:24
                </div>
             </div>
             <div className="px-4 space-y-1">
                <h3 className="text-xl font-bold group-hover:text-red-500 transition-colors">{video.title}</h3>
                <p className="text-sm text-muted-foreground uppercase tracking-widest font-semibold">Civics 101</p>
             </div>
          </div>
        ))}
      </div>
    </div>
  )
}
