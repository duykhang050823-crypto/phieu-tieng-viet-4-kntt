import React, { useRef, useState } from 'react'
import {
  BookOpen,
  FileImage,
  FolderOpen,
  ImagePlus,
  Layers,
  LayoutGrid,
  Palette,
  Pencil,
  Printer,
  Save,
  Sparkles,
  Trash2,
  Type,
  Zap,
} from 'lucide-react'
import {
  GOALS,
  QUICK_PRESETS_TV4,
  TOPICS_TV4,
  lessonByNo,
  topicByLesson,
} from '../data/curriculumTV4'
import { A4_BACKGROUND_LIST, GRADIENT_PRESETS_TV4, PAPER_TINTS_TV4 } from '../lib/backgroundsTV4'
import { THEME_LIST_TV4, THEMES_TV4 } from '../lib/themesTV4'
import ElementsTab from './ElementsTab'
import type {
  ActivityGoalId,
  BlockType,
  CanvasItem,
  LineStyle,
  Orientation,
  SavedTemplate,
  VolumeNo,
  WorksheetDocument,
  WorksheetMeta,
  ZpdLevel,
} from '../types/worksheet'

const TABS = [
  { id: 'sgk', label: 'SGK TV 4', icon: BookOpen },
  { id: 'elements', label: 'Thành phần', icon: LayoutGrid },
  { id: 'text', label: 'Văn bản', icon: Type },
  { id: 'themes', label: 'Phong cách', icon: Palette },
  { id: 'background', label: 'Nền A4', icon: Layers },
] as const

type TabId = (typeof TABS)[number]['id']

const labelCls = 'mb-1.5 block text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400'
const selectCls =
  'h-9 w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-800 transition-colors hover:border-slate-300 focus:border-[#1E4E79]'
const inputCls =
  'h-8.5 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 placeholder:text-slate-400 focus:border-[#1E4E79]'
const segWrap = 'inline-flex w-full items-center gap-1 rounded-xl border border-slate-200/90 bg-slate-100/80 p-1'
const segBtn = (on: boolean) =>
  `flex h-7.5 flex-1 cursor-pointer items-center justify-center whitespace-nowrap rounded-lg px-1.5 text-[11px] font-bold transition-all ${
    on ? 'bg-white text-[#1E4E79] shadow-xs ring-1 ring-slate-200/70' : 'text-slate-500 hover:text-slate-900'
  }`

