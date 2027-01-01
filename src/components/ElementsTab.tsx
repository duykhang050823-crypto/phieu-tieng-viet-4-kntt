import React, { useRef, useState } from 'react'
import { ImagePlus, Plus, Search, Sparkles } from 'lucide-react'
import { STICKER_CATEGORIES_TV4, STICKERS_TV4, StickerTV4 } from '../data/stickersTV4'
import type { BlockType, CanvasItem } from '../types/worksheet'

interface ElementsTabProps {
  onAdd: (type: BlockType) => void
  onAddCanvas: (spec: Partial<CanvasItem> & { kind: CanvasItem['kind'] }) => void
}

const BLOCK_CATALOG: { type: BlockType; label: string; desc: string; group: string }[] = [
  { type: 'tv4_reading', label: '1. Ngữ liệu Đọc hiểu & Từ ngữ', desc: 'Trích đoạn đánh số câu ①②③ + chú giải từ ngữ', group: 'Đọc hiểu' },
  { type: 'tv4_evidence', label: '2. Suy luận gắn Bằng chứng', desc: 'Bảng Chi tiết ↔ Suy luận + Trắc nghiệm A–D + Tự luận', group: 'Đọc hiểu' },
  { type: 'tv4_cause_effect', label: '3. Nguyên nhân – Kết quả / Mạch sự việc', desc: 'Chuỗi 3–5 mốc mũi tên hoặc nối cặp NN → KQ', group: 'Đọc hiểu' },
  { type: 'tv4_word_classify', label: '4. Phân loại Từ loại (DT · ĐT · TT)', desc: 'Ngân hàng từ + 2–3 cột phân loại linh hoạt', group: 'LTVC' },
  { type: 'tv4_sentence_structure', label: '5. Phân tích Câu (TN – CN – VN)', desc: 'Bảng 3 cột hoặc gạch chéo / kèm câu hỏi kiểm tra', group: 'LTVC' },
  { type: 'tv4_rhetoric_punct', label: '6. Biện pháp Tu từ & Dấu câu', desc: 'Nhân hoá, So sánh, Gạch ngang, Ngoặc kép, Ngoặc đơn', group: 'LTVC' },
  { type: 'tv4_capital_dict', label: '7. Viết hoa cơ quan & Tra từ điển', desc: 'Tách bộ phận theo NĐ 30/2020 + 4 bước tra từ điển', group: 'LTVC' },
  { type: 'tv4_senses_outline', label: '8. Quan sát 5 Giác quan & Dàn ý 3 phần', desc: 'Bảng 5 giác quan + sơ đồ Mở bài – Thân bài – Kết bài', group: 'Viết' },
  { type: 'tv4_functional_doc', label: '9. Văn bản chức năng (5 biểu mẫu)', desc: 'Báo cáo nhóm, Đơn, Hướng dẫn, Email, Giấy mời', group: 'Viết' },
  { type: 'tv4_writing', label: '10. Khung Viết văn + Dòng kẻ linh hoạt', desc: '4–20 dòng (kẻ ngang lớp 4 / 4-ô-ly / dot-grid) + G:', group: 'Viết' },
  { type: 'tv4_bookcard', label: '11. Phiếu Đọc Sách (Đọc mở rộng)', desc: 'Đúng mẫu SGK TV4 kèm đánh giá 5 sao tô màu', group: 'Đọc MR' },
  { type: 'tv4_editing_checklist', label: '12. Tự rà soát & Chỉnh sửa bài viết', desc: 'Bảng kiểm biên tập + 2 dòng viết lại câu hay hơn', group: 'Viết' },
]

