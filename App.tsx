import { useState, useEffect } from 'react'
import { useFileStore } from '@/stores/fileStore'
import { useEditorStore } from '@/stores/editorStore'
import { CommandPalette } from '@/features/command-palette/CommandPalette'
import { MatrixRain } from '@/features/cyber/MatrixRain'
import { ParticleField } from '@/features/cyber/ParticleField'
import { TickerBar } from '@/features/cyber/TickerBar'
import { GlitchText, HexIndicator, WaveformBar, DataStream } from '@/features/cyber/Widgets'
import { LogStream, NetworkViz } from '@/features/cyber/Panels'
import { CyberTerminal } from '@/features/cyber/Terminal'
import { AgentChatCyber } from '@/features/cyber/AgentChat'
import { AnimatedGraph } from '@/features/cyber/AnimatedGraph'
import { ClaudePromptPage } from '@/features/claude/ClaudePromptPage'
import { FileExplorer } from '@/features/explorer/FileExplorer'
import { EditorPane } from '@/features/editor/EditorPane'
import {
  MetricsWidget,
  LogWidget,
  ProcessWidget,
  AgentStatusWidget,
  NetworkTrafficWidget,
  CodeStatsWidget,
} from '@/features/bloomberg/Widgets'
import { BloombergTerminal } from '@/features/bloomberg/Terminal'

function Clock() {
  const [time, setTime] = useState(new Date())
  useEffect(() => {
    const i = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(i)
  }, [])
  return (
    <span className="text-[#00f5ff] font-mono text-[11px] tabular-nums" style={{ textShadow: '0 0 8px rgba(0,245,255,0.5)' }}>
      {time.toLocaleTimeString('en-US', { hour12: false })}
    </span>
  )
}

function DirtyFilesBar() {
  const dirty = useEditorStore(s => s.dirtyFiles)
  if (dirty.size === 0) return null
  return (
    <div className="flex items-center gap-2 px-2 py-0.5 bg-[rgba(255,106,0,0.06)] border-b border-[rgba(255,106,0,0.15)] text-[9px] text-[#ff6a00]">
      <span className="text-[8px]">●</span>
      <span className="tracking-wider">{dirty.size} UNSAVED</span>
      <span className="text-[rgba(192,192,255,0.3)]">│</span>
      <span className="text-[rgba(192,192,255,0.3)]">⌘S SAVE</span>
    </div>
  )
}

function CyberPanel({ title, children, className = '' }: { title: string; children: React.ReactNode; className?: string }) {
  const [hovered, setHovered] = useState(false)
  return (
    <div className={`relative ${className}`}
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      {hovered && <div className="circuit-pulse" />}
      <div className="flex flex-col h-full border border-[rgba(0,245,255,0.08)] bg-[rgba(0,8,20,0.9)] overflow-hidden">
        <div className="flex items-center justify-between px-2 py-1 border-b border-[rgba(0,245,255,0.08)] shrink-0">
          <div className="flex items-center gap-1.5">
            <span className="w-1 h-1 rounded-full bg-[#00f5ff] animate-pulse" />
            <span className="text-[9px] font-bold tracking-[0.2em] text-[rgba(0,245,255,0.6)] uppercase">{title}</span>
          </div>
          <div className="flex gap-1">
            {[1,2,3].map(i => <span key={i} className="text-[rgba(0,245,255,0.15)] text-[8px]">{'■'}</span>)}
          </div>
        </div>
        <div className="flex-1 overflow-hidden">{children}</div>
      </div>
    </div>
  )
}

