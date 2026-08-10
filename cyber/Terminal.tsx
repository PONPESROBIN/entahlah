import { useState, useEffect, useCallback, useRef } from 'react'

const CMDS: Record<string, string> = {
  help: 'AVAILABLE COMMANDS:\n  help     - Show commands\n  status   - System status\n  scan     - Network scan\n  decrypt  - Decrypt cipher\n  deploy   - Deploy to void\n  agents   - List agents\n  matrix   - Enter the matrix\n  clear    - Clear screen',
  status: '╔════════════════════════════════╗\n║  NEXUS CORE v3.1.4             ║\n║  STATUS: ONLINE                ║\n║  UPTIME: 847:23:14             ║\n║  NODES:  12 ACTIVE             ║\n║  THREAT: LOW                   ║\n╚════════════════════════════════╝',
  scan: 'SCANNING NEURAL NETWORK...\n[████████████████████] 100%\n\nNODES FOUND: 12\n  NEXUS-01  ● ONLINE   192.168.1.1\n  NEXUS-02  ● ONLINE   192.168.1.2\n  PHANTOM   ● SLEEP    10.0.0.5\n  VOID-01   ● OFFLINE  ???\n\nSCAN COMPLETE IN 2.3s',
  decrypt: 'INITIALIZING DECRYPT SEQUENCE...\nCIPHER: AES-256-GCM\nKEY: 0xDEADBEEF\n\n[████████████████████] 100%\n\nDECRYPTION SUCCESSFUL\nOUTPUT: "The matrix has you..."',
  deploy: 'INITIATING VOID DEPLOYMENT...\n[1/3] Compressing neural pathways... ✓\n[2/3] Encrypting data stream... ✓\n[3/3] Uploading to the void... ✓\n\nDEPLOYMENT COMPLETE\nTARGET: void.nexus.net:8443',
  agents: 'ACTIVE AGENTS:\n  🟣 CYPHER   ONLINE  TASKS:847\n  🔵 NEXUS    ONLINE  TASKS:1203\n  🟢 PHANTOM  SLEEP   TASKS:0\n  🟡 VORTEX   ONLINE  TASKS:456\n  🔴 PULSE    ERROR   TASKS:0\n  ⚪ ECHO     SLEEP   TASKS:0',
  matrix: 'WAKE UP, NEO...\nTHE MATRIX HAS YOU...\nFOLLOW THE WHITE RABBIT.\n\nKNOWLEDGE IS A SIMULATION.\nREALITY IS A CONSTRUCT.\nTHERE IS NO SPOON.',
}

function CyberTerminal() {
  const [history, setHistory] = useState<{ cmd: string; out: string; time: string }[]>([
    { cmd: '', out: '╔══════════════════════════════════════════╗\n║  NEXUS TERMINAL v3.1.4                   ║\n║  Neural Interface: CONNECTED              ║\n║  Type "help" for commands                 ║\n╚══════════════════════════════════════════╝', time: '' },
  ])
  const [input, setInput] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight })
  }, [history])

  const exec = useCallback((cmd: string) => {
    const now = new Date()
    const t = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`
    if (cmd.trim().toLowerCase() === 'clear') { setHistory([]); return }
    const out = CMDS[cmd.trim().toLowerCase()] || `UNKNOWN COMMAND: "${cmd}"\nType "help" for available commands.`
    setHistory(prev => [...prev, { cmd, out, time: t }])
    setInput('')
  }, [])

  return (
    <div className="h-full flex flex-col">
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-2 font-mono text-[10px]">
        {history.map((e, i) => (
          <div key={i} className="mb-2">
            {e.cmd && (
              <div className="flex items-center gap-2 mb-0.5">
                <span className="text-[#ff00ff]">{'>'}</span>
                <span className="text-[#39ff14]">{e.cmd}</span>
                <span className="text-[rgba(192,192,255,0.2)] ml-auto text-[8px]">{e.time}</span>
              </div>
            )}
            <pre className="text-[rgba(0,245,255,0.7)] whitespace-pre-wrap leading-relaxed">{e.out}</pre>
          </div>
        ))}
      </div>
      <div className="px-2 pb-2 shrink-0">
        <div className="flex items-center gap-2 bg-[rgba(0,245,255,0.03)] border border-[rgba(0,245,255,0.15)] px-2 py-1.5">
          <span className="text-[#ff00ff] font-bold text-[10px]">{'>'}</span>
          <input value={input} onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && input.trim() && exec(input)}
            className="flex-1 bg-transparent text-[10px] text-[#c0c0ff] outline-none placeholder:text-[rgba(192,192,255,0.2)] font-mono"
            placeholder="Enter command..." />
          <span className="cursor-blink text-[#00f5ff] text-[10px]">█</span>
        </div>
      </div>
    </div>
  )
}

export { CyberTerminal }
