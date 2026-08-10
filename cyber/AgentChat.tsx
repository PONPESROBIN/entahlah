import { useState, useEffect, useRef, useCallback } from 'react'
import { useAgentStore, type AgentMessage, type ToolCall } from '@/stores/agentStore'

function AgentBubble({ msg }: { msg: AgentMessage }) {
  if (msg.role === 'system') {
    return <div className="text-center my-1"><span className="text-[8px] text-[rgba(192,192,255,0.3)] bg-[rgba(0,245,255,0.03)] px-2 py-0.5 border border-[rgba(0,245,255,0.1)]">{msg.content}</span></div>
  }
  const isUser = msg.role === 'user'
  return (
    <div className={`my-1.5 ${isUser ? 'pl-4' : 'pr-4'}`}>
      <div className="flex items-center gap-1.5 mb-0.5">
        {!isUser && <span className="text-[9px]">{msg.agentAvatar}</span>}
        <span className="text-[8px] font-bold tracking-wider" style={{ color: isUser ? '#ff6a00' : '#ff00ff' }}>{msg.agentName || 'AGENT'}</span>
      </div>
      <div className={`text-[10px] leading-relaxed whitespace-pre-wrap px-2 py-1.5 border ${isUser ? 'bg-[rgba(255,106,0,0.05)] border-[rgba(255,106,0,0.15)] text-[#c0c0ff]' : 'bg-[rgba(0,245,255,0.03)] border-[rgba(0,245,255,0.1)] text-[#c0c0ff]'}`}>
        {msg.content}
      </div>
      {msg.toolCalls && msg.toolCalls.length > 0 && (
        <div className="mt-1 space-y-0.5">
          {msg.toolCalls.map((tc: ToolCall) => <ToolTC key={tc.id} tc={tc} />)}
        </div>
      )}
    </div>
  )
}

function ToolTC({ tc }: { tc: ToolCall }) {
  const [open, setOpen] = useState(false)
  const dot = tc.status === 'done' ? '#39ff14' : tc.status === 'error' ? '#ff073a' : '#f5ff00'
  return (
    <div className="bg-[rgba(0,245,255,0.03)] border border-[rgba(0,245,255,0.08)] rounded">
      <div className="flex items-center gap-1.5 px-2 py-1 cursor-pointer hover:bg-[rgba(0,245,255,0.03)]" onClick={() => setOpen(!open)}>
        <span className="text-[8px] text-[rgba(192,192,255,0.2)]">{open ? '▼' : '▶'}</span>
        <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: dot }} />
        <span className="text-[9px] text-[#00f5ff] font-medium">{tc.name}</span>
      </div>
      {open && tc.result && <div className="px-2 pb-1 text-[8px] text-[rgba(192,192,255,0.4)] border-t border-[rgba(0,245,255,0.08)] pt-1">{tc.result}</div>}
    </div>
  )
}

function AgentChatCyber() {
  const { messages, isRunning, generateAndAddResponse, addMessage, setRunning } = useAgentStore()
  const [input, setInput] = useState('')
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => { ref.current?.scrollTo({ top: ref.current.scrollHeight, behavior: 'smooth' }) }, [messages])

  const send = useCallback(() => {
    if (!input.trim() || isRunning) return
    const msg: AgentMessage = { id: `u-${Date.now()}`, role: 'user', content: input.trim(), timestamp: Date.now(), agentName: 'You' }
    addMessage(msg)
    const txt = input.trim()
    setInput('')
    setRunning(true)
    setTimeout(() => generateAndAddResponse(txt), 500 + Math.random() * 1500)
  }, [input, isRunning, addMessage, setRunning, generateAndAddResponse])

  return (
    <div className="h-full flex flex-col">
      <div ref={ref} className="flex-1 overflow-y-auto p-2">
        {messages.map(m => <AgentBubble key={m.id} msg={m} />)}
        {isRunning && (
          <div className="flex items-center gap-2 my-1 pl-4">
            <span className="text-[9px]">🟣</span>
            <div className="flex gap-1">
              {[0, 200, 400].map(d => <span key={d} className="w-1 h-1 bg-[#ff00ff] rounded-full animate-pulse" style={{ animationDelay: `${d}ms` }} />)}
            </div>
          </div>
        )}
      </div>
      <div className="px-2 pb-2 shrink-0">
        <div className="flex items-center gap-2 bg-[rgba(255,0,255,0.03)] border border-[rgba(255,0,255,0.15)] focus-within:border-[#ff00ff] px-2 py-1.5 transition-colors">
          <span className="text-[#ff00ff] text-[10px]">{'>'}</span>
          <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()}
            className="flex-1 bg-transparent text-[10px] text-[#c0c0ff] outline-none placeholder:text-[rgba(192,192,255,0.2)] font-mono"
            placeholder="Ask the nexus..." disabled={isRunning} />
          <button onClick={send} disabled={!input.trim() || isRunning}
            className={`px-2 py-0.5 text-[8px] font-bold ${input.trim() && !isRunning ? 'bg-[#ff00ff] text-[#030108] hover:bg-[#ff44ff]' : 'text-[rgba(192,192,255,0.2)]'}`}>
            TRANSMIT
          </button>
        </div>
      </div>
    </div>
  )
}

export { AgentChatCyber }
