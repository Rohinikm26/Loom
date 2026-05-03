"use client"

import { useEffect, useRef, useState } from "react"
import * as d3 from "d3"
import * as htmlToImage from "html-to-image"
import { Presentation, Loader2, Check } from "lucide-react"

export interface NodeData extends d3.SimulationNodeDatum {
  id: string
  label: string
}

export interface EdgeData extends d3.SimulationLinkDatum<NodeData> {
  source: string | NodeData
  target: string | NodeData
}

interface InfographicCardProps {
  title: string
  nodes: NodeData[]
  edges: EdgeData[]
}

export function InfographicCard({ title, nodes, edges }: InfographicCardProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!svgRef.current || nodes.length === 0) return

    const width = 600
    const height = 400

    const svg = d3.select(svgRef.current)
    svg.selectAll("*").remove()
    
    svg.attr("viewBox", `0 0 ${width} ${height}`)
       .attr("width", "100%")
       .attr("height", "100%")
       .style("background-color", "hsl(var(--card))")
       .style("border-radius", "0.5rem")

    // Force simulation
    const simulation = d3.forceSimulation<NodeData>(nodes)
      .force("link", d3.forceLink<NodeData, EdgeData>(edges).id((d: NodeData) => d.id).distance(100))
      .force("charge", d3.forceManyBody().strength(-300))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("x", d3.forceX())
      .force("y", d3.forceY())

    // Add lines for links
    const link = svg.append("g")
      .attr("stroke", "hsl(var(--muted-foreground))")
      .attr("stroke-opacity", 0.6)
      .selectAll("line")
      .data(edges)
      .join("line")
      .attr("stroke-width", 2)

    // Add groups for nodes
    const node = svg.append("g")
      .selectAll("g")
      .data(nodes)
      .join("g")

    // Add circles
    node.append("circle")
      .attr("r", 20)
      .attr("fill", "hsl(var(--primary))")

    // Add labels
    node.append("text")
      .text((d: NodeData) => d.label)
      .attr("x", 0)
      .attr("y", 35)
      .attr("text-anchor", "middle")
      .attr("fill", "hsl(var(--foreground))")
      .attr("font-size", "12px")
      .attr("font-weight", "500")

    simulation.on("tick", () => {
      link
        .attr("x1", (d: any) => (d.source as NodeData).x ?? 0)
        .attr("y1", (d: any) => (d.source as NodeData).y ?? 0)
        .attr("x2", (d: any) => (d.target as NodeData).x ?? 0)
        .attr("y2", (d: any) => (d.target as NodeData).y ?? 0)

      node.attr("transform", (d: any) => `translate(${d.x ?? 0},${d.y ?? 0})`)
    })

    return () => {
      simulation.stop()
    }
  }, [nodes, edges])

  const handleSaveToSlides = async () => {
    if (!containerRef.current) return
    
    setSaving(true)
    try {
      // Create PNG data URL
      const dataUrl = await htmlToImage.toPng(containerRef.current, {
        quality: 1.0,
        backgroundColor: '#ffffff'
      })

      // Ideally we get this from the logged in user using @react-oauth/google or similar
      // For this implementation, we will pass a placeholder to the API
      // If no valid token is provided, the API will fail, so user must set up OAuth.
      const dummyAccessToken = "USER_OAUTH_TOKEN_PLACEHOLDER"

      const res = await fetch('/api/slides', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageUrl: dataUrl,
          title: title,
          accessToken: dummyAccessToken
        })
      })

      if (res.ok) {
        setSaved(true)
        setTimeout(() => setSaved(false), 3000)
      } else {
        console.error("Failed to save slide")
      }

    } catch (error) {
      console.error("Error saving infographic:", error)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-4 border rounded-xl p-4 bg-card text-card-foreground shadow-sm">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-lg">{title}</h3>
        <button
          onClick={handleSaveToSlides}
          disabled={saving || saved}
          className="flex items-center gap-2 bg-secondary text-secondary-foreground hover:bg-secondary/80 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : saved ? (
            <Check className="w-4 h-4 text-green-500" />
          ) : (
            <Presentation className="w-4 h-4" />
          )}
          {saved ? "Saved" : "Save to Slides"}
        </button>
      </div>

      <div ref={containerRef} className="w-full aspect-[3/2] overflow-hidden bg-background relative border rounded-lg">
        <svg ref={svgRef} className="w-full h-full" />
      </div>
    </div>
  )
}
