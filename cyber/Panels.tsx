import { useState, useEffect } from 'react'

function AgentFleetCyber() {
  const agents = [
    { name: 'CYPHER', status: 'active', color: '#ff00ff', load: 87 },
    { name: 'NEXUS', status: 'active', color: '#00f5ff', load: 64 },
    { name: 'PHANTOM', status: 'idle', color: '#39ff14', load: 0 },
    { name: 'VORTEX', status: 'active', color: '#f5ff00', load: 92 },
    { name: 'PULSE', status: 'error', color: '#ff073a', load: 0 },
    { name: 'ECHO', status: 'idle', color: '#4d4dff', load: 0 },
  ]
  return (
    <div className="space-y-1 p-2">
      {agents.map((a, i) => (
        <div key={i} className="flex items-center gap-2 p-1.5 hover:bg-[rgba(0,245,255,0.03)] border border-transparent hover:border-[rgba(0,245,255,0.1)] transition-all">
          <div className="relative">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: a.color, boxShadow: `0 0 8px ${a.color}` }} />
            {a.status === 'active' && <div className="absolute inset-0 w-2 h-2 rounded-full animate-ping" style={{ backgroundColor: a.color, opacity: 0.3 }} />}
          </div>
          <span className="text-[9px] font-bold tracking-wider" style={{ color: a.color }}>{a.name}</span>
          <span className={`text-[7px] px-1 py-[1px] border ml-auto ${a.status === 'active' ? 'border-[rgba(57,255,20,0.3)] text-[#39ff14]' : a.status === 'error' ? 'border-[rgba(255,7,58,0.3)] text-[#ff073a]' : 'border-[rgba(192,192,255,0.1)] text-[rgba(192,192,255,0.3)]'}`}>
            {a.status.toUpperCase()}
          </span>
          {a.status === 'active' && <span className="text-[8px] text-[rgba(192,192,255,0.3)]">{a.load}%</span>}
        </div>
      ))}
    </div>
  )
}

