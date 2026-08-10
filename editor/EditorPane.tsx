import { useRef, useEffect, useState } from 'react'
import * as monaco from 'monaco-editor'
import { useFileStore } from '@/stores/fileStore'
import { useEditorStore } from '@/stores/editorStore'
import generated from '@/data/generated.json'

type GeneratedEntry = { file: string; diff: string } | { file: string; language: string; content: string }

function getRandomContent(): GeneratedEntry {
  const useDiff = Math.random() > 0.4
  if (useDiff) {
    return generated.diffs[Math.floor(Math.random() * generated.diffs.length)]
  } else {
    return generated.code[Math.floor(Math.random() * generated.code.length)]
  }
}

function formatDiffAsCode(diff: string): string {
  return diff.split('\n').map(line => {
    if (line.startsWith('+') && !line.startsWith('+++')) return line
    if (line.startsWith('-') && !line.startsWith('---')) return line
    if (line.startsWith('@@')) return line
    if (line.startsWith('diff ') || line.startsWith('index ') || line.startsWith('---') || line.startsWith('+++')) return line
    return ' ' + line
  }).join('\n')
}

// OneDark Pro theme for Monaco
const onedarkTheme: monaco.editor.IStandaloneThemeData = {
  base: 'vs-dark',
  inherit: true,
  rules: [
    { token: '', foreground: 'abb2bf', background: '282c34' },
    { token: 'comment', foreground: '5c6370', fontStyle: 'italic' },
    { token: 'keyword', foreground: 'c678dd' },
    { token: 'keyword.control', foreground: 'c678dd' },
    { token: 'string', foreground: '98c379' },
    { token: 'string.escape', foreground: '56b6c2' },
    { token: 'number', foreground: 'd19a66' },
    { token: 'number.hex', foreground: 'd19a66' },
    { token: 'type', foreground: 'e5c07b' },
    { token: 'class', foreground: 'e5c07b' },
    { token: 'function', foreground: '61afef' },
    { token: 'variable', foreground: 'e06c75' },
    { token: 'variable.parameter', foreground: 'e06c75' },
    { token: 'property', foreground: 'e06c75' },
    { token: 'operator', foreground: '56b6c2' },
    { token: 'delimiter', foreground: 'abb2bf' },
    { token: 'delimiter.bracket', foreground: 'abb2bf' },
    { token: 'tag', foreground: 'e06c75' },
    { token: 'tag.id', foreground: 'e06c75' },
    { token: 'tag.class', foreground: 'e5c07b' },
    { token: 'attribute.name', foreground: 'd19a66' },
    { token: 'attribute.value', foreground: '98c379' },
    { token: 'metatag', foreground: 'e06c75' },
    { token: 'metatag.content.html', foreground: '98c379' },
    { token: 'constant', foreground: 'd19a66' },
    { token: 'regexp', foreground: '98c379' },
    { token: 'annotation', foreground: 'e5c07b' },
    { token: 'namespace', foreground: 'e5c07b' },
    { token: 'parameter', foreground: 'e06c75' },
    { token: 'decorator', foreground: 'e5c07b' },
    { token: 'predefined', foreground: '61afef' },
  ],
  colors: {
    'editor.background': '#282c34',
    'editor.foreground': '#abb2bf',
    'editorCursor.foreground': '#528bff',
    'editor.lineHighlightBackground': '#2c313c',
    'editor.lineHighlightBorder': '#2c313c',
    'editor.selectionBackground': '#3e4451',
    'editor.inactiveSelectionBackground': '#3e445180',
    'editor.selectionHighlightBackground': '#3e445180',
    'editor.selectionHighlightBorder': '#3e4451',
    'editorLineNumber.foreground': '#495162',
    'editorLineNumber.activeForeground': '#737888',
    'editorIndentGuide.background': '#3b4048',
    'editorIndentGuide.activeBackground': '#3b4048',
    'editorBracketMatch.background': '#3e445166',
    'editorBracketMatch.border': '#528bff',
    'editorGutter.background': '#282c34',
    'editorWidget.background': '#21252b',
    'editorWidget.border': '#3e4451',
    'editorSuggestWidget.background': '#21252b',
    'editorSuggestWidget.border': '#3e4451',
    'editorSuggestWidget.selectedBackground': '#2c313c',
    'editorHoverWidget.background': '#21252b',
    'editorHoverWidget.border': '#3e4451',
    'input.background': '#2c313c',
    'input.border': '#3e4451',
    'input.foreground': '#abb2bf',
    'focusBorder': '#528bff',
    'scrollbar.shadow': '#00000000',
    'scrollbarSlider.background': '#49516266',
    'scrollbarSlider.hoverBackground': '#495162aa',
    'scrollbarSlider.activeBackground': '#495162cc',
    'minimap.background': '#282c34',
    'minimap.selectionHighlight': '#3e4451',
    'minimap.findMatchHighlight': '#528bff55',
  },
}

