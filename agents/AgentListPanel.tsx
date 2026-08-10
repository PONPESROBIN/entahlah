import { useState } from 'react'
import { Play, Pause, Settings, ChevronDown, ChevronRight, Zap, AlertCircle, Clock } from 'lucide-react'
import { AGENT_CATALOG, type Agent } from '@/stores/agentStore'
import { cn } from '@/lib/utils'

function AgentCard({ agent, isSelected, onSelect }: { agent: Agent; isSelected: boolean; onSelect: () => void }) {
  const [expanded, setExpanded] = useState(false)

  const statusConfig = {
    idle: { icon: <Clock size={12} className="text-[#4b5263]" />, label: 'Idle', color: 'text-[#4b5263]' },
    running: { icon: <Play size={12} className="text-[#98c379]" />, label: 'Running', color: 'text-[#98c379]' },
    paused: { icon: <Pause size={12} className="text-[#e5c07b]" />, label: 'Paused', color: 'text-[#e5c07b]' },
    error: { icon: <AlertCircle size={12} className="text-[#e06c75]" />, label: 'Error', color: 'text-[#e06c75]' },
  }
  const status = statusConfig[agent.status]

  return (
    <div className={cn(
      'mx-2 mb-1 rounded-lg border transition-all duration-150',
      isSelected ? 'border-[#61afef] bg-[rgba(10,132,255,0.08)]' : 'border-transparent hover:bg-[rgba(255,255,255,0.04)]',
    )}>
      <div
        className="flex items-center gap-2.5 px-2.5 py-2 cursor-pointer"
        onClick={() => { onSelect(); setExpanded(!expanded) }}
      >
        <span className="text-[16px] shrink-0">{agent.avatar}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-[13px] font-medium text-[#abb2bf] truncate">{agent.name}</span>
            <span className="text-[10px] text-[#4b5263] bg-[#2c313c] px-1.5 py-0.5 rounded-full shrink-0">
              {agent.type}
            </span>
          </div>
          <div className="flex items-center gap-1 mt-0.5">
            {status.icon}
            <span className={cn('text-[11px]', status.color)}>{status.label}</span>
            <span className="text-[10px] text-[#3e4451]">•</span>
            <span className="text-[10px] text-[#4b5263]">{agent.model}</span>
          </div>
        </div>
        <div className="shrink-0 text-[#4b5263]">
          {expanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
        </div>
      </div>
      {expanded && (
        <div className="px-2.5 pb-2.5 space-y-2">
          <p className="text-[12px] text-[#5c6370] leading-relaxed">{agent.description}</p>
          <div>
            <span className="text-[10px] text-[#4b5263] uppercase tracking-wider">Capabilities</span>
            <div className="flex flex-wrap gap-1 mt-1">
              {agent.capabilities.map(cap => (
                <span key={cap} className="text-[10px] text-[#e06c75] bg-[#1a1a2e] border border-[#2a2a3e] px-2 py-0.5 rounded-full">
                  {cap}
                </span>
              ))}
            </div>
          </div>
          <div className="flex gap-1.5">
            <button className="flex-1 flex items-center justify-center gap-1.5 text-[11px] text-[#98c379] bg-[rgba(48,209,88,0.1)] hover:bg-[rgba(48,209,88,0.15)] rounded-md py-1.5 transition-colors">
              <Play size={10} /> Start
            </button>
            <button className="flex-1 flex items-center justify-center gap-1.5 text-[11px] text-[#5c6370] bg-[rgba(255,255,255,0.04)] hover:bg-[rgba(255,255,255,0.08)] rounded-md py-1.5 transition-colors">
              <Settings size={10} /> Config
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export function AgentListPanel() {
  const [selectedAgent, setSelectedAgent] = useState<string | null>(null)
  const [filter, setFilter] = useState('')

  const filtered = filter
    ? AGENT_CATALOG.filter(a => a.name.toLowerCase().includes(filter.toLowerCase()) || a.type.toLowerCase().includes(filter.toLowerCase()))
    : AGENT_CATALOG

  const runningCount = AGENT_CATALOG.filter(a => a.status === 'running').length
  const idleCount = AGENT_CATALOG.filter(a => a.status === 'idle').length

  return (
    <div className="flex flex-col h-full bg-[#282c34]">
      {/* Header */}
      <div className="px-3 py-2 border-b border-[#3e4451] shrink-0">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[13px] font-medium text-[#abb2bf]">AI Agents</span>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1 text-[10px] text-[#98c379]">
              <Zap size={10} /> {runningCount} active
            </span>
            <span className="text-[10px] text-[#4b5263]">{idleCount} idle</span>
          </div>
        </div>
        <input
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Search agents..."
          className="w-full bg-[#2c313c] text-[12px] text-[#abb2bf] px-2.5 py-1.5 rounded-lg border border-[#3e4451] focus:border-[#61afef] outline-none placeholder:text-[#4b5263] transition-colors"
        />
      </div>

      {/* Agent list */}
      <div className="flex-1 overflow-y-auto py-1">
        {filtered.map(agent => (
          <AgentCard
            key={agent.id}
            agent={agent}
            isSelected={selectedAgent === agent.id}
            onSelect={() => setSelectedAgent(agent.id === selectedAgent ? null : agent.id)}
          />
        ))}
      </div>

      {/* Footer */}
      <div className="px-3 py-2 border-t border-[#3e4451] shrink-0">
        <button className="w-full flex items-center justify-center gap-2 text-[12px] text-[#61afef] bg-[rgba(10,132,255,0.08)] hover:bg-[rgba(10,132,255,0.15)] rounded-lg py-2 transition-colors">
          <Zap size={12} /> Run All Agents
        </button>
      </div>
    </div>
  )
}
