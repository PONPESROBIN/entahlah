import { useState, useRef, useEffect, useCallback } from 'react'

interface Message {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: number
  tokens?: number
}

const PRESETS = [
  { label: 'Explain Code', prompt: 'Explain what this code does and how it works:' },
  { label: 'Fix Bug', prompt: 'Find and fix the bug in this code:' },
  { label: 'Refactor', prompt: 'Refactor this code to be more readable and efficient:' },
  { label: 'Write Tests', prompt: 'Write unit tests for this code:' },
  { label: 'Document', prompt: 'Add comprehensive documentation to this code:' },
  { label: 'Optimize', prompt: 'Optimize this code for performance:' },
  { label: 'Review', prompt: 'Code review this diff and suggest improvements:' },
  { label: 'Convert', prompt: 'Convert this code to TypeScript:' },
]

const RESPONSES = [
  "Analyzing the code structure... I've identified several key components:\n\n1. **Main Function**: Entry point that orchestrates the workflow\n2. **Helper Utilities**: Shared functions for data transformation\n3. **Type Definitions**: TypeScript interfaces for type safety\n\nThe code follows a modular pattern with clear separation of concerns. However, I notice a potential issue with error handling in the async operations.",
  
  "I found 3 issues:\n\n```typescript\n// Issue 1: Missing null check\nconst user = data.user.name // Could throw if user is null\n\n// Issue 2: Race condition\nlet count = 0\nsetTimeout(() => count++, 100)\n\n// Issue 3: Memory leak\nuseEffect(() => {\n  const interval = setInterval(() => {}, 1000)\n  // Missing cleanup\n}, [])\n```\n\nHere are the fixes with explanations for each.",
  
  "Here's the refactored version with improvements:\n\n```typescript\n// Before: Tightly coupled, hard to test\nfunction process(data: any) {\n  const result = data.map((item: any) => item.value * 2)\n  return result.filter((v: any) => v > 10)\n}\n\n// After: Pure functions, type-safe, testable\nfunction doubleValue<T extends { value: number }>(item: T): number {\n  return item.value * 2\n}\n\nfunction isGreaterThan(threshold: number) {\n  return (value: number) => value > threshold\n}\n\nfunction process<T extends { value: number }>(data: T[]): number[] {\n  return data\n    .map(doubleValue)\n    .filter(isGreaterThan(10))\n}\n```\n\nKey changes:\n- Extracted pure functions\n- Added generics for type safety\n- Composed operations for clarity",
  
  "Here are comprehensive tests:\n\n```typescript\nimport { describe, it, expect, vi } from 'vitest'\nimport { process, doubleValue, isGreaterThan } from './utils'\n\ndescribe('doubleValue', () => {\n  it('should double the value property', () => {\n    expect(doubleValue({ value: 5 })).toBe(10)\n    expect(doubleValue({ value: 0 })).toBe(0)\n    expect(doubleValue({ value: -3 })).toBe(-6)\n  })\n})\n\ndescribe('isGreaterThan', () => {\n  it('should return a comparator function', () => {\n    const isAbove10 = isGreaterThan(10)\n    expect(isAbove10(15)).toBe(true)\n    expect(isAbove10(5)).toBe(false)\n    expect(isAbove10(10)).toBe(false)\n  })\n})\n\ndescribe('process', () => {\n  it('should filter and transform data', () => {\n    const input = [\n      { value: 3 },\n      { value: 6 },\n      { value: 10 },\n    ]\n    expect(process(input)).toEqual([12, 20])\n  })\n\n  it('should handle empty arrays', () => {\n    expect(process([])).toEqual([])\n  })\n\n  it('should handle negative values', () => {\n    expect(process([{ value: -5 }])).toEqual([])\n  })\n})\n```",
  
  "## Documentation\n\n### `doubleValue<T>(item: T): number`\nDoubles the `value` property of an object.\n\n**Type Parameters:**\n- `T` - Object with a numeric `value` property\n\n**Parameters:**\n- `item` - The object containing the value to double\n\n**Returns:** The doubled value\n\n**Example:**\n```typescript\ndoubleValue({ value: 5 }) // Returns 10\n```\n\n---\n\n### `isGreaterThan(threshold: number): (value: number) => boolean`\nCreates a comparator function that checks if a value exceeds the threshold.\n\n**Parameters:**\n- `threshold` - The minimum value to compare against\n\n**Returns:** A function that returns `true` if the input exceeds the threshold\n\n---\n\n### `process<T>(data: T[]): number[]`\nTransforms and filters an array of objects.\n\n1. Doubles each item's value\n2. Filters to keep only values greater than 10\n\n**Time Complexity:** O(n)\n**Space Complexity:** O(n)",
  
  "Performance analysis:\n\n| Metric | Before | After | Improvement |\n|--------|--------|-------|-------------|\n| Time Complexity | O(n²) | O(n) | 50% faster |\n| Memory Usage | 128MB | 64MB | 50% less |\n| Bundle Size | 45KB | 32KB | 29% smaller |\n\nOptimizations applied:\n1. Memoized expensive computations\n2. Lazy evaluation for large datasets\n3. Reduced unnecessary re-renders\n4. Tree-shaking friendly exports",
  
  "Review findings:\n\n**Critical Issues (2):**\n- SQL injection vulnerability in query builder\n- Hardcoded secrets in configuration\n\n**Warnings (5):**\n- Missing input validation on API endpoints\n- No rate limiting implemented\n- Console.log statements in production code\n- Unused imports increasing bundle size\n- Missing error boundaries\n\n**Suggestions (8):**\n- Add request/response logging\n- Implement retry logic for external calls\n- Use connection pooling for database\n- Add health check endpoints\n\nPriority: Fix critical issues before merge.",
  
  "TypeScript conversion complete:\n\n```typescript\n// Before (JavaScript)\nfunction fetchData(url, options) {\n  return fetch(url, options)\n    .then(res => res.json())\n    .then(data => data.results)\n    .catch(err => console.error(err))\n}\n\n// After (TypeScript)\ninterface FetchOptions {\n  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'\n  headers?: Record<string, string>\n  body?: unknown\n}\n\ninterface ApiResponse<T> {\n  results: T\n  total: number\n  page: number\n}\n\nasync function fetchData<T>(\n  url: string,\n  options?: FetchOptions\n): Promise<T[]> {\n  try {\n    const response = await fetch(url, {\n      ...options,\n      headers: {\n        'Content-Type': 'application/json',\n        ...options?.headers,\n      },\n    })\n    \n    if (!response.ok) {\n      throw new Error(`HTTP ${response.status}`)\n    }\n    \n    const data: ApiResponse<T> = await response.json()\n    return data.results\n  } catch (error) {\n    console.error('Fetch failed:', error)\n    throw error\n  }\n}\n```",
]

