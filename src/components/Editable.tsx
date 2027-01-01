import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'

interface EditableProps {
  value?: string
  onCommit: (next: string) => void
  placeholder?: string
  className?: string
  multiline?: boolean
  editable?: boolean
  as?: 'span' | 'div' | 'p'
}

export const Editable: React.FC<EditableProps> = ({
  value = '',
  onCommit,
  placeholder = '',
  className = '',
  multiline = false,
  editable = true,
  as: Tag = 'span',
}) => {
  const [editing, setEditing] = useState(false)
  const ref = useRef<HTMLElement | null>(null)

  useLayoutEffect(() => {
    if (!editing && ref.current) {
      ref.current.textContent = value || placeholder
    }
  }, [value, placeholder, editing])

  useEffect(() => {
    if (!editing || !ref.current) return
    ref.current.focus()
    const range = document.createRange()
    range.selectNodeContents(ref.current)
    const sel = window.getSelection()
    sel?.removeAllRanges()
    sel?.addRange(range)
  }, [editing])

  const finish = () => {
    let text = (ref.current?.innerText ?? '').replace(/\u00a0/g, ' ')
    text = multiline ? text.trim() : text.replace(/\n+/g, ' ').trim()
    setEditing(false)
    if (text === placeholder && !value) return
    if (text !== value) onCommit(text)
  }

  return (
    <Tag
      ref={ref as React.RefObject<never>}
      contentEditable={editing}
      suppressContentEditableWarning
      spellCheck={false}
      onDoubleClick={(e: React.MouseEvent) => {
        if (!editable || editing) return
        e.stopPropagation()
        setEditing(true)
      }}
      onBlur={editing ? finish : undefined}
      onKeyDown={(e: React.KeyboardEvent) => {
        if (!editing) return
        if (e.key === 'Escape') {
          e.preventDefault()
          e.stopPropagation()
          if (ref.current) ref.current.textContent = value || placeholder
          setEditing(false)
          ref.current?.blur()
        } else if (e.key === 'Enter' && !(multiline && e.shiftKey)) {
          e.preventDefault()
          ref.current?.blur()
        }
      }}
      title={editable ? 'Nhấp đúp để chỉnh sửa trực tiếp' : undefined}
      className={`editable ${editing ? 'is-editing' : ''} ${multiline ? 'whitespace-pre-wrap' : ''} ${className}`}
    />
  )
}

export default Editable
