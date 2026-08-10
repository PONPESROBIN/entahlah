import { useState, useRef, useEffect, useCallback } from 'react'

interface CommandHistoryEntry {
  command: string
  output: string
  timestamp: string
}

const COMMANDS: Record<string, string> = {
  help: 'Available commands:\n  help     - Show this help\n  status   - System status\n  agents   - List active agents\n  metrics  - Show metrics\n  logs     - Show recent logs\n  clear    - Clear terminal\n  theme    - Switch theme\n  build    - Run build\n  test     - Run tests\n  deploy   - Deploy application',
  status: '┌─ System Status ─────────────────┐\n│ Server:   RUNNING    PID: 12847  │\n│ Uptime:   2h 14m 32s              │\n│ Memory:   847MB / 4096MB (20.7%)  │\n│ CPU:      23.4%                   │\n│ Disk:     14.2MB/s write          │\n│ Network:  2.4GB/s                 │\n└──────────────────────────────────┘',
  agents: '┌─ Agent Fleet ──────────────────┐\n│ 🟣 Claude    ACTIVE  12 tasks   │\n│ 🔵 Coder     ACTIVE   8 tasks   │\n│ 🟢 Reviewer  IDLE     0 tasks   │\n│ 🟡 Planner   ACTIVE   3 tasks   │\n│ 🟠 Explorer  IDLE     0 tasks   │\n│ 🔴 Tester    ERROR    0 tasks   │\n│ 🟤 Git       IDLE     0 tasks   │\n│ ⚪ Deploy    IDLE     0 tasks   │\n└──────────────────────────────────┘',
  metrics: '┌─ System Metrics ───────────────┐\n│ CPU Load:    23.4%              │\n│ Memory:      847MB (+12MB)      │\n│ Disk I/O:    14.2MB/s           │\n│ Network:     2.4GB/s (+0.3GB)   │\n│ GC Pauses:   142ms (-8ms)       │\n│ Heap Size:   1.2GB (+64MB)      │\n│ Threads:     48                 │\n│ Open FDs:    1,247              │\n└──────────────────────────────────┘',
  logs: '[14:32:01.234] INFO  server   Listening on :3000\n[14:32:01.456] INFO  hmr      Connected to client\n[14:32:05.789] INFO  compiler Build completed in 412ms\n[14:32:12.012] WARN  memory   Heap usage above 80%\n[14:32:15.345] INFO  gc       Minor GC: 142ms pause\n[14:32:18.678] ERROR plugin   Failed to load: @lang/*\n[14:32:20.901] INFO  server   Module resolved: 234 files\n[14:32:22.234] DEBUG watcher  File changed: src/App.tsx\n[14:32:22.567] INFO  hmr      Hot reload: 1 module',
  build: 'Running: bun run build\n\n$ tsc -b && vite build\nvite v8.2.1 building client environment...\n✓ 3226 modules transformed.\ndist/index.html                  0.46 kB │ gzip:   0.29 kB\ndist/assets/index-DSyOx4JZ.css  204.60 kB │ gzip:  32.42 kB\ndist/assets/index-BASkeSb4.js  4,244.53 kB │ gzip: 1,109.74 kB\n\n✓ built in 4.80s',
  test: 'Running: bun test\n\n  ✓ File operations (12 tests)\n  ✓ Editor integration (8 tests)\n  ✓ State management (15 tests)\n  ✓ UI components (20 tests)\n\n  Total: 55 tests passing\n  Coverage: 87%\n\n  Done in 234ms.',
  deploy: 'Deploying to production...\n\n[1/4] Building Docker image... ✓\n[2/4] Pushing to registry... ✓\n[3/4] Updating Kubernetes pods... ✓\n[4/4] Health check... ✓\n\nDeployed successfully!\nURL: https://app.example.com\nStatus: Healthy',
  theme: 'Theme: Bloomberg Dark\nColors:\n  Background: #0a0e17\n  Primary:    #ff8c00\n  Accent:     #00b4d8\n  Success:    #00e676\n  Error:      #ff1744\n  Warning:    #ffd600',
}

function BloombergTerminal() {
  const [history, setHistory] = useState<CommandHistoryEntry[]>([
    { command: '', output: '╔══════════════════════════════════════════════════════╗\n║  BLOOMBERG TERMINAL v1.0.0                          ║\n║  CodeCraft IDE — Agent Command Interface             ║\n║  Type "help" for available commands                  ║\n╚══════════════════════════════════════════════════════╝', timestamp: '' },
  ])
  const [input, setInput] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight })
  }, [history])

  const handleCommand = useCallback((cmd: string) => {
    const trimmed = cmd.trim().toLowerCase()
    const now = new Date()
    const timestamp = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`

    if (trimmed === 'clear') {
      setHistory([])
      return
    }

    const output = COMMANDS[trimmed] || `Command not found: ${trimmed}\nType "help" for available commands.`

    setHistory(prev => [...prev, { command: cmd, output, timestamp }])
    setInput('')
  }, [])

  return (
    <div className="h-full flex flex-col bg-[#0a0e17]">
      <div className="px-2 py-1.5 border-b border-[#1e2d42] flex items-center justify-between shrink-0">
        <span className="text-[10px] font-bold text-[#ff8c00] uppercase tracking-wider">Bloomberg Terminal</span>
        <span className="text-[9px] text-[#4a5568]">BTEC v1.0</span>
      </div>
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-2 font-mono text-[11px]">
        {history.map((entry, i) => (
          <div key={i} className="mb-2">
            {entry.command && (
              <div className="flex items-center gap-2 mb-0.5">
                <span className="text-[#ff8c00]">{'>'}</span>
                <span className="text-[#00e676]">{entry.command}</span>
                <span className="text-[#4a5568] ml-auto text-[9px]">{entry.timestamp}</span>
              </div>
            )}
            <pre className="text-[#c8d6e5] whitespace-pre-wrap leading-relaxed">{entry.output}</pre>
          </div>
        ))}
      </div>
      <div className="px-2 pb-2 shrink-0">
        <div className="flex items-center gap-2 bg-[#0d1219] border border-[#1e2d42] px-2 py-1.5">
          <span className="text-[#ff8c00] font-bold text-[11px]">{'>'}</span>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && input.trim() && handleCommand(input)}
            placeholder="Enter command..."
            className="flex-1 bg-transparent text-[11px] text-[#c8d6e5] outline-none placeholder:text-[#4a5568] font-mono"
          />
          <span className="cursor-blink text-[#ff8c00]">█</span>
        </div>
      </div>
    </div>
  )
}

export { BloombergTerminal }
