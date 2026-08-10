import { useState, useCallback } from 'react'
import { ChevronRight, ChevronDown, File, Folder, FolderOpen, Plus, Trash2, Pencil } from 'lucide-react'
import { useFileStore, type FileNode } from '@/stores/fileStore'
import { useEditorStore } from '@/stores/editorStore'
import { useUIStore } from '@/stores/uiStore'
import { cn } from '@/lib/utils'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

function getFileIcon(name: string, type: 'file' | 'folder', isOpen?: boolean) {
  if (type === 'folder') return isOpen ? <FolderOpen size={16} className="text-[#e5c07b]" /> : <Folder size={16} className="text-[#e5c07b]" />
  const ext = name.split('.').pop()?.toLowerCase()
  const iconColorMap: Record<string, string> = {
    tsx: 'text-[#61afef]', ts: 'text-[#61afef]', jsx: 'text-[#61afef]', js: 'text-[#e5c07b]',
    py: 'text-[#98c379]', rs: 'text-[#e06c75]', go: 'text-[#56b6c2]', java: 'text-[#e06c75]',
    json: 'text-[#e5c07b]', md: 'text-[#abb2bf]', html: 'text-[#e06c75]', css: 'text-[#61afef]',
    scss: 'text-[#c678dd]', yaml: 'text-[#e06c75]', yml: 'text-[#e06c75]',
    sh: 'text-[#98c379]', bash: 'text-[#98c379]', toml: 'text-[#56b6c2]',
  }
  const color = iconColorMap[ext || ''] || 'text-[#5c6370]'
  const extLabelMap: Record<string, string> = {
    tsx: 'TSX', ts: 'TS', jsx: 'JSX', js: 'JS', py: 'PY', rs: 'RS',
    go: 'GO', json: 'JSON', md: 'MD', html: 'HTML', css: 'CSS',
  }
  const label = extLabelMap[ext || '']
  if (label) {
    return (
      <span className={cn('text-[9px] font-bold w-5 h-4 flex items-center justify-center rounded-[3px] bg-[#2c313c] border border-[#3e4451]', color)}>
        {label}
      </span>
    )
  }
  return <File size={16} className="text-[#5c6370]" />
}

interface FileTreeItemProps {
  node: FileNode
  depth: number
}

