import { useState, useRef, useEffect, useCallback } from 'react'
import { Send, Loader2, CheckCircle2, AlertCircle, Wrench, ChevronDown, ChevronRight, Trash2 } from 'lucide-react'
import { useAgentStore, type AgentMessage, type ToolCall } from '@/stores/agentStore'
import { cn } from '@/lib/utils'

function ToolCallItem({ tc }: { tc: ToolCall }) {
  const [expanded, setExpanded] = useState(false)
  const statusIcon = {
    pending: <div className="w-2 h-2 rounded-full bg-[#4b5263]" />,
    running: <Loader2 size={12} className="text-[#61afef] animate-spin" />,
    done: <CheckCircle2 size={12} className="text-[#98c379]" />,
    error: <AlertCircle size={12} className="text-[#e06c75]" />,
  }

  return (
    <div className="mt-1.5 rounded-md bg-[#1a1a2e] border border-[#2a2a3e] overflow-hidden">
      <div
        className="flex items-center gap-2 px-3 py-1.5 cursor-pointer hover:bg-[#1e1e35] transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        {expanded ? <ChevronDown size={10} className="text-[#4b5263]" /> : <ChevronRight size={10} className="text-[#4b5263]" />}
        <Wrench size={11} className="text-[#5c6370]" />
        <span className="text-[12px] text-[#e06c75] font-mono">{tc.name}</span>
        <span className="flex-1" />
        {statusIcon[tc.status]}
      </div>
      {expanded && tc.result && (
        <div className="px-3 pb-2 text-[11px] text-[#5c6370] font-mono border-t border-[#2a2a3e] pt-1.5">
          {tc.result}
        </div>
      )}
    </div>
  )
}

function MessageBubble({ msg }: { msg: AgentMessage }) {
  const isUser = msg.role === 'user'
  const isSystem = msg.role === 'system'

  if (isSystem) {
    return (
      <div className="flex justify-center my-2">
        <span className="text-[11px] text-[#4b5263] bg-[#2a2a2a] px-3 py-1 rounded-full">
          {msg.content}
        </span>
      </div>
    )
  }

  return (
    <div className={cn('flex gap-2.5 my-3 px-4', isUser ? 'flex-row-reverse' : 'flex-row')}>
      <div className={cn(
        'w-7 h-7 rounded-lg flex items-center justify-center text-[14px] shrink-0',
        isUser ? 'bg-[#61afef]' : 'bg-[#2c313c]',
      )}>
        {isUser ? '👤' : (msg.agentAvatar || '🟣')}
      </div>
      <div className={cn('max-w-[85%] min-w-0', isUser ? 'text-right' : '')}>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[11px] text-[#5c6370] font-medium">{msg.agentName || (isUser ? 'You' : 'Agent')}</span>
          <span className="text-[10px] text-[#3e4451]">
            {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
        <div className={cn(
          'rounded-xl px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-wrap',
          isUser
            ? 'bg-[#61afef] text-white rounded-tr-sm'
            : 'bg-[#2c313c] text-[#abb2bf] rounded-tl-sm',
        )}>
          {msg.content}
        </div>
        {msg.toolCalls && msg.toolCalls.length > 0 && (
          <div className="mt-2 space-y-1">
            {msg.toolCalls.map(tc => <ToolCallItem key={tc.id} tc={tc} />)}
          </div>
        )}
      </div>
    </div>
  )
}

export function AgentPanel() {
  const { messages, addMessage, isRunning, setRunning, generateAndAddResponse } = useAgentStore()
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

    // Random delay between 800ms and 2500ms
    const delay = 800 + Math.random() * 1700
    setTimeout(() => {
      generateAndAddResponse(userInput)
    }, delay)
  }, [input, isRunning, addMessage, setRunning, generateAndAddResponse])

  const handleClear = useCallback(() => {
    useAgentStore.getState().clearMessages()
  }, [])

  return (
    <div className="flex flex-col h-full bg-[#282c34]">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-[#3e4451] shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-[13px] font-medium text-[#abb2bf]">Agent</span>
          {isRunning && (
            <span className="flex items-center gap-1 text-[11px] text-[#61afef]">
              <Loader2 size={10} className="animate-spin" /> Running
            </span>
          )}
        </div>
        <button onClick={handleClear} className="p-1 rounded hover:bg-[rgba(255,255,255,0.08)] transition-colors" title="Clear chat">
          <Trash2 size={13} className="text-[#4b5263]" />
        </button>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto py-2">
        {messages.map(msg => <MessageBubble key={msg.id} msg={msg} />)}
        {isRunning && (
          <div className="flex gap-2.5 my-3 px-4">
            <div className="w-7 h-7 rounded-lg bg-[#2c313c] flex items-center justify-center text-[14px] shrink-0">🟣</div>
            <div className="bg-[#2c313c] rounded-xl rounded-tl-sm px-3.5 py-2.5">
              <div className="flex gap-1.5">
                <div className="w-2 h-2 bg-[#4b5263] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 bg-[#4b5263] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 bg-[#4b5263] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="px-3 pb-3 pt-1 shrink-0">
        <div className="flex items-center gap-2 bg-[#2c313c] rounded-xl border border-[#3e4451] focus-within:border-[#61afef] transition-colors px-3 py-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask the agent anything..."
            className="flex-1 bg-transparent text-[13px] text-[#abb2bf] outline-none placeholder:text-[#4b5263]"
            disabled={isRunning}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isRunning}
            className={cn(
              'p-1.5 rounded-lg transition-all',
              input.trim() && !isRunning
                ? 'bg-[#61afef] text-white hover:bg-[#0978e8]'
                : 'text-[#4b5263] cursor-not-allowed',
            )}
          >
            <Send size={14} />
          </button>
        </div>
      </div>
    </div>
  )
}