interface ControlPanelProps {
  sheet: WorksheetDocument
  setMeta: (patch: Partial<WorksheetMeta>, key?: string) => void
  setZpd: (zpd: ZpdLevel) => void
  setOrientation: (ori: Orientation) => void
  selectLesson: (
    no: number,
    goal: ActivityGoalId,
    keepFrom: WorksheetMeta,
    extraOverrides?: Partial<WorksheetMeta>,
  ) => void
  onAdd: (type: BlockType) => void
  onAddCanvas: (spec: Partial<CanvasItem> & { kind: CanvasItem['kind'] }) => void
  globalLines: { value: number; set: (n: number) => void }
  tpl: {
    list: SavedTemplate[]
    save: (name: string) => void
    rename: (id: string, name: string) => void
    load: (t: SavedTemplate) => void
    remove: (id: string) => void
  }
  onExportPdf: () => void
  onExportPng: () => void
  exporting: boolean
  drawerOpen: boolean
  drawerWidth: number
  isResizing: boolean
  onToggleDrawer: () => void
  onOpenDrawer: () => void
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  sheet,
  setMeta,
  setZpd,
  setOrientation,
  selectLesson,
  onAdd,
  onAddCanvas,
  globalLines,
  tpl,
  onExportPdf,
  onExportPng,
  exporting,
  drawerOpen,
  drawerWidth,
  isResizing,
  onToggleDrawer,
  onOpenDrawer,
}) => {
  const [tab, setTab] = useState<TabId>('sgk')
  const [tplName, setTplName] = useState('')
  const bgFileRef = useRef<HTMLInputElement | null>(null)

  const { meta } = sheet
  const lesson = lessonByNo(meta.lessonNo)
  const vol: VolumeNo = lesson.vol
  const topicsInVol = TOPICS_TV4.filter((t) => t.vol === vol)
  const curTopic = topicByLesson(lesson)

  const handleRailClick = (id: TabId) => {
    if (drawerOpen && tab === id) {
      onToggleDrawer()
      return
    }
    setTab(id)
    if (!drawerOpen) onOpenDrawer()
  }

  const go = (no: number, goal: ActivityGoalId, extra: Partial<WorksheetMeta> = {}) => {
    selectLesson(no, goal, meta, extra)
  }

  const handleBgImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (!f) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setMeta({ bgImage: reader.result, bgOpacity: meta.bgOpacity > 0.5 ? 0.3 : meta.bgOpacity })
      }
    }
    reader.readAsDataURL(f)
    e.target.value = ''
  }

  return (
    <div className="flex h-full">
      {/* Left Icon Rail (5 tabs cố định 66px) */}
      <nav
        aria-label="Thanh công cụ 5 tab"
        className="z-20 flex w-[66px] flex-none flex-col items-center gap-1.5 border-r border-slate-200/90 bg-white py-3 text-slate-500"
      >
        {TABS.map(({ id, label, icon: IconComp }) => {
          const active = tab === id
          return (
            <button
              key={id}
              type="button"
              title={drawerOpen && active ? `${label} (bấm lại để thu gọn)` : label}
              onClick={() => handleRailClick(id)}
              className={`relative flex w-[56px] cursor-pointer flex-col items-center gap-1 rounded-xl px-1 py-2.5 text-[10px] font-bold transition-all ${
                active && drawerOpen
                  ? 'bg-[#EFF6FF] text-[#1E4E79]'
                  : active && !drawerOpen
                    ? 'bg-slate-100 text-[#1E4E79]'
                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {active && (
                <span className="absolute -left-[6px] top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-r-full bg-[#1E4E79]" />
              )}
              <IconComp size={19} strokeWidth={active ? 2.2 : 1.8} />
              <span className="text-center leading-tight">{label}</span>
            </button>
          )
        })}
      </nav>

      {/* Left Sidebar Drawer */}
      <div
        aria-hidden={!drawerOpen}
        style={{ width: drawerOpen ? `${drawerWidth}px` : '0px' }}
        className={`min-w-0 flex-none overflow-hidden bg-[#F8FAFC] ${
          isResizing ? '' : 'transition-[width] duration-200 ease-out'
        }`}
      >
        <div style={{ width: `${drawerWidth}px` }} className="thin-scroll h-full overflow-y-auto p-3.5">
          {tab === 'sgk' && (
            <div className="flex flex-col gap-3">
              {/* Brand header */}
              <div className="flex items-center gap-2.5 px-0.5">
                <span className="flex h-9 w-9 flex-none items-center justify-center rounded-xl bg-gradient-to-br from-[#1E4E79] to-[#0F766E] font-head text-sm font-extrabold text-white shadow-sm">
                  TV4
                </span>
                <div className="min-w-0">
                  <h1 className="truncate font-head text-[14.5px] font-extrabold leading-tight text-slate-900">
                    Tiếng Việt 4 – KNTT
                  </h1>
                  <p className="truncate text-[10.5px] font-semibold text-[#0F766E]">
                    NXB GDVN · 35 Tuần · 8 Chủ điểm · 62 Bài
                  </p>
                </div>
              </div>

              {/* 1. Bộ chọn Tập 1 / Tập 2 -> Chủ điểm -> Tuần -> Bài -> Hoạt động */}
              <div className="studio-card p-3">
                <span className={labelCls}>1. Chương trình SGK Tiếng Việt 4</span>
                <div className={`${segWrap} mb-2.5`} role="group" aria-label="Chọn tập SGK">
                  {([
                    { v: 1 as VolumeNo, lb: 'Tập 1 (1–18)' },
                    { v: 2 as VolumeNo, lb: 'Tập 2 (19–35)' },
                  ]).map(({ v, lb }) => (
                    <button
                      key={v}
                      type="button"
                      aria-pressed={vol === v}
                      className={segBtn(vol === v)}
                      onClick={() => {
                        const firstInVol = TOPICS_TV4.find((t) => t.vol === v)?.lessons[0]
                        if (firstInVol) go(firstInVol.no, meta.goal)
                      }}
                    >
                      {lb}
                    </button>
                  ))}
                </div>

                <label htmlFor="tv4-topic" className={labelCls}>Chủ điểm / Tuần ôn tập</label>
                <select
                  id="tv4-topic"
                  className={`${selectCls} mb-2`}
                  value={curTopic.no}
                  onChange={(e) => {
                    const picked = TOPICS_TV4.find((t) => t.no === Number(e.target.value))
                    if (picked?.lessons[0]) go(picked.lessons[0].no, meta.goal)
                  }}
                >
                  {topicsInVol.map((t) => (
                    <option key={t.no} value={t.no}>
                      {t.title} ({t.weeks})
                    </option>
                  ))}
                </select>

                <label htmlFor="tv4-lesson" className={labelCls}>
                  Tuần {lesson.week} · Bài học
                </label>
                <select
                  id="tv4-lesson"
                  className={`${selectCls} mb-2`}
                  value={meta.lessonNo}
                  onChange={(e) => go(Number(e.target.value), meta.goal)}
                >
                  {curTopic.lessons.map((l) => (
                    <option key={l.no} value={l.no}>
                      Tuần {l.week} – {l.bookLabel}: {l.title}
                    </option>
                  ))}
                </select>

                {/* Tóm tắt nhanh mạch kiến thức bài đang chọn */}
                <div className="mb-2.5 rounded-xl border border-slate-200/80 bg-slate-50/90 px-2.5 py-2 text-[11px] leading-snug text-slate-600">
                  <div>
                    <strong className="text-[#1E4E79]">LTVC:</strong> {lesson.ltvcTopic}
                  </div>
                  <div className="mt-0.5">
                    <strong className="text-[#0F766E]">Viết:</strong> {lesson.writingTopic}
                  </div>
                </div>

                <span className={labelCls}>Hoạt động (Phân môn)</span>
                <div className="grid grid-cols-2 gap-1.5" role="group" aria-label="Chọn hoạt động">
                  {GOALS.map((g) => {
                    const active = meta.goal === g.id
                    return (
                      <button
                        key={g.id}
                        type="button"
                        aria-pressed={active}
                        title={g.desc}
                        onClick={() => go(meta.lessonNo, g.id)}
                        className={`flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-xl border px-2 py-1 text-left text-[11px] font-bold transition-all ${
                          active
                            ? 'shadow-xs'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                        }`}
                        style={
                          active
                            ? { borderColor: g.accent, backgroundColor: g.band, color: g.text }
                            : undefined
                        }
                      >
                        <span
                          className="h-2 w-2 flex-none rounded-full"
                          style={{ backgroundColor: active ? g.accent : '#CBD5E1' }}
                        />
                        <span className="truncate">{g.shortLabel}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* 2. Công tắc Chế độ ZPD 1-Click */}
              <div className="studio-card p-3">
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1 text-[10.5px] font-extrabold uppercase tracking-wider text-[#0F766E]">
                    <Sparkles size={12} /> 2. Chế độ ZPD 1-Click
                  </span>
                  <span className="whitespace-nowrap rounded-full bg-[#F0FDFA] px-2 py-0.5 text-[10px] font-bold text-[#0F766E]">
                    Phân hóa
                  </span>
                </div>
                <div className={segWrap} role="group" aria-label="Chế độ ZPD">
                  {([
                    { id: 'support' as ZpdLevel, label: 'Hỗ trợ' },
                    { id: 'standard' as ZpdLevel, label: 'Chuẩn' },
                    { id: 'challenge' as ZpdLevel, label: 'Thử thách' },
                  ]).map((z) => (
                    <button
                      key={z.id}
                      type="button"
                      aria-pressed={meta.zpd === z.id}
                      onClick={() => setZpd(z.id)}
                      className={segBtn(meta.zpd === z.id)}
                    >
                      {z.label}
                    </button>
                  ))}
                </div>
                <p className="mt-1.5 text-[10.5px] leading-snug text-slate-500">
                  {meta.zpd === 'support'
                    ? 'Bật sẵn gợi ý G:, câu mẫu M:, ngân hàng từ khóa & ô điền mẫu từng phần.'
                    : meta.zpd === 'challenge'
                      ? 'Mở rộng câu hỏi suy luận sâu, yêu cầu viết lại câu dùng nhân hoá/so sánh.'
                      : 'Chuẩn Yêu cầu cần đạt SGK Tiếng Việt 4 KNTT (thời lượng 15–20 phút).'}
                </p>
              </div>

              {/* 3. Mẫu tạo nhanh (Quick Presets) */}
              <div className="studio-card p-3">
                <span className="mb-1.5 flex items-center gap-1 text-[10.5px] font-extrabold uppercase tracking-wider text-amber-700">
                  <Zap size={12} /> 3. Mẫu tạo nhanh (Quick Presets)
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {QUICK_PRESETS_TV4.map((pr) => (
                    <button
                      key={pr.id}
                      type="button"
                      title={pr.desc}
                      onClick={() =>
                        go(pr.lessonNo || meta.lessonNo, pr.goal, {
                          lineStyle: pr.lineStyle || meta.lineStyle,
                          bgPreset: pr.bgPreset || meta.bgPreset,
                        })
                      }
                      className="flex cursor-pointer flex-col rounded-xl border border-slate-200 bg-white px-2 py-1.5 text-left transition-all hover:border-[#1E4E79] hover:bg-[#F0F7FB]"
                    >
                      <span className="text-[9.5px] font-extrabold uppercase tracking-wider text-[#0F766E]">
                        {pr.badge}
                      </span>
                      <span className="mt-0.5 line-clamp-2 text-[11px] font-bold leading-tight text-slate-800">
                        {pr.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* 4. Đầu phiếu & Dòng kẻ lớp 4 */}
              <div className="studio-card p-3">
                <span className={labelCls}>4. Đầu phiếu &amp; Dòng kẻ lớp 4</span>
                <div className="grid grid-cols-2 gap-2">
                  <div className="col-span-2">
                    <label htmlFor="tv4-school" className="mb-0.5 block text-[10.5px] font-bold text-slate-600">Trường</label>
                    <input id="tv4-school" value={meta.school} onChange={(e) => setMeta({ school: e.target.value }, 'school')} className={inputCls} />
                  </div>
                  <div>
                    <label htmlFor="tv4-class" className="mb-0.5 block text-[10.5px] font-bold text-slate-600">Lớp 4…</label>
                    <input id="tv4-class" value={meta.className} onChange={(e) => setMeta({ className: e.target.value }, 'className')} className={inputCls} />
                  </div>
                  <div>
                    <label htmlFor="tv4-date" className="mb-0.5 block text-[10.5px] font-bold text-slate-600">Ngày…</label>
                    <input id="tv4-date" value={meta.date} onChange={(e) => setMeta({ date: e.target.value }, 'date')} className={inputCls} />
                  </div>
                  <div className="col-span-2">
                    <label htmlFor="tv4-student" className="mb-0.5 block text-[10.5px] font-bold text-slate-600">Họ và tên HS</label>
                    <input id="tv4-student" value={meta.studentName} onChange={(e) => setMeta({ studentName: e.target.value }, 'studentName')} placeholder="Để trống cho HS tự ghi…" className={inputCls} />
                  </div>
                </div>

                <div className="mt-2.5">
                  <div className="mb-1 flex justify-between text-[11px] font-semibold text-slate-600">
                    <span>Số dòng khung viết</span>
                    <span className="font-extrabold text-[#1E4E79]">{globalLines.value} dòng</span>
                  </div>
                  <input
                    type="range"
                    min={4}
                    max={16}
                    value={globalLines.value}
                    onChange={(e) => globalLines.set(Number(e.target.value))}
                    className="h-4 w-full cursor-pointer accent-[#1E4E79]"
                  />
                </div>

                <span className={`${labelCls} mt-2`}>Kiểu dòng kẻ viết</span>
                <div className={segWrap} role="group" aria-label="Kiểu dòng kẻ">
                  {([
                    { id: 'lined4' as LineStyle, label: 'Kẻ ngang 4' },
                    { id: 'oly4' as LineStyle, label: '4-ô-ly nhỏ' },
                    { id: 'dotgrid' as LineStyle, label: 'Dot-grid' },
                  ]).map((ls) => (
                    <button
                      key={ls.id}
                      type="button"
                      onClick={() => setMeta({ lineStyle: ls.id })}
                      className={segBtn(meta.lineStyle === ls.id)}
                    >
                      {ls.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 5. Xuất nhanh & Kho mẫu */}
              <div className="studio-card p-3">
                <span className={labelCls}>5. Xuất nhanh &amp; Kho mẫu (IndexedDB)</span>
                <div className="mb-2.5 grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    disabled={exporting}
                    onClick={onExportPdf}
                    className="flex h-8.5 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#1E4E79] text-xs font-bold text-white hover:bg-[#173D5F] disabled:opacity-50"
                  >
                    <Printer size={13} /> PDF A4
                  </button>
                  <button
                    type="button"
                    disabled={exporting}
                    onClick={onExportPng}
                    className="flex h-8.5 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#0F766E]/30 bg-[#F0FDFA] text-xs font-bold text-[#0F766E] hover:bg-[#CCFBF1]/60 disabled:opacity-50"
                  >
                    <FileImage size={13} /> PNG 3x
                  </button>
                </div>

                <div className="flex gap-1.5">
                  <input
                    value={tplName}
                    onChange={(e) => setTplName(e.target.value)}
                    placeholder="Đặt tên mẫu để lưu…"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && tplName.trim()) {
                        tpl.save(tplName.trim())
                        setTplName('')
                      }
                    }}
                    className={`${inputCls} flex-1`}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      tpl.save(tplName.trim())
                      setTplName('')
                    }}
                    className="inline-flex h-8.5 cursor-pointer items-center gap-1 rounded-xl bg-[#0F766E] px-3 text-xs font-bold text-white hover:bg-[#0D625B]"
                  >
                    <Save size={13} /> Lưu
                  </button>
                </div>

                {tpl.list.length > 0 && (
                  <ul className="mt-2 max-h-40 space-y-1 overflow-y-auto">
                    {tpl.list.map((t) => (
                      <li key={t.id} className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1">
                        <button
                          type="button"
                          onClick={() => tpl.load(t)}
                          className="flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 text-left text-[11px] font-bold text-slate-800 hover:text-[#1E4E79]"
                        >
                          <FolderOpen size={13} className="flex-none text-[#1E4E79]" />
                          <span className="truncate">{t.name}</span>
                        </button>
                        <button
                          type="button"
                          title="Đổi tên"
                          onClick={() => {
                            const next = window.prompt('Tên mới cho mẫu:', t.name)
                            if (next?.trim()) tpl.rename(t.id, next.trim())
                          }}
                          className="flex h-6 w-6 cursor-pointer items-center justify-center rounded text-slate-500 hover:bg-slate-200"
                        >
                          <Pencil size={12} />
                        </button>
                        <button
                          type="button"
                          title="Xóa mẫu"
                          onClick={() => tpl.remove(t.id)}
                          className="flex h-6 w-6 cursor-pointer items-center justify-center rounded text-rose-600 hover:bg-rose-100"
                        >
                          <Trash2 size={12} />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          {tab === 'elements' && <ElementsTab onAdd={onAdd} onAddCanvas={onAddCanvas} />}

          {tab === 'text' && (
            <div className="flex flex-col gap-3">
              <div className="studio-card p-3.5">
                <div className="mb-2.5 text-xs font-extrabold text-slate-900">Thêm văn bản tự do lên trang A4</div>
                <button
                  type="button"
                  onClick={() =>
                    onAddCanvas({
                      kind: 'text',
                      text: 'PHIẾU KHÁM PHÁ NGÔN NGỮ LỚP 4',
                      w: 380,
                      h: 50,
                      style: { fontFamily: '"Be Vietnam Pro", sans-serif', fontSize: 18, bold: true, align: 'center', color: '#1E4E79' },
                    })
                  }
                  className="mb-2 flex h-12 w-full cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-[#EFF6FF]/60 font-head text-sm font-extrabold text-[#1E4E79] hover:border-[#1E4E79]"
                >
                  + Thêm Tiêu đề lớn
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onAddCanvas({
                      kind: 'text',
                      text: 'Phần II. Vận dụng & Sáng tạo',
                      w: 300,
                      h: 40,
                      style: { fontFamily: '"Be Vietnam Pro", sans-serif', fontSize: 13.5, bold: true, color: '#0F766E' },
                    })
                  }
                  className="mb-2 flex h-10 w-full cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-800 hover:border-[#1E4E79]"
                >
                  + Thêm Tiểu mục phần bài tập
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onAddCanvas({
                      kind: 'text',
                      text: 'Ghi chú của giáo viên: Nhớ trích dẫn chi tiết trong bài đọc làm bằng chứng…',
                      w: 320,
                      h: 68,
                      style: { fontFamily: '"Lexend", sans-serif', fontSize: 11, bg: '#FFFBEB', borderColor: '#D97706', borderStyle: 'dashed', radius: 10 },
                    })
                  }
                  className="flex h-10 w-full cursor-pointer items-center justify-center rounded-xl border border-dashed border-amber-400 bg-amber-50/50 text-xs font-bold text-amber-900 hover:bg-amber-50"
                >
                  + Thêm Khung ghi chú / hướng dẫn
                </button>
              </div>
              <p className="px-1 text-[11px] leading-relaxed text-slate-500">
                Mẹo: Nhấp đúp trực tiếp vào bất kì đoạn chữ nào trên tờ A4 để sửa. Chọn khung để đổi phông <strong>Be Vietnam Pro / Lexend / Nunito</strong> ở thanh công cụ phía trên.
              </p>
            </div>
          )}

          {tab === 'themes' && (
            <div className="flex flex-col gap-3">
              <div className="studio-card p-3">
                <div className="mb-2 text-xs font-extrabold text-slate-900">4 Bộ chủ đề Phong cách Lớp 4</div>
                <div className="flex flex-col gap-2">
                  {THEME_LIST_TV4.map((th) => {
                    const active = meta.theme === th.id
                    return (
                      <button
                        key={th.id}
                        type="button"
                        onClick={() =>
                          setMeta({
                            theme: th.id,
                            bw: Boolean(th.lineArt),
                            paperBg: '',
                            bgType: 'solid',
                            bgImage: '',
                            frameBorderColor: '',
                          })
                        }
                        className={`flex cursor-pointer flex-col rounded-xl border-2 p-2.5 text-left transition-all ${
                          active ? 'border-[#1E4E79] bg-[#F0F7FB]' : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-head text-xs font-extrabold text-slate-900">{th.name}</span>
                          <div className="flex items-center gap-1">
                            <span className="h-4 w-4 rounded-full border border-slate-300" style={{ background: th.primary }} />
                            <span className="h-4 w-4 rounded-full border border-slate-300" style={{ background: th.secondary }} />
                            <span className="h-4 w-4 rounded-full border border-slate-300" style={{ background: th.highlight }} />
                          </div>
                        </div>
                        <div className="mt-0.5 text-[10.5px] font-semibold text-[#0F766E]">{th.tagline}</div>
                        <div className="mt-0.5 text-[10.5px] text-slate-500">{th.desc}</div>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="studio-card p-3">
                <div className="mb-2 text-xs font-extrabold text-slate-900">Khổ giấy &amp; Typography A4</div>
                <div className={`${segWrap} mb-3`}>
                  <button type="button" className={segBtn(meta.orientation === 'portrait')} onClick={() => setOrientation('portrait')}>
                    A4 Dọc
                  </button>
                  <button type="button" className={segBtn(meta.orientation === 'landscape')} onClick={() => setOrientation('landscape')}>
                    A4 Ngang
                  </button>
                </div>

                <div className="mb-2.5">
                  <div className="mb-1 flex justify-between text-xs font-semibold text-slate-600">
                    <span>Cỡ chữ (chuẩn lớp 4: 11–11.5pt)</span>
                    <span className="font-bold text-[#1E4E79]">{meta.fontPt}pt</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={14}
                    step={0.5}
                    value={meta.fontPt}
                    onChange={(e) => setMeta({ fontPt: Number(e.target.value) }, 'font')}
                    className="h-4 w-full cursor-pointer accent-[#1E4E79]"
                  />
                </div>

                <div className="mb-2.5">
                  <div className="mb-1 flex justify-between text-xs font-semibold text-slate-600">
                    <span>Lề giấy A4</span>
                    <span className="font-bold text-[#1E4E79]">{meta.margin}mm</span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={20}
                    value={meta.margin}
                    onChange={(e) => setMeta({ margin: Number(e.target.value) }, 'margin')}
                    className="h-4 w-full cursor-pointer accent-[#1E4E79]"
                  />
                </div>

                <label className="flex cursor-pointer items-center gap-2 py-1 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={meta.hideStickersInBw}
                    onChange={(e) => setMeta({ hideStickersInBw: e.target.checked })}
                    className="h-4 w-4 accent-[#1E4E79]"
                  />
                  Tự động ẩn sticker trang trí khi in Đen Trắng
                </label>
                <label className="flex cursor-pointer items-center gap-2 py-1 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={meta.showDeco}
                    onChange={(e) => setMeta({ showDeco: e.target.checked })}
                    className="h-4 w-4 accent-[#1E4E79]"
                  />
                  Hiển thị biểu tượng góc trang lớp 4
                </label>
              </div>
            </div>
          )}

          {tab === 'background' && (
            <div className="flex flex-col gap-3">
              {/* 8 Mẫu nền & khung viền A4 chuyên biệt lớp 4 */}
              <div className="studio-card p-3">
                <div className="mb-2 text-xs font-extrabold text-slate-900">1. 8 Mẫu Nền &amp; Khung viền A4 Lớp 4</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {A4_BACKGROUND_LIST.map((bg) => {
                    const active = meta.bgPreset === bg.id
                    return (
                      <button
                        key={bg.id}
                        type="button"
                        onClick={() => setMeta({ bgPreset: bg.id, bgImage: '', bgType: 'solid' })}
                        className={`flex cursor-pointer flex-col overflow-hidden rounded-xl border-2 text-left transition-all ${
                          active ? 'border-[#1E4E79] ring-2 ring-[#1E4E79]/20' : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div
                          className="h-10 w-full border-b border-slate-200"
                          style={{ backgroundColor: bg.paperColor, ...bg.patternCss }}
                        />
                        <div className="bg-white p-1.5">
                          <div className="truncate text-[11px] font-extrabold text-slate-800">{bg.name}</div>
                          <div className="truncate text-[9.5px] text-slate-500">{bg.subtitle}</div>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Màu nền / Chuyển sắc */}
              <div className="studio-card p-3">
                <div className="mb-2 text-xs font-extrabold text-slate-900">2. Màu giấy &amp; Khung viền</div>
                <div className={`${segWrap} mb-2.5`}>
                  <button type="button" className={segBtn(meta.bgType === 'solid')} onClick={() => setMeta({ bgType: 'solid', bgImage: '' })}>Màu giấy</button>
                  <button type="button" className={segBtn(meta.bgType === 'gradient')} onClick={() => setMeta({ bgType: 'gradient', bgImage: '' })}>Chuyển sắc nhẹ</button>
                </div>

                {meta.bgType === 'solid' ? (
                  <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
                    {PAPER_TINTS_TV4.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        title={c.name}
                        onClick={() => setMeta({ paperBg: c.color, bgType: 'solid', bgImage: '' })}
                        className={`h-7 w-7 cursor-pointer rounded-full border-2 ${
                          meta.paperBg === c.color ? 'border-[#1E4E79] ring-2 ring-[#1E4E79]/30' : 'border-slate-300'
                        }`}
                        style={{ backgroundColor: c.color }}
                      />
                    ))}
                    <label className="flex h-7 cursor-pointer items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2 text-[10.5px] font-bold text-slate-700">
                      Tự chọn
                      <input
                        type="color"
                        value={meta.paperBg || THEMES_TV4[meta.theme].paper}
                        onChange={(e) => setMeta({ paperBg: e.target.value, bgType: 'solid', bgImage: '' })}
                        className="h-4 w-4 cursor-pointer border-0 bg-transparent p-0"
                      />
                    </label>
                  </div>
                ) : (
                  <div className="mb-2.5 grid grid-cols-2 gap-1.5">
                    {GRADIENT_PRESETS_TV4.map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => setMeta({ bgType: 'gradient', bgGrad1: g.c1, bgGrad2: g.c2, bgImage: '' })}
                        className="flex h-9 cursor-pointer items-center justify-center rounded-xl border border-slate-200 text-[11px] font-bold text-slate-700 hover:border-[#1E4E79]"
                        style={{ background: `linear-gradient(135deg, ${g.c1}, ${g.c2})` }}
                      >
                        {g.name}
                      </button>
                    ))}
                  </div>
                )}

                <div className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-700">
                  <span>Màu khung viền</span>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={meta.frameBorderColor || THEMES_TV4[meta.theme].border}
                      onChange={(e) => setMeta({ frameBorderColor: e.target.value })}
                      className="h-6 w-8 cursor-pointer rounded border border-slate-300"
                    />
                    {meta.frameBorderColor && (
                      <button
                        type="button"
                        onClick={() => setMeta({ frameBorderColor: '' })}
                        className="cursor-pointer rounded border border-slate-200 px-1.5 py-0.5 text-[10.5px] font-bold"
                      >
                        Mặc định
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs font-semibold text-slate-600">
                    <span>Độ mờ họa tiết nền</span>
                    <span className="font-bold text-[#1E4E79]">{Math.round(meta.patternOpacity * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={100}
                    step={5}
                    value={Math.round(meta.patternOpacity * 100)}
                    onChange={(e) => setMeta({ patternOpacity: Number(e.target.value) / 100 }, 'patop')}
                    className="h-4 w-full cursor-pointer accent-[#1E4E79]"
                  />
                </div>
              </div>

              {/* Ảnh nền & Chế độ in */}
              <div className="studio-card p-3">
                <div className="mb-2 text-xs font-extrabold text-slate-900">3. Ảnh nền &amp; In ấn an toàn</div>
                <input ref={bgFileRef} type="file" accept="image/*" onChange={handleBgImageFile} className="hidden" />
                <button
                  type="button"
                  onClick={() => bgFileRef.current?.click()}
                  className="mb-2 flex h-8.5 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#1E4E79]/30 bg-[#EFF6FF] text-xs font-bold text-[#1E4E79] hover:bg-blue-100/70"
                >
                  <ImagePlus size={14} /> Tải ảnh nền tùy chỉnh
                </button>
                {meta.bgImage && (
                  <button
                    type="button"
                    onClick={() => setMeta({ bgImage: '' })}
                    className="mb-2 flex h-8 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 text-xs font-bold text-rose-700"
                  >
                    <Trash2 size={13} /> Xóa ảnh nền
                  </button>
                )}

                <label className="flex cursor-pointer items-center justify-between py-1 text-xs font-semibold text-slate-700">
                  <span>Giữ màu nền khi in PDF</span>
                  <input
                    type="checkbox"
                    checked={meta.printKeepBg}
                    onChange={(e) => setMeta({ printKeepBg: e.target.checked })}
                    className="h-4 w-4 accent-[#1E4E79]"
                  />
                </label>
                <label className="flex cursor-pointer items-center justify-between py-1 text-xs font-semibold text-slate-700">
                  <span>Chế độ in tiết kiệm mực</span>
                  <input
                    type="checkbox"
                    checked={meta.printEco}
                    onChange={(e) => setMeta({ printEco: e.target.checked })}
                    className="h-4 w-4 accent-[#1E4E79]"
                  />
                </label>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default ControlPanel
