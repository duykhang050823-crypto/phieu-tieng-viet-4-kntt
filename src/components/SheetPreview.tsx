import React, { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowRight, ArrowUp, Copy, Plus, Ruler, Trash2 } from 'lucide-react'
import { goalById, lessonByNo } from '../data/curriculumTV4'
import { StickerTV4 } from '../data/stickersTV4'
import { A4_BACKGROUNDS_TV4 } from '../lib/backgroundsTV4'
import { isFooterOrEvalBlock } from '../lib/numbering'
import { THEMES_TV4 } from '../lib/themesTV4'
import { BlockShell, SheetCtx, type SheetContextValue } from './BlocksTV4'
import {
  AlignmentGuides,
  CanvasBox,
  CanvasItemContent,
  wasJustTransforming,
  type AlignGuide,
} from './CanvasLayer'
import Editable from './Editable'
import Movable from './Movable'
import type {
  BlockType,
  CanvasItem,
  Orientation,
  SelectionTarget,
  WorksheetMeta,
  WorksheetPage,
} from '../types/worksheet'

const ADD_MENU_GROUPS: { title: string; color: string; items: [BlockType, string][] }[] = [
  {
    title: 'Đọc hiểu & Suy luận bằng chứng',
    color: 'text-[#1E4E79]',
    items: [
      ['tv4_reading', 'Ngữ liệu Đọc hiểu'],
      ['tv4_evidence', 'Suy luận Bằng chứng'],
      ['tv4_cause_effect', 'Nguyên nhân – Kết quả'],
      ['tv4_bookcard', 'Phiếu Đọc Sách'],
    ],
  },
  {
    title: 'Luyện từ và câu (Ngữ pháp tường minh)',
    color: 'text-[#0F766E]',
    items: [
      ['tv4_word_classify', 'Phân loại Từ loại'],
      ['tv4_sentence_structure', 'Phân tích CN – VN – TN'],
      ['tv4_rhetoric_punct', 'Nhân hoá & Dấu câu'],
      ['tv4_capital_dict', 'Viết hoa & Từ điển'],
    ],
  },
  {
    title: 'Viết 3 phần & Văn bản chức năng',
    color: 'text-amber-700',
    items: [
      ['tv4_senses_outline', '5 Giác quan & Dàn ý'],
      ['tv4_functional_doc', 'Văn bản chức năng (5 mẫu)'],
      ['tv4_writing', 'Viết văn + Dòng kẻ'],
      ['tv4_editing_checklist', 'Tự rà soát & Chỉnh sửa'],
    ],
  },
]

const CORNERS = [
  { left: '-12px', top: '-12px' },
  { right: '-12px', top: '-12px' },
  { left: '-12px', bottom: '-12px' },
  { right: '-12px', bottom: '-12px' },
]

