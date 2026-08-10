import { X, File, Circle } from 'lucide-react'
import { useEditorStore } from '@/stores/editorStore'
import { useFileStore } from '@/stores/fileStore'
import { cn } from '@/lib/utils'

export function EditorTabs() {
  const { openTabs, activeTabId, setActiveTab, closeTab, dirtyFiles } = useEditorStore()
  const { files } = useFileStore()

  if (openTabs.length === 0) return null

  return (
    <div className="flex items-center bg-[#21252b] border-b border-[#3e4451] overflow-x-auto h-[35px]">
      {openTabs.map(fileId => {
        const file = files[fileId]
        if (!file) return null
        const isActive = activeTabId === fileId
        const isDirty = dirtyFiles.has(fileId)

        return (
          <div
            key={fileId}
            className={cn(
              'group flex items-center gap-1.5 px-3 h-full cursor-pointer select-none transition-colors duration-100 border-r border-[#3e4451] min-w-[120px] max-w-[200px]',
              isActive
                ? 'bg-[#282c34] text-[#abb2bf]'
                : 'bg-[#21252b] text-[#5c6370] hover:bg-[#282c3480] hover:text-[#abb2bf]',
            )}
            onClick={() => setActiveTab(fileId)}
          >
            <File size={14} className={cn('shrink-0', isActive ? 'text-[#61afef]' : 'text-[#5c6370]')} />
            <span className="flex-1 text-[13px] truncate">{file.name}</span>
            {isDirty && (
              <Circle size={8} className="shrink-0 fill-[#e5c07b] text-[#e5c07b]" />
            )}
            <button
              onClick={(e) => { e.stopPropagation(); closeTab(fileId) }}
              className={cn(
                'shrink-0 p-0.5 rounded transition-all duration-100',
                isActive
                  ? 'opacity-100 hover:bg-[rgba(255,255,255,0.12)]'
                  : 'opacity-0 group-hover:opacity-100 hover:bg-[rgba(255,255,255,0.1)]',
              )}
            >
              <X size={12} />
            </button>
          </div>
        )
      })}
    </div>
  )
}
