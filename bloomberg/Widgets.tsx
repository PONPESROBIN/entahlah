import { useState, useEffect } from 'react'

interface Metric {
  label: string
  value: string
  change?: string
  status?: 'up' | 'down' | 'flat' | 'info'
}

interface LogEntry {
  time: string
  level: 'INFO' | 'WARN' | 'ERROR' | 'DEBUG'
  source: string
  message: string
}

interface ProcessInfo {
  name: string
  pid: string
  cpu: string
  mem: string
  status: 'running' | 'idle' | 'stopped'
  uptime: string
}

function MetricsWidget() {
  const [metrics, setMetrics] = useState<Metric[]>([
    { label: 'CPU LOAD', value: '23.4%', status: 'info' },
    { label: 'MEMORY', value: '847MB', change: '+12MB', status: 'up' },
    { label: 'DISK I/O', value: '14.2MB/s', status: 'flat' },
    { label: 'NETWORK', value: '2.4GB/s', change: '+0.3GB', status: 'up' },
    { label: 'GC PAUSES', value: '142ms', change: '-8ms', status: 'down' },
    { label: 'HEAP SIZE', value: '1.2GB', change: '+64MB', status: 'up' },
    { label: 'THREADS', value: '48', status: 'info' },
    { label: 'OPEN FDs', value: '1,247', status: 'flat' },
  ])

  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics(prev => prev.map(m => ({
        ...m,
        value: m.label === 'CPU LOAD' ? `${(20 + Math.random() * 15).toFixed(1)}%` :
               m.label === 'MEMORY' ? `${(840 + Math.random() * 30).toFixed(0)}MB` :
               m.label === 'NETWORK' ? `${(2.2 + Math.random() * 0.5).toFixed(1)}GB/s` :
               m.value,
      })))
    }, 3000)
    return () => clearInterval(interval)
  }, [])

  const statusColor = (s?: string) => {
    if (s === 'up') return 'text-[#00e676]'
    if (s === 'down') return 'text-[#ff1744]'
    if (s === 'flat') return 'text-[#ffd600]'
    return 'text-[#00b4d8]'
  }

  return (
    <div className="h-full flex flex-col">
      <div className="px-2 py-1.5 border-b border-[#1e2d42] flex items-center justify-between shrink-0">
        <span className="text-[10px] font-bold text-[#ff8c00] uppercase tracking-wider">System Metrics</span>
        <span className="text-[9px] text-[#4a5568]">LIVE</span>
      </div>
      <div className="flex-1 overflow-y-auto p-1.5">
        {metrics.map((m, i) => (
          <div key={i} className="flex items-center justify-between py-1 px-1 hover:bg-[#1a2332] border-b border-[#1e2d4220]">
            <span className="text-[10px] text-[#7f8c9b]">{m.label}</span>
            <div className="flex items-center gap-2">
              {m.change && (
                <span className={`text-[9px] ${statusColor(m.status)}`}>{m.change}</span>
              )}
              <span className={`text-[11px] font-medium ${statusColor(m.status)}`}>{m.value}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function LogWidget() {
  const [logs, setLogs] = useState<LogEntry[]>([
    { time: '14:32:01.234', level: 'INFO', source: 'server', message: 'Listening on :3000' },
    { time: '14:32:01.456', level: 'INFO', source: 'hmr', message: 'Connected to client' },
    { time: '14:32:05.789', level: 'INFO', source: 'compiler', message: 'Build completed in 412ms' },
    { time: '14:32:12.012', level: 'WARN', source: 'memory', message: 'Heap usage above 80%' },
    { time: '14:32:15.345', level: 'INFO', source: 'gc', message: 'Minor GC: 142ms pause' },
    { time: '14:32:18.678', level: 'ERROR', source: 'plugin', message: 'Failed to load module: @lang/*' },
    { time: '14:32:20.901', level: 'INFO', source: 'server', message: 'Module resolved: 234 files' },
    { time: '14:32:22.234', level: 'DEBUG', source: 'watcher', message: 'File changed: src/App.tsx' },
    { time: '14:32:22.567', level: 'INFO', source: 'hmr', message: 'Hot reload: 1 module' },
    { time: '14:32:25.890', level: 'INFO', source: 'server', message: 'Ready for requests' },
  ])

  useEffect(() => {
    const sources = ['server', 'hmr', 'compiler', 'memory', 'gc', 'plugin', 'watcher', 'network']
    const levels: LogEntry['level'][] = ['INFO', 'INFO', 'INFO', 'INFO', 'WARN', 'ERROR', 'DEBUG']
    const messages = [
      'Connection established', 'Module loaded', 'Cache invalidated',
      'Build step completed', 'Type check passed', 'Lint check passed',
      'Test suite running', 'Bundle size: 1.2MB', 'Source map generated',
      'Dependency resolved', 'Worker spawned', 'Queue flushed',
    ]

    const interval = setInterval(() => {
      const now = new Date()
      const time = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}.${now.getMilliseconds().toString().padStart(3, '0')}`
      setLogs(prev => [...prev.slice(-50), {
        time,
        level: levels[Math.floor(Math.random() * levels.length)],
        source: sources[Math.floor(Math.random() * sources.length)],
        message: messages[Math.floor(Math.random() * messages.length)],
      }])
    }, 2500)
    return () => clearInterval(interval)
  }, [])

  const levelColor = (l: string) => {
    if (l === 'ERROR') return 'text-[#ff1744]'
    if (l === 'WARN') return 'text-[#ff8c00]'
    if (l === 'DEBUG') return 'text-[#b388ff]'
    return 'text-[#00b4d8]'
  }

  return (
    <div className="h-full flex flex-col">
      <div className="px-2 py-1.5 border-b border-[#1e2d42] flex items-center justify-between shrink-0">
        <span className="text-[10px] font-bold text-[#ff8c00] uppercase tracking-wider">System Log</span>
        <span className="text-[9px] text-[#4a5568]">{logs.length} entries</span>
      </div>
      <div className="flex-1 overflow-y-auto p-1 font-mono">
        {logs.map((log, i) => (
          <div key={i} className="flex items-start gap-1 py-[2px] hover:bg-[#1a2332] text-[10px] leading-tight">
            <span className="text-[#4a5568] shrink-0 w-[85px]">{log.time}</span>
            <span className={`shrink-0 w-[42px] font-bold ${levelColor(log.level)}`}>{log.level}</span>
            <span className="text-[#7f8c9b] shrink-0 w-[50px]">{log.source}</span>
            <span className="text-[#c8d6e5] truncate">{log.message}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function ProcessWidget() {
  const [procs, setProcs] = useState<ProcessInfo[]>([
    { name: 'bun-dev', pid: '12847', cpu: '12.4%', mem: '234MB', status: 'running', uptime: '2h 14m' },
    { name: 'vite-hmr', pid: '12848', cpu: '3.2%', mem: '89MB', status: 'running', uptime: '2h 14m' },
    { name: 'tsc-check', pid: '12890', cpu: '45.8%', mem: '512MB', status: 'running', uptime: '0m 12s' },
    { name: 'biome-lint', pid: '12901', cpu: '8.1%', mem: '67MB', status: 'idle', uptime: '1h 45m' },
    { name: 'monaco-worker', pid: '12920', cpu: '2.1%', mem: '156MB', status: 'running', uptime: '2h 14m' },
    { name: 'test-runner', pid: '12945', cpu: '0.0%', mem: '0MB', status: 'stopped', uptime: '—' },
  ])

  useEffect(() => {
    const interval = setInterval(() => {
      setProcs(prev => prev.map(p => ({
        ...p,
        cpu: p.status === 'running' ? `${(Math.random() * 50).toFixed(1)}%` : p.cpu,
        mem: p.status === 'running' ? `${(parseInt(p.mem) + (Math.random() - 0.5) * 20).toFixed(0)}MB` : p.mem,
      })))
    }, 4000)
    return () => clearInterval(interval)
  }, [])

  const statusDot = (s: string) => {
    if (s === 'running') return <span className="w-1.5 h-1.5 rounded-full bg-[#00e676] pulse-glow text-[#00e676]" />
    if (s === 'idle') return <span className="w-1.5 h-1.5 rounded-full bg-[#ffd600] text-[#ffd600]" />
    return <span className="w-1.5 h-1.5 rounded-full bg-[#ff1744] text-[#ff1744]" />
  }

  return (
    <div className="h-full flex flex-col">
      <div className="px-2 py-1.5 border-b border-[#1e2d42] flex items-center justify-between shrink-0">
        <span className="text-[10px] font-bold text-[#ff8c00] uppercase tracking-wider">Processes</span>
        <span className="text-[9px] text-[#4a5568]">{procs.filter(p => p.status === 'running').length} active</span>
      </div>
      <div className="flex-1 overflow-y-auto">
        <table className="w-full text-[10px]">
          <thead>
            <tr className="border-b border-[#1e2d42] text-[#4a5568]">
              <th className="text-left px-2 py-1 font-medium">STATUS</th>
              <th className="text-left px-2 py-1 font-medium">NAME</th>
              <th className="text-left px-2 py-1 font-medium">PID</th>
              <th className="text-right px-2 py-1 font-medium">CPU</th>
              <th className="text-right px-2 py-1 font-medium">MEM</th>
              <th className="text-right px-2 py-1 font-medium">UPTIME</th>
            </tr>
          </thead>
          <tbody>
            {procs.map((p, i) => (
              <tr key={i} className="border-b border-[#1e2d4220] hover:bg-[#1a2332]">
                <td className="px-2 py-1.5">{statusDot(p.status)}</td>
                <td className="px-2 py-1.5 text-[#c8d6e5] font-medium">{p.name}</td>
                <td className="px-2 py-1.5 text-[#7f8c9b]">{p.pid}</td>
                <td className="px-2 py-1.5 text-right text-[#00b4d8]">{p.cpu}</td>
                <td className="px-2 py-1.5 text-right text-[#b388ff]">{p.mem}</td>
                <td className="px-2 py-1.5 text-right text-[#4a5568]">{p.uptime}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function AgentStatusWidget() {
  const [agents, setAgents] = useState([
    { name: 'Claude', status: 'active' as const, tasks: 12, latency: '234ms', color: '#b388ff' },
    { name: 'Coder', status: 'active' as const, tasks: 8, latency: '156ms', color: '#00b4d8' },
    { name: 'Reviewer', status: 'idle' as const, tasks: 0, latency: '—', color: '#00e676' },
    { name: 'Planner', status: 'active' as const, tasks: 3, latency: '89ms', color: '#ffd600' },
    { name: 'Explorer', status: 'idle' as const, tasks: 0, latency: '—', color: '#ff8c00' },
    { name: 'Tester', status: 'error' as const, tasks: 0, latency: '—', color: '#ff1744' },
    { name: 'Git', status: 'idle' as const, tasks: 0, latency: '—', color: '#ff4081' },
    { name: 'Deploy', status: 'idle' as const, tasks: 0, latency: '—', color: '#7f8c9b' },
  ])

  useEffect(() => {
    const interval = setInterval(() => {
      setAgents(prev => prev.map(a => ({
        ...a,
        tasks: a.status === 'active' ? a.tasks + Math.floor(Math.random() * 3) : a.tasks,
        latency: a.status === 'active' ? `${(100 + Math.random() * 300).toFixed(0)}ms` : a.latency,
      })))
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  const statusBadge = (s: string) => {
    if (s === 'active') return <span className="px-1.5 py-[1px] bg-[#00e67620] text-[#00e676] text-[8px] font-bold rounded">ACTIVE</span>
    if (s === 'error') return <span className="px-1.5 py-[1px] bg-[#ff174420] text-[#ff1744] text-[8px] font-bold rounded">ERROR</span>
    return <span className="px-1.5 py-[1px] bg-[#4a556820] text-[#4a5568] text-[8px] font-bold rounded">IDLE</span>
  }

  return (
    <div className="h-full flex flex-col">
      <div className="px-2 py-1.5 border-b border-[#1e2d42] flex items-center justify-between shrink-0">
        <span className="text-[10px] font-bold text-[#ff8c00] uppercase tracking-wider">Agent Fleet</span>
        <span className="text-[9px] text-[#00e676]">{agents.filter(a => a.status === 'active').length} active</span>
      </div>
      <div className="flex-1 overflow-y-auto p-1.5">
        {agents.map((a, i) => (
          <div key={i} className="flex items-center gap-2 py-1.5 px-1 hover:bg-[#1a2332] border-b border-[#1e2d4220]">
            <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: a.color, boxShadow: `0 0 6px ${a.color}` }} />
            <span className="text-[10px] text-[#c8d6e5] font-medium w-[50px] shrink-0">{a.name}</span>
            {statusBadge(a.status)}
            <span className="text-[9px] text-[#7f8c9b] ml-auto">{a.tasks} tasks</span>
            <span className="text-[9px] text-[#4a5568] w-[45px] text-right">{a.latency}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function NetworkTrafficWidget() {
  const [inbound, setInbound] = useState<number[]>(Array(60).fill(0))
  const [outbound, setOutbound] = useState<number[]>(Array(60).fill(0))

  useEffect(() => {
    const interval = setInterval(() => {
      setInbound(prev => [...prev.slice(1), 20 + Math.random() * 80])
      setOutbound(prev => [...prev.slice(1), 10 + Math.random() * 60])
    }, 500)
    return () => clearInterval(interval)
  }, [])

  const max = 100

  return (
    <div className="h-full flex flex-col">
      <div className="px-2 py-1.5 border-b border-[#1e2d42] flex items-center justify-between shrink-0">
        <span className="text-[10px] font-bold text-[#ff8c00] uppercase tracking-wider">Network I/O</span>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 bg-[#00b4d8] rounded-full" /><span className="text-[8px] text-[#4a5568]">IN</span></span>
          <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 bg-[#ff4081] rounded-full" /><span className="text-[8px] text-[#4a5568]">OUT</span></span>
        </div>
      </div>
      <div className="flex-1 flex items-end gap-[1px] p-1.5">
        {inbound.map((v, i) => (
          <div key={i} className="flex-1 flex flex-col gap-[1px] justify-end">
            <div className="w-full bg-[#00b4d840] rounded-t-[1px]" style={{ height: `${(v / max) * 100}%` }} />
            <div className="w-full bg-[#ff408140] rounded-t-[1px]" style={{ height: `${(outbound[i] / max) * 100}%` }} />
          </div>
        ))}
      </div>
    </div>
  )
}

function CodeStatsWidget() {
  const [stats, setStats] = useState({
    files: 47,
    lines: 12847,
    functions: 234,
    components: 18,
    hooks: 12,
    tests: 0,
    coverage: '0%',
  })

  useEffect(() => {
    const interval = setInterval(() => {
      setStats(prev => ({
        ...prev,
        lines: prev.lines + Math.floor(Math.random() * 5),
        functions: prev.functions + Math.floor(Math.random() * 2),
      }))
    }, 8000)
    return () => clearInterval(interval)
  }, [])

  const items = [
    { label: 'FILES', value: stats.files, color: '#00b4d8' },
    { label: 'LINES', value: stats.lines.toLocaleString(), color: '#c8d6e5' },
    { label: 'FUNCTIONS', value: stats.functions, color: '#00e676' },
    { label: 'COMPONENTS', value: stats.components, color: '#b388ff' },
    { label: 'HOOKS', value: stats.hooks, color: '#ffd600' },
    { label: 'TESTS', value: stats.tests, color: stats.tests > 0 ? '#00e676' : '#ff1744' },
    { label: 'COVERAGE', value: stats.coverage, color: '#ff8c00' },
  ]

  return (
    <div className="h-full flex flex-col">
      <div className="px-2 py-1.5 border-b border-[#1e2d42] shrink-0">
        <span className="text-[10px] font-bold text-[#ff8c00] uppercase tracking-wider">Codebase Stats</span>
      </div>
      <div className="flex-1 grid grid-cols-2 gap-[1px] p-1">
        {items.map((item, i) => (
          <div key={i} className="flex flex-col items-center justify-center bg-[#0d1219] p-2 hover:bg-[#1a2332]">
            <span className="text-[16px] font-bold" style={{ color: item.color }}>{item.value}</span>
            <span className="text-[8px] text-[#4a5568] mt-0.5">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export { MetricsWidget, LogWidget, ProcessWidget, AgentStatusWidget, NetworkTrafficWidget, CodeStatsWidget }
