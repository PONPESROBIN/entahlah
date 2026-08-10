import { useState, useRef, useEffect, useCallback } from 'react'
import { useAgentStore, type AgentMessage, type ToolCall } from '@/stores/agentStore'
import { cn } from '@/lib/utils'

function ToolCallItem({ tc }: { tc: ToolCall }) {
  const [expanded, setExpanded] = useState(false)
  const statusIcon = {
    pending: <span className="w-1.5 h-1.5 rounded-full bg-[#4a5568]" />,
    running: <span className="w-1.5 h-1.5 rounded-full bg-[#00b4d8] animate-pulse" />,
    done: <span className="w-1.5 h-1.5 rounded-full bg-[#00e676]" />,
    error: <span className="w-1.5 h-1.5 rounded-full bg-[#ff1744]" />,
  }

  return (
    <div className="mt-1 bg-[#0d1219] border border-[#1e2d42] rounded">
      <div
        className="flex items-center gap-1.5 px-2 py-1 cursor-pointer hover:bg-[#1a2332]"
        onClick={() => setExpanded(!expanded)}
      >
        <span className="text-[9px] text-[#4a5568]">{expanded ? '▼' : '▶'}</span>
        {statusIcon[tc.status]}
        <span className="text-[10px] text-[#00b4d8] font-medium">{tc.name}</span>
      </div>
      {expanded && tc.result && (
        <div className="px-2 pb-1.5 text-[9px] text-[#7f8c9b] border-t border-[#1e2d42] pt-1">
          {tc.result}
        </div>
      )}
    </div>
  )
}

function AgentMessageBubble({ msg }: { msg: AgentMessage }) {
  const isUser = msg.role === 'user'
  const isSystem = msg.role === 'system'

  if (isSystem) {
    return (
      <div className="text-center my-1">
        <span className="text-[9px] text-[#4a5568] bg-[#0d1219] px-2 py-0.5 border border-[#1e2d42]">
          {msg.content}
        </span>
      </div>
    )
  }

  return (
    <div className={cn('my-1.5', isUser ? 'pl-6' : 'pr-6')}>
      <div className="flex items-center gap-1.5 mb-0.5">
        {!isUser && <span className="text-[10px]">{msg.agentAvatar}</span>}
        <span className="text-[9px] text-[#ff8c00] font-medium">{msg.agentName || (isUser ? 'YOU' : 'AGENT')}</span>
        <span className="text-[8px] text-[#4a5568]">{new Date(msg.timestamp).toLocaleTimeString()}</span>
      </div>
      <div className={cn(
        'text-[11px] leading-relaxed whitespace-pre-wrap px-2 py-1.5 border',
        isUser
          ? 'bg-[#ff8c0010] border-[#ff8c0030] text-[#c8d6e5]'
          : 'bg-[#0d1219] border-[#1e2d42] text-[#c8d6e5]',
      )}>
        {msg.content}
      </div>
      {msg.toolCalls && msg.toolCalls.length > 0 && (
        <div className="mt-1 space-y-0.5">
          {msg.toolCalls.map(tc => <ToolCallItem key={tc.id} tc={tc} />)}
        </div>
      )}
    </div>
  )
}

function AgentChatWidget() {
  const { messages, isRunning, generateAndAddResponse, addMessage, setRunning } = useAgentStore()
  const [input, setInput] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages])

  const handleSend = useCallback(() => {
    if (!input.trim() || isRunning) return
    const userMsg: AgentMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: input.trim(),
      timestamp: Date.now(),
      agentName: 'You',
    }
    addMessage(userMsg)
    const userInput = input.trim()
    setInput('')
    setRunning(true)

    const delay = 600 + Math.random() * 1400
    setTimeout(() => {
      generateAndAddResponse(userInput)
    }, delay)
  }, [input, isRunning, addMessage, setRunning, generateAndAddResponse])

  return (
    <div className="h-full flex flex-col bg-[#0a0e17]">
      <div className="px-2 py-1.5 border-b border-[#1e2d42] flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold text-[#ff8c00] uppercase tracking-wider">Agent Console</span>
          {isRunning && <span className="text-[8px] text-[#00b4d8] animate-pulse">● PROCESSING</span>}
        </div>
        <span className="text-[9px] text-[#4a5568]">{messages.length} msgs</span>
      </div>
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-2">
        {messages.map(msg => <AgentMessageBubble key={msg.id} msg={msg} />)}
        {isRunning && (
          <div className="flex items-center gap-2 my-1 pl-6">
            <span className="text-[10px]">🟣</span>
            <div className="flex gap-1">
              <span className="w-1 h-1 bg-[#00b4d8] rounded-full animate-pulse" />
              <span className="w-1 h-1 bg-[#00b4d8] rounded-full animate-pulse" style={{ animationDelay: '200ms' }} />
              <span className="w-1 h-1 bg-[#00b4d8] rounded-full animate-pulse" style={{ animationDelay: '400ms' }} />
            </div>
          </div>
        )}
      </div>
      <div className="px-2 pb-2 shrink-0">
        <div className="flex items-center gap-2 bg-[#0d1219] border border-[#1e2d42] focus-within:border-[#ff8c00] px-2 py-1.5 transition-colors">
          <span className="text-[#ff8c00] text-[10px]">{'>'}</span>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask agent..."
            className="flex-1 bg-transparent text-[11px] text-[#c8d6e5] outline-none placeholder:text-[#4a5568] font-mono"
            disabled={isRunning}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isRunning}
            className={cn(
              'px-2 py-0.5 text-[9px] font-bold transition-colors',
              input.trim() && !isRunning
                ? 'bg-[#ff8c00] text-[#0a0e17] hover:bg-[#ffb347]'
                : 'text-[#4a5568]',
            )}
          >
            SEND
          </button>
        </div>
      </div>
    </div>
  )
}

export { AgentChatWidget }
