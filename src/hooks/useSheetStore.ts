import { useCallback, useEffect, useReducer, useRef, useState } from 'react'
import {
  applyZpdToDocument,
  blocksFingerprint,
  createPage,
  defaultMeta,
  generateSheetTV4,
} from '../lib/generatorTV4'
import { uid } from '../lib/id'
import { deleteTemplateDb, listTemplates, putTemplate } from '../lib/templateDb'
import { THEMES_TV4 } from '../lib/themesTV4'
import type {
  ActivityGoalId,
  CanvasItem,
  SavedTemplate,
  WorksheetBlock,
  WorksheetDocument,
  WorksheetMeta,
  WorksheetPage,
  ZpdLevel,
} from '../types/worksheet'

const LIMIT = 80
const KEY_DRAFTS = 'tv4_kntt_drafts_v1'
const KEY_LAST = 'tv4_kntt_last_v1'
const VALID_GOALS: ActivityGoalId[] = ['tonghop', 'dochieu', 'ltvc', 'viet', 'noinghe', 'docmr', 'ontap']

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function writeStorage(key: string, val: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(val))
  } catch {
    // quota exceeded
  }
}

function ensureShape(raw: unknown): WorksheetDocument {
  try {
    if (!raw || typeof raw !== 'object') return generateSheetTV4(1, 'tonghop')
    const obj = raw as Partial<WorksheetDocument>
    const base = defaultMeta()
    const rawMeta = obj.meta && typeof obj.meta === 'object' ? obj.meta : ({} as Partial<WorksheetMeta>)
    const theme = rawMeta.theme && THEMES_TV4[rawMeta.theme] ? rawMeta.theme : base.theme
    const lessonNo =
      Number.isFinite(Number(rawMeta.lessonNo)) && Number(rawMeta.lessonNo) >= 1 && Number(rawMeta.lessonNo) <= 66
        ? Number(rawMeta.lessonNo)
        : 1
    const goal = rawMeta.goal && VALID_GOALS.includes(rawMeta.goal) ? rawMeta.goal : 'tonghop'

    const meta: WorksheetMeta = {
      ...base,
      ...rawMeta,
      theme,
      lessonNo,
      goal,
      fontPt: Number.isFinite(Number(rawMeta.fontPt))
        ? Math.max(10, Math.min(14.5, Number(rawMeta.fontPt)))
        : base.fontPt,
      margin: Number.isFinite(Number(rawMeta.margin))
        ? Math.max(5, Math.min(22, Number(rawMeta.margin)))
        : base.margin,
      pedagogicalChecks:
        Array.isArray(rawMeta.pedagogicalChecks) && rawMeta.pedagogicalChecks.length === 5
          ? rawMeta.pedagogicalChecks
          : base.pedagogicalChecks,
    }

    const pages: WorksheetPage[] =
      Array.isArray(obj.pages) && obj.pages.length > 0
        ? obj.pages.map((p, idx) => ({
            id: p.id || uid('pg'),
            label: p.label || `Trang ${idx + 1}`,
            showHeader: p.showHeader ?? idx === 0,
            hiddenHeaderParts: Array.isArray(p.hiddenHeaderParts) ? p.hiddenHeaderParts : [],
            hideBorder: Boolean(p.hideBorder),
            forceAnswer: Boolean(p.forceAnswer),
            isAnswerSheet: Boolean(p.isAnswerSheet),
            resetNumbering: Boolean(p.resetNumbering),
            blocks: Array.isArray(p.blocks)
              ? p.blocks.map((b) => ({ ...b, id: b.id || uid('blk') }))
              : [],
            canvasItems: Array.isArray(p.canvasItems)
              ? p.canvasItems.map((c) => ({ ...c, id: c.id || uid('ci') }))
              : [],
          }))
        : [createPage('Trang 1 – Phiếu học tập', [], { showHeader: true })]

    return { meta, pages }
  } catch {
    return generateSheetTV4(1, 'tonghop')
  }
}

interface HistoryState {
  past: WorksheetDocument[]
  present: WorksheetDocument
  future: WorksheetDocument[]
  lastKey: string | null
  lastT: number
}

type Action =
  | { type: 'reset'; sheet: WorksheetDocument }
  | { type: 'commit'; fn: (s: WorksheetDocument) => WorksheetDocument; key?: string; t: number }
  | { type: 'undo' }
  | { type: 'redo' }

