import React, { useRef } from 'react'
import { ArrowDown, ArrowUp, Copy, Eye, EyeOff, Lock, RotateCw, Trash2, Unlock } from 'lucide-react'
import { StickerTV4 } from '../data/stickersTV4'
import Editable from './Editable'
import type { CanvasItem, ElementStyle } from '../types/worksheet'

export interface AlignGuide {
  type: 'v' | 'h'
  pos: number
  color: string
}

interface RectLike {
  id: string
  x: number
  y: number
  w: number
  h: number
}

const HANDLES = [
  { id: 'nw', cls: '-left-1.5 -top-1.5 h-2.5 w-2.5 rounded-full cursor-nwse-resize' },
  { id: 'n', cls: 'left-1/2 -top-1 -translate-x-1/2 h-1.5 w-4 rounded-full cursor-ns-resize' },
  { id: 'ne', cls: '-right-1.5 -top-1.5 h-2.5 w-2.5 rounded-full cursor-nesw-resize' },
  { id: 'e', cls: '-right-1 top-1/2 -translate-y-1/2 h-4 w-1.5 rounded-full cursor-ew-resize' },
  { id: 'se', cls: '-right-1.5 -bottom-1.5 h-2.5 w-2.5 rounded-full cursor-nwse-resize' },
  { id: 's', cls: 'left-1/2 -bottom-1 -translate-x-1/2 h-1.5 w-4 rounded-full cursor-ns-resize' },
  { id: 'sw', cls: '-left-1.5 -bottom-1.5 h-2.5 w-2.5 rounded-full cursor-nesw-resize' },
  { id: 'w', cls: '-left-1 top-1/2 -translate-y-1/2 h-4 w-1.5 rounded-full cursor-ew-resize' },
]

const SNAP = 6
let _lastTransformEndTs = 0
export const markTransformEnd = () => {
  _lastTransformEndTs = performance.now()
}
export const wasJustTransforming = () => performance.now() - _lastTransformEndTs < 120

function computeSnap(rect: Omit<RectLike, 'id'>, others: RectLike[], sheetW: number, sheetH: number) {
  let { x, y } = rect
  const { w, h } = rect
  const guides: AlignGuide[] = []
  const cx = x + w / 2
  const cy = y + h / 2
  const rx = x + w
  const by = y + h

  if (Math.abs(cx - sheetW / 2) < SNAP) {
    x = sheetW / 2 - w / 2
    guides.push({ type: 'v', pos: sheetW / 2, color: '#D97706' })
  }
  if (Math.abs(cy - sheetH / 2) < SNAP) {
    y = sheetH / 2 - h / 2
    guides.push({ type: 'h', pos: sheetH / 2, color: '#D97706' })
  }

  let snappedX = guides.some((g) => g.type === 'v')
  let snappedY = guides.some((g) => g.type === 'h')
  for (const o of others) {
    const oxs = [o.x, o.x + o.w / 2, o.x + o.w]
    const oys = [o.y, o.y + o.h / 2, o.y + o.h]
    if (!snappedX) {
      for (const tx of oxs) {
        if (Math.abs(x - tx) < SNAP) { x = tx; guides.push({ type: 'v', pos: tx, color: '#0F766E' }); snappedX = true; break }
        if (Math.abs(cx - tx) < SNAP) { x = tx - w / 2; guides.push({ type: 'v', pos: tx, color: '#0F766E' }); snappedX = true; break }
        if (Math.abs(rx - tx) < SNAP) { x = tx - w; guides.push({ type: 'v', pos: tx, color: '#0F766E' }); snappedX = true; break }
      }
    }
    if (!snappedY) {
      for (const ty of oys) {
        if (Math.abs(y - ty) < SNAP) { y = ty; guides.push({ type: 'h', pos: ty, color: '#0F766E' }); snappedY = true; break }
        if (Math.abs(cy - ty) < SNAP) { y = ty - h / 2; guides.push({ type: 'h', pos: ty, color: '#0F766E' }); snappedY = true; break }
        if (Math.abs(by - ty) < SNAP) { y = ty - h; guides.push({ type: 'h', pos: ty, color: '#0F766E' }); snappedY = true; break }
      }
    }
  }
  return { x: Math.round(x), y: Math.round(y), guides }
}

