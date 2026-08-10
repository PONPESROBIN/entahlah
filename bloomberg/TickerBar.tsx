import { useState, useEffect } from 'react'

interface TickerItem {
  symbol: string
  price: number
  change: number
  changePercent: number
}

const TICKER_DATA: TickerItem[] = [
  { symbol: 'REACT', price: 192.40, change: 4.20, changePercent: 2.24 },
  { symbol: 'VITE', price: 87.15, change: -1.30, changePercent: -1.47 },
  { symbol: 'TYPESCRIPT', price: 156.80, change: 3.60, changePercent: 2.35 },
  { symbol: 'BUN', price: 234.50, change: 8.70, changePercent: 3.86 },
  { symbol: 'MONACO', price: 312.00, change: -2.40, changePercent: -0.76 },
  { symbol: 'ZUSTAND', price: 45.20, change: 1.10, changePercent: 2.49 },
  { symbol: 'TAILWIND', price: 78.90, change: 2.80, changePercent: 3.68 },
  { symbol: 'LUCIDE', price: 23.40, change: -0.60, changePercent: -2.50 },
  { symbol: 'BIOME', price: 167.30, change: 5.20, changePercent: 3.21 },
  { symbol: 'SHADCN', price: 89.60, change: 1.40, changePercent: 1.59 },
  { symbol: 'ESLint', price: 34.80, change: -0.90, changePercent: -2.52 },
  { symbol: 'PRETTIER', price: 41.20, change: 0.70, changePercent: 1.73 },
]

function TickerBar() {
  const [data, setData] = useState(TICKER_DATA)

  useEffect(() => {
    const interval = setInterval(() => {
      setData(prev => prev.map(item => {
        const delta = (Math.random() - 0.5) * 2
        const newPrice = Math.max(1, item.price + delta)
        const newChange = newPrice - (item.price - item.change)
        return {
          ...item,
          price: Number(newPrice.toFixed(2)),
          change: Number(newChange.toFixed(2)),
          changePercent: Number(((newChange / (newPrice - newChange)) * 100).toFixed(2)),
        }
      }))
    }, 2000)
    return () => clearInterval(interval)
  }, [])

  const items = [...data, ...data]

  return (
    <div className="h-[28px] bg-[#0a0e17] border-b border-[#1e2d42] overflow-hidden flex items-center shrink-0">
      <div className="ticker-scroll flex items-center gap-6 whitespace-nowrap">
        {items.map((item, i) => (
          <div key={`${item.symbol}-${i}`} className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-[#7f8c9b]">{item.symbol}</span>
            <span className="text-[11px] font-medium text-[#c8d6e5]">{item.price.toFixed(2)}</span>
            <span className={`text-[10px] font-medium ${item.change >= 0 ? 'text-[#00e676]' : 'text-[#ff1744]'}`}>
              {item.change >= 0 ? '▲' : '▼'} {Math.abs(item.change).toFixed(2)} ({item.changePercent >= 0 ? '+' : ''}{item.changePercent.toFixed(2)}%)
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export { TickerBar, type TickerItem }