function reducer(s: HistoryState, a: Action): HistoryState {
  switch (a.type) {
    case 'reset':
      return { past: [], present: ensureShape(a.sheet), future: [], lastKey: null, lastT: 0 }
    case 'commit': {
      const next = a.fn(s.present)
      if (next === s.present) return s
      const coalesce = Boolean(a.key && a.key === s.lastKey && a.t - s.lastT < 900)
      return {
        past: coalesce ? s.past : [...s.past, s.present].slice(-LIMIT),
        present: next,
        future: [],
        lastKey: a.key || null,
        lastT: a.t,
      }
    }
    case 'undo':
      if (!s.past.length) return s
      return {
        past: s.past.slice(0, -1),
        present: s.past[s.past.length - 1],
        future: [s.present, ...s.future],
        lastKey: null,
        lastT: 0,
      }
    case 'redo':
      if (!s.future.length) return s
      return {
        past: [...s.past, s.present],
        present: s.future[0],
        future: s.future.slice(1),
        lastKey: null,
        lastT: 0,
      }
    default:
      return s
  }
}

function initialState(): HistoryState {
  const last = readStorage<{ no: number; goal: ActivityGoalId }>(KEY_LAST, { no: 1, goal: 'tonghop' })
  const no = Number.isFinite(last.no) && last.no >= 1 && last.no <= 66 ? last.no : 1
  const goal = VALID_GOALS.includes(last.goal) ? last.goal : 'tonghop'
  const drafts = readStorage<Record<string, WorksheetDocument>>(KEY_DRAFTS, {})
  const present = ensureShape(drafts[`${no}-${goal}`] || generateSheetTV4(no, goal))
  return { past: [], present, future: [], lastKey: null, lastT: 0 }
}

