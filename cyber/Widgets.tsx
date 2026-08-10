import { useState, useEffect } from 'react'

function GlitchText({ text, className = '' }: { text: string; className?: string }) {
  return (
    <span className={`glitch ${className}`} data-text={text}>{text}</span>
  )
}

function HexIndicator({ label, value, color, pulse }: { label: string; value: string; color: string; pulse?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-1 p-2 relative">
      <div className="relative">
        <svg width="48" height="48" viewBox="0 0 48 48" className={pulse ? 'pulse-glow' : ''} style={{ color }}>
          <polygon points="24,2 44,14 44,34 24,46 4,34 4,14" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.5" />
          <polygon points="24,8 38,16 38,32 24,40 10,32 10,16" fill="currentColor" opacity="0.1" />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold" style={{ color }}>{value}</span>
      </div>
      <span className="text-[8px] text-[rgba(192,192,255,0.4)] tracking-widest uppercase">{label}</span>
    </div>
  )
}

function WaveformBar() {
  const [bars, setBars] = useState(Array(20).fill(4))
  useEffect(() => {
    const i = setInterval(() => setBars(prev => prev.map(() => 4 + Math.random() * 28)), 150)
    return () => clearInterval(i)
  }, [])
  return (
    <div className="flex items-end gap-[2px] h-8">
      {bars.map((h, i) => (
        <div key={i} className="w-[3px] bg-gradient-to-t from-[#ff00ff] to-[#00f5ff] rounded-t-sm transition-all duration-100"
          style={{ height: `${h}px`, opacity: 0.4 + (h / 32) * 0.6 }} />
      ))}
    </div>
  )
}

function CircularGauge({ value, max, label, color }: { value: number; max: number; label: string; color: string }) {
  const pct = (value / max) * 100
  const r = 28
  const circ = 2 * Math.PI * r
  const offset = circ - (pct / 100) * circ
  return (
    <div className="flex flex-col items-center gap-1">
      <svg width="68" height="68" viewBox="0 0 68 68">
        <circle cx="34" cy="34" r={r} fill="none" stroke="rgba(0,245,255,0.08)" strokeWidth="4" />
        <circle cx="34" cy="34" r={r} fill="none" stroke={color} strokeWidth="4" strokeLinecap="round"
          strokeDasharray={circ} strokeDashoffset={offset} transform="rotate(-90 34 34)"
          style={{ filter: `drop-shadow(0 0 4px ${color})` }} />
        <text x="34" y="34" textAnchor="middle" dominantBaseline="middle" fill={color} fontSize="12" fontWeight="bold" fontFamily="JetBrains Mono">
          {value.toFixed(0)}
        </text>
      </svg>
      <span className="text-[8px] text-[rgba(192,192,255,0.4)] tracking-widest uppercase">{label}</span>
    </div>
  )
}

function DataStream() {
  const [lines, setLines] = useState<string[]>([])
  useEffect(() => {
    const gen = () => Array(40).fill(0).map(() => Math.random() > 0.5 ? '1' : '0').join('')
    setLines(Array(12).fill(0).map(gen))
    const i = setInterval(() => setLines(prev => [...prev.slice(1), gen()]), 200)
    return () => clearInterval(i)
  }, [])
  return (
    <div className="font-mono text-[9px] leading-tight overflow-hidden">
      {lines.map((line, i) => (
        <div key={i} className="text-[rgba(0,245,255,0.15)]" style={{ opacity: 0.2 + (i / lines.length) * 0.8 }}>{line}</div>
      ))}
    </div>
  )
}

export { GlitchText, HexIndicator, WaveformBar, CircularGauge, DataStream }
