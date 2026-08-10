import { useState, useCallback } from 'react'
import {
  Play, Copy, Scissors, Clipboard, Undo, Redo,
  Search, Terminal, FolderOpen, FilePlus,
  GitBranch, GitCommit, Eye, Code, Braces, Wand2, Zap,
  ChevronRight,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface ContextMenuItem {
  id: string
  label: string
  icon: React.ReactNode
  shortcut?: string
  danger?: boolean
  disabled?: boolean
  dividerAfter?: boolean
  children?: ContextMenuItem[]
}

const CONTEXT_MENU_ITEMS: ContextMenuItem[] = [
  { id: 'run', label: 'Run File', icon: <Play size={14} />, shortcut: '⌘R' },
  { id: 'run-terminal', label: 'Run in Terminal', icon: <Terminal size={14} />, shortcut: '⌘⇧R', dividerAfter: true },
  { id: 'cut', label: 'Cut', icon: <Scissors size={14} />, shortcut: '⌘X' },
  { id: 'copy', label: 'Copy', icon: <Copy size={14} />, shortcut: '⌘C' },
  { id: 'paste', label: 'Paste', icon: <Clipboard size={14} />, shortcut: '⌘V', dividerAfter: true },
  { id: 'undo', label: 'Undo', icon: <Undo size={14} />, shortcut: '⌘Z' },
  { id: 'redo', label: 'Redo', icon: <Redo size={14} />, shortcut: '⌘⇧Z', dividerAfter: true },
  { id: 'find', label: 'Find', icon: <Search size={14} />, shortcut: '⌘F' },
  { id: 'replace', label: 'Find & Replace', icon: <Search size={14} />, shortcut: '⌘H', dividerAfter: true },
  { id: 'format', label: 'Format Document', icon: <Wand2 size={14} />, shortcut: '⌘⇧F' },
  { id: 'organize', label: 'Organize Imports', icon: <Code size={14} />, shortcut: '⌘K ⌘O', dividerAfter: true },
  { id: 'refactor', label: 'Refactor...', icon: <Braces size={14} />, shortcut: '⌘⇧R' },
  { id: 'quick-fix', label: 'Quick Fix', icon: <Zap size={14} />, shortcut: '⌘.', dividerAfter: true },
  { id: 'new-file', label: 'New File', icon: <FilePlus size={14} /> },
  { id: 'open-folder', label: 'Open Folder', icon: <FolderOpen size={14} />, dividerAfter: true },
  { id: 'git-branch', label: 'Create Branch', icon: <GitBranch size={14} /> },
  { id: 'git-commit', label: 'Commit Changes', icon: <GitCommit size={14} />, dividerAfter: true },
  { id: 'preview', label: 'Open Preview', icon: <Eye size={14} />, shortcut: '⌘⇧V' },
  { id: 'agent-explain', label: 'Ask Agent to Explain', icon: <span className="text-[14px]">🟣</span> },
  { id: 'agent-fix', label: 'Ask Agent to Fix', icon: <span className="text-[14px]">🟣</span>, shortcut: '⌘I' },
]

function MenuItem({ item, depth = 0 }: { item: ContextMenuItem; depth?: number }) {
  const [showChildren, setShowChildren] = useState(false)
  const hasChildren = item.children && item.children.length > 0

  return (
    <div>
      <div
        className={cn(
          'flex items-center gap-2.5 px-3 py-[6px] cursor-pointer transition-colors duration-75',
          'hover:bg-[rgba(10,132,255,0.15)]',
          item.danger && 'text-[#e06c75] hover:bg-[rgba(255,69,58,0.1)]',
          item.disabled && 'opacity-40 cursor-not-allowed',
        )}
        style={{ paddingLeft: `${12 + depth * 16}px` }}
        onClick={() => !item.disabled && !hasChildren && setShowChildren(!showChildren)}
        onMouseEnter={() => hasChildren && setShowChildren(true)}
        onMouseLeave={() => hasChildren && setShowChildren(false)}
      >
        <span className="w-4 h-4 flex items-center justify-center shrink-0 text-[#5c6370]">{item.icon}</span>
        <span className="flex-1 text-[13px] text-[#abb2bf]">{item.label}</span>
        {item.shortcut && <span className="text-[11px] text-[#4b5263] ml-4">{item.shortcut}</span>}
        {hasChildren && <ChevronRight size={12} className="text-[#4b5263]" />}
      </div>
      {item.dividerAfter && <div className="mx-3 my-1 border-t border-[#3e4451]" />}
    </div>
  )
}

export function ContextMenuPanel() {
  const [filter, setFilter] = useState('')
  const [selectedIdx, setSelectedIdx] = useState(0)

  const filtered = filter
    ? CONTEXT_MENU_ITEMS.filter(item => item.label.toLowerCase().includes(filter.toLowerCase()))
    : CONTEXT_MENU_ITEMS

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIdx(i => (i + 1) % filtered.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIdx(i => (i - 1 + filtered.length) % filtered.length)
    }
  }, [filtered.length])

  return (
    <div className="flex flex-col h-full bg-[#282c34]">
      <div className="flex items-center px-3 py-2 border-b border-[#3e4451] shrink-0">
        <span className="text-[13px] font-medium text-[#abb2bf]">Actions</span>
      </div>
      <div className="px-3 py-2 shrink-0">
        <input
          value={filter}
          onChange={(e) => { setFilter(e.target.value); setSelectedIdx(0) }}
          onKeyDown={handleKeyDown}
          placeholder="Filter actions..."
          className="w-full bg-[#2c313c] text-[13px] text-[#abb2bf] px-3 py-1.5 rounded-lg border border-[#3e4451] focus:border-[#61afef] outline-none placeholder:text-[#4b5263] transition-colors"
        />
      </div>
      <div className="flex-1 overflow-y-auto">
        {filtered.map((item, idx) => (
          <div
            key={item.id}
            className={cn(
              'transition-colors duration-75',
              idx === selectedIdx && 'bg-[rgba(10,132,255,0.1)]',
            )}
            onMouseEnter={() => setSelectedIdx(idx)}
          >
            <MenuItem item={item} />
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="px-4 py-6 text-center text-[13px] text-[#4b5263]">No actions found</div>
        )}
      </div>
      <div className="px-3 py-2 border-t border-[#3e4451] text-[11px] text-[#4b5263] shrink-0">
        {filtered.length} actions available
      </div>
    </div>
  )
}