interface CanvasBoxProps {
  item: {
    id: string
    kind: string
    x: number
    y: number
    w: number
    h: number
    rotate?: number
    z?: number
    locked?: boolean
    hidden?: boolean
    autoHeight?: boolean
    style?: ElementStyle
  }
  selected: boolean
  zoom: number
  sheetW: number
  sheetH: number
  otherRects: RectLike[]
  onSelect: () => void
  onChange: (patch: Record<string, unknown>, key?: string) => void
  onGuides: (g: AlignGuide[]) => void
  onDelete?: () => void
  onDuplicate?: () => void
  onLayer?: (d: number) => void
  onToggleHide?: (h: boolean) => void
  onUnlock?: () => void
  children: React.ReactNode
}

export const CanvasBox: React.FC<CanvasBoxProps> = ({
  item,
  selected,
  zoom,
  sheetW,
  sheetH,
  otherRects,
  onSelect,
  onChange,
  onGuides,
  onDelete,
  onDuplicate,
  onLayer,
  onToggleHide,
  onUnlock,
  children,
}) => {
  const boxRef = useRef<HTMLDivElement | null>(null)

  const startDrag = (e: React.PointerEvent) => {
    if (e.button !== 0) return
    const target = e.target as HTMLElement
    if (target.isContentEditable || target.closest('button, input, select, textarea, .is-editing')) return
    e.stopPropagation()
    e.preventDefault()
    onSelect()
    if (item.locked) return
    const sx = e.clientX
    const sy = e.clientY
    const orig = { x: item.x, y: item.y, w: item.w, h: item.h }
    let moved = false
    const onMove = (ev: PointerEvent) => {
      if (Math.hypot(ev.clientX - sx, ev.clientY - sy) > 2) moved = true
      const nx = orig.x + (ev.clientX - sx) / zoom
      const ny = orig.y + (ev.clientY - sy) / zoom
      const { x, y, guides } = computeSnap({ x: nx, y: ny, w: orig.w, h: orig.h }, otherRects, sheetW, sheetH)
      onGuides(guides)
      onChange({ x, y }, 'drag')
    }
    const onUp = () => {
      if (moved) markTransformEnd()
      onGuides([])
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
  }

  const startResize = (dir: string) => (e: React.PointerEvent) => {
    e.stopPropagation()
    e.preventDefault()
    onSelect()
    if (item.locked) return
    const sx = e.clientX
    const sy = e.clientY
    const orig = { x: item.x, y: item.y, w: item.w, h: item.h }
    const onMove = (ev: PointerEvent) => {
      const dx = (ev.clientX - sx) / zoom
      const dy = (ev.clientY - sy) / zoom
      let { x, y, w, h } = orig
      if (dir.includes('e')) w = Math.max(44, orig.w + dx)
      if (dir.includes('s')) h = Math.max(32, orig.h + dy)
      if (dir.includes('w')) {
        const nw = Math.max(44, orig.w - dx)
        x = orig.x + (orig.w - nw)
        w = nw
      }
      if (dir.includes('n')) {
        const nh = Math.max(32, orig.h - dy)
        y = orig.y + (orig.h - nh)
        h = nh
      }
      onChange({ x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h) }, 'resize')
    }
    const onUp = () => {
      markTransformEnd()
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
  }

  const startRotate = (e: React.PointerEvent) => {
    e.stopPropagation()
    e.preventDefault()
    onSelect()
    if (item.locked || !boxRef.current) return
    const r = boxRef.current.getBoundingClientRect()
    const cx = r.left + r.width / 2
    const cy = r.top + r.height / 2
    const onMove = (ev: PointerEvent) => {
      let deg = (Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180) / Math.PI - 90
      for (const snap of [-180, -90, 0, 90, 180]) {
        if (Math.abs(deg - snap) < 4) { deg = snap; break }
      }
      onChange({ rotate: Math.round(deg) }, 'rotate')
    }
    const onUp = () => {
      markTransformEnd()
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
  }

  if (item.hidden) {
    return (
      <div
        data-export-ignore="true"
        data-html2canvas-ignore="true"
        className="no-print print:hidden absolute flex items-center gap-1.5 rounded-full border border-dashed border-slate-300 bg-white/95 px-2.5 py-1 text-[11px] font-bold text-slate-600 shadow-sm"
        style={{ left: `${item.x}px`, top: `${item.y}px`, zIndex: Math.max(25, item.z ?? 25) }}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <span>Đang ẩn</span>
        <button
          type="button"
          onClick={() => onToggleHide?.(false)}
          className="inline-flex cursor-pointer items-center gap-0.5 rounded-full bg-[#EFF6FF] px-2 py-0.5 text-[#1E4E79]"
        >
          <Eye size={11} /> Hiện lại
        </button>
      </div>
    )
  }

  return (
    <div
      ref={boxRef}
      onPointerDown={startDrag}
      onMouseDown={(e) => {
        e.stopPropagation()
        onSelect()
      }}
      onClick={(e) => e.stopPropagation()}
      className={`canvas-box select-none ${
        selected
          ? 'canvas-selected'
          : 'hover:outline hover:outline-[1.5px] hover:outline-dashed hover:outline-[#1E4E79]/60'
      } ${item.locked ? 'cursor-default' : 'cursor-move'}`}
      style={{
        position: 'absolute',
        left: `${item.x}px`,
        top: `${item.y}px`,
        width: `${item.w}px`,
        height: item.autoHeight ? 'auto' : `${item.h}px`,
        minHeight: item.autoHeight ? `${item.h}px` : undefined,
        transform: item.rotate ? `rotate(${item.rotate}deg)` : undefined,
        transformOrigin: 'center center',
        touchAction: 'none',
        zIndex: Math.max(25, item.z ?? 25),
      }}
    >
      {children}

      {selected && (
        <div
          data-export-ignore="true"
          data-html2canvas-ignore="true"
          className="no-print print:hidden pointer-events-none absolute inset-0 z-20 rounded-[3px] border-[1.5px] border-[#1E4E79]"
        >
          <div
            data-export-ignore="true"
            data-html2canvas-ignore="true"
            onPointerDown={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            className={`no-print print:hidden pointer-events-auto absolute z-40 ${
              item.y < 44 ? 'top-full pt-2' : 'bottom-full pb-2'
            } right-0`}
          >
            <div className="flex items-center gap-0.5 whitespace-nowrap rounded-full border border-slate-200/90 bg-white/95 px-1.5 py-1 shadow-lg">
              {onLayer && (
                <>
                  <button type="button" onClick={() => onLayer(1)} title="Đưa lên lớp trên" className="tbtn !h-6 !w-6"><ArrowUp size={13} /></button>
                  <button type="button" onClick={() => onLayer(-1)} title="Đưa xuống lớp dưới" className="tbtn !h-6 !w-6"><ArrowDown size={13} /></button>
                </>
              )}
              {onUnlock && (
                <button type="button" onClick={onUnlock} title={item.locked ? 'Mở khóa' : 'Khóa vị trí'} className={`tbtn !h-6 !w-6 ${item.locked ? '!bg-[#1E4E79] !text-white' : ''}`}>
                  {item.locked ? <Lock size={12} /> : <Unlock size={12} />}
                </button>
              )}
              {onToggleHide && (
                <button type="button" onClick={() => onToggleHide(true)} title="Ẩn thành phần" className="tbtn !h-6 !w-6"><EyeOff size={13} /></button>
              )}
              {onDuplicate && (
                <button type="button" onClick={onDuplicate} title="Nhân bản (Ctrl+D)" className="tbtn !h-6 !w-6"><Copy size={13} /></button>
              )}
              {onDelete && (
                <button type="button" onClick={onDelete} title="Xóa" className="tbtn !h-6 !w-6 !text-rose-600 hover:!bg-rose-50"><Trash2 size={13} /></button>
              )}
            </div>
          </div>

          {!item.locked && (
            <>
              {HANDLES.map((h) => (
                <span
                  key={h.id}
                  onPointerDown={startResize(h.id)}
                  className={`pointer-events-auto absolute z-20 border-[1.5px] border-[#1E4E79] bg-white shadow-xs ${h.cls}`}
                />
              ))}
              <span className="pointer-events-none absolute -bottom-3.5 left-1/2 z-20 h-3.5 w-[1.5px] -translate-x-1/2 bg-[#1E4E79]/70" />
              <button
                type="button"
                onPointerDown={startRotate}
                title="Xoay phần tử"
                className="pointer-events-auto absolute -bottom-9 left-1/2 z-20 flex h-6 w-6 -translate-x-1/2 cursor-grab items-center justify-center rounded-full border border-[#1E4E79] bg-white text-[#1E4E79] shadow-sm"
              >
                <RotateCw size={12} />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  )
}

export const CanvasItemContent: React.FC<{
  item: CanvasItem
  lineArt: boolean
  hideStickersInBw?: boolean
  onUpdate: (patch: Partial<CanvasItem>) => void
}> = ({ item, lineArt, hideStickersInBw = false, onUpdate }) => {
  const st = item.style || {}
  const boxStyle: React.CSSProperties = {
    backgroundColor: lineArt ? '#FFFFFF' : st.bg || 'transparent',
    borderColor: lineArt && st.borderColor ? '#111827' : st.borderColor || 'transparent',
    borderStyle: st.borderStyle || (st.borderColor ? 'solid' : 'none'),
    borderWidth: st.borderColor ? `${st.borderWidth ?? 1.5}px` : 0,
    borderRadius: st.radius != null ? `${st.radius}px` : '10px',
    opacity: st.opacity ?? 1,
    fontFamily: st.fontFamily || undefined,
    fontSize: st.fontSize ? `${st.fontSize}pt` : undefined,
    color: lineArt ? '#111827' : st.color || undefined,
    fontWeight: st.bold ? 700 : undefined,
    fontStyle: st.italic ? 'italic' : undefined,
    textDecoration: st.underline ? 'underline' : undefined,
    textAlign: st.align || 'left',
    lineHeight: st.lineHeight || 1.45,
  }

  if (item.kind === 'sticker') {
    if (lineArt && hideStickersInBw) return null
    return (
      <div className="flex h-full w-full items-center justify-center" style={{ opacity: st.opacity ?? 1 }}>
        <StickerTV4 id={item.stickerId || 'compass'} size="100%" lineArt={lineArt} />
      </div>
    )
  }

  if (item.kind === 'image' && item.src) {
    return (
      <div className="h-full w-full overflow-hidden" style={{ borderRadius: boxStyle.borderRadius, opacity: st.opacity ?? 1 }}>
        <img src={item.src} alt={item.name || 'Ảnh minh họa'} className="pointer-events-none h-full w-full select-none object-contain" />
      </div>
    )
  }

  if (item.kind === 'shape') {
    if (item.shape === 'callout' || item.shape === 'noteCard') {
      return (
        <div
          className="flex h-full w-full flex-col justify-center px-3 py-2"
          style={{
            ...boxStyle,
            backgroundColor: lineArt ? '#FFFFFF' : st.bg || '#FEF3C7',
            borderColor: lineArt ? '#111827' : st.borderColor || '#D97706',
            borderStyle: st.borderStyle || 'dashed',
            borderWidth: '1.5px',
          }}
        >
          <Editable value={item.text || 'Ghi nhớ: Nhấp đúp để chỉnh sửa…'} multiline onCommit={(text) => onUpdate({ text })} />
        </div>
      )
    }
    return (
      <div
        className="flex h-full w-full items-center justify-center px-3 py-1.5 text-center font-head font-bold"
        style={{
          ...boxStyle,
          backgroundColor: lineArt ? '#FFFFFF' : st.bg || '#EFF6FF',
          borderColor: lineArt ? '#111827' : st.borderColor || '#1E4E79',
          borderStyle: st.borderStyle || 'solid',
          borderWidth: `${st.borderWidth ?? 2}px`,
          borderRadius: item.shape === 'circle' ? '9999px' : `${st.radius ?? 10}px`,
        }}
      >
        <Editable value={item.text || 'KHUNG TIÊU ĐỀ'} onCommit={(text) => onUpdate({ text })} />
      </div>
    )
  }

  return (
    <div className="flex h-full w-full items-center px-2 py-1" style={boxStyle}>
      <div className="w-full">
        <Editable value={item.text || 'Nhấp đúp để nhập chữ'} multiline onCommit={(text) => onUpdate({ text })} />
      </div>
    </div>
  )
}

export const AlignmentGuides: React.FC<{ guides: AlignGuide[] }> = ({ guides }) => {
  if (!guides.length) return null
  return (
    <div data-export-ignore="true" data-html2canvas-ignore="true" className="no-print print:hidden pointer-events-none absolute inset-0 z-50">
      {guides.map((g, i) =>
        g.type === 'v' ? (
          <div key={i} style={{ position: 'absolute', left: `${g.pos}px`, top: 0, bottom: 0, width: '1px', background: g.color, opacity: 0.85 }} />
        ) : (
          <div key={i} style={{ position: 'absolute', top: `${g.pos}px`, left: 0, right: 0, height: '1px', background: g.color, opacity: 0.85 }} />
        ),
      )}
    </div>
  )
}
