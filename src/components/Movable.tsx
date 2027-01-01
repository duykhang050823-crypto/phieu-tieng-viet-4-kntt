import React from 'react'
import { Move } from 'lucide-react'

interface MovableProps {
  pos?: { x: number; y: number }
  onMove: (pos: { x: number; y: number }) => void
  zoom?: number
  moveMode?: boolean
  className?: string
  style?: React.CSSProperties
  children: React.ReactNode
}

export const Movable: React.FC<MovableProps> = ({
  pos,
  onMove,
  zoom = 1,
  moveMode = false,
  className = '',
  style,
  children,
}) => {
  const x = pos?.x || 0
  const y = pos?.y || 0

  const startDrag = (e: React.PointerEvent) => {
    if (e.button !== 0) return
    e.stopPropagation()
    e.preventDefault()
    const sx = e.clientX
    const sy = e.clientY
    const ox = x
    const oy = y
    const onPointerMove = (ev: PointerEvent) => {
      onMove({
        x: Math.round(ox + (ev.clientX - sx) / zoom),
        y: Math.round(oy + (ev.clientY - sy) / zoom),
      })
    }
    const onPointerUp = () => {
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
    }
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
  }

  const handleBodyPointerDown = (e: React.PointerEvent) => {
    if (!moveMode) return
    const target = e.target as HTMLElement
    if (target.isContentEditable || target.closest('button, input, select, textarea, .is-editing')) return
    startDrag(e)
  }

  const moved = x !== 0 || y !== 0

  return (
    <div
      onPointerDown={handleBodyPointerDown}
      className={`movable-item group/mv relative ${moveMode ? 'cursor-grab active:cursor-grabbing rounded-md ring-1 ring-dashed ring-sky-400/70' : ''} ${className}`}
      style={{
        ...style,
        transform: moved ? `translate(${x}px, ${y}px)` : style?.transform,
        zIndex: moved ? 12 : style?.zIndex,
      }}
    >
      <button
        type="button"
        onPointerDown={startDrag}
        onDoubleClick={(e) => {
          e.stopPropagation()
          onMove({ x: 0, y: 0 })
        }}
        title="Kéo để di chuyển vị trí (nhấp đúp để đặt lại vị trí gốc)"
        aria-label="Kéo để di chuyển vị trí"
        data-export-ignore="true"
        data-html2canvas-ignore="true"
        className="no-print print:hidden mv-handle absolute -left-2 -top-2 z-30 hidden h-5 w-5 cursor-grab items-center justify-center rounded-full border border-sky-500 bg-white text-sky-600 shadow group-hover/mv:flex active:cursor-grabbing"
      >
        <Move size={10} />
      </button>
      {children}
    </div>
  )
}

export default Movable