function LogStream() {
  const [logs, setLogs] = useState<string[]>([])
  useEffect(() => {
    const sources = ['SYS', 'NET', 'AI', 'GPU', 'MEM', 'I/O', 'SEC', 'DB']
    const levels = ['INF', 'WRN', 'ERR', 'DBG']
    const msgs = [
      'Neural pathway optimized', 'Quantum entanglement verified', 'Firewall breach detected',
      'Memory allocation: 847MB', 'GPU compute: 94.2%', 'Network latency: 12ms',
      'Cipher rotation complete', 'Hash collision resolved', 'Cache miss ratio: 2.1%',
      'Thread pool: 48/64 active', 'IO throughput: 2.4GB/s', 'TLS handshake: 3ms',
    ]
    const gen = () => {
      const now = new Date()
      const t = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}.${now.getMilliseconds().toString().padStart(3, '0')}`
      const lvl = levels[Math.floor(Math.random() * levels.length)]
      const src = sources[Math.floor(Math.random() * sources.length)]
      const msg = msgs[Math.floor(Math.random() * msgs.length)]
      return `[${t}] ${lvl} ${src.padEnd(3)} │ ${msg}`
    }
    setLogs(Array(15).fill(0).map(gen))
    const i = setInterval(() => setLogs(prev => [...prev.slice(-20), gen()]), 1800)
    return () => clearInterval(i)
  }, [])
  return (
    <div className="font-mono text-[9px] leading-relaxed overflow-hidden p-2 space-y-[2px]">
      {logs.map((log, i) => (
        <div key={i} className="hover:bg-[rgba(0,245,255,0.03)] px-1" style={{ opacity: 0.3 + (i / logs.length) * 0.7 }}>
          <span className="text-[rgba(0,245,255,0.25)]">{log.slice(0, 22)}</span>
          <span className={`${log.includes('ERR') ? 'text-[#ff073a]' : log.includes('WRN') ? 'text-[#ff6a00]' : 'text-[rgba(0,245,255,0.5)]'}`}>{log.slice(22, 27)}</span>
          <span className="text-[rgba(192,192,255,0.25)]">{log.slice(27, 32)}</span>
          <span className="text-[rgba(192,192,255,0.4)]">{log.slice(32)}</span>
        </div>
      ))}
    </div>
  )
}

function NetworkViz() {
  const [nodes] = useState(Array(8).fill(0).map(() => ({
    x: Math.random() * 100, y: Math.random() * 100,
    vx: (Math.random() - 0.5) * 0.5, vy: (Math.random() - 0.5) * 0.5,
    color: ['#00f5ff', '#ff00ff', '#39ff14', '#f5ff00'][Math.floor(Math.random() * 4)],
  })))
  const [tick, setTick] = useState(0)
  useEffect(() => {
    const i = setInterval(() => setTick(t => t + 1), 100)
    return () => clearInterval(i)
  }, [])
  const moved = nodes.map(n => ({ ...n, x: (n.x + n.vx * (tick % 1000) + 100) % 100, y: (n.y + n.vy * (tick % 1000) + 100) % 100 }))
  return (
    <div className="relative h-full w-full">
      <svg viewBox="0 0 100 100" className="w-full h-full">
        {moved.map((n, i) => moved.slice(i + 1).map((m, j) => {
          const dist = Math.sqrt((n.x - m.x) ** 2 + (n.y - m.y) ** 2)
          if (dist > 35) return null
          return <line key={`${i}-${j}`} x1={n.x} y1={n.y} x2={m.x} y2={m.y} stroke="rgba(0,245,255,0.1)" strokeWidth="0.3" />
        }))}
        {moved.map((n, i) => (
          <g key={i}>
            <circle cx={n.x} cy={n.y} r="1.5" fill={n.color} opacity="0.8" />
            <circle cx={n.x} cy={n.y} r="4" fill={n.color} opacity="0.1" />
          </g>
        ))}
      </svg>
    </div>
  )
}

function SystemMetrics() {
  const [m, setM] = useState({ cpu: 23, mem: 847, net: 2.4, gpu: 94 })
  useEffect(() => {
    const i = setInterval(() => setM(_ => ({
      cpu: 20 + Math.random() * 20,
      mem: 840 + Math.random() * 30,
      net: 2 + Math.random() * 1,
      gpu: 90 + Math.random() * 8,
    })), 2000)
    return () => clearInterval(i)
  }, [])
  return (
    <div className="flex items-center justify-around p-3">
      <CircularGauge value={m.cpu} max={100} label="CPU" color="#00f5ff" />
      <CircularGauge value={m.mem} max={4096} label="MEM" color="#ff00ff" />
      <CircularGauge value={m.gpu} max={100} label="GPU" color="#39ff14" />
      <CircularGauge value={m.net * 100} max={500} label="NET" color="#f5ff00" />
    </div>
  )
}

function CircularGauge({ value, max, label, color }: { value: number; max: number; label: string; color: string }) {
  const pct = (value / max) * 100
  const r = 28, circ = 2 * Math.PI * r, offset = circ - (pct / 100) * circ
  return (
    <div className="flex flex-col items-center gap-1">
      <svg width="68" height="68" viewBox="0 0 68 68">
        <circle cx="34" cy="34" r={r} fill="none" stroke="rgba(0,245,255,0.08)" strokeWidth="4" />
        <circle cx="34" cy="34" r={r} fill="none" stroke={color} strokeWidth="4" strokeLinecap="round"
          strokeDasharray={circ} strokeDashoffset={offset} transform="rotate(-90 34 34)"
          style={{ filter: `drop-shadow(0 0 4px ${color})` }} />
        <text x="34" y="34" textAnchor="middle" dominantBaseline="middle" fill={color} fontSize="11" fontWeight="bold" fontFamily="JetBrains Mono">
          {value.toFixed(0)}{label === 'MEM' ? 'MB' : label === 'NET' ? 'GB' : '%'}
        </text>
      </svg>
      <span className="text-[8px] text-[rgba(192,192,255,0.4)] tracking-widest uppercase">{label}</span>
    </div>
  )
}

export { AgentFleetCyber, LogStream, NetworkViz, SystemMetrics }
