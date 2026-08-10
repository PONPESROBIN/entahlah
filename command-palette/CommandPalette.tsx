import { useEffect, useState, useRef, useCallback } from 'react'
import { Search, File, Terminal, Settings, PanelLeft, FolderOpen, Palette, Keyboard } from 'lucide-react'
import { useUIStore } from '@/stores/uiStore'
import { useFileStore } from '@/stores/fileStore'
import { useEditorStore } from '@/stores/editorStore'
import { cn } from '@/lib/utils'

interface CommandItem {
  id: string
  label: string
  icon: React.ReactNode
  shortcut?: string
  action: () => void
}

export function CommandPalette() {
  const { commandPaletteOpen, setCommandPaletteOpen, toggleSidebar } = useUIStore()
  const { files } = useFileStore()
  const { openFile } = useEditorStore()
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const fileItems: CommandItem[] = Object.values(files)
    .filter(f => f.type === 'file')
    .map(f => ({
      id: `file-${f.id}`,
      label: f.name,
      icon: <File size={16} className="text-[#5c6370]" />,
      action: () => { openFile(f.id); setCommandPaletteOpen(false) },
    }))

  const staticItems: CommandItem[] = [
    { id: 'toggle-sidebar', label: 'Toggle Sidebar', icon: <PanelLeft size={16} className="text-[#5c6370]" />, shortcut: '⌘B', action: () => { toggleSidebar(); setCommandPaletteOpen(false) } },
    { id: 'new-file', label: 'New File', icon: <File size={16} className="text-[#5c6370]" />, shortcut: '⌘N', action: () => setCommandPaletteOpen(false) },
    { id: 'open-folder', label: 'Open Folder', icon: <FolderOpen size={16} className="text-[#5c6370]" />, action: () => setCommandPaletteOpen(false) },
    { id: 'search', label: 'Search in Files', icon: <Search size={16} className="text-[#5c6370]" />, shortcut: '⌘⇧F', action: () => setCommandPaletteOpen(false) },
    { id: 'terminal', label: 'Open Terminal', icon: <Terminal size={16} className="text-[#5c6370]" />, shortcut: '⌘`', action: () => setCommandPaletteOpen(false) },
    { id: 'theme', label: 'Color Theme', icon: <Palette size={16} className="text-[#5c6370]" />, shortcut: '⌘K ⌘T', action: () => setCommandPaletteOpen(false) },
    { id: 'shortcuts', label: 'Keyboard Shortcuts', icon: <Keyboard size={16} className="text-[#5c6370]" />, shortcut: '⌘K ⌘S', action: () => setCommandPaletteOpen(false) },
    { id: 'settings', label: 'Preferences', icon: <Settings size={16} className="text-[#5c6370]" />, shortcut: '⌘,', action: () => setCommandPaletteOpen(false) },
  ]

  const allItems = [...staticItems, ...fileItems]
  const filtered = query
    ? allItems.filter(item => item.label.toLowerCase().includes(query.toLowerCase()))
    : allItems

  useEffect(() => {
    if (commandPaletteOpen) {
      setQuery('')
      setSelectedIndex(0)
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [commandPaletteOpen])

  useEffect(() => {
    setSelectedIndex(0)
  }, [query])

  useEffect(() => {
    const el = listRef.current?.children[selectedIndex] as HTMLElement
    el?.scrollIntoView({ block: 'nearest' })
  }, [selectedIndex])

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setCommandPaletteOpen(false)
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIndex(i => (i + 1) % filtered.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIndex(i => (i - 1 + filtered.length) % filtered.length)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      filtered[selectedIndex]?.action()
    }
  }, [filtered, selectedIndex, setCommandPaletteOpen])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setCommandPaletteOpen(!commandPaletteOpen)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [commandPaletteOpen, setCommandPaletteOpen])

  if (!commandPaletteOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh]"
      onClick={() => setCommandPaletteOpen(false)}
    >
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
      <div
        className="relative w-[560px] bg-[#2c313c] rounded-xl shadow-2xl border border-[#3e4451] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 px-4 py-3 border-b border-[#3e4451]">
          <Search size={16} className="text-[#5c6370] shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a command or search..."
            className="flex-1 bg-transparent text-[14px] text-[#abb2bf] outline-none placeholder:text-[#4b5263]"
          />
          <kbd className="text-[11px] text-[#4b5263] bg-[#282c34] px-1.5 py-0.5 rounded border border-[#3e4451]">ESC</kbd>
        </div>
        <div ref={listRef} className="max-h-[320px] overflow-y-auto py-1">
          {filtered.length === 0 && (
            <div className="px-4 py-6 text-center text-[13px] text-[#4b5263]">No results found</div>
          )}
          {filtered.map((item, index) => (
            <div
              key={item.id}
              className={cn(
                'flex items-center gap-3 px-4 py-2 cursor-pointer transition-colors duration-75',
                index === selectedIndex ? 'bg-[rgba(10,132,255,0.2)]' : 'hover:bg-[rgba(255,255,255,0.06)]',
              )}
              onClick={item.action}
              onMouseEnter={() => setSelectedIndex(index)}
            >
              {item.icon}
              <span className="flex-1 text-[13px] text-[#abb2bf]">{item.label}</span>
              {item.shortcut && (
                <kbd className="text-[11px] text-[#4b5263]">{item.shortcut}</kbd>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
