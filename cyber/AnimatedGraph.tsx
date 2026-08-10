import { useState, useEffect, useRef, useCallback } from 'react'

interface DataPoint {
  id: number
  value: number
  timestamp: number
  color: string
  x: number
  y: number
}

const COLORS = ['#00f5ff', '#ff00ff', '#39ff14', '#f5ff00', '#ff073a', '#4d4dff', '#ff6a00', '#b388ff']

function AnimatedGraph() {
  const [points, setPoints] = useState<DataPoint[]>([])
  const [maxPoints] = useState(20)
  const [isRunning, setIsRunning] = useState(true)
  const [speed, setSpeed] = useState(1500)
  const nextId = useRef(0)
  const svgRef = useRef<SVGSVGElement>(null)

  const addPoint = useCallback(() => {
    const id = nextId.current++
    const value = 1 + Math.random() * 19
    const color = COLORS[Math.floor(Math.random() * COLORS.length)]
    const x = (id % 20) * 5
    const y = 100 - (value / 20) * 100

    setPoints(prev => {
      const newPoints = [...prev, { id, value, timestamp: Date.now(), color, x, y }]
      return newPoints.slice(-maxPoints)
    })
  }, [maxPoints])

  useEffect(() => {
    if (!isRunning) return
    const interval = setInterval(addPoint, speed)
    return () => clearInterval(interval)
  }, [isRunning, speed, addPoint])

  const clearPoints = () => {
    setPoints([])
    nextId.current = 0
  }

  const getPathD = () => {
    if (points.length < 2) return ''
    return points.map((p, i) => {
      const x = (i / (maxPoints - 1)) * 100
      return `${i === 0 ? 'M' : 'L'} ${x} ${100 - (p.value / 20) * 100}`
    }).join(' ')
  }

  const getAreaD = () => {
    if (points.length < 2) return ''
    const line = points.map((p, i) => {
      const x = (i / (maxPoints - 1)) * 100
      return `${i === 0 ? 'M' : 'L'} ${x} ${100 - (p.value / 20) * 100}`
    }).join(' ')
    const lastX = ((points.length - 1) / (maxPoints - 1)) * 100
    return `${line} L ${lastX} 100 L 0 100 Z`
  }

  return (
    <div className="h-full flex flex-col">
      <div className="px-2 py-1.5 border-b border-[rgba(0,245,255,0.08)] flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-[#00f5ff] animate-pulse" />
          <span className="text-[9px] font-bold tracking-[0.2em] text-[rgba(0,245,255,0.6)] uppercase">Neural Stream</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[8px] text-[rgba(192,192,255,0.3)]">{points.length}/{maxPoints}</span>
          <button onClick={() => setIsRunning(!isRunning)}
            className={`px-1.5 py-0.5 text-[8px] font-bold border transition-colors ${isRunning ? 'border-[#39ff14] text-[#39ff14] hover:bg-[rgba(57,255,20,0.1)]' : 'border-[rgba(192,192,255,0.2)] text-[rgba(192,192,255,0.4)] hover:bg-[rgba(192,192,255,0.05)]'}`}>
            {isRunning ? 'STOP' : 'START'}
          </button>
          <button onClick={clearPoints}
            className="px-1.5 py-0.5 text-[8px] font-bold border border-[rgba(192,192,255,0.2)] text-[rgba(192,192,255,0.4)] hover:bg-[rgba(192,192,255,0.05)] transition-colors">
            CLR
          </button>
        </div>
      </div>
      <div className="flex-1 relative p-2">
        <svg ref={svgRef} viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="none">
          <defs>
            <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#00f5ff" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#00f5ff" stopOpacity="0.02" />
            </linearGradient>
            <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#ff00ff" />
              <stop offset="50%" stopColor="#00f5ff" />
              <stop offset="100%" stopColor="#39ff14" />
            </linearGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="0.5" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>

          {[0, 25, 50, 75, 100].map(y => (
            <line key={y} x1="0" y1={y} x2="100" y2={y} stroke="rgba(0,245,255,0.05)" strokeWidth="0.2" />
          ))}

          {[0, 25, 50, 75, 100].map(x => (
            <line key={x} x1={x} y1="0" x2={x} y2="100" stroke="rgba(0,245,255,0.05)" strokeWidth="0.2" />
          ))}

          {getAreaD() && <path d={getAreaD()} fill="url(#areaGradient)" />}
          {getPathD() && <path d={getPathD()} fill="none" stroke="url(#lineGradient)" strokeWidth="0.4" filter="url(#glow)" />}

          {points.map((p, i) => {
            const x = (i / (maxPoints - 1)) * 100
            return (
              <g key={p.id}>
                <circle cx={x} cy={100 - (p.value / 20) * 100} r="0.8" fill={p.color} opacity="0.9" filter="url(#glow)" />
                <circle cx={x} cy={100 - (p.value / 20) * 100} r="2" fill={p.color} opacity="0.15" />
              </g>
            )
          })}

          {points.length > 0 && (
            <g>
              <text x="2" y="8" fill="rgba(192,192,255,0.3)" fontSize="3" fontFamily="JetBrains Mono">
                MAX: {Math.max(...points.map(p => p.value)).toFixed(1)}
              </text>
              <text x="2" y="12" fill="rgba(192,192,255,0.3)" fontSize="3" fontFamily="JetBrains Mono">
                MIN: {Math.min(...points.map(p => p.value)).toFixed(1)}
              </text>
              <text x="2" y="16" fill="rgba(192,192,255,0.3)" fontSize="3" fontFamily="JetBrains Mono">
                AVG: {(points.reduce((a, b) => a + b.value, 0) / points.length).toFixed(1)}
              </text>
            </g>
          )}
        </svg>

        <div className="absolute bottom-2 right-2 flex items-center gap-2">
          <span className="text-[8px] text-[rgba(192,192,255,0.2)]">SPEED:</span>
          {[500, 1000, 1500, 2000, 3000].map(s => (
            <button key={s} onClick={() => setSpeed(s)}
              className={`text-[8px] px-1 py-0.5 border transition-colors ${speed === s ? 'border-[#ff00ff] text-[#ff00ff]' : 'border-[rgba(192,192,255,0.1)] text-[rgba(192,192,255,0.3)] hover:text-[rgba(192,192,255,0.5)]'}`}>
              {s / 1000}s
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

export { AnimatedGraph }