export function useSheetStore() {
  const [state, dispatch] = useReducer(reducer, undefined, initialState)
  const [templates, setTemplates] = useState<SavedTemplate[]>([])
  const sheet = state.present
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    let alive = true
    listTemplates().then((all) => {
      if (alive) setTemplates(all)
    })
    return () => {
      alive = false
    }
  }, [])

  useEffect(() => {
    if (timerRef.current) window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => {
      const drafts = readStorage<Record<string, WorksheetDocument>>(KEY_DRAFTS, {})
      drafts[`${sheet.meta.lessonNo}-${sheet.meta.goal}`] = sheet
      writeStorage(KEY_DRAFTS, drafts)
      writeStorage(KEY_LAST, { no: sheet.meta.lessonNo, goal: sheet.meta.goal })
    }, 350)
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current)
    }
  }, [sheet])

  const commit = useCallback((fn: (s: WorksheetDocument) => WorksheetDocument, key?: string) => {
    dispatch({ type: 'commit', fn, key, t: Date.now() })
  }, [])

  const setMeta = useCallback(
    (patch: Partial<WorksheetMeta>, key?: string) => {
      commit((s) => ({ ...s, meta: { ...s.meta, ...patch } }), key)
    },
    [commit],
  )

  const setZpd = useCallback(
    (nextZpd: ZpdLevel) => {
      commit((s) => applyZpdToDocument(s, nextZpd))
    },
    [commit],
  )

  const updatePage = useCallback(
    (pageId: string, fn: (p: WorksheetPage) => WorksheetPage, key?: string) => {
      commit((s) => ({ ...s, pages: s.pages.map((p) => (p.id === pageId ? fn(p) : p)) }), key)
    },
    [commit],
  )

  const updateBlock = useCallback(
    (pageId: string, blockId: string, fn: (b: WorksheetBlock) => WorksheetBlock, key?: string) => {
      commit(
        (s) => ({
          ...s,
          pages: s.pages.map((p) =>
            p.id === pageId
              ? { ...p, blocks: p.blocks.map((b) => (b.id === blockId ? fn(b) : b)) }
              : p,
          ),
        }),
        key,
      )
    },
    [commit],
  )

  const updateCanvasItem = useCallback(
    (pageId: string, itemId: string, fn: (c: CanvasItem) => CanvasItem, key?: string) => {
      commit(
        (s) => ({
          ...s,
          pages: s.pages.map((p) =>
            p.id === pageId
              ? { ...p, canvasItems: p.canvasItems.map((c) => (c.id === itemId ? fn(c) : c)) }
              : p,
          ),
        }),
        key,
      )
    },
    [commit],
  )

  const addPage = useCallback(
    (mode: 'blank' | 'answers' = 'blank') => {
      commit((s) => {
        const n = s.pages.length + 1
        if (mode === 'answers') {
          return {
            ...s,
            pages: [
              ...s.pages,
              createPage(`Trang ${n} – Đáp án giáo viên`, [], {
                showHeader: false,
                forceAnswer: true,
                isAnswerSheet: true,
              }),
            ],
          }
        }
        return {
          ...s,
          pages: [
            ...s.pages,
            createPage(`Trang ${n} – Bài tập mở rộng`, [], {
              showHeader: false,
              forceAnswer: false,
              isAnswerSheet: false,
            }),
          ],
        }
      })
    },
    [commit],
  )

  const duplicatePage = useCallback(
    (pageId: string) => {
      commit((s) => {
        const idx = s.pages.findIndex((p) => p.id === pageId)
        if (idx < 0) return s
        const orig = s.pages[idx]
        const copy: WorksheetPage = {
          ...JSON.parse(JSON.stringify(orig)),
          id: uid('pg'),
          label: `${orig.label} (bản sao)`,
          blocks: orig.blocks.map((b) => ({ ...JSON.parse(JSON.stringify(b)), id: uid('blk') })),
          canvasItems: orig.canvasItems.map((c) => ({ ...JSON.parse(JSON.stringify(c)), id: uid('ci') })),
        }
        return { ...s, pages: [...s.pages.slice(0, idx + 1), copy, ...s.pages.slice(idx + 1)] }
      })
    },
    [commit],
  )

  const deletePage = useCallback(
    (pageId: string) => {
      commit((s) => (s.pages.length <= 1 ? s : { ...s, pages: s.pages.filter((p) => p.id !== pageId) }))
    },
    [commit],
  )

  const movePage = useCallback(
    (pageId: string, delta: number) => {
      commit((s) => {
        const i = s.pages.findIndex((p) => p.id === pageId)
        const j = i + delta
        if (i < 0 || j < 0 || j >= s.pages.length) return s
        const next = [...s.pages]
        const [item] = next.splice(i, 1)
        next.splice(j, 0, item)
        return { ...s, pages: next }
      })
    },
    [commit],
  )

  const pushBlocksToNextPage = useCallback(
    (pageId: string, blockIds: string[]) => {
      if (!blockIds.length) return
      commit((s) => {
        const idx = s.pages.findIndex((p) => p.id === pageId)
        if (idx < 0) return s
        const cur = s.pages[idx]
        const idSet = new Set(blockIds)
        const moved = cur.blocks.filter((b) => idSet.has(b.id))
        const stay = cur.blocks.filter((b) => !idSet.has(b.id))
        if (!moved.length || !stay.length) return s
        const nextPages = [...s.pages]
        nextPages[idx] = { ...cur, blocks: stay }
        if (idx + 1 < nextPages.length && !nextPages[idx + 1].isAnswerSheet) {
          nextPages[idx + 1] = {
            ...nextPages[idx + 1],
            blocks: [...moved, ...nextPages[idx + 1].blocks],
          }
        } else {
          nextPages.splice(
            idx + 1,
            0,
            createPage(`Trang ${nextPages.length + 1} – Tiếp theo`, moved, { showHeader: false }),
          )
        }
        return { ...s, pages: nextPages }
      })
    },
    [commit],
  )

  const selectLesson = useCallback(
    (no: number, goal: ActivityGoalId, keepFrom: WorksheetMeta, extraOverrides: Partial<WorksheetMeta> = {}) => {
      const drafts = readStorage<Record<string, WorksheetDocument>>(KEY_DRAFTS, {})
      const carry: Partial<WorksheetMeta> = {
        school: keepFrom.school,
        className: keepFrom.className,
        studentName: keepFrom.studentName,
        date: keepFrom.date,
        zpd: keepFrom.zpd,
        theme: keepFrom.theme,
        orientation: keepFrom.orientation,
        fontPt: keepFrom.fontPt,
        margin: keepFrom.margin,
        lineStyle: keepFrom.lineStyle,
        bw: keepFrom.bw,
        photocopy: keepFrom.photocopy,
        hideStickersInBw: keepFrom.hideStickersInBw,
        showDeco: keepFrom.showDeco,
        bgPreset: keepFrom.bgPreset,
        bgType: keepFrom.bgType,
        paperBg: keepFrom.paperBg,
        bgGrad1: keepFrom.bgGrad1,
        bgGrad2: keepFrom.bgGrad2,
        bgGradDir: keepFrom.bgGradDir,
        bgImage: keepFrom.bgImage,
        bgImageMode: keepFrom.bgImageMode,
        bgOpacity: keepFrom.bgOpacity,
        patternOpacity: keepFrom.patternOpacity,
        frameBorderStyle: keepFrom.frameBorderStyle,
        frameBorderWidth: keepFrom.frameBorderWidth,
        frameBorderColor: keepFrom.frameBorderColor,
        printKeepBg: keepFrom.printKeepBg,
        printEco: keepFrom.printEco,
        ...extraOverrides,
      }
      const existing = drafts[`${no}-${goal}`]
      const target =
        existing && !Object.keys(extraOverrides).length
          ? ensureShape({ ...existing, meta: { ...existing.meta, ...carry, lessonNo: no, goal } })
          : generateSheetTV4(no, goal, carry)
      dispatch({ type: 'reset', sheet: target })
    },
    [],
  )

  const restore = useCallback(() => {
    commit((s) =>
      generateSheetTV4(
        s.meta.lessonNo,
        s.meta.goal,
        { ...s.meta, seed: 7, fontPt: 11, margin: 8, title: 'PHIẾU HỌC TẬP TIẾNG VIỆT 4', layoutMode: 'auto' },
        7,
      ),
    )
  }, [commit])

  const freshSeed = useCallback(() => {
    commit((s) => {
      const prevFp = blocksFingerprint(s.pages)
      let nextSeed = ((s.meta.seed || 7) + 17) % 9973
      if (nextSeed === 7 || nextSeed === 0) nextSeed = 23
      let generated: WorksheetDocument | null = null
      for (let attempt = 0; attempt < 5; attempt += 1) {
        const trySeed = ((nextSeed + attempt * 37) % 9973) || 29
        const cand = generateSheetTV4(s.meta.lessonNo, s.meta.goal, { ...s.meta, layoutMode: 'auto' }, trySeed)
        generated = cand
        if (blocksFingerprint(cand.pages) !== prevFp) break
      }
      const answerPages = s.pages.filter((p) => p.forceAnswer || p.isAnswerSheet)
      if (generated && answerPages.length) {
        generated = { ...generated, pages: [...generated.pages, ...answerPages] }
      }
      return generated || s
    })
  }, [commit])

  const saveTemplate = useCallback(
    async (name: string) => {
      const now = Date.now()
      const item: SavedTemplate = {
        id: `tpl_${now}_${Math.random().toString(36).slice(2, 6)}`,
        name: name.trim() || `Mẫu TV4 ${new Date(now).toLocaleString('vi-VN')}`,
        sheet: JSON.parse(JSON.stringify(sheet)),
        createdAt: now,
        updatedAt: now,
      }
      try {
        await putTemplate(item)
      } catch {
        // ignore
      }
      setTemplates((prev) => [item, ...prev])
      return item
    },
    [sheet],
  )

  const renameTemplate = useCallback(async (id: string, newName: string) => {
    const clean = newName.trim()
    if (!clean) return
    let updated: SavedTemplate | null = null
    setTemplates((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t
        updated = { ...t, name: clean, updatedAt: Date.now() }
        return updated
      }),
    )
    if (updated) {
      try {
        await putTemplate(updated)
      } catch {
        // ignore
      }
    }
  }, [])

  const deleteTemplate = useCallback(async (id: string) => {
    try {
      await deleteTemplateDb(id)
    } catch {
      // ignore
    }
    setTemplates((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const loadTemplate = useCallback((t: SavedTemplate) => commit(() => ensureShape(t.sheet)), [commit])
  const importSheet = useCallback((raw: unknown) => commit(() => ensureShape(raw)), [commit])

  return {
    sheet,
    commit,
    setMeta,
    setZpd,
    updatePage,
    updateBlock,
    updateCanvasItem,
    addPage,
    duplicatePage,
    deletePage,
    movePage,
    pushBlocksToNextPage,
    selectLesson,
    restore,
    freshSeed,
    importSheet,
    undo: () => dispatch({ type: 'undo' }),
    redo: () => dispatch({ type: 'redo' }),
    canUndo: state.past.length > 0,
    canRedo: state.future.length > 0,
    templates,
    saveTemplate,
    renameTemplate,
    deleteTemplate,
    loadTemplate,
  }
}
