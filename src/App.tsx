import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Contrast,
  Download,
  Eye,
  EyeOff,
  FileCheck2,
  FileDown,
  FileImage,
  FilePlus2,
  FolderUp,
  LayoutList,
  Loader2,
  Maximize2,
  Move,
  Printer,
  Redo2,
  RotateCcw,
  Ruler,
  Save,
  Shuffle,
  SlidersHorizontal,
  Undo2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import CanvaToolbar, { type SelectedToolbarObj } from './components/CanvaToolbar'
import { wasJustTransforming } from './components/CanvasLayer'
import ControlPanel from './components/ControlPanel'
import ErrorBoundary from './components/ErrorBoundary'
import SheetPreview from './components/SheetPreview'
import { lessonByNo, PEDAGOGICAL_CRITERIA_TV4 } from './data/curriculumTV4'
import { useSheetStore } from './hooks/useSheetStore'
import { exportPagesToPdf, exportPagesToPng } from './lib/exportEngine'
import { newBlockOfType } from './lib/generatorTV4'
import { uid } from './lib/id'
import { computeGlobalBlockNumbers, insertBlockBeforeFooter, isFooterOrEvalBlock } from './lib/numbering'
import { buildABVariantsTV4, buildThreeLevelZpdPagesTV4 } from './lib/variantsTV4'
import type {
  BlockType,
  CanvasItem,
  ElementStyle,
  Orientation,
  SelectionTarget,
  WorksheetBlock,
  WorksheetPage,
  WritingBlock,
} from './types/worksheet'

const moveArr = <T,>(arr: T[], from: number, to: number): T[] => {
  const next = [...arr]
  const [x] = next.splice(from, 1)
  next.splice(to, 0, x)
  return next
}

const DRAWER_MIN = 264
const DRAWER_MAX = 400
const DRAWER_DEFAULT = 282

