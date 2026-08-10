import { useRef, useEffect, useCallback, useState } from 'react'
import { useAgentStore, type GraphNode, type GraphEdge } from '@/stores/agentStore'

const NODE_SHAPES: Record<string, { w: number; h: number; rx: number }> = {
  agent: { w: 100, h: 50, rx: 12 },
  input: { w: 90, h: 40, rx: 20 },
  output: { w: 90, h: 40, rx: 20 },
  decision: { w: 60, h: 60, rx: 8 },
  tool: { w: 80, h: 36, rx: 10 },
  memory: { w: 80, h: 36, rx: 18 },
  context: { w: 85, h: 36, rx: 10 },
}

export function BubbleGraph() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const { graphNodes, graphEdges } = useAgentStore()
  const [hoveredNode, setHoveredNode] = useState<string | null>(null)
  const [animOffset, setAnimOffset] = useState(0)
  const [selectedNode, setSelectedNode] = useState<string | null>(null)

  // Animation loop
  useEffect(() => {
    let frame: number
    const animate = () => {
      setAnimOffset(prev => (prev + 0.5) % 20)
      frame = requestAnimationFrame(animate)
    }
    frame = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frame)
  }, [])

  // Draw
  useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return

    const rect = container.getBoundingClientRect()
    const dpr = window.devicePixelRatio || 1
    canvas.width = rect.width * dpr
    canvas.height = rect.height * dpr
    canvas.style.width = `${rect.width}px`
    canvas.style.height = `${rect.height}px`

    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.scale(dpr, dpr)
    ctx.clearRect(0, 0, rect.width, rect.height)

    // Scale nodes to fit
    const scaleX = rect.width / 960
    const scaleY = rect.height / 360
    const scale = Math.min(scaleX, scaleY, 1.2)

    const sx = (x: number) => x * scale + 20
    const sy = (y: number) => y * scale + 20

    // Draw edges
    graphEdges.forEach((edge: GraphEdge) => {
      const fromNode = graphNodes.find((n: GraphNode) => n.id === edge.from)
      const toNode = graphNodes.find((n: GraphNode) => n.id === edge.to)
      if (!fromNode || !toNode) return

      const fromShape = NODE_SHAPES[fromNode.type]
      const toShape = NODE_SHAPES[toNode.type]
      const x1 = sx(fromNode.x) + (fromShape.w * scale) / 2
      const y1 = sy(fromNode.y) + (fromShape.h * scale) / 2
      const x2 = sx(toNode.x) + (toShape.w * scale) / 2
      const y2 = sy(toNode.y) + (toShape.h * scale) / 2

      ctx.beginPath()
      ctx.strokeStyle = 'rgba(90, 90, 90, 0.4)'
      ctx.lineWidth = 1.5

      // Curved edge
      const midX = (x1 + x2) / 2
      const midY = (y1 + y2) / 2 - 20
      ctx.moveTo(x1, y1)
      ctx.quadraticCurveTo(midX, midY, x2, y2)
      ctx.stroke()

      // Animated dot
      if (edge.animated) {
        const t = (animOffset / 20)
        const px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * midX + t * t * x2
        const py = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * midY + t * t * y2
        ctx.beginPath()
        ctx.arc(px, py, 3, 0, Math.PI * 2)
        ctx.fillStyle = '#61afef'
        ctx.fill()
      }

      // Edge label
      if (edge.label) {
        ctx.font = `${10 * scale}px -apple-system, sans-serif`
        ctx.fillStyle = 'rgba(133, 133, 133, 0.7)'
        ctx.textAlign = 'center'
        ctx.fillText(edge.label, midX, midY - 6)
      }
    })

    // Draw nodes
    graphNodes.forEach((node: GraphNode) => {
      const shape = NODE_SHAPES[node.type]
      const x = sx(node.x)
      const y = sy(node.y)
      const w = shape.w * scale
      const h = shape.h * scale
      const isHovered = hoveredNode === node.id
      const isSelected = selectedNode === node.id

      // Glow for active
      if (node.status === 'active' || isHovered) {
        ctx.shadowColor = node.color
        ctx.shadowBlur = isHovered ? 20 : 12
      }

      // Node background
      ctx.beginPath()
      if (node.type === 'decision') {
        // Diamond
        ctx.moveTo(x + w / 2, y)
        ctx.lineTo(x + w, y + h / 2)
        ctx.lineTo(x + w / 2, y + h)
        ctx.lineTo(x, y + h / 2)
        ctx.closePath()
      } else {
        ctx.roundRect(x, y, w, h, shape.rx)
      }

      const grad = ctx.createLinearGradient(x, y, x, y + h)
      grad.addColorStop(0, isHovered ? '#353b45' : '#2c313c')
      grad.addColorStop(1, isHovered ? '#303030' : '#21252b')
      ctx.fillStyle = grad
      ctx.fill()

      // Border
      ctx.strokeStyle = isSelected ? node.color : (isHovered ? node.color : 'rgba(60, 60, 60, 0.8)')
      ctx.lineWidth = isSelected ? 2 : 1
      ctx.stroke()

      ctx.shadowColor = 'transparent'
      ctx.shadowBlur = 0

      // Status dot
      const dotX = x + w - 8 * scale
      const dotY = y + 8 * scale
      ctx.beginPath()
      ctx.arc(dotX, dotY, 3 * scale, 0, Math.PI * 2)
      ctx.fillStyle = node.status === 'active' ? '#98c379' : node.status === 'error' ? '#e06c75' : '#4b5263'
      ctx.fill()

      // Label
      ctx.font = `500 ${11 * scale}px -apple-system, sans-serif`
      ctx.fillStyle = '#abb2bf'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(node.label, x + w / 2, y + h / 2)
    })
  }, [graphNodes, graphEdges, hoveredNode, selectedNode, animOffset])

  // Hit detection
  const getNodeAtPos = useCallback((clientX: number, clientY: number): GraphNode | null => {
    const canvas = canvasRef.current
    if (!canvas) return null
    const rect = canvas.getBoundingClientRect()
    const mx = clientX - rect.left
    const my = clientY - rect.top

    const scaleX = rect.width / 960
    const scaleY = rect.height / 360
    const scale = Math.min(scaleX, scaleY, 1.2)

    for (const node of graphNodes) {
      const shape = NODE_SHAPES[node.type]
      const x = node.x * scale + 20
      const y = node.y * scale + 20
      const w = shape.w * scale
      const h = shape.h * scale
      if (mx >= x && mx <= x + w && my >= y && my <= y + h) return node
    }
    return null
  }, [graphNodes])

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const node = getNodeAtPos(e.clientX, e.clientY)
    setHoveredNode(node?.id || null)
  }, [getNodeAtPos])

  const handleClick = useCallback((e: React.MouseEvent) => {
    const node = getNodeAtPos(e.clientX, e.clientY)
    setSelectedNode(node?.id || null)
  }, [getNodeAtPos])

  return (
    <div className="flex flex-col h-full bg-[#282c34]">
      <div className="flex items-center justify-between px-3 py-2 border-b border-[#3e4451] shrink-0">
        <span className="text-[13px] font-medium text-[#abb2bf]">Agent Graph</span>
        <div className="flex items-center gap-2 text-[10px] text-[#4b5263]">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#98c379]" /> Active</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#4b5263]" /> Idle</span>
        </div>
      </div>
      <div ref={containerRef} className="flex-1 overflow-hidden cursor-crosshair">
        <canvas
          ref={canvasRef}
          onMouseMove={handleMouseMove}
          onClick={handleClick}
          onMouseLeave={() => { setHoveredNode(null); setSelectedNode(null) }}
          className="w-full h-full"
        />
      </div>
      {selectedNode && (
        <div className="px-3 py-2 border-t border-[#3e4451] text-[12px] text-[#5c6370] shrink-0">
          <span className="text-[#abb2bf] font-medium">{graphNodes.find((n: GraphNode) => n.id === selectedNode)?.label}</span>
          {' — '}
          <span className="capitalize">{graphNodes.find((n: GraphNode) => n.id === selectedNode)?.type}</span>
          <span className="ml-2 capitalize">({graphNodes.find((n: GraphNode) => n.id === selectedNode)?.status})</span>
        </div>
      )}
    </div>
  )
}