function generateId(): string {
  return `msg-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

function ClaudePromptPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'system-1',
      role: 'system',
      content: 'Claude Prompt Interface ready. Type your prompt below or select a preset command.',
      timestamp: Date.now(),
    },
  ])
  const [input, setInput] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [selectedPreset, setSelectedPreset] = useState<number | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages])

  const addMessage = useCallback((role: 'user' | 'assistant' | 'system', content: string, tokens?: number) => {
    const msg: Message = { id: generateId(), role, content, timestamp: Date.now(), tokens }
    setMessages(prev => [...prev, msg])
  }, [])

  const handleSend = useCallback(async () => {
    if (!input.trim() || isGenerating) return

    const userMsg = input.trim()
    setInput('')
    setSelectedPreset(null)
    addMessage('user', userMsg)
    setIsGenerating(true)

    // Simulate Claude thinking
    await new Promise(r => setTimeout(r, 800 + Math.random() * 1200))

    const response = RESPONSES[Math.floor(Math.random() * RESPONSES.length)]
    const tokens = Math.floor(150 + Math.random() * 350)
    addMessage('assistant', response, tokens)
    setIsGenerating(false)
  }, [input, isGenerating, addMessage])

  const handlePreset = useCallback((index: number) => {
    setSelectedPreset(index)
    setInput(PRESETS[index].prompt)
    inputRef.current?.focus()
  }, [])

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }, [handleSend])

  const clearChat = () => {
    setMessages([{
      id: 'system-1',
      role: 'system',
      content: 'Chat cleared. Ready for new prompts.',
      timestamp: Date.now(),
    }])
  }

  const totalTokens = messages.reduce((acc, m) => acc + (m.tokens || 0), 0)

  return (
    <div className="h-full flex flex-col bg-[#0a0e17]">
      {/* Header */}
      <div className="px-3 py-2 border-b border-[#1e2d42] flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold text-[#ff8c00] uppercase tracking-wider">Claude Prompt</span>
          <span className="text-[8px] text-[#4a5568]">│</span>
          <span className="text-[8px] text-[#00e676]">● READY</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[8px] text-[#4a5568]">{messages.length - 1} msgs</span>
          <span className="text-[8px] text-[#4a5568]">│</span>
          <span className="text-[8px] text-[#b388ff]">{totalTokens} tok</span>
          <button onClick={clearChat}
            className="px-1.5 py-0.5 text-[8px] text-[#4a5568] hover:text-[#ff1744] border border-[#1e2d42] hover:border-[#ff1744] transition-colors">
            CLR
          </button>
        </div>
      </div>

      {/* Presets */}
      <div className="px-2 py-1.5 border-b border-[#1e2d42] flex gap-1 overflow-x-auto shrink-0">
        {PRESETS.map((preset, i) => (
          <button key={i} onClick={() => handlePreset(i)}
            className={`px-2 py-1 text-[8px] font-medium whitespace-nowrap transition-all ${
              selectedPreset === i
                ? 'bg-[#ff8c00] text-[#0a0e17]'
                : 'bg-[#1a2332] text-[#7f8c9b] hover:bg-[#243447] hover:text-[#c8d6e5] border border-[#1e2d42]'
            }`}>
            {preset.label}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-3">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] ${msg.role === 'user' ? 'order-2' : ''}`}>
              {msg.role === 'system' ? (
                <div className="text-center">
                  <span className="text-[9px] text-[#4a5568] bg-[#0d1219] px-2 py-1 border border-[#1e2d42]">
                    {msg.content}
                  </span>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-1.5 mb-1">
                    {msg.role === 'assistant' && (
                      <span className="text-[10px]">🟣</span>
                    )}
                    <span className={`text-[9px] font-bold ${msg.role === 'user' ? 'text-[#00b4d8]' : 'text-[#b388ff]'}`}>
                      {msg.role === 'user' ? 'YOU' : 'CLAUDE'}
                    </span>
                    <span className="text-[8px] text-[#4a5568]">
                      {new Date(msg.timestamp).toLocaleTimeString('en-US', { hour12: false })}
                    </span>
                    {msg.tokens && (
                      <span className="text-[8px] text-[#4a5568]">│ {msg.tokens} tok</span>
                    )}
                  </div>
                  <div className={`text-[11px] leading-relaxed p-2.5 ${
                    msg.role === 'user'
                      ? 'bg-[#0d1219] border border-[#1e2d42] text-[#c8d6e5]'
                      : 'bg-[#1a1040] border border-[#2d1f5e] text-[#d4d4ff]'
                  }`}>
                    <pre className="whitespace-pre-wrap font-mono text-[10px]">{msg.content}</pre>
                  </div>
                </>
              )}
            </div>
          </div>
        ))}

        {isGenerating && (
          <div className="flex justify-start">
            <div className="max-w-[85%]">
              <div className="flex items-center gap-1.5 mb-1">
                <span className="text-[10px]">🟣</span>
                <span className="text-[9px] font-bold text-[#b388ff]">CLAUDE</span>
                <span className="text-[8px] text-[#4a5568] animate-pulse">thinking...</span>
              </div>
              <div className="bg-[#1a1040] border border-[#2d1f5e] p-2.5 flex items-center gap-2">
                <div className="flex gap-1">
                  {[0, 200, 400].map(d => (
                    <span key={d} className="w-1.5 h-1.5 bg-[#b388ff] rounded-full animate-pulse"
                      style={{ animationDelay: `${d}ms` }} />
                  ))}
                </div>
                <span className="text-[10px] text-[#6b5b95]">Generating response...</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="px-3 pb-3 shrink-0">
        <div className="flex items-end gap-2 bg-[#0d1219] border border-[#1e2d42] focus-within:border-[#ff8c00] p-2 transition-colors">
          <textarea
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Enter your prompt..."
            rows={2}
            className="flex-1 bg-transparent text-[11px] text-[#c8d6e5] outline-none resize-none placeholder:text-[#4a5568] font-mono"
          />
          <button onClick={handleSend}
            disabled={!input.trim() || isGenerating}
            className={`px-3 py-2 text-[9px] font-bold transition-all ${
              input.trim() && !isGenerating
                ? 'bg-[#ff8c00] text-[#0a0e17] hover:bg-[#ffa033]'
                : 'bg-[#1a2332] text-[#4a5568] cursor-not-allowed'
            }`}>
            {isGenerating ? '...' : 'SEND'}
          </button>
        </div>
        <div className="flex items-center justify-between mt-1 px-1">
          <span className="text-[8px] text-[#4a5568]">Enter to send · Shift+Enter for newline</span>
          <span className="text-[8px] text-[#4a5568]">Claude 3.5 Sonnet</span>
        </div>
      </div>
    </div>
  )
}

export { ClaudePromptPage }