export default function App() {
  const st = useSheetStore()
  const { sheet, commit, setMeta, setZpd, updatePage, updateBlock, updateCanvasItem } = st
  const pages = sheet.pages || []

  const [activePageId, setActivePageId] = useState<string>(() => pages[0]?.id || '')
  const [showTeacherAnswers, setShowTeacherAnswers] = useState(false)
  const [zoom, setZoom] = useState(0.78)
  const [overflowMap, setOverflowMap] = useState<Record<string, boolean>>({})
  const [fitting, setFitting] = useState(false)
  const [notice, setNotice] = useState<{ text: string; type: 'info' | 'ok' | 'error' } | null>(null)
  const [selected, setSelected] = useState<SelectionTarget | null>(null)
  const [optionsOpen, setOptionsOpen] = useState(false)
  const [exportOpen, setExportOpen] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [printPreview, setPrintPreview] = useState(false)
  const [exportPageIds, setExportPageIds] = useState<string[] | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(true)
  const [drawerWidth, setDrawerWidth] = useState(DRAWER_DEFAULT)
  const [isResizingDrawer, setIsResizingDrawer] = useState(false)

  const drawerWRef = useRef(drawerWidth)
  drawerWRef.current = drawerWidth
  const overRef = useRef(false)
  const dragId = useRef<string | null>(null)
  const scrollerRef = useRef<HTMLDivElement | null>(null)
  const pageRefs = useRef<Record<string, HTMLDivElement>>({})
  const optionsRef = useRef<HTMLDivElement | null>(null)
  const exportRef = useRef<HTMLDivElement | null>(null)
  const jsonInputRef = useRef<HTMLInputElement | null>(null)

  const activePage = pages.find((p) => p.id === activePageId) || pages[0]
  const land = sheet.meta.orientation === 'landscape'
  const freeform = sheet.meta.layoutMode === 'freeform'
  const photocopy = Boolean(sheet.meta.photocopy)

  const toast = useCallback((text: string, type: 'info' | 'ok' | 'error' = 'info') => {
    setNotice({ text, type })
  }, [])

  useEffect(() => {
    if (!notice) return
    const t = window.setTimeout(() => setNotice(null), 5000)
    return () => window.clearTimeout(t)
  }, [notice])

  useEffect(() => {
    if (!pages.some((p) => p.id === activePageId) && pages[0]) {
      setActivePageId(pages[0].id)
    }
  }, [pages, activePageId])

  useEffect(() => {
    if (!optionsOpen && !exportOpen) return
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node
      if (optionsOpen && optionsRef.current && !optionsRef.current.contains(target)) setOptionsOpen(false)
      if (exportOpen && exportRef.current && !exportRef.current.contains(target)) setExportOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [optionsOpen, exportOpen])

  const registerPageRef = useCallback((pid: string, el: HTMLDivElement | null) => {
    if (el) pageRefs.current[pid] = el
    else delete pageRefs.current[pid]
  }, [])

  const onOverflow = useCallback((pid: string, val: boolean) => {
    setOverflowMap((prev) => {
      if (prev[pid] === val) return prev
      const next = { ...prev, [pid]: val }
      overRef.current = Object.values(next).some(Boolean)
      return next
    })
  }, [])

  const fitWidth = useCallback(() => {
    const w = scrollerRef.current?.clientWidth || 840
    const targetW = land ? 1123 : 794
    setZoom(Math.max(0.5, Math.min(1.1, +((w - 56) / targetW).toFixed(2))))
  }, [land])

  useEffect(() => {
    fitWidth()
    const raf = requestAnimationFrame(fitWidth)
    return () => cancelAnimationFrame(raf)
  }, [fitWidth, drawerOpen])

  const startResizeDrawer = useCallback((e: React.PointerEvent) => {
    e.preventDefault()
    const startX = e.clientX
    const startW = drawerWRef.current
    setIsResizingDrawer(true)
    const onMove = (ev: PointerEvent) => {
      const nextW = Math.max(DRAWER_MIN, Math.min(DRAWER_MAX, Math.round(startW + (ev.clientX - startX))))
      drawerWRef.current = nextW
      setDrawerWidth(nextW)
    }
    const onUp = () => {
      setIsResizingDrawer(false)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
  }, [])

  // Tự động co gọn vừa 1 trang A4
  useEffect(() => {
    if (!fitting) return
    const t = window.setTimeout(() => {
      if (!overRef.current) {
        setFitting(false)
        toast('Đã tự động co gọn vừa khít 1 trang A4!', 'ok')
        return
      }
      if (sheet.meta.margin > 5) setMeta({ margin: sheet.meta.margin - 1 }, 'fit')
      else if (sheet.meta.fontPt > 10) setMeta({ fontPt: +(sheet.meta.fontPt - 0.5).toFixed(1) }, 'fit')
      else {
        setFitting(false)
        toast('Đã đạt ngưỡng cỡ chữ tối thiểu 10pt. Hãy bấm “Đẩy bài dư sang Trang tiếp theo”.', 'info')
      }
    }, 65)
    return () => window.clearTimeout(t)
  }, [fitting, sheet.meta.margin, sheet.meta.fontPt, setMeta, toast])

  const handleFitOnePage = useCallback(() => {
    if (!freeform) {
      setFitting(true)
      return
    }
    toast('Chế độ Tự do: kéo thu gọn trực tiếp các khung bài tập trên trang.', 'info')
  }, [freeform, toast])

  const setOrientation = useCallback(
    (nextOri: Orientation) => {
      if (nextOri === sheet.meta.orientation) return
      setMeta({ orientation: nextOri })
    },
    [sheet.meta.orientation, setMeta],
  )

  const toggleLayoutMode = () => {
    if (!freeform) {
      commit((s) => ({
        ...s,
        meta: { ...s.meta, layoutMode: 'freeform' },
        pages: s.pages.map((pg) => {
          const sheetEl = pageRefs.current[pg.id]
          const sRect = sheetEl?.getBoundingClientRect()
          return {
            ...pg,
            blocks: pg.blocks.map((b, i) => {
              if (b.box) return b
              const el = sheetEl?.querySelector<HTMLElement>(`[data-block-id="${b.id}"]`)
              if (el && sRect) {
                const r = el.getBoundingClientRect()
                return {
                  ...b,
                  box: {
                    x: Math.round((r.left - sRect.left) / zoom),
                    y: Math.round((r.top - sRect.top) / zoom),
                    w: Math.round(r.width / zoom),
                    h: Math.round(r.height / zoom),
                    rotate: 0,
                    z: 12 + i,
                    locked: false,
                  },
                }
              }
              return {
                ...b,
                box: { x: 46, y: 175 + i * 180, w: (land ? 1123 : 794) - 92, h: 150, rotate: 0, z: 12 + i, locked: false },
              }
            }),
          }
        }),
      }))
      toast('Đã bật chế độ Tự do: kéo, đổi cỡ 8 điểm, xoay & căn lề thông minh.', 'ok')
    } else {
      setMeta({ layoutMode: 'auto' })
      toast('Đã chuyển về chế độ Xếp gọn tự động (chống đè chữ).', 'info')
    }
  }

  // Chốt chặn #3: luôn chèn bài tập mới phía trên Footer Thông tư 27
  const onAdd = useCallback(
    (type: BlockType, targetPid?: string) => {
      const pid = targetPid || activePage?.id
      if (!pid) return
      const nb = newBlockOfType(type, sheet.meta)
      if (sheet.meta.layoutMode === 'freeform') {
        nb.box = { x: 48, y: 210, w: (land ? 1123 : 794) - 96, h: 165, rotate: 0, z: 30, locked: false }
      }
      updatePage(pid, (p) => ({ ...p, blocks: insertBlockBeforeFooter(p.blocks, nb) }))
      setSelected({ id: nb.id, kind: 'block', pageId: pid })
    },
    [activePage?.id, sheet.meta, land, updatePage],
  )

  const onAddCanvas = useCallback(
    (spec: Partial<CanvasItem> & { kind: CanvasItem['kind'] }) => {
      const pid = activePage?.id
      if (!pid) return
      const item: CanvasItem = {
        id: uid('ci'),
        x: Math.round((land ? 1123 : 794) / 2 - (spec.w || 140) / 2),
        y: 250,
        w: spec.w || 140,
        h: spec.h || 70,
        rotate: 0,
        z: 30 + (activePage?.canvasItems?.length || 0),
        locked: false,
        style: spec.style || {},
        ...spec,
      }
      updatePage(pid, (p) => ({ ...p, canvasItems: [...p.canvasItems, item] }))
      setSelected({ id: item.id, kind: 'canvas', pageId: pid })
    },
    [activePage, land, updatePage],
  )

  const onUpdateBlockBox = useCallback(
    (pid: string, id: string, patch: Record<string, unknown>, key?: string) => {
      const { style: nextStyle, ...boxPatch } = patch
      updateBlock(
        pid,
        id,
        (b) => ({
          ...b,
          box: { ...(b.box || { x: 46, y: 180, w: 690, h: 150, rotate: 0, z: 12 }), ...(boxPatch as Record<string, number | boolean>) },
          ...(nextStyle ? { style: { ...(b.style || {}), ...(nextStyle as ElementStyle) } } : {}),
        }),
        key,
      )
    },
    [updateBlock],
  )

  // Tổng hợp động Trang Đáp án GV đồng bộ 100% với các trang học sinh
  const resolvedPages = useMemo<WorksheetPage[]>(() => {
    const studentPages = pages.filter((p) => !p.forceAnswer && !p.isAnswerSheet)
    const derivedBlocks: WorksheetBlock[] = studentPages.flatMap((sp) =>
      sp.blocks
        .filter((b) => !isFooterOrEvalBlock(b) && !b.hidden)
        .map((b) => ({
          ...b,
          id: `ans_${sp.id}_${b.id}`,
          _srcPageId: sp.id,
          _srcBlockId: b.id,
        })),
    )
    return pages.map((pg) =>
      pg.forceAnswer || pg.isAnswerSheet ? { ...pg, isAnswerSheet: true, blocks: derivedBlocks } : pg,
    )
  }, [pages])

  // Chốt chặn #2: Single Source of Truth đánh số Bài 1, Bài 2, Bài 3, Bài 4 liên tục xuyên trang
  const blockNumberMap = useMemo(() => computeGlobalBlockNumbers(resolvedPages), [resolvedPages])

  const selectedObj = useMemo<SelectedToolbarObj | null>(() => {
    if (!selected) return null
    const pg = resolvedPages.find((p) => p.id === selected.pageId)
    if (!pg) return null
    if (selected.kind === 'header') {
      return { id: 'header', kind: 'text', isHeader: true, style: sheet.meta.headerStyle || {}, locked: false, pageId: pg.id }
    }
    if (selected.kind === 'block') {
      const b = pg.blocks.find((x) => x.id === selected.id)
      if (!b) return null
      return {
        id: b.id,
        kind: 'block',
        style: b.style || {},
        locked: Boolean(b.box?.locked),
        pageId: b._srcPageId || pg.id,
        targetId: b._srcBlockId || b.id,
      }
    }
    if (selected.kind === 'canvas') {
      const c = pg.canvasItems.find((x) => x.id === selected.id)
      if (!c) return null
      return { id: c.id, kind: c.kind, style: c.style || {}, locked: Boolean(c.locked), pageId: pg.id }
    }
    return null
  }, [selected, resolvedPages, sheet.meta.headerStyle])

  const handleToolbarStyle = (patch: Partial<ElementStyle>) => {
    if (!selectedObj) return
    if (selectedObj.isHeader) {
      setMeta({ headerStyle: { ...(sheet.meta.headerStyle || {}), ...patch } }, 'header-style')
    } else if (selectedObj.kind === 'block') {
      updateBlock(selectedObj.pageId, selectedObj.targetId || selectedObj.id, (b) => ({
        ...b,
        style: { ...(b.style || {}), ...patch },
      }), 'style')
    } else {
      updateCanvasItem(selectedObj.pageId, selectedObj.id, (c) => ({
        ...c,
        style: { ...(c.style || {}), ...patch },
      }), 'style')
    }
  }

  const handleToolbarLayer = (delta: number) => {
    if (!selectedObj || selectedObj.isHeader) return
    if (selectedObj.kind === 'block') {
      const pg = pages.find((p) => p.id === selectedObj.pageId)
      const blk = pg?.blocks.find((x) => x.id === (selectedObj.targetId || selectedObj.id))
      onUpdateBlockBox(selectedObj.pageId, selectedObj.targetId || selectedObj.id, { z: Math.max(1, (blk?.box?.z ?? 15) + delta) })
    } else {
      updateCanvasItem(selectedObj.pageId, selectedObj.id, (c) => ({ ...c, z: Math.max(1, (c.z ?? 20) + delta) }))
    }
  }

  const handleDuplicateSelected = useCallback(() => {
    if (!selectedObj || selectedObj.isHeader) return
    const pg = pages.find((p) => p.id === selectedObj.pageId)
    if (!pg) return
    if (selectedObj.kind === 'block') {
      const tid = selectedObj.targetId || selectedObj.id
      const idx = pg.blocks.findIndex((b) => b.id === tid)
      if (idx < 0) return
      const copy = JSON.parse(JSON.stringify(pg.blocks[idx])) as WorksheetBlock
      copy.id = uid('blk')
      if (copy.box) {
        copy.box.x += 18
        copy.box.y += 18
      }
      updatePage(pg.id, (p) => ({ ...p, blocks: [...p.blocks.slice(0, idx + 1), copy, ...p.blocks.slice(idx + 1)] }))
      setSelected({ id: copy.id, kind: 'block', pageId: pg.id })
    } else {
      const orig = pg.canvasItems.find((c) => c.id === selectedObj.id)
      if (!orig) return
      const copy: CanvasItem = { ...JSON.parse(JSON.stringify(orig)), id: uid('ci'), x: orig.x + 18, y: orig.y + 18 }
      updatePage(pg.id, (p) => ({ ...p, canvasItems: [...p.canvasItems, copy] }))
      setSelected({ id: copy.id, kind: 'canvas', pageId: pg.id })
    }
  }, [selectedObj, pages, updatePage])

  const handleDeleteSelected = useCallback(() => {
    if (!selectedObj) return
    if (selectedObj.isHeader) {
      updatePage(selectedObj.pageId, (p) => ({ ...p, showHeader: false }))
      setSelected(null)
      return
    }
    if (selectedObj.locked) {
      toast('Thành phần đang bị khóa vị trí. Hãy mở khóa trước khi xóa.', 'info')
      return
    }
    if (selectedObj.kind === 'block') {
      const tid = selectedObj.targetId || selectedObj.id
      updatePage(selectedObj.pageId, (p) => ({ ...p, blocks: p.blocks.filter((b) => b.id !== tid) }))
    } else {
      updatePage(selectedObj.pageId, (p) => ({ ...p, canvasItems: p.canvasItems.filter((c) => c.id !== selectedObj.id) }))
    }
    setSelected(null)
  }, [selectedObj, updatePage, toast])

  const handleToggleLock = useCallback(() => {
    if (!selectedObj || selectedObj.isHeader) return
    if (selectedObj.kind === 'block') {
      onUpdateBlockBox(selectedObj.pageId, selectedObj.targetId || selectedObj.id, { locked: !selectedObj.locked })
    } else {
      updateCanvasItem(selectedObj.pageId, selectedObj.id, (c) => ({ ...c, locked: !c.locked }))
    }
  }, [selectedObj, onUpdateBlockBox, updateCanvasItem])

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (target && (/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) || target.isContentEditable)) return
      const mod = e.ctrlKey || e.metaKey
      if (mod && e.key.toLowerCase() === 'z') {
        e.preventDefault()
        if (e.shiftKey) st.redo()
        else st.undo()
      } else if (mod && e.key.toLowerCase() === 'y') {
        e.preventDefault()
        st.redo()
      } else if (mod && e.key.toLowerCase() === 'd' && selectedObj) {
        e.preventDefault()
        handleDuplicateSelected()
      } else if (e.key === 'Escape') {
        setSelected(null)
        setOptionsOpen(false)
        setExportOpen(false)
        setPrintPreview(false)
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && selectedObj) {
        e.preventDefault()
        handleDeleteSelected()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [st, selectedObj, handleDuplicateSelected, handleDeleteSelected])

  const selectedExportPages = useMemo(() => {
    if (!exportPageIds) return resolvedPages
    const valid = resolvedPages.filter((p) => exportPageIds.includes(p.id))
    return valid.length ? valid : resolvedPages
  }, [exportPageIds, resolvedPages])

  const selectedExportIdSet = useMemo(() => new Set(selectedExportPages.map((p) => p.id)), [selectedExportPages])
  const lastPrintPageId = selectedExportPages[selectedExportPages.length - 1]?.id

  const toggleExportPage = (pid: string) => {
    setExportPageIds((prev) => {
      const cur = prev ? resolvedPages.filter((p) => prev.includes(p.id)).map((p) => p.id) : resolvedPages.map((p) => p.id)
      if (cur.includes(pid)) {
        return cur.length <= 1 ? cur : cur.filter((id) => id !== pid)
      }
      const next = resolvedPages.filter((p) => cur.includes(p.id) || p.id === pid).map((p) => p.id)
      return next.length === resolvedPages.length ? null : next
    })
  }

  const handleBrowserPrint = useCallback(() => {
    setExportOpen(false)
    setSelected(null)
    requestAnimationFrame(() => window.print())
  }, [])

  const handleExportPdf = async () => {
    setExportOpen(false)
    setSelected(null)
    setExporting(true)
    try {
      await new Promise((r) => setTimeout(r, 80))
      const items = selectedExportPages
        .map((p) => ({ el: pageRefs.current[p.id], pageNo: resolvedPages.findIndex((x) => x.id === p.id) + 1 }))
        .filter((x): x is { el: HTMLDivElement; pageNo: number } => Boolean(x.el))
      await exportPagesToPdf(items, sheet.meta.lessonNo, sheet.meta.orientation)
      toast(`Đã xuất file PDF chuẩn A4 (${items.length} trang)!`, 'ok')
    } catch (err) {
      toast(`Lỗi xuất PDF: ${(err as Error).message}`, 'error')
    } finally {
      setExporting(false)
    }
  }

  const handleExportPng = async () => {
    setExportOpen(false)
    setSelected(null)
    setExporting(true)
    try {
      await new Promise((r) => setTimeout(r, 80))
      const items = selectedExportPages
        .map((p) => ({ el: pageRefs.current[p.id], pageNo: resolvedPages.findIndex((x) => x.id === p.id) + 1 }))
        .filter((x): x is { el: HTMLDivElement; pageNo: number } => Boolean(x.el))
      await exportPagesToPng(items, sheet.meta.lessonNo)
      toast(`Đã xuất ${items.length} ảnh PNG độ phân giải 3x siêu nét!`, 'ok')
    } catch (err) {
      toast(`Lỗi xuất ảnh PNG: ${(err as Error).message}`, 'error')
    } finally {
      setExporting(false)
    }
  }

  const handleSaveJson = () => {
    setExportOpen(false)
    const payload = {
      app: 'phieu-tieng-viet-4-kntt',
      version: 1,
      exportedAt: new Date().toISOString(),
      sheet,
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `phieu-tieng-viet-4-bai-${sheet.meta.lessonNo}.json`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    toast('Đã tải xuống file dự án (.json)!', 'ok')
  }

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'))
        const rawSheet = parsed?.sheet || parsed
        if (!rawSheet || !Array.isArray(rawSheet.pages)) throw new Error('File JSON không đúng cấu trúc dự án.')
        st.importSheet(rawSheet)
        setSelected(null)
        setExportOpen(false)
        toast(`Đã mở dự án "${file.name}" thành công!`, 'ok')
      } catch (err) {
        toast(`Không thể mở file: ${(err as Error).message}`, 'error')
      }
    }
    reader.readAsText(file, 'utf-8')
  }

  const makePageCtx = (pg: WorksheetPage) => {
    const resolveTarget = (bid: string) => {
      const found = pg.blocks.find((b) => b.id === bid)
      if (found?._srcPageId && found._srcBlockId) {
        return { targetPid: found._srcPageId, targetBid: found._srcBlockId }
      }
      return { targetPid: pg.id, targetBid: bid }
    }
    return {
      show: showTeacherAnswers,
      dragId,
      ub: (bid: string, fn: (b: WorksheetBlock) => WorksheetBlock, key?: string) => {
        const { targetPid, targetBid } = resolveTarget(bid)
        updateBlock(targetPid, targetBid, fn, key)
      },
      move: (bid: string, delta: number) => {
        const { targetPid, targetBid } = resolveTarget(bid)
        updatePage(targetPid, (p) => {
          const i = p.blocks.findIndex((b) => b.id === targetBid)
          const j = i + delta
          return j < 0 || j >= p.blocks.length ? p : { ...p, blocks: moveArr(p.blocks, i, j) }
        })
      },
      reorder: (fromId: string, toId: string) => {
        const { targetPid, targetBid: fromBid } = resolveTarget(fromId)
        const { targetBid: toBid } = resolveTarget(toId)
        updatePage(targetPid, (p) => {
          const i = p.blocks.findIndex((b) => b.id === fromBid)
          const j = p.blocks.findIndex((b) => b.id === toBid)
          return i < 0 || j < 0 || i === j ? p : { ...p, blocks: moveArr(p.blocks, i, j) }
        })
      },
      dup: (bid: string) => {
        const { targetPid, targetBid } = resolveTarget(bid)
        updatePage(targetPid, (p) => {
          const i = p.blocks.findIndex((b) => b.id === targetBid)
          if (i < 0) return p
          const c = { ...(JSON.parse(JSON.stringify(p.blocks[i])) as WorksheetBlock), id: uid('blk') }
          return { ...p, blocks: [...p.blocks.slice(0, i + 1), c, ...p.blocks.slice(i + 1)] }
        })
      },
      del: (bid: string) => {
        const { targetPid, targetBid } = resolveTarget(bid)
        updatePage(targetPid, (p) => ({ ...p, blocks: p.blocks.filter((b) => b.id !== targetBid) }))
        setSelected((s) => (s?.id === bid || s?.id === targetBid ? null : s))
      },
    }
  }

  const writingBlocks = (activePage?.blocks || []).filter((b): b is WritingBlock => b.type === 'tv4_writing')
  const globalLines = {
    value: writingBlocks[0]?.lines ?? 6,
    set: (v: number) =>
      commit(
        (s) => ({
          ...s,
          pages: s.pages.map((p) => ({
            ...p,
            blocks: p.blocks.map((b) => (b.type === 'tv4_writing' ? { ...b, lines: v } : b)),
          })),
        }),
        'gl',
      ),
  }

  const passedChecksCount = (sheet.meta.pedagogicalChecks || []).filter(Boolean).length

  return (
    <div className="app-shell flex h-full w-full max-w-[100vw] flex-col overflow-x-hidden lg:flex-row">
      <style>{`
        @page { size: A4 ${land ? 'landscape' : 'portrait'}; margin: 0 !important; }
        @media print {
          html, body, #root, .app-shell, main, .preview-scroll, .studio-canvas, .zoom-wrap, .a4-paper-shell, .page-wrapper {
            width: ${land ? '297mm' : '210mm'} !important;
            max-width: ${land ? '297mm' : '210mm'} !important;
          }
        }
      `}</style>

      {/* Left Rail + Resizable Sidebar */}
      <aside
        data-export-ignore="true"
        data-html2canvas-ignore="true"
        className="no-print print:hidden relative z-30 flex-none border-r border-slate-200 bg-white lg:h-full"
        aria-label="Thanh công cụ thiết kế"
      >
        <ErrorBoundary zone="Thanh bên trái" compact>
          <ControlPanel
            sheet={sheet}
            setMeta={setMeta}
            setZpd={setZpd}
            setOrientation={setOrientation}
            selectLesson={st.selectLesson}
            onAdd={onAdd}
            onAddCanvas={onAddCanvas}
            globalLines={globalLines}
            tpl={{
              list: st.templates,
              save: st.saveTemplate,
              rename: st.renameTemplate,
              load: st.loadTemplate,
              remove: st.deleteTemplate,
            }}
            onExportPdf={handleExportPdf}
            onExportPng={handleExportPng}
            exporting={exporting}
            drawerOpen={drawerOpen}
            drawerWidth={drawerWidth}
            isResizing={isResizingDrawer}
            onToggleDrawer={() => setDrawerOpen((o) => !o)}
            onOpenDrawer={() => setDrawerOpen(true)}
          />
        </ErrorBoundary>

        {drawerOpen && (
          <div
            role="separator"
            aria-orientation="vertical"
            onPointerDown={startResizeDrawer}
            className={`hidden lg:block absolute bottom-0 right-0 top-0 z-30 w-1 cursor-col-resize ${
              isResizingDrawer ? 'bg-[#1E4E79]' : 'bg-transparent hover:bg-[#1E4E79]/40'
            }`}
          />
        )}

        <button
          type="button"
          onClick={() => setDrawerOpen((o) => !o)}
          title={drawerOpen ? 'Thu gọn bảng điều khiển' : 'Mở bảng điều khiển'}
          className="hidden lg:flex absolute -right-[16px] top-1/2 z-40 h-11 w-[16px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-r-lg border border-l-0 border-slate-200 bg-white text-slate-400 shadow-sm hover:bg-[#EFF6FF] hover:text-[#1E4E79]"
        >
          {drawerOpen ? <ChevronLeft size={13} /> : <ChevronRight size={13} />}
        </button>
      </aside>

      {/* Main Studio Area */}
      <main className={`relative flex min-h-0 min-w-0 flex-1 flex-col ${land ? 'land' : ''}`}>
        {/* Top Header — Chốt chặn #1: co giãn gọn gàng, tuyệt đối không tràn ngang ở 1280×800 */}
        <header
          data-export-ignore="true"
          data-html2canvas-ignore="true"
          className="app-toolbar no-print print:hidden relative z-50 flex h-[52px] min-w-0 flex-none flex-nowrap items-center justify-between gap-1 border-b border-slate-200/90 bg-white/95 px-2 backdrop-blur-md"
        >
          {/* Cụm 1: Undo/Redo + Tùy chọn phiếu (tích hợp Bảng kiểm Sư phạm 5 tiêu chí) */}
          <div className="flex min-w-0 flex-none items-center gap-1">
            <div role="group" aria-label="Hoàn tác và Làm lại" className="inline-flex h-8 items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5">
              <button
                type="button"
                onClick={st.undo}
                disabled={!st.canUndo}
                title="Hoàn tác (Ctrl+Z)"
                aria-label="Hoàn tác"
                className="inline-flex h-full w-6.5 cursor-pointer items-center justify-center rounded-lg text-slate-700 hover:bg-white hover:text-[#1E4E79] disabled:opacity-35"
              >
                <Undo2 size={14} />
              </button>
              <button
                type="button"
                onClick={st.redo}
                disabled={!st.canRedo}
                title="Làm lại (Ctrl+Y)"
                aria-label="Làm lại"
                className="inline-flex h-full w-6.5 cursor-pointer items-center justify-center rounded-lg text-slate-700 hover:bg-white hover:text-[#1E4E79] disabled:opacity-35"
              >
                <Redo2 size={14} />
              </button>
            </div>

            <div ref={optionsRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setOptionsOpen((o) => !o)
                  setExportOpen(false)
                }}
                className={`inline-flex h-8 cursor-pointer items-center gap-1 whitespace-nowrap rounded-xl border px-1.5 xl:px-2 text-[11px] font-bold transition-colors ${
                  optionsOpen
                    ? 'border-[#1E4E79] bg-[#EFF6FF] text-[#1E4E79]'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                }`}
                title="Tùy chọn phiếu & Bảng kiểm Sư phạm 5 tiêu chí trước khi in"
              >
                <SlidersHorizontal size={13} />
                <span>Tùy chọn phiếu</span>
                <span className="rounded-full bg-emerald-100 px-1 text-[9.5px] font-extrabold text-emerald-800">
                  {passedChecksCount}/5
                </span>
                <ChevronDown size={11} />
              </button>

              {optionsOpen && (
                <div className="absolute left-0 top-full z-50 mt-2 w-[360px] rounded-2xl border border-slate-200 bg-white p-3 shadow-2xl shadow-slate-900/15">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-xs font-extrabold text-[#1E4E79]">
                      <ClipboardCheck size={15} /> Bảng kiểm Sư phạm 5 tiêu chí trước khi in
                    </span>
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                      {passedChecksCount}/5 đạt
                    </span>
                  </div>

                  <div className="mb-3 space-y-1.5 border-b border-slate-100 pb-3">
                    {PEDAGOGICAL_CRITERIA_TV4.map((crit, idx) => {
                      const checked = Boolean(sheet.meta.pedagogicalChecks?.[idx])
                      return (
                        <label
                          key={crit.id}
                          className="flex cursor-pointer items-start gap-2 rounded-xl border border-slate-100 bg-slate-50/70 p-2 hover:bg-[#F0F7FB]"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) => {
                              const next = [...(sheet.meta.pedagogicalChecks || [true, true, true, true, true])]
                              next[idx] = e.target.checked
                              setMeta({ pedagogicalChecks: next })
                            }}
                            className="mt-0.5 h-4 w-4 flex-none accent-[#0F766E]"
                          />
                          <div className="min-w-0">
                            <div className="text-[11px] font-bold leading-snug text-slate-800">{crit.title}</div>
                            <div className="text-[10px] leading-snug text-slate-500">{crit.detail}</div>
                          </div>
                        </label>
                      )
                    })}
                  </div>

                  <div className="space-y-1">
                    <button
                      type="button"
                      onClick={() => {
                        setOptionsOpen(false)
                        st.freshSeed()
                        const l = lessonByNo(sheet.meta.lessonNo)
                        toast(`Đã đổi mẫu câu hỏi mới cho ${l.bookLabel}: ${l.title}!`, 'ok')
                      }}
                      className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-bold text-slate-800 hover:bg-[#EFF6FF]"
                    >
                      <Shuffle size={14} className="text-[#1E4E79]" /> Đổi mẫu câu hỏi / Trộn bài
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOptionsOpen(false)
                        st.restore()
                        toast('Đã khôi phục phiếu về bản chuẩn SGK Tiếng Việt 4.', 'info')
                      }}
                      className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <RotateCcw size={14} className="text-slate-500" /> Khôi phục bản gốc SGK TV4
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOptionsOpen(false)
                        const ab = buildABVariantsTV4(sheet)
                        commit((s) => ({ ...s, pages: ab }))
                        setActivePageId(ab[0].id)
                        toast('Đã tạo bộ Mã đề A & Mã đề B (2 trang A4)!', 'ok')
                      }}
                      className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-2.5 py-1.5 text-left text-xs font-bold text-[#1E4E79] hover:bg-[#EFF6FF]"
                    >
                      <span className="rounded bg-[#EFF6FF] px-1.5 py-0.5 text-[10px] font-extrabold">A/B</span>
                      Tạo bộ Phiếu Mã đề A &amp; B (2 trang)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOptionsOpen(false)
                        const z3 = buildThreeLevelZpdPagesTV4(sheet)
                        commit((s) => ({ ...s, pages: z3 }))
                        setActivePageId(z3[0].id)
                        toast('Đã tạo bộ 3 trang phân hóa ZPD: Hỗ trợ · Chuẩn · Thử thách!', 'ok')
                      }}
                      className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-2.5 py-1.5 text-left text-xs font-bold text-[#0F766E] hover:bg-[#F0FDFA]"
                    >
                      <span className="rounded bg-[#F0FDFA] px-1.5 py-0.5 text-[10px] font-extrabold">ZPD</span>
                      Xuất 3 trang phân hóa Hỗ trợ / Chuẩn / Thử thách
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Cụm 2: A4 Dọc/Ngang + Xếp gọn/Tự do */}
          <div className="flex flex-none items-center gap-1">
            <div role="group" aria-label="Khổ giấy A4" className="inline-flex h-8 items-center rounded-xl border border-slate-200 bg-slate-100/80 p-0.5">
              <button
                type="button"
                onClick={() => setOrientation('portrait')}
                className={`inline-flex h-full cursor-pointer items-center gap-0.5 whitespace-nowrap rounded-lg px-1.5 xl:px-2 text-[11px] font-bold ${
                  !land ? 'bg-white text-[#1E4E79] shadow-xs' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <span className="hidden min-[1400px]:inline">A4 </span>Dọc
              </button>
              <button
                type="button"
                onClick={() => setOrientation('landscape')}
                className={`inline-flex h-full cursor-pointer items-center gap-0.5 whitespace-nowrap rounded-lg px-1.5 xl:px-2 text-[11px] font-bold ${
                  land ? 'bg-white text-[#1E4E79] shadow-xs' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                Ngang
              </button>
            </div>

            <div role="group" aria-label="Chế độ bố cục" className="inline-flex h-8 items-center rounded-xl border border-slate-200 bg-slate-100/80 p-0.5">
              <button
                type="button"
                onClick={() => { if (freeform) toggleLayoutMode() }}
                className={`inline-flex h-full cursor-pointer items-center gap-1 whitespace-nowrap rounded-lg px-1.5 xl:px-2 text-[11px] font-bold ${
                  !freeform ? 'bg-white text-[#1E4E79] shadow-xs' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <LayoutList size={12} /> Xếp gọn
              </button>
              <button
                type="button"
                onClick={() => { if (!freeform) toggleLayoutMode() }}
                className={`inline-flex h-full cursor-pointer items-center gap-1 whitespace-nowrap rounded-lg px-1.5 xl:px-2 text-[11px] font-bold ${
                  freeform ? 'bg-[#1E4E79] text-white shadow-xs' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <Move size={12} /> Tự do
              </button>
            </div>
          </div>

          {/* Cụm 3: Đáp án GV + In Đen Trắng + Xem trước In + Xuất & Chia sẻ */}
          <div className="flex flex-none items-center gap-1">
            <button
              type="button"
              onClick={() => setShowTeacherAnswers((v) => !v)}
              aria-pressed={showTeacherAnswers}
              title="Bật/tắt Đáp án Giáo viên"
              className={`inline-flex h-8 cursor-pointer items-center gap-1 whitespace-nowrap rounded-xl border px-1.5 xl:px-2 text-[11px] font-bold transition-colors ${
                showTeacherAnswers
                  ? 'border-rose-300 bg-rose-50 text-rose-700'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {showTeacherAnswers ? <Eye size={13} className="text-rose-600" /> : <EyeOff size={13} className="text-slate-400" />}
              <span>Đáp án GV</span>
            </button>

            <button
              type="button"
              onClick={() => setMeta({ photocopy: !photocopy })}
              aria-pressed={photocopy}
              title="Chế độ In Đen Trắng tiết kiệm mực, tương phản cao ≥ 4.5:1"
              className={`inline-flex h-8 cursor-pointer items-center gap-1 whitespace-nowrap rounded-xl border px-1.5 xl:px-2 text-[11px] font-bold transition-colors ${
                photocopy
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Contrast size={13} />
              <span>In Đen Trắng</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSelected(null)
                setPrintPreview((v) => !v)
              }}
              aria-pressed={printPreview}
              title="Xem trước In (ẩn toàn bộ thanh công cụ và nút UI)"
              className={`inline-flex h-8 cursor-pointer items-center gap-1 whitespace-nowrap rounded-xl border px-1.5 xl:px-2 text-[11px] font-bold transition-colors ${
                printPreview
                  ? 'border-[#0F766E] bg-[#F0FDFA] text-[#0F766E]'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <FileCheck2 size={13} />
              <span className="hidden min-[1420px]:inline">{printPreview ? 'Thoát in' : 'Xem trước In'}</span>
            </button>

            <input ref={jsonInputRef} type="file" accept=".json,application/json" onChange={handleImportJson} className="hidden" />

            <div ref={exportRef} className="relative">
              <button
                type="button"
                disabled={exporting}
                onClick={() => {
                  setExportOpen((o) => !o)
                  setOptionsOpen(false)
                }}
                className="inline-flex h-8 cursor-pointer items-center gap-1 whitespace-nowrap rounded-xl bg-[#1E4E79] px-2 text-[11px] font-bold text-white shadow-xs hover:bg-[#173D5F] disabled:opacity-50"
              >
                {exporting ? <Loader2 size={13} className="animate-spin" /> : <Download size={13} />}
                <span>Xuất &amp; Chia sẻ</span>
                <ChevronDown size={11} />
              </button>

              {exportOpen && (
                <div className="absolute right-0 top-full z-50 mt-2 w-80 rounded-2xl border border-slate-200 bg-white p-3 shadow-2xl shadow-slate-900/15">
                  <div className="mb-2.5 border-b border-slate-100 pb-2.5">
                    <div className="mb-1.5 flex items-center justify-between">
                      <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400">Chọn trang xuất</span>
                      <span className="rounded-full bg-[#EFF6FF] px-2 py-0.5 text-[10px] font-bold text-[#1E4E79]">
                        {selectedExportPages.length}/{resolvedPages.length} trang
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      <button
                        type="button"
                        onClick={() => setExportPageIds(null)}
                        className={`inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg border px-2 text-[11px] font-bold ${
                          selectedExportPages.length === resolvedPages.length
                            ? 'border-[#1E4E79] bg-[#1E4E79] text-white'
                            : 'border-slate-200 bg-slate-50 text-slate-600'
                        }`}
                      >
                        <Check size={11} /> Tất cả
                      </button>
                      {resolvedPages.map((pg, idx) => {
                        const checked = selectedExportIdSet.has(pg.id)
                        return (
                          <button
                            key={pg.id}
                            type="button"
                            onClick={() => toggleExportPage(pg.id)}
                            className={`inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg border px-2 text-[11px] font-semibold ${
                              checked ? 'border-[#1E4E79]/40 bg-[#EFF6FF] text-[#1E4E79]' : 'border-slate-200 bg-white text-slate-500'
                            }`}
                          >
                            Trang {idx + 1}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleExportPdf}
                    className="flex w-full cursor-pointer items-start gap-2.5 rounded-xl p-2 text-left hover:bg-[#EFF6FF]"
                  >
                    <span className="flex h-8 w-8 flex-none items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1E4E79]">
                      <FileDown size={16} />
                    </span>
                    <div>
                      <div className="text-xs font-bold text-slate-900">Tải PDF chuẩn A4 (.pdf)</div>
                      <div className="text-[10.5px] text-slate-500">Xuất trực tiếp file PDF A4 ({selectedExportPages.length} trang)</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={handleBrowserPrint}
                    className="flex w-full cursor-pointer items-start gap-2.5 rounded-xl p-2 text-left hover:bg-slate-50"
                  >
                    <span className="flex h-8 w-8 flex-none items-center justify-center rounded-lg bg-slate-100 text-slate-700">
                      <Printer size={16} />
                    </span>
                    <div>
                      <div className="text-xs font-bold text-slate-900">In trực tiếp / Lưu PDF trình duyệt</div>
                      <div className="text-[10.5px] text-slate-500">Chuẩn @page A4 vector siêu sắc nét</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={handleExportPng}
                    className="flex w-full cursor-pointer items-start gap-2.5 rounded-xl p-2 text-left hover:bg-[#F0FDFA]"
                  >
                    <span className="flex h-8 w-8 flex-none items-center justify-center rounded-lg bg-[#F0FDFA] text-[#0F766E]">
                      <FileImage size={16} />
                    </span>
                    <div>
                      <div className="text-xs font-bold text-slate-900">Xuất ảnh PNG độ phân giải 3x</div>
                      <div className="text-[10.5px] text-slate-500">Rõ nét không vỡ dấu, tiện gửi Zalo nhóm lớp</div>
                    </div>
                  </button>

                  <div className="mt-2 border-t border-slate-100 pt-2">
                    <button
                      type="button"
                      onClick={handleSaveJson}
                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl p-2 text-left hover:bg-slate-50"
                    >
                      <Save size={15} className="text-slate-600" />
                      <span className="text-xs font-bold text-slate-800">Lưu file dự án (.json)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => jsonInputRef.current?.click()}
                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl p-2 text-left hover:bg-slate-50"
                    >
                      <FolderUp size={15} className="text-[#0F766E]" />
                      <span className="text-xs font-bold text-slate-800">Mở file dự án (.json)</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Contextual Toolbar (hidden in Print Preview) */}
        {!printPreview && (
          <CanvaToolbar
            selected={selectedObj}
            onStyle={handleToolbarStyle}
            onLayer={handleToolbarLayer}
            onDuplicate={handleDuplicateSelected}
            onToggleLock={handleToggleLock}
            onDelete={handleDeleteSelected}
          />
        )}

        {/* Print Preview top bar */}
        {printPreview && (
          <div
            data-export-ignore="true"
            data-html2canvas-ignore="true"
            className="no-print print:hidden flex items-center justify-between gap-3 border-b border-[#0F766E]/25 bg-[#F0FDFA] px-4 py-2 text-xs font-bold text-[#115E59]"
          >
            <span className="flex items-center gap-2">
              <FileCheck2 size={15} />
              Chế độ Xem trước In — Toàn bộ thanh điều khiển &amp; nút chỉnh sửa đã được ẩn hoàn toàn.
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleBrowserPrint}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#1E4E79] px-3 py-1 text-xs font-bold text-white hover:bg-[#173D5F]"
              >
                <Printer size={13} /> In ngay
              </button>
              <button
                type="button"
                onClick={() => setPrintPreview(false)}
                className="cursor-pointer rounded-lg border border-[#0F766E]/40 bg-white px-3 py-1 text-xs font-bold text-[#0F766E] hover:bg-[#CCFBF1]/40"
              >
                Thoát Xem trước In (Esc)
              </button>
            </div>
          </div>
        )}

        {/* Toast status */}
        {notice && (
          <div
            role="status"
            data-export-ignore="true"
            className={`no-print print:hidden flex items-center justify-between gap-2 border-b px-4 py-1.5 text-xs font-bold ${
              notice.type === 'error'
                ? 'border-rose-200 bg-rose-50 text-rose-800'
                : notice.type === 'ok'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-blue-200 bg-blue-50 text-[#1E4E79]'
            }`}
          >
            <span>{notice.text}</span>
            <button type="button" onClick={() => setNotice(null)} className="cursor-pointer opacity-75 hover:opacity-100">
              Đóng
            </button>
          </div>
        )}

        {/* Multi-page A4 Canvas */}
        <div
          ref={scrollerRef}
          onMouseDown={() => {
            if (!wasJustTransforming()) setSelected(null)
          }}
          className="preview-scroll studio-canvas min-h-0 flex-1 overflow-auto p-6 pb-24"
        >
          <ErrorBoundary zone="Khung thiết kế phiếu A4" onRecover={() => setSelected(null)}>
            <div className="zoom-wrap mx-auto w-fit" style={{ ['--preview-zoom' as string]: zoom }}>
              {resolvedPages.map((pg, idx) => (
                <SheetPreview
                  key={pg.id}
                  meta={sheet.meta}
                  page={pg}
                  pageIndex={idx}
                  totalPages={resolvedPages.length}
                  isActive={pg.id === activePage?.id}
                  onActivate={() => setActivePageId(pg.id)}
                  setMeta={setMeta}
                  setOrientation={setOrientation}
                  ctx={makePageCtx(pg)}
                  onOverflow={onOverflow}
                  onAdd={onAdd}
                  onFitOnePage={handleFitOnePage}
                  onPushOverflow={(pid, ids) => {
                    st.pushBlocksToNextPage(pid, ids)
                    toast('Đã đẩy phần bài tập dư sang trang tiếp theo!', 'ok')
                  }}
                  onMovePage={st.movePage}
                  onDuplicatePage={st.duplicatePage}
                  onDeletePage={st.deletePage}
                  onTogglePageHeader={(pid) => updatePage(pid, (p) => ({ ...p, showHeader: !p.showHeader }))}
                  onRenamePage={(pid, label) => updatePage(pid, (p) => ({ ...p, label }))}
                  zoom={zoom}
                  moveMode={freeform}
                  selected={printPreview ? null : selected}
                  onSelect={setSelected}
                  onDeleteSelected={handleDeleteSelected}
                  onDuplicateSelected={handleDuplicateSelected}
                  onLayerSelected={handleToolbarLayer}
                  onToggleLock={handleToggleLock}
                  onUpdateBlockBox={onUpdateBlockBox}
                  onUpdateCanvasItem={updateCanvasItem}
                  registerPageRef={registerPageRef}
                  blockNumberMap={blockNumberMap}
                  printPreview={printPreview}
                  printHidden={!selectedExportIdSet.has(pg.id)}
                  isLastPrintPage={pg.id === lastPrintPageId}
                />
              ))}

              {/* Add new page actions */}
              {!printPreview && (
                <div
                  data-export-ignore="true"
                  data-html2canvas-ignore="true"
                  className="no-print print:hidden mt-2 flex items-center justify-center gap-2.5"
                  style={{ fontSize: '12.5px' }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      st.addPage('blank')
                      toast('Đã thêm Trang mới! Bài tập thêm vào sẽ tự động đánh số liên tục.', 'ok')
                    }}
                    className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-white/95 px-4 text-xs font-bold text-slate-700 shadow-xs hover:border-[#1E4E79] hover:bg-[#EFF6FF] hover:text-[#1E4E79]"
                  >
                    <FilePlus2 size={15} /> Thêm trang mới (Bài tập mở rộng)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      st.addPage('answers')
                      setShowTeacherAnswers(true)
                      toast('Đã thêm Trang Đáp án GV tự động đồng bộ toàn bộ bài tập.', 'ok')
                    }}
                    className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-xl border border-dashed border-rose-300 bg-rose-50/80 px-4 text-xs font-bold text-rose-700 shadow-xs hover:border-rose-500 hover:bg-rose-100"
                  >
                    <Eye size={15} /> Thêm Trang Đáp án GV
                  </button>
                </div>
              )}
            </div>
          </ErrorBoundary>
        </div>

        {/* Floating Zoom Bar */}
        {!printPreview && (
          <div
            data-export-ignore="true"
            data-html2canvas-ignore="true"
            className="no-print print:hidden fixed bottom-4 right-5 z-40 flex items-center gap-1.5 rounded-2xl border border-slate-200/90 bg-white/95 px-3 py-1.5 shadow-lg shadow-slate-900/10 backdrop-blur-md"
          >
            <button type="button" aria-label="Thu nhỏ" onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.1).toFixed(2)))} className="tbtn">
              <ZoomOut size={15} />
            </button>
            <input
              type="range"
              aria-label="Mức thu phóng"
              min={50}
              max={150}
              value={Math.round(zoom * 100)}
              onChange={(e) => setZoom(Number(e.target.value) / 100)}
              className="w-20 cursor-pointer accent-[#1E4E79]"
            />
            <span className="w-10 text-center text-xs font-bold tabular-nums text-slate-700">{Math.round(zoom * 100)}%</span>
            <button type="button" aria-label="Phóng to" onClick={() => setZoom((z) => Math.min(1.5, +(z + 0.1).toFixed(2)))} className="tbtn">
              <ZoomIn size={15} />
            </button>
            <span className="h-4 w-px bg-slate-200" />
            <button
              type="button"
              onClick={fitWidth}
              className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg px-2 text-xs font-bold text-slate-700 hover:bg-[#EFF6FF] hover:text-[#1E4E79]"
            >
              <Maximize2 size={13} /> Vừa màn hình
            </button>
            <button
              type="button"
              onClick={handleFitOnePage}
              disabled={fitting}
              className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg px-2 text-xs font-bold text-[#0F766E] hover:bg-[#F0FDFA]"
            >
              <Ruler size={13} /> Vừa 1 trang
            </button>
          </div>
        )}
      </main>
    </div>
  )
}