export function EditorPane() {
  const containerRef = useRef<HTMLDivElement>(null)
  const editorRef = useRef<monaco.editor.IStandaloneCodeEditor | null>(null)
  const { activeTabId, setDirty } = useEditorStore()
  const { files, updateContent } = useFileStore()
  const activeFile = activeTabId ? files[activeTabId] : null
  const [autoMode, setAutoMode] = useState(false)

  useEffect(() => {
    if (!containerRef.current) return

    monaco.editor.defineTheme('onedark', onedarkTheme)
    monaco.editor.setTheme('onedark')

    const editor = monaco.editor.create(containerRef.current, {
      value: '',
      language: 'typescript',
      theme: 'onedark',
      fontSize: 14,
      fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace",
      fontLigatures: true,
      minimap: { enabled: true, scale: 1, renderCharacters: false },
      scrollBeyondLastLine: false,
      smoothScrolling: true,
      cursorBlinking: 'smooth',
      cursorSmoothCaretAnimation: 'on',
      cursorWidth: 2,
      renderWhitespace: 'selection',
      bracketPairColorization: { enabled: true },
      guides: { bracketPairs: true, indentation: true },
      padding: { top: 16, bottom: 16 },
      lineNumbers: 'on',
      glyphMargin: false,
      folding: true,
      foldingStrategy: 'indentation',
      wordWrap: 'off',
      automaticLayout: true,
      tabSize: 2,
      insertSpaces: true,
      overviewRulerLanes: 0,
      hideCursorInOverviewRuler: true,
      overviewRulerBorder: false,
      scrollbar: {
        vertical: 'auto',
        horizontal: 'auto',
        verticalScrollbarSize: 8,
        horizontalScrollbarSize: 8,
      },
      suggest: {
        showIcons: true,
        showStatusBar: true,
        preview: true,
      },
      quickSuggestions: true,
    })

    editorRef.current = editor

    return () => {
      editor.dispose()
      editorRef.current = null
    }
  }, [])

  useEffect(() => {
    const editor = editorRef.current
    if (!editor || !activeFile) return

    const model = editor.getModel()
    const currentContent = model?.getValue() || ''
    if (currentContent !== (activeFile.content || '')) {
      const pos = editor.getPosition()
      editor.setValue(activeFile.content || '')
      if (pos) editor.setPosition(pos)
    }

    const langMap: Record<string, string> = {
      typescript: 'typescript', javascript: 'javascript', python: 'python',
      rust: 'rust', go: 'go', java: 'java', c: 'c', cpp: 'cpp',
      html: 'html', css: 'css', scss: 'scss', json: 'json',
      yaml: 'yaml', markdown: 'markdown', xml: 'xml', sql: 'sql',
      shell: 'shell', plaintext: 'plaintext',
    }
    const lang = langMap[activeFile.language || ''] || 'plaintext'
    monaco.editor.setModelLanguage(model!, lang)
  }, [activeFile])

  useEffect(() => {
    const editor = editorRef.current
    if (!editor || !activeTabId) return

    const disposable = editor.onDidChangeModelContent(() => {
      const content = editor.getValue()
      updateContent(activeTabId, content)
      setDirty(activeTabId, true)
    })

    return () => disposable.dispose()
  }, [activeTabId, updateContent, setDirty])

  // Auto-cycle random content every 2 seconds
  useEffect(() => {
    if (!autoMode || !editorRef.current) return
    const editor = editorRef.current

    const interval = setInterval(() => {
      const entry = getRandomContent()
      const isDiff = 'diff' in entry
      const content = isDiff ? formatDiffAsCode(entry.diff) : entry.content
      const lang = isDiff ? 'plaintext' : ('language' in entry ? entry.language : 'plaintext')

      const model = editor.getModel()
      if (model) {
        editor.pushUndoStop()
        const range = model.getFullModelRange()
        editor.executeEdits('auto-cycle', [{
          range,
          text: content,
          forceMoveMarkers: true,
        }])
        monaco.editor.setModelLanguage(model, lang)
        editor.pushUndoStop()
      }
    }, 2000)

    return () => clearInterval(interval)
  }, [autoMode])

  // Save handler
  useEffect(() => {
    const editor = editorRef.current
    if (!editor) return

    const saveAction = editor.addAction({
      id: 'save-file',
      label: 'Save File',
      keybindings: [monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS],
      run: () => {
        const tabId = useEditorStore.getState().activeTabId
        if (tabId) {
          setDirty(tabId, false)
        }
      },
    })

    return () => saveAction.dispose()
  }, [setDirty])

  if (!activeFile) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-[#282c34]">
        <div className="text-center text-[#5c6370]">
          <div className="text-6xl mb-4 opacity-30">⌘</div>
          <div className="text-[15px] font-medium mb-1 text-[#abb2bf]">No file open</div>
          <div className="text-[13px] mb-4">Select a file from the explorer or press ⌘K</div>
          <button
            onClick={() => setAutoMode(!autoMode)}
            className={`px-4 py-2 text-[12px] font-medium rounded-lg transition-all ${
              autoMode
                ? 'bg-[#e06c75] text-white hover:bg-[#c2556a]'
                : 'bg-[#61afef] text-[#282c34] hover:bg-[#528bff]'
            }`}
          >
            {autoMode ? 'Stop Auto-Generate' : 'Start Auto-Generate'}
          </button>
          {autoMode && (
            <div className="mt-3 text-[11px] text-[#98c379] animate-pulse">
              Generating random diffs & code every 2s...
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div ref={containerRef} className="flex-1 overflow-hidden" />
  )
}
