import { useState, useEffect } from 'react'

interface TickerItem {
  symbol: string
  price: number
  change: number
  changePercent: number
}

const TICKER_DATA: TickerItem[] = [
  { symbol: 'NEURAL.NET', price: 9847.32, change: 234.50, changePercent: 2.43 },
  { symbol: 'QUANTUM', price: 4521.80, change: -87.20, changePercent: -1.89 },
  { symbol: 'CYBER.DEF', price: 12034.50, change: 567.80, changePercent: 4.95 },
  { symbol: 'AI.CORP', price: 7823.40, change: 123.60, changePercent: 1.61 },
  { symbol: 'NEXUS.GRID', price: 3456.70, change: -45.30, changePercent: -1.29 },
  { symbol: 'SYNTH.OS', price: 5678.90, change: 89.40, changePercent: 1.60 },
  { symbol: 'VOID.SYS', price: 8912.30, change: -234.10, changePercent: -2.56 },
  { symbol: 'PRISM.AI', price: 6234.80, change: 345.20, changePercent: 5.86 },
  { symbol: 'HEX.CORE', price: 2345.60, change: 67.80, changePercent: 2.97 },
  { symbol: 'FLUX.NET', price: 4567.80, change: -123.40, changePercent: -2.63 },
  { symbol: 'CIPHER', price: 7890.10, change: 456.70, changePercent: 6.15 },
  { symbol: 'PHANTOM', price: 1567.80, change: -89.20, changePercent: -5.38 },
  { symbol: 'PULSE.IO', price: 3210.50, change: 178.90, changePercent: 5.89 },
  { symbol: 'ECHO.AI', price: 8765.40, change: -345.60, changePercent: -3.80 },
  { symbol: 'VORTEX', price: 5432.10, change: 678.90, changePercent: 14.30 },
]

function TickerBar() {
  const [data, setData] = useState(TICKER_DATA)
  const [flash, setFlash] = useState<Record<string, 'up' | 'down'>>({})

  useEffect(() => {
    const interval = setInterval(() => {
      const newFlash: Record<string, 'up' | 'down'> = {}
      setData(prev => prev.map(item => {
        const delta = (Math.random() - 0.5) * item.price * 0.02
        const newPrice = Math.max(100, item.price + delta)
        const newChange = newPrice - (item.price - item.change)
        const dir = newChange > item.change ? 'up' : 'down'
        newFlash[item.symbol] = dir
        return {
          ...item,
          price: Number(newPrice.toFixed(2)),
          change: Number(newChange.toFixed(2)),
          changePercent: Number(((newChange / (newPrice - newChange)) * 100).toFixed(2)),
        }
      }))
      setFlash(newFlash)
      setTimeout(() => setFlash({}), 300)
    }, 1500)
    return () => clearInterval(interval)
  }, [])

  const items = [...data, ...data]

  return (
    <div className="h-[30px] bg-[#030108] border-b border-[rgba(0,245,255,0.15)] overflow-hidden flex items-center shrink-0 relative">
      <div className="absolute inset-0 bg-gradient-to-r from-[#030108] via-transparent to-[#030108] z-10 pointer-events-none w-[100px] left-0" />
      <div className="absolute inset-0 bg-gradient-to-l from-[#030108] via-transparent to-[#030108] z-10 pointer-events-none w-[100px] right-0" />
      <div className="ticker-scroll flex items-center gap-8 whitespace-nowrap px-4">
        {items.map((item, i) => (
          <div key={`${item.symbol}-${i}`} className="flex items-center gap-2">
            <span className="text-[9px] font-bold text-[rgba(0,245,255,0.5)] tracking-wider">{item.symbol}</span>
            <span className={`text-[11px] font-bold ${flash[item.symbol] === 'up' ? 'text-[#39ff14]' : flash[item.symbol] === 'down' ? 'text-[#ff073a]' : 'text-[#c0c0ff]'}`}>
              {item.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </span>
            <span className={`text-[9px] font-bold ${item.change >= 0 ? 'text-[#39ff14]' : 'text-[#ff073a]'}`}>
              {item.change >= 0 ? '▲' : '▼'} {Math.abs(item.change).toFixed(2)} ({item.changePercent >= 0 ? '+' : ''}{item.changePercent.toFixed(2)}%)
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export { TickerBar }
