import { GitBranch, AlertCircle, Check, Circle } from 'lucide-react'
import { useEditorStore } from '@/stores/editorStore'
import { useFileStore } from '@/stores/fileStore'

export function StatusBar() {
  const { activeTabId, dirtyFiles } = useEditorStore()
  const { files } = useFileStore()
  const activeFile = activeTabId ? files[activeTabId] : null

  const languageLabel = (() => {
    if (!activeFile) return 'Plain Text'
    const map: Record<string, string> = {
      typescript: 'TypeScript', javascript: 'JavaScript', python: 'Python',
      rust: 'Rust', go: 'Go', java: 'Java', c: 'C', cpp: 'C++',
      html: 'HTML', css: 'CSS', scss: 'SCSS', json: 'JSON',
      yaml: 'YAML', markdown: 'Markdown', xml: 'XML', sql: 'SQL',
      shell: 'Shell', plaintext: 'Plain Text',
    }
    return map[activeFile.language || ''] || 'Plain Text'
  })()

  return (
    <div className="flex items-center justify-between h-[24px] px-3 bg-[#3b4252] text-[#d8dee9] text-[12px] select-none shrink-0">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5 hover:bg-[rgba(255,255,255,0.08)] px-1.5 py-0.5 rounded cursor-pointer">
          <GitBranch size={12} />
          <span>main</span>
        </div>
        <div className="flex items-center gap-1.5 hover:bg-[rgba(255,255,255,0.08)] px-1.5 py-0.5 rounded cursor-pointer">
          <Check size={12} />
          <span>0 errors</span>
        </div>
        <div className="flex items-center gap-1.5 hover:bg-[rgba(255,255,255,0.08)] px-1.5 py-0.5 rounded cursor-pointer">
          <AlertCircle size={12} />
          <span>0 warnings</span>
        </div>
      </div>
      <div className="flex items-center gap-3">
        {activeFile && (
          <>
            {dirtyFiles.has(activeTabId!) && (
              <span className="flex items-center gap-1 hover:bg-[rgba(255,255,255,0.08)] px-1.5 py-0.5 rounded cursor-pointer text-[#ebcb8b]">
                <Circle size={6} className="fill-current" /> Modified
              </span>
            )}
            <span className="hover:bg-[rgba(255,255,255,0.08)] px-1.5 py-0.5 rounded cursor-pointer">Ln 1, Col 1</span>
            <span className="hover:bg-[rgba(255,255,255,0.08)] px-1.5 py-0.5 rounded cursor-pointer">Spaces: 2</span>
            <span className="hover:bg-[rgba(255,255,255,0.08)] px-1.5 py-0.5 rounded cursor-pointer">UTF-8</span>
          </>
        )}
        <span className="hover:bg-[rgba(255,255,255,0.08)] px-1.5 py-0.5 rounded cursor-pointer">{languageLabel}</span>
      </div>
    </div>
  )
}