export const ElementsTab: React.FC<ElementsTabProps> = ({ onAdd, onAddCanvas }) => {
  const [subTab, setSubTab] = useState<'blocks' | 'stickers' | 'extras'>('blocks')
  const [query, setQuery] = useState('')
  const [stickerCat, setStickerCat] = useState<string>('all')
  const imgRef = useRef<HTMLInputElement | null>(null)

  const q = query.trim().toLowerCase()
  const filteredBlocks = BLOCK_CATALOG.filter(
    (b) => !q || b.label.toLowerCase().includes(q) || b.desc.toLowerCase().includes(q) || b.group.toLowerCase().includes(q),
  )
  const filteredStickers = STICKERS_TV4.filter(
    (s) => (stickerCat === 'all' || s.category === stickerCat) && (!q || s.name.toLowerCase().includes(q)),
  )

  const handleUploadImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onAddCanvas({ kind: 'image', src: reader.result, name: file.name, w: 180, h: 140 })
      }
    }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="relative">
        <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Tìm khối bài tập, sticker TV4…"
          className="h-9 w-full rounded-xl border border-slate-200 bg-white pl-8 pr-3 text-xs font-semibold text-slate-800 focus:border-[#1E4E79]"
        />
      </div>

      <div className="grid grid-cols-3 gap-1 rounded-xl border border-slate-200 bg-slate-100/80 p-1">
        {[
          { id: 'blocks', label: '12 Khối TV4' },
          { id: 'stickers', label: 'Sticker (32)' },
          { id: 'extras', label: 'Khung & Ảnh' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id as 'blocks' | 'stickers' | 'extras')}
            className={`h-8 cursor-pointer rounded-lg text-[11px] font-bold transition-all ${
              subTab === t.id ? 'bg-white text-[#1E4E79] shadow-xs' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {subTab === 'blocks' && (
        <div className="flex flex-col gap-2">
          {filteredBlocks.map((b) => (
            <button
              key={b.type}
              type="button"
              onClick={() => onAdd(b.type)}
              className="group flex w-full cursor-pointer items-start justify-between gap-2 rounded-xl border border-slate-200 bg-white p-2.5 text-left transition-all hover:border-[#1E4E79] hover:bg-[#F0F7FB]"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-xs font-extrabold text-slate-800 group-hover:text-[#1E4E79]">{b.label}</span>
                </div>
                <div className="mt-0.5 text-[11px] leading-snug text-slate-500">{b.desc}</div>
              </div>
              <span className="mt-0.5 flex h-6 w-6 flex-none items-center justify-center rounded-lg bg-slate-100 text-slate-600 group-hover:bg-[#1E4E79] group-hover:text-white">
                <Plus size={13} />
              </span>
            </button>
          ))}

          <div className="mt-1 rounded-xl border border-dashed border-[#0F766E]/40 bg-[#F0FDFA] p-2.5">
            <div className="mb-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#0F766E]">
              Chân trang Thông tư 27/2020
            </div>
            <button
              type="button"
              onClick={() => onAdd('tv4_footer_tt27')}
              className="flex h-8 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#0F766E]/30 bg-white text-xs font-bold text-[#0F766E] hover:bg-[#CCFBF1]/40"
            >
              <Plus size={13} /> Thêm Khung Tự đánh giá &amp; Nhận xét GV
            </button>
          </div>
        </div>
      )}

      {subTab === 'stickers' && (
        <div className="flex flex-col gap-2.5">
          <div className="flex flex-wrap gap-1">
            {STICKER_CATEGORIES_TV4.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setStickerCat(c.id)}
                className={`cursor-pointer rounded-full border px-2.5 py-1 text-[10.5px] font-bold transition-colors ${
                  stickerCat === c.id
                    ? 'border-[#1E4E79] bg-[#1E4E79] text-white'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {filteredStickers.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onAddCanvas({ kind: 'sticker', stickerId: s.id, w: 68, h: 68 })}
                className="flex cursor-pointer flex-col items-center gap-1 rounded-xl border border-slate-200 bg-white p-2 text-center transition-all hover:border-[#1E4E79] hover:bg-[#F0F7FB]"
                title={`Chèn sticker "${s.name}" lên trang A4`}
              >
                <StickerTV4 id={s.id} size={36} />
                <span className="line-clamp-2 text-[10px] font-bold leading-tight text-slate-700">{s.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {subTab === 'extras' && (
        <div className="flex flex-col gap-2.5">
          <div className="studio-card p-3">
            <div className="mb-2 text-xs font-extrabold text-slate-900">Khung ghi chú &amp; Kí hiệu sư phạm</div>
            <div className="grid grid-cols-1 gap-1.5">
              <button
                type="button"
                onClick={() =>
                  onAddCanvas({
                    kind: 'shape',
                    shape: 'callout',
                    text: 'G: Gợi ý — Đọc kĩ câu ①, ② để tìm bằng chứng trước khi kết luận.',
                    w: 320,
                    h: 64,
                    style: { bg: '#F0FDFA', borderColor: '#0F766E', borderStyle: 'dashed', color: '#115E59', fontSize: 11 },
                  })
                }
                className="flex cursor-pointer items-center gap-2 rounded-xl border border-teal-200 bg-teal-50/60 px-3 py-2 text-left text-xs font-bold text-teal-900 hover:bg-teal-50"
              >
                <Sparkles size={14} className="text-teal-700" /> + Hộp Gợi ý (G:)
              </button>
              <button
                type="button"
                onClick={() =>
                  onAddCanvas({
                    kind: 'shape',
                    shape: 'callout',
                    text: 'M: Câu mẫu — Vào sáng sớm, / những giọt sương / long lanh trên ngọn cỏ.',
                    w: 340,
                    h: 64,
                    style: { bg: '#EFF6FF', borderColor: '#1E4E79', borderStyle: 'solid', color: '#1E3A5F', fontSize: 11 },
                  })
                }
                className="flex cursor-pointer items-center gap-2 rounded-xl border border-blue-200 bg-blue-50/60 px-3 py-2 text-left text-xs font-bold text-[#1E4E79] hover:bg-blue-50"
              >
                <Sparkles size={14} className="text-[#1E4E79]" /> + Hộp Câu mẫu (M:)
              </button>
              <button
                type="button"
                onClick={() =>
                  onAddCanvas({
                    kind: 'shape',
                    shape: 'noteCard',
                    text: 'Ghi nhớ ngữ pháp: Trạng ngữ ngăn cách với nòng cốt câu bằng dấu phẩy.',
                    w: 320,
                    h: 64,
                    style: { bg: '#FFFBEB', borderColor: '#D97706', borderStyle: 'dashed', color: '#92400E', fontSize: 11 },
                  })
                }
                className="flex cursor-pointer items-center gap-2 rounded-xl border border-amber-200 bg-amber-50/60 px-3 py-2 text-left text-xs font-bold text-amber-900 hover:bg-amber-50"
              >
                <Sparkles size={14} className="text-amber-600" /> + Thẻ Ghi nhớ kiến thức
              </button>
            </div>
          </div>

          <div className="studio-card p-3">
            <div className="mb-2 text-xs font-extrabold text-slate-900">Chèn ảnh minh họa từ máy tính</div>
            <input ref={imgRef} type="file" accept="image/*" onChange={handleUploadImage} className="hidden" />
            <button
              type="button"
              onClick={() => imgRef.current?.click()}
              className="flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#1E4E79] text-xs font-bold text-white hover:bg-[#173D5F]"
            >
              <ImagePlus size={14} /> Tải ảnh chèn lên trang A4
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default ElementsTab