const AddBlockButton: React.FC<{ onAdd: (type: BlockType) => void }> = ({ onAdd }) => {
  const [open, setOpen] = useState(false)
  const wrapRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!open) return
    const onDoc = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [open])

  return (
    <div
      ref={wrapRef}
      data-export-ignore="true"
      data-html2canvas-ignore="true"
      className="no-print print:hidden relative mt-2 flex justify-center"
      style={{ fontSize: '12.5px' }}
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border border-dashed border-slate-300 bg-white/95 px-4 text-xs font-bold text-slate-600 shadow-xs transition-all hover:border-[#1E4E79] hover:bg-[#EFF6FF] hover:text-[#1E4E79]"
      >
        <Plus size={14} /> Thêm bài tập mới vào trang này
      </button>
      {open && (
        <div className="absolute bottom-full z-50 mb-2 w-[400px] rounded-2xl border border-slate-200 bg-white p-3 shadow-2xl shadow-slate-900/15">
          {ADD_MENU_GROUPS.map((grp) => (
            <div key={grp.title} className="mb-2.5 last:mb-0">
              <div className={`mb-1 text-[10.5px] font-extrabold uppercase tracking-wider ${grp.color}`}>
                {grp.title}
              </div>
              <div className="grid grid-cols-2 gap-1">
                {grp.items.map(([type, label]) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => {
                      onAdd(type)
                      setOpen(false)
                    }}
                    className="min-h-[32px] cursor-pointer rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 text-left text-[11.5px] font-bold text-slate-700 transition-colors hover:border-[#1E4E79] hover:bg-[#EFF6FF] hover:text-[#1E4E79]"
                  >
                    + {label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

interface SheetPreviewProps {
  meta: WorksheetMeta
  page: WorksheetPage
  pageIndex: number
  totalPages: number
  isActive: boolean
  onActivate: () => void
  setMeta: (patch: Partial<WorksheetMeta>, key?: string) => void
  setOrientation: (ori: Orientation) => void
  ctx: Omit<
    SheetContextValue,
    'lineArt' | 'hideStickersInBw' | 'lineStyle' | 'zpd' | 'baseFontPt' | 'zoom' | 'moveMode' | 'selectedId' | 'onSelect'
  >
  onOverflow: (pageId: string, val: boolean) => void
  onAdd: (type: BlockType, pageId: string) => void
  onFitOnePage: () => void
  onPushOverflow: (pageId: string, blockIds: string[]) => void
  onMovePage: (pageId: string, delta: number) => void
  onDuplicatePage: (pageId: string) => void
  onDeletePage: (pageId: string) => void
  onTogglePageHeader: (pageId: string) => void
  onRenamePage: (pageId: string, label: string) => void
  zoom: number
  moveMode: boolean
  selected: SelectionTarget | null
  onSelect: (sel: SelectionTarget | null) => void
  onDeleteSelected: () => void
  onDuplicateSelected: () => void
  onLayerSelected: (delta: number) => void
  onToggleLock: () => void
  onUpdateBlockBox: (pageId: string, blockId: string, patch: Record<string, unknown>, key?: string) => void
  onUpdateCanvasItem: (pageId: string, itemId: string, fn: (c: CanvasItem) => CanvasItem, key?: string) => void
  registerPageRef: (pageId: string, el: HTMLDivElement | null) => void
  blockNumberMap: Record<string, number>
  printPreview: boolean
  printHidden: boolean
  isLastPrintPage: boolean
}

export const SheetPreview: React.FC<SheetPreviewProps> = ({
  meta,
  page,
  pageIndex,
  totalPages,
  isActive,
  onActivate,
  setMeta,
  setOrientation,
  ctx,
  onOverflow,
  onAdd,
  onFitOnePage,
  onPushOverflow,
  onMovePage,
  onDuplicatePage,
  onDeletePage,
  onTogglePageHeader,
  onRenamePage,
  zoom,
  moveMode,
  selected,
  onSelect,
  onDeleteSelected,
  onDuplicateSelected,
  onLayerSelected,
  onToggleLock,
  onUpdateBlockBox,
  onUpdateCanvasItem,
  registerPageRef,
  blockNumberMap,
  printPreview,
  printHidden,
  isLastPrintPage,
}) => {
  const { blocks = [], canvasItems = [] } = page
  const th = THEMES_TV4[meta.theme] || THEMES_TV4.khampha
  const bgPreset = A4_BACKGROUNDS_TV4[meta.bgPreset] || A4_BACKGROUNDS_TV4.clean
  const lesson = lessonByNo(meta.lessonNo)
  const goalSpec = goalById(meta.goal)
  const land = meta.orientation === 'landscape'
  const freeform = meta.layoutMode === 'freeform'
  const photocopy = Boolean(meta.photocopy)
  const lineArt = photocopy || Boolean(th.lineArt) || Boolean(meta.bw)
  const sheetW = land ? 1123 : 794
  const sheetH = land ? 794 : 1123

  const localRef = useRef<HTMLDivElement | null>(null)
  const frameRef = useRef<HTMLDivElement | null>(null)
  const lastOverRef = useRef(false)
  const [guides, setGuides] = useState<AlignGuide[]>([])
  const [isOver, setIsOver] = useState(false)

  const bindRef = useCallback(
    (el: HTMLDivElement | null) => {
      localRef.current = el
      registerPageRef(page.id, el)
    },
    [page.id, registerPageRef],
  )

  // Chốt chặn #4: ResizeObserver theo dõi chiều cao thực tế trong khung A4, tự động ẩn khi xóa bớt block
  useEffect(() => {
    const updateOver = (next: boolean) => {
      if (lastOverRef.current === next) return
      lastOverRef.current = next
      setIsOver(next)
      onOverflow(page.id, next)
    }

    const frameEl = frameRef.current
    const sheetEl = localRef.current
    if (!frameEl || !sheetEl || freeform) {
      updateOver(false)
      return
    }

    let raf1 = 0
    let raf2 = 0
    const check = () => {
      cancelAnimationFrame(raf1)
      cancelAnimationFrame(raf2)
      raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => {
          const el = localRef.current
          if (!el) return
          // Kiểm tra chiều cao nội dung thực tế so với chiều cao tờ A4
          const overNow = el.scrollHeight > sheetH + 6
          updateOver(overNow)
        })
      })
    }

    check()
    const ro = new ResizeObserver(check)
    ro.observe(frameEl)
    ro.observe(sheetEl)
    return () => {
      cancelAnimationFrame(raf1)
      cancelAnimationFrame(raf2)
      ro.disconnect()
    }
  }, [page.id, page.showHeader, freeform, sheetH, onOverflow, blocks, meta.fontPt, meta.margin, meta.lineStyle, meta.zpd, ctx.show])

  const handlePushOverflow = () => {
    const el = localRef.current
    if (!el || blocks.length <= 1) return
    const sRect = el.getBoundingClientRect()
    const cutY = sRect.top + sheetH * zoom
    const overflowIds: string[] = []
    blocks.forEach((b) => {
      if (isFooterOrEvalBlock(b)) return
      const node = el.querySelector<HTMLElement>(`[data-block-id="${b.id}"]`)
      if (node && node.getBoundingClientRect().bottom > cutY - 6) overflowIds.push(b.id)
    })
    if (!overflowIds.length) {
      const lastExercise = [...blocks].reverse().find((b) => !isFooterOrEvalBlock(b))
      if (lastExercise) overflowIds.push(lastExercise.id)
    }
    if (overflowIds.length) onPushOverflow(page.id, overflowIds)
  }

  const subtitle =
    meta.subtitle ?? `${lesson.bookLabel}: ${lesson.title} · Tuần ${lesson.week} · ${goalSpec.label}`
  const zpdLabel = meta.zpd === 'support' ? 'Mức Hỗ trợ' : meta.zpd === 'challenge' ? 'Mức Thử thách' : 'Chuẩn SGK'

  const baseColor = lineArt ? '#FFFFFF' : meta.paperBg || bgPreset.paperColor || th.paper
  const bgLayerStyle: React.CSSProperties = { opacity: lineArt ? 1 : meta.bgOpacity }
  if (!lineArt) {
    if (meta.bgImage) {
      bgLayerStyle.backgroundColor = baseColor
      bgLayerStyle.backgroundImage = `url("${meta.bgImage}")`
      bgLayerStyle.backgroundRepeat = meta.bgImageMode === 'tile' ? 'repeat' : 'no-repeat'
      bgLayerStyle.backgroundPosition = 'center'
      bgLayerStyle.backgroundSize = meta.bgImageMode === 'tile' ? '220px auto' : meta.bgImageMode
    } else if (meta.bgType === 'gradient') {
      bgLayerStyle.background = `linear-gradient(${meta.bgGradDir || '180deg'}, ${meta.bgGrad1}, ${meta.bgGrad2})`
    } else {
      bgLayerStyle.backgroundColor = baseColor
    }
  } else {
    bgLayerStyle.backgroundColor = '#FFFFFF'
  }

  const frameBorderColor = photocopy || lineArt ? '#111827' : meta.frameBorderColor || th.border
  const frameBorderStyle = page.hideBorder ? 'none' : bgPreset.borderStyle || th.borderStyle
  const frameBorderWidth = page.hideBorder ? 0 : photocopy ? 1.5 : bgPreset.borderWidth || meta.frameBorderWidth

  const allRects = [
    ...canvasItems.map((c) => ({ id: c.id, x: c.x, y: c.y, w: c.w, h: c.h })),
    ...(freeform
      ? blocks.filter((b) => b.box).map((b) => ({ id: b.id, x: b.box!.x, y: b.box!.y, w: b.box!.w, h: b.box!.h }))
      : []),
  ]

  const enrichedCtx: SheetContextValue = {
    ...ctx,
    show: Boolean(ctx.show || page.forceAnswer || page.isAnswerSheet),
    lineArt,
    hideStickersInBw: meta.hideStickersInBw,
    lineStyle: meta.lineStyle,
    zpd: meta.zpd,
    baseFontPt: meta.fontPt,
    zoom,
    moveMode,
    selectedId: selected?.pageId === page.id && selected.kind === 'block' ? selected.id : null,
    onSelect: (id, kind) => {
      onActivate()
      onSelect(id ? { id, kind, pageId: page.id } : null)
    },
  }

  const hiddenCount = blocks.filter((b) => b.hidden).length + canvasItems.filter((c) => c.hidden).length
  const restoreHidden = () => {
    blocks.forEach((b) => {
      if (b.hidden) ctx.ub(b.id, (x) => ({ ...x, hidden: false }))
    })
    canvasItems.forEach((c) => {
      if (c.hidden) onUpdateCanvasItem(page.id, c.id, (x) => ({ ...x, hidden: false }))
    })
  }

  const hPos = meta.headerPos || {}
  const setHPos = (k: string, pos: { x: number; y: number }) =>
    setMeta({ headerPos: { ...hPos, [k]: pos } }, `hp_${k}`)

  return (
    <div
      className={`page-wrapper mb-10 flex flex-col items-center ${printHidden ? 'print-skip print:hidden' : ''} ${
        isLastPrintPage ? 'print-last' : ''
      }`}
    >
      {/* Thanh điều khiển trang (ẩn khi Xem trước In & Xuất PDF/PNG) */}
      {!printPreview && (
        <div
          data-export-ignore="true"
          data-html2canvas-ignore="true"
          className={`no-print print:hidden mb-2 flex items-center justify-between gap-2 rounded-xl border px-3 py-1.5 text-xs backdrop-blur-sm transition-all ${
            isActive
              ? 'border-[#1E4E79]/35 bg-white/95 shadow-sm'
              : 'border-slate-200/80 bg-white/75 hover:bg-white'
          }`}
          style={{ width: land ? '297mm' : '210mm', fontSize: '12px' }}
          onMouseDown={onActivate}
        >
          <div className="flex items-center gap-2 font-semibold text-slate-700">
            <span className={`rounded-lg px-2 py-0.5 text-[11px] font-bold ${isActive ? 'bg-[#1E4E79] text-white' : 'bg-slate-700 text-white'}`}>
              Trang {pageIndex + 1}/{totalPages}
            </span>
            <Editable value={page.label} onCommit={(t) => onRenamePage(page.id, t)} className="font-bold text-slate-800" />
            {(page.forceAnswer || page.isAnswerSheet) && (
              <span className="rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                Trang Đáp án GV · Đồng bộ tự động
              </span>
            )}
            {hiddenCount > 0 && (
              <button
                type="button"
                onClick={restoreHidden}
                className="cursor-pointer rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700 hover:bg-indigo-100"
              >
                Đang ẩn {hiddenCount} mục · Hiện lại
              </button>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <div role="group" className="inline-flex h-7 items-center rounded-lg border border-slate-200 bg-slate-100/90 p-0.5">
              <button
                type="button"
                onClick={() => setOrientation('portrait')}
                className={`inline-flex h-full cursor-pointer items-center gap-1 rounded-md px-2 text-[11px] font-bold ${!land ? 'bg-white text-[#1E4E79] shadow-xs' : 'text-slate-500'}`}
              >
                Dọc
              </button>
              <button
                type="button"
                onClick={() => setOrientation('landscape')}
                className={`inline-flex h-full cursor-pointer items-center gap-1 rounded-md px-2 text-[11px] font-bold ${land ? 'bg-white text-[#1E4E79] shadow-xs' : 'text-slate-500'}`}
              >
                Ngang
              </button>
            </div>
            <button
              type="button"
              onClick={() => onTogglePageHeader(page.id)}
              className={`cursor-pointer rounded-lg border px-2 py-1 text-[11px] font-semibold ${
                page.showHeader
                  ? 'border-[#1E4E79]/30 bg-[#EFF6FF] text-[#1E4E79]'
                  : 'border-slate-200 bg-white text-slate-600'
              }`}
            >
              {page.showHeader ? 'Có đầu phiếu' : 'Ẩn đầu phiếu'}
            </button>
            <button type="button" disabled={pageIndex === 0} onClick={() => onMovePage(page.id, -1)} title="Lên trên" className="tbtn"><ArrowUp size={14} /></button>
            <button type="button" disabled={pageIndex === totalPages - 1} onClick={() => onMovePage(page.id, 1)} title="Xuống dưới" className="tbtn"><ArrowDown size={14} /></button>
            <button type="button" onClick={() => onDuplicatePage(page.id)} title="Nhân bản trang" className="tbtn"><Copy size={14} /></button>
            {totalPages > 1 && (
              <button type="button" onClick={() => onDeletePage(page.id)} title="Xóa trang" className="tbtn !text-rose-600 hover:!bg-rose-50"><Trash2 size={14} /></button>
            )}
          </div>
        </div>
      )}

      <SheetCtx.Provider value={enrichedCtx}>
        <div
          className={`a4-paper-shell transition-shadow ${
            !printPreview && isActive ? 'ring-2 ring-[#1E4E79]/30 ring-offset-2 ring-offset-[#F1F5F9]' : ''
          }`}
        >
          <div
            ref={bindRef}
            data-page-id={page.id}
            onMouseDown={() => {
              if (printPreview || wasJustTransforming()) return
              onActivate()
              onSelect(null)
            }}
            className={`sheet font-body ${printPreview ? 'export-clean' : ''} ${meta.bw ? 'bw' : ''} ${
              photocopy ? 'is-photocopy' : ''
            } ${lineArt ? 'is-lineart' : ''} ${freeform ? 'sheet-freeform' : ''} ${
              !meta.printKeepBg ? 'print-no-bg' : ''
            } ${meta.printEco ? 'print-eco' : ''}`}
            style={{
              width: land ? '297mm' : '210mm',
              minHeight: land ? '210mm' : '297mm',
              height: freeform ? (land ? '210mm' : '297mm') : 'auto',
              padding: `${meta.margin}mm`,
              fontSize: `${meta.fontPt}pt`,
              background: '#FFFFFF',
              ['--accent' as string]: photocopy ? '#000000' : th.primary,
              ['--secondary' as string]: photocopy ? '#000000' : th.secondary,
              ['--highlight' as string]: photocopy ? '#000000' : th.highlight,
              ['--soft' as string]: lineArt ? '#FFFFFF' : th.soft,
              ['--band' as string]: lineArt ? '#FFFFFF' : th.band,
              ['--goal-accent' as string]: photocopy ? '#000000' : lineArt ? '#111827' : goalSpec.accent,
              ['--goal-band' as string]: lineArt ? '#FFFFFF' : goalSpec.band,
              ['--goal-border' as string]: photocopy ? '#000000' : lineArt ? '#111827' : goalSpec.border,
              ['--goal-text' as string]: photocopy ? '#000000' : lineArt ? '#111827' : goalSpec.text,
            }}
          >
            {/* Layer 0: Màu giấy / Gradient / Ảnh nền */}
            <div className="bg-layer-color pointer-events-none absolute inset-0 z-0" style={bgLayerStyle} />

            {/* Layer 1: Họa tiết nền từ 8 mẫu A4 lớp 4 */}
            {!lineArt && Object.keys(bgPreset.patternCss).length > 0 && (
              <div
                className="bg-layer-pattern pointer-events-none absolute inset-0 z-0"
                style={{ ...bgPreset.patternCss, opacity: meta.patternOpacity }}
              />
            )}

            {/* Airmail top/bottom accent bar cho mẫu Thư điện tử / Giấy mời */}
            {!lineArt && bgPreset.cornerAccent === 'airmail' && (
              <>
                <div
                  className="pointer-events-none absolute inset-x-0 top-0 z-10 h-2"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(45deg, #1E4E79 0 12px, #FFFFFF 12px 20px, #E11D48 20px 32px, #FFFFFF 32px 40px)',
                  }}
                />
                <div
                  className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-2"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(45deg, #1E4E79 0 12px, #FFFFFF 12px 20px, #E11D48 20px 32px, #FFFFFF 32px 40px)',
                  }}
                />
              </>
            )}

            <div
              ref={frameRef}
              className="frame relative z-10"
              style={{
                borderColor: frameBorderColor,
                borderStyle: frameBorderStyle,
                borderWidth: `${frameBorderWidth}px`,
                borderRadius: bgPreset.borderRadius,
                background: 'transparent',
                minHeight: `calc(${land ? '210mm' : '297mm'} - ${meta.margin * 2}mm)`,
              }}
            >
              {bgPreset.innerLine && !page.hideBorder && (
                <div
                  className="pointer-events-none absolute inset-[4px] z-0 rounded-[inherit] border"
                  style={{ borderColor: frameBorderColor, opacity: 0.35 }}
                />
              )}

              {/* 4 Corner Grade 4 Stickers (ẩn khi in đen trắng nếu bật hideStickersInBw) */}
              {meta.showDeco && !(lineArt && meta.hideStickersInBw) &&
                CORNERS.map((pos, i) => (
                  <span key={i} className="deco pointer-events-none" style={pos}>
                    <StickerTV4 id={th.cornerStickers[i]} size={26} lineArt={lineArt} />
                  </span>
                ))}

              {/* ĐẦU PHIẾU CHUẨN THÔNG TƯ 27 (TUYỆT ĐỐI KHÔNG CÓ Ô CHẤM ĐIỂM SỐ) */}
              {page.showHeader && (
                <header
                  onMouseDown={(e) => {
                    e.stopPropagation()
                    onActivate()
                    onSelect({ id: 'header', kind: 'header', pageId: page.id })
                  }}
                  style={{
                    fontFamily: meta.headerStyle?.fontFamily || undefined,
                    fontSize: meta.headerStyle?.fontSize ? `${meta.headerStyle.fontSize}pt` : undefined,
                    color: meta.headerStyle?.color || undefined,
                  }}
                  className={`sel-item relative z-10 mb-1.5 rounded-xl ${
                    selected?.pageId === page.id && selected.kind === 'header' ? 'is-sel' : ''
                  }`}
                >
                  <div className="flex flex-col gap-0.5 text-[0.9em] font-semibold text-slate-700">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                      <Movable pos={hPos.school} onMove={(p) => setHPos('school', p)} zoom={zoom} moveMode={moveMode}>
                        <span>
                          <strong className="text-slate-900">Trường:</strong>{' '}
                          <Editable value={meta.school} onCommit={(school) => setMeta({ school })} placeholder="Tiểu học ……………………" />
                        </span>
                      </Movable>
                      <Movable pos={hPos.date} onMove={(p) => setHPos('date', p)} zoom={zoom} moveMode={moveMode}>
                        <span className="italic">
                          <Editable value={meta.date} onCommit={(date) => setMeta({ date })} placeholder="Thứ ……, ngày …… tháng …… năm 202…" />
                        </span>
                      </Movable>
                    </div>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                      <Movable pos={hPos.studentName} onMove={(p) => setHPos('studentName', p)} zoom={zoom} moveMode={moveMode}>
                        <span>
                          <strong className="text-slate-900">Họ và tên:</strong>{' '}
                          <Editable value={meta.studentName} onCommit={(studentName) => setMeta({ studentName })} placeholder="……………………………………………………" />
                        </span>
                      </Movable>
                      <Movable pos={hPos.className} onMove={(p) => setHPos('className', p)} zoom={zoom} moveMode={moveMode}>
                        <span>
                          <strong className="text-slate-900">Lớp:</strong>{' '}
                          <Editable value={meta.className} onCommit={(className) => setMeta({ className })} placeholder="4……" />
                        </span>
                      </Movable>
                    </div>
                  </div>

                  {/* Tiêu đề chính của phiếu */}
                  <div className="title-band mt-1.5">
                    <div className="mb-0.5 flex flex-wrap items-center justify-center gap-1.5">
                      <span className="goal-pill">
                        <span
                          className="inline-block h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: lineArt ? '#111827' : 'var(--goal-accent)' }}
                        />
                        {goalSpec.label}
                      </span>
                      <span className="zpd-pill rounded-full border border-slate-300 bg-white px-2 py-0 text-[0.7em] font-bold text-slate-700">
                        {zpdLabel}
                      </span>
                      <span className="text-[0.72em] font-bold uppercase tracking-wide text-slate-500">
                        Tập {lesson.vol} · Tuần {lesson.week} · {lesson.topicTitle}
                      </span>
                    </div>
                    <div
                      className="font-head text-[1.24em] font-extrabold leading-tight tracking-tight"
                      style={{ color: lineArt ? '#111827' : 'var(--accent)' }}
                    >
                      <Editable value={meta.title} onCommit={(title) => setMeta({ title })} />
                    </div>
                    <div className="text-[0.88em] font-bold text-slate-700">
                      <Editable value={subtitle} onCommit={(v) => setMeta({ subtitle: v })} />
                    </div>
                  </div>
                </header>
              )}

              {/* Nội dung các khối bài tập */}
              {!freeform ? (
                <div className="relative z-10 flex flex-1 flex-col gap-1.5">
                  <div className={land ? 'grid grid-cols-2 items-start gap-2.5' : 'flex flex-col gap-1.5'}>
                    {blocks.map((b, i) => {
                      const spanFull = land && (isFooterOrEvalBlock(b) || b.type === 'tv4_reading')
                      const exNo = Object.prototype.hasOwnProperty.call(blockNumberMap, b.id)
                        ? blockNumberMap[b.id]
                        : null
                      return (
                        <div key={b.id} className={spanFull ? 'col-span-2' : 'min-w-0'}>
                          <BlockShell b={b} index={i} exerciseNo={exNo} total={blocks.length} />
                        </div>
                      )
                    })}
                  </div>
                </div>
              ) : (
                <div className="relative z-10 flex-1">
                  {!printPreview && (
                    <div
                      data-export-ignore="true"
                      className="no-print print:hidden absolute right-2 top-0 rounded-full border border-[#1E4E79]/30 bg-[#EFF6FF] px-2.5 py-0.5 text-[10.5px] font-bold text-[#1E4E79]"
                    >
                      Chế độ Tự do: kéo, đổi cỡ 8 điểm, xoay &amp; căn lề thông minh
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Freeform blocks layer */}
            {freeform &&
              blocks.map((b, i) => {
                const box = b.box || { x: 46, y: 175 + i * 185, w: sheetW - 92, h: 160, rotate: 0, z: 12 + i, locked: false }
                const exNo = Object.prototype.hasOwnProperty.call(blockNumberMap, b.id) ? blockNumberMap[b.id] : null
                return (
                  <CanvasBox
                    key={b.id}
                    item={{ ...box, id: b.id, kind: 'block', style: b.style, autoHeight: true }}
                    selected={selected?.pageId === page.id && selected.id === b.id}
                    zoom={zoom}
                    sheetW={sheetW}
                    sheetH={sheetH}
                    otherRects={allRects.filter((r) => r.id !== b.id)}
                    onSelect={() => {
                      onActivate()
                      onSelect({ id: b.id, kind: 'block', pageId: page.id })
                    }}
                    onChange={(patch, key) => onUpdateBlockBox(page.id, b.id, patch, key)}
                    onGuides={setGuides}
                    onDelete={onDeleteSelected}
                    onDuplicate={onDuplicateSelected}
                    onLayer={onLayerSelected}
                    onToggleHide={(hid) => ctx.ub(b.id, (x) => ({ ...x, hidden: hid }))}
                    onUnlock={onToggleLock}
                  >
                    <BlockShell b={b} index={i} exerciseNo={exNo} total={blocks.length} freeform />
                  </CanvasBox>
                )
              })}

            {/* Freeform canvas items (Stickers, Text, Callout shapes, Images) */}
            {canvasItems.map((item) => (
              <CanvasBox
                key={item.id}
                item={item}
                selected={selected?.pageId === page.id && selected.id === item.id}
                zoom={zoom}
                sheetW={sheetW}
                sheetH={sheetH}
                otherRects={allRects.filter((r) => r.id !== item.id)}
                onSelect={() => {
                  onActivate()
                  onSelect({ id: item.id, kind: 'canvas', pageId: page.id })
                }}
                onChange={(patch, key) =>
                  onUpdateCanvasItem(page.id, item.id, (c) => ({ ...c, ...(patch as Partial<CanvasItem>) }), key)
                }
                onGuides={setGuides}
                onDelete={onDeleteSelected}
                onDuplicate={onDuplicateSelected}
                onLayer={onLayerSelected}
                onToggleHide={(hid) => onUpdateCanvasItem(page.id, item.id, (c) => ({ ...c, hidden: hid }))}
                onUnlock={onToggleLock}
              >
                <CanvasItemContent
                  item={item}
                  lineArt={lineArt}
                  hideStickersInBw={meta.hideStickersInBw}
                  onUpdate={(patch) => onUpdateCanvasItem(page.id, item.id, (c) => ({ ...c, ...patch }))}
                />
              </CanvasBox>
            ))}

            <AlignmentGuides guides={guides} />
          </div>
        </div>

        {/* Nút + Thêm bài tập mới đặt ngay dưới mép trang A4 (không cộng thừa vào chiều cao A4 297mm, luôn chèn phía trên Footer) */}
        {!freeform && !printPreview && !page.isAnswerSheet && (
          <AddBlockButton onAdd={(type) => onAdd(type, page.id)} />
        )}

        {/* Chốt chặn #4: Cảnh báo tràn trang A4 tách hẳn ngoài tờ giấy, tự động ẩn khi hết tràn */}
        {!freeform && !printPreview && isOver && (
          <div
            data-export-ignore="true"
            data-html2canvas-ignore="true"
            className="no-print print:hidden mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50/95 px-3.5 py-2 text-xs shadow-sm"
            style={{ width: land ? '297mm' : '210mm', fontSize: '12px' }}
          >
            <div className="flex items-center gap-2 font-bold text-rose-700">
              <span className="inline-block h-2 w-2 rounded-full bg-rose-500" />
              <span>
                Nội dung Trang {pageIndex + 1} đang vượt quá chiều cao khổ giấy A4 ({land ? '210 mm' : '297 mm'}).
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onFitOnePage}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#1E4E79] px-3 py-1 font-bold text-white hover:bg-[#173D5F]"
              >
                <Ruler size={12} /> Tự động co gọn vừa 1 trang
              </button>
              <button
                type="button"
                onClick={handlePushOverflow}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-rose-300 bg-white px-3 py-1 font-bold text-rose-700 hover:bg-rose-100"
              >
                Đẩy bài dư sang Trang {pageIndex + 2} <ArrowRight size={12} />
              </button>
            </div>
          </div>
        )}
      </SheetCtx.Provider>
    </div>
  )
}

export default SheetPreview