function App() {
  const files = useFileStore(s => s.files)
  const { openTabs, activeTabId, setActiveTab } = useEditorStore()
  const [activeTab, setActiveTabPanel] = useState<'agents' | 'terminal' | 'logs' | 'claude'>('agents')

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#030108]">
      <MatrixRain />
      <ParticleField />
      <div className="scanline pointer-events-none fixed inset-0 z-50" />
      <div className="cyber-grid fixed inset-0 z-10 pointer-events-none" />

      <div className="relative z-20 flex flex-col h-full">
        <TickerBar />

        <div className="flex items-center h-[34px] px-3 bg-[rgba(0,8,20,0.95)] border-b border-[rgba(0,245,255,0.12)] shrink-0 backdrop-blur-sm">
          <GlitchText text="NEXUS" className="text-[13px] font-black tracking-[0.3em] text-[#ff00ff]" />
          <span className="text-[rgba(192,192,255,0.15)] mx-2">{'>'}</span>
          <span className="text-[9px] text-[rgba(192,192,255,0.3)] tracking-[0.15em]">CODECRAFT TERMINAL v3.1.4</span>
          <span className="text-[rgba(192,192,255,0.15)] mx-2">{'>'}</span>
          <span className="text-[10px] text-[#39ff14]">● NEURAL LINK ACTIVE</span>
          <div className="flex-1" />
          <HexIndicator label="CPU" value="23" color="#00f5ff" />
          <HexIndicator label="MEM" value="847" color="#ff00ff" />
          <HexIndicator label="NET" value="12" color="#39ff14" />
          <HexIndicator label="GPU" value="94" color="#f5ff00" />
          <div className="w-px h-4 bg-[rgba(0,245,255,0.15)] mx-2" />
          <WaveformBar />
          <div className="w-px h-4 bg-[rgba(0,245,255,0.15)] mx-2" />
          <span className="text-[9px] text-[rgba(192,192,255,0.2)] tracking-wider">SESSION:</span>
          <span className="text-[9px] text-[#00f5ff] ml-1">0xDEAD-BEEF-1337</span>
          <div className="w-px h-4 bg-[rgba(0,245,255,0.15)] mx-2" />
          <Clock />
        </div>

        <div className="flex-1 flex overflow-hidden">
          <div className="w-[200px] shrink-0 border-r border-[rgba(0,245,255,0.08)] bg-[rgba(0,8,20,0.7)] overflow-y-auto">
            <FileExplorer />
          </div>

          <div className="flex-1 flex flex-col overflow-hidden">
            {openTabs.length > 0 && (
              <div className="flex items-center h-[28px] bg-[rgba(0,8,20,0.8)] border-b border-[rgba(0,245,255,0.08)] shrink-0 overflow-x-auto">
                {openTabs.map(id => {
                  const node = files[id]
                  if (!node) return null
                  return (
                    <button key={id} onClick={() => setActiveTab(id)}
                      className={`flex items-center gap-1 px-3 h-full border-r border-[rgba(0,245,255,0.08)] text-[10px] shrink-0 transition-colors ${id === activeTabId ? 'bg-[rgba(0,245,255,0.08)] text-[#00f5ff]' : 'text-[rgba(192,192,255,0.3)] hover:text-[rgba(192,192,255,0.5)]'}`}>
                      <span className="text-[8px]">{useEditorStore.getState().dirtyFiles.has(id) ? '●' : '○'}</span>
                      <span>{node.name}</span>
                    </button>
                  )
                })}
              </div>
            )}
            <DirtyFilesBar />
            <div className="flex-1 overflow-hidden">
              {activeTabId ? <EditorPane /> : (
                <div className="flex items-center justify-center h-full">
                  <DataStream />
                </div>
              )}
            </div>

            <div className="h-[280px] shrink-0 border-t border-[rgba(0,245,255,0.12)] bg-[rgba(0,8,20,0.7)] overflow-hidden">
              <div className="h-full grid grid-cols-12 gap-[1px] bg-[rgba(0,245,255,0.04)] p-[1px]">
                <CyberPanel title="System Metrics" className="col-span-2 row-span-2">
                  <MetricsWidget />
                </CyberPanel>
                <CyberPanel title="Agent Console" className="col-span-4 row-span-2">
                  <AgentChatCyber />
                </CyberPanel>
                <CyberPanel title="Neural Stream" className="col-span-4 row-span-2">
                  <AnimatedGraph />
                </CyberPanel>
                <CyberPanel title="Agent Fleet" className="col-span-2 row-span-2">
                  <AgentStatusWidget />
                </CyberPanel>
                <CyberPanel title="Processes" className="col-span-2 row-span-2">
                  <ProcessWidget />
                </CyberPanel>
                <CyberPanel title="System Log" className="col-span-3 row-span-2">
                  <LogWidget />
                </CyberPanel>
                <CyberPanel title="Network I/O" className="col-span-2 row-span-2">
                  <NetworkTrafficWidget />
                </CyberPanel>
                <CyberPanel title="Codebase" className="col-span-2 row-span-2">
                  <CodeStatsWidget />
                </CyberPanel>
                <CyberPanel title="Bloomberg Terminal" className="col-span-3 row-span-2">
                  <BloombergTerminal />
                </CyberPanel>
              </div>
            </div>
          </div>

          <div className="w-[340px] shrink-0 border-l border-[rgba(0,245,255,0.08)] bg-[rgba(0,8,20,0.7)] flex flex-col">
            <div className="flex h-[30px] border-b border-[rgba(0,245,255,0.08)] shrink-0">
              {(['agents', 'terminal', 'logs', 'claude'] as const).map(tab => (
                <button key={tab} onClick={() => setActiveTabPanel(tab)}
                  className={`flex-1 text-[9px] tracking-[0.15em] uppercase transition-colors ${activeTab === tab ? 'text-[#ff00ff] border-b-2 border-[#ff00ff] bg-[rgba(255,0,255,0.03)]' : 'text-[rgba(192,192,255,0.3)] hover:text-[rgba(192,192,255,0.5)]'}`}>
                  {tab}
                </button>
              ))}
            </div>
            <div className="flex-1 overflow-hidden">
              {activeTab === 'agents' && <AgentChatCyber />}
              {activeTab === 'terminal' && <CyberTerminal />}
              {activeTab === 'logs' && <LogStream />}
              {activeTab === 'claude' && <ClaudePromptPage />}
            </div>
            <NetworkViz />
          </div>
        </div>

        <div className="flex items-center h-[22px] px-2 bg-[rgba(0,8,20,0.95)] border-t border-[rgba(0,245,255,0.12)] shrink-0 backdrop-blur-sm text-[8px]">
          <div className="flex items-center gap-3">
            <span className="text-[#ff00ff] font-bold tracking-wider">NEXUS</span>
            <span className="text-[rgba(192,192,255,0.15)]">│</span>
            <span className="text-[#39ff14]">● ONLINE</span>
            <span className="text-[rgba(192,192,255,0.15)]">│</span>
            <span className="text-[rgba(192,192,255,0.25)]">UPTIME: 847:23:14</span>
          </div>
          <div className="flex-1" />
          <div className="flex items-center gap-3 text-[rgba(192,192,255,0.25)]">
            <span>CPU: <span className="text-[#00f5ff]">23%</span></span>
            <span>MEM: <span className="text-[#ff00ff]">847MB</span></span>
            <span>NET: <span className="text-[#39ff14]">2.4GB/s</span></span>
            <span>NODES: <span className="text-[#f5ff00]">12</span></span>
          </div>
        </div>
      </div>

      <CommandPalette />
    </div>
  )
}

export default App