function FileTreeItem({ node, depth }: FileTreeItemProps) {
  const { openFile, activeTabId, dirtyFiles } = useEditorStore()
  const { expandedFolders, toggleFolder } = useUIStore()
  const { deleteNode, renameNode, createFile, createFolder } = useFileStore()
  const [isRenaming, setIsRenaming] = useState(false)
  const [renameValue, setRenameValue] = useState(node.name)
  const [isCreating, setIsCreating] = useState<'file' | 'folder' | null>(null)
  const [createValue, setCreateValue] = useState('')

  const isExpanded = expandedFolders.has(node.id)
  const isActive = node.type === 'file' && activeTabId === node.id
  const isDirty = dirtyFiles.has(node.id)

  const handleClick = useCallback(() => {
    if (node.type === 'folder') {
      toggleFolder(node.id)
    } else {
      openFile(node.id)
    }
  }, [node, openFile, toggleFolder])

  const handleRename = useCallback(() => {
    if (renameValue.trim() && renameValue !== node.name) {
      renameNode(node.id, renameValue.trim())
    }
    setIsRenaming(false)
  }, [renameValue, node, renameNode])

  const handleCreate = useCallback(() => {
    if (createValue.trim()) {
      if (isCreating === 'file') {
        createFile(node.id, createValue.trim())
      } else {
        createFolder(node.id, createValue.trim())
      }
    }
    setIsCreating(null)
    setCreateValue('')
  }, [createValue, isCreating, node.id, createFile, createFolder])

  const children = node.type === 'folder' ? useFileStore.getState().getChildren(node.id) : []

  return (
    <div>
      <div
        className={cn(
          'group flex items-center gap-1.5 py-[3px] pr-2 cursor-pointer select-none transition-colors duration-75',
          'hover:bg-[#2c313c]',
          isActive && 'bg-[#353b45]',
        )}
        style={{ paddingLeft: `${depth * 14 + 8}px` }}
        onClick={handleClick}
      >
        {node.type === 'folder' && (
          <span className="text-[#5c6370] w-4 h-4 flex items-center justify-center shrink-0">
            {isExpanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
          </span>
        )}
        {node.type === 'file' && <span className="w-4" />}

        <span className="shrink-0">{getFileIcon(node.name, node.type, isExpanded)}</span>

        {isRenaming ? (
          <input
            autoFocus
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            onBlur={handleRename}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleRename()
              if (e.key === 'Escape') setIsRenaming(false)
            }}
            className="flex-1 bg-[#3e4451] text-[#abb2bf] text-[13px] px-1 py-0 rounded outline-none border border-[#61afef]"
            onClick={(e) => e.stopPropagation()}
          />
        ) : (
          <span className="flex-1 text-[13px] text-[#abb2bf] truncate leading-tight">{node.name}</span>
        )}

        {isDirty && <span className="w-2 h-2 rounded-full bg-[#e5c07b] shrink-0" />}

        <DropdownMenu>
          <DropdownMenuTrigger
            className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:bg-[#3e4451] transition-opacity"
            onClick={(e: React.MouseEvent) => e.stopPropagation()}
          >
            <Plus size={14} className="text-[#5c6370]" />
          </DropdownMenuTrigger>
          <DropdownMenuContent className="bg-[#21252b] border-[#3e4451] text-[#abb2bf] min-w-[160px]">
            <DropdownMenuItem onClick={() => setIsCreating('file')} className="text-[13px] focus:bg-[#353b45] focus:text-[#abb2bf]">
              <File size={14} className="mr-2 text-[#5c6370]" /> New File
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setIsCreating('folder')} className="text-[13px] focus:bg-[#353b45] focus:text-[#abb2bf]">
              <Folder size={14} className="mr-2 text-[#5c6370]" /> New Folder
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-[#3e4451]" />
            <DropdownMenuItem onClick={() => { setIsRenaming(true); setRenameValue(node.name) }} className="text-[13px] focus:bg-[#353b45] focus:text-[#abb2bf]">
              <Pencil size={14} className="mr-2 text-[#5c6370]" /> Rename
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => deleteNode(node.id)} className="text-[13px] text-[#e06c75] focus:bg-[#e06c7515] focus:text-[#e06c75]">
              <Trash2 size={14} className="mr-2" /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {isCreating && (
        <div className="flex items-center gap-1.5 py-[3px] pr-2" style={{ paddingLeft: `${(depth + 1) * 14 + 24}px` }}>
          <input
            autoFocus
            value={createValue}
            onChange={(e) => setCreateValue(e.target.value)}
            onBlur={handleCreate}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleCreate()
              if (e.key === 'Escape') { setIsCreating(null); setCreateValue('') }
            }}
            placeholder={isCreating === 'file' ? 'filename.ext' : 'folder-name'}
            className="flex-1 bg-[#3e4451] text-[#abb2bf] text-[13px] px-1 py-0 rounded outline-none border border-[#61afef] placeholder:text-[#5c6370]"
          />
        </div>
      )}

      {node.type === 'folder' && isExpanded && children.length > 0 && (
        <div>
          {children.map(child => (
            <FileTreeItem key={child.id} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  )
}

export function FileExplorer() {
  const { rootIds } = useFileStore()
  const { createFile } = useFileStore()

  return (
    <div className="h-full overflow-y-auto overflow-x-hidden py-1">
      <div className="flex items-center justify-between px-3 py-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5c6370]">Explorer</span>
        <button
          onClick={() => createFile('root', 'untitled.txt')}
          className="p-1 rounded hover:bg-[#3e4451] transition-colors"
        >
          <Plus size={14} className="text-[#5c6370]" />
        </button>
      </div>
      {rootIds.map(id => {
        const node = useFileStore.getState().files[id]
        return node ? <FileTreeItem key={id} node={node} depth={0} /> : null
      })}
    </div>
  )
}
