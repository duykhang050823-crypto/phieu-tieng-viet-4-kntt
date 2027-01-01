import React, { createContext, useContext, useState } from 'react'
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Check,
  Copy,
  EyeOff,
  GripVertical,
  Minus,
  Plus,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react'
import { StickerTV4 } from '../data/stickersTV4'
import { isFooterOrEvalBlock } from '../lib/numbering'
import Editable from './Editable'
import type {
  BookCardBlock,
  CapitalDictBlock,
  CauseEffectBlock,
  EditingChecklistBlock,
  EvidenceBlock,
  FooterTT27Block,
  FunctionalDocBlock,
  FunctionalDocKind,
  LineStyle,
  ReadingBlock,
  RhetoricPunctBlock,
  SensesOutlineBlock,
  SentenceStructureBlock,
  WordClassifyBlock,
  WorksheetBlock,
  WritingBlock,
  ZpdLevel,
} from '../types/worksheet'

export interface SheetContextValue {
  show: boolean
  lineArt: boolean
  hideStickersInBw: boolean
  lineStyle: LineStyle
  zpd: ZpdLevel
  baseFontPt: number
  zoom: number
  moveMode: boolean
  selectedId: string | null
  dragId: React.MutableRefObject<string | null>
  onSelect: (id: string | null, kind: 'block') => void
  ub: (blockId: string, fn: (b: WorksheetBlock) => WorksheetBlock, key?: string) => void
  move: (blockId: string, delta: number) => void
  reorder: (fromId: string, toId: string) => void
  dup: (blockId: string) => void
  del: (blockId: string) => void
}

export const SheetCtx = createContext<SheetContextValue | null>(null)

function useSheetCtx(): SheetContextValue {
  const ctx = useContext(SheetCtx)
  if (!ctx) throw new Error('SheetCtx missing')
  return ctx
}

const CIRCLED_NUMS = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨', '⑩']

export const BLOCK_TYPE_NAMES: Record<WorksheetBlock['type'], string> = {
  tv4_reading: 'Ngữ liệu Đọc hiểu',
  tv4_evidence: 'Đọc hiểu gắn Bằng chứng',
  tv4_cause_effect: 'Nguyên nhân – Kết quả / Mạch sự việc',
  tv4_word_classify: 'Phân loại Từ loại',
  tv4_sentence_structure: 'Cấu trúc Câu (TN – CN – VN)',
  tv4_rhetoric_punct: 'Tu từ & Dấu câu',
  tv4_capital_dict: 'Viết hoa & Tra từ điển',
  tv4_senses_outline: '5 Giác quan & Dàn ý 3 phần',
  tv4_functional_doc: 'Văn bản chức năng',
  tv4_writing: 'Viết đoạn / bài văn',
  tv4_bookcard: 'Phiếu Đọc Sách',
  tv4_editing_checklist: 'Tự rà soát & Chỉnh sửa',
  tv4_footer_tt27: 'Đánh giá Thông tư 27',
}

const WritingLines: React.FC<{
  count: number
  styleMode: LineStyle
  sampleText?: string
  showSample?: boolean
}> = ({ count, styleMode, sampleText, showSample }) => {
  if (styleMode === 'dotgrid') {
    const heightMm = Math.max(24, count * 8.5)
    return (
      <div
        className="writing-dotgrid relative mt-1.5 w-full rounded-lg border border-slate-300/90 px-3 py-2"
        style={{ minHeight: `${heightMm}mm` }}
      >
        {showSample && sampleText && (
          <div className="ans text-[0.9em] leading-[1.65]">{sampleText}</div>
        )}
      </div>
    )
  }

  const lines = Array.from({ length: Math.max(1, count) })
  return (
    <div className="relative mt-1 flex flex-col">
      {lines.map((_, idx) => (
        <div
          key={idx}
          className={styleMode === 'oly4' ? 'dline-oly4-sm' : 'dline-tv4'}
        />
      ))}
      {showSample && sampleText && (
        <div
          className={`ans pointer-events-none absolute inset-x-1 top-0.5 text-[0.86em] ${
            styleMode === 'oly4' ? 'leading-[10mm]' : 'leading-[8mm]'
          }`}
        >
          {sampleText}
        </div>
      )}
    </div>
  )
}

const ZpdScaffolds: React.FC<{ block: WorksheetBlock }> = ({ block }) => {
  const { lineArt } = useSheetCtx()
  if (!block.hintText && !block.sampleText && !block.challengeText) return null
  return (
    <div className="mt-1.5 flex flex-col gap-1 text-[0.88em]">
      {block.hintText && (
        <div
          className="rounded-lg border px-2.5 py-1 leading-snug"
          style={{
            borderColor: lineArt ? '#111827' : '#99F6E4',
            backgroundColor: lineArt ? '#FFFFFF' : '#F0FDFA',
            color: lineArt ? '#111827' : '#115E59',
          }}
        >
          <span className="font-extrabold">{block.hintText.startsWith('G:') ? '' : 'G: '}</span>
          {block.hintText}
        </div>
      )}
      {block.sampleText && (
        <div
          className="rounded-lg border px-2.5 py-1 leading-snug"
          style={{
            borderColor: lineArt ? '#111827' : '#BFDBFE',
            backgroundColor: lineArt ? '#FFFFFF' : '#EFF6FF',
            color: lineArt ? '#111827' : '#1E3A5F',
          }}
        >
          <span className="font-extrabold">{block.sampleText.startsWith('M:') ? '' : 'M: '}</span>
          {block.sampleText}
        </div>
      )}
      {block.challengeText && (
        <div
          className="rounded-lg border border-dashed px-2.5 py-1 leading-snug"
          style={{
            borderColor: lineArt ? '#111827' : '#F59E0B',
            backgroundColor: lineArt ? '#FFFFFF' : '#FFFBEB',
            color: lineArt ? '#111827' : '#92400E',
          }}
        >
          <span className="inline-flex items-center gap-1 font-extrabold">
            <Sparkles size={12} className="inline" /> {block.challengeText}
          </span>
        </div>
      )}
    </div>
  )
}

/* ==================== 1. NGỮ LIỆU ĐỌC HIỂU & CHÚ GIẢI TỪ NGỮ ==================== */
const ReadingBlockView: React.FC<{ b: ReadingBlock }> = ({ b }) => {
  const { ub, lineArt } = useSheetCtx()
  const cycleMode = () => {
    const order: ReadingBlock['numberingMode'][] = ['sentence', 'paragraph', 'none']
    const next = order[(order.indexOf(b.numberingMode) + 1) % order.length]
    ub(b.id, (prev) => ({ ...(prev as ReadingBlock), numberingMode: next }))
  }
  return (
    <div className="tv-card">
      <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
        <div className="font-head text-[1.0em] font-extrabold" style={{ color: lineArt ? '#111827' : 'var(--accent)' }}>
          <Editable
            value={b.passageTitle}
            onCommit={(passageTitle) => ub(b.id, (prev) => ({ ...(prev as ReadingBlock), passageTitle }))}
          />
          {b.genre && (
            <span className="ml-2 rounded-full border border-slate-300 bg-white px-2 py-0 text-[0.7em] font-bold text-slate-600">
              {b.genre}
            </span>
          )}
          {b.author && (
            <span className="ml-2 font-body text-[0.78em] font-semibold italic text-slate-500">
              — <Editable value={b.author} onCommit={(author) => ub(b.id, (prev) => ({ ...(prev as ReadingBlock), author }))} />
            </span>
          )}
        </div>
        <button
          type="button"
          data-export-ignore="true"
          onClick={cycleMode}
          className="no-print print:hidden cursor-pointer rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-bold text-slate-600 hover:border-slate-400"
        >
          Đánh số: {b.numberingMode === 'sentence' ? 'Câu ① ② ③' : b.numberingMode === 'paragraph' ? 'Đoạn [1] [2]' : 'Không đánh số'}
        </button>
      </div>

      <div className="font-reading space-y-0.5 text-justify text-[0.94em] leading-[1.45] text-slate-800">
        {b.segments.map((seg, i) => (
          <p key={i} className="m-0 indent-3">
            {b.numberingMode === 'sentence' && (
              <span className="mr-1 font-head font-extrabold" style={{ color: lineArt ? '#111827' : 'var(--secondary)' }}>
                {CIRCLED_NUMS[i] || `(${i + 1})`}
              </span>
            )}
            {b.numberingMode === 'paragraph' && (
              <span className="mr-1.5 font-head text-[0.86em] font-extrabold text-slate-500">[{i + 1}]</span>
            )}
            <Editable
              value={seg}
              multiline
              onCommit={(val) =>
                ub(b.id, (prev) => {
                  const rb = prev as ReadingBlock
                  const nextSegs = [...rb.segments]
                  nextSegs[i] = val
                  return { ...rb, segments: nextSegs }
                })
              }
            />
          </p>
        ))}
      </div>

      {b.glossary.length > 0 && (
        <div
          className="mt-1.5 rounded-lg border-t border-dashed pt-1 text-[0.86em] leading-snug"
          style={{ borderColor: lineArt ? '#111827' : '#CBD5E1' }}
        >
          <span className="font-extrabold" style={{ color: lineArt ? '#111827' : 'var(--secondary)' }}>
            Từ ngữ:{' '}
          </span>
          {b.glossary.map((g, idx) => {
            const cleanMeaning = g.meaning.replace(/\.+$/, '')
            return (
              <span key={idx} className="mr-2.5 inline">
                <strong className="text-slate-900">
                  <Editable
                    value={g.term}
                    onCommit={(term) =>
                      ub(b.id, (prev) => {
                        const rb = prev as ReadingBlock
                        const next = rb.glossary.map((x, j) => (j === idx ? { ...x, term } : x))
                        return { ...rb, glossary: next }
                      })
                    }
                  />
                </strong>
                :{' '}
                <Editable
                  value={cleanMeaning}
                  onCommit={(meaning) =>
                    ub(b.id, (prev) => {
                      const rb = prev as ReadingBlock
                      const next = rb.glossary.map((x, j) => (j === idx ? { ...x, meaning } : x))
                      return { ...rb, glossary: next }
                    })
                  }
                />
                {idx < b.glossary.length - 1 ? '; ' : '.'}
              </span>
            )
          })}
        </div>
      )}
    </div>
  )
}

/* ==================== 2. SUY LUẬN GẮN BẰNG CHỨNG VĂN BẢN ==================== */
const EvidenceBlockView: React.FC<{ b: EvidenceBlock }> = ({ b }) => {
  const { show, ub, lineArt, lineStyle } = useSheetCtx()
  const LETTERS = ['A', 'B', 'C', 'D']
  return (
    <div className="space-y-1.5">
      {(b.mode === 'both' || b.mode === 'table') && (
        <div className="overflow-hidden rounded-lg border" style={{ borderColor: lineArt ? '#111827' : '#CBD5E1' }}>
          <div
            className="grid grid-cols-2 border-b text-[0.86em] font-extrabold"
            style={{
              borderColor: lineArt ? '#111827' : '#CBD5E1',
              backgroundColor: lineArt ? '#FFFFFF' : 'var(--soft)',
              color: lineArt ? '#111827' : 'var(--accent)',
            }}
          >
            <div className="border-r px-2 py-1" style={{ borderColor: lineArt ? '#111827' : '#CBD5E1' }}>
              <Editable value={b.leftHeader} onCommit={(leftHeader) => ub(b.id, (p) => ({ ...(p as EvidenceBlock), leftHeader }))} />
            </div>
            <div className="px-2 py-1">
              <Editable value={b.rightHeader} onCommit={(rightHeader) => ub(b.id, (p) => ({ ...(p as EvidenceBlock), rightHeader }))} />
            </div>
          </div>
          {b.rows.map((row, idx) => (
            <div
              key={idx}
              className="grid grid-cols-2 border-b last:border-b-0 text-[0.88em]"
              style={{ borderColor: lineArt ? '#111827' : '#E2E8F0' }}
            >
              <div className="min-h-[1.9em] border-r px-2 py-1" style={{ borderColor: lineArt ? '#111827' : '#E2E8F0' }}>
                {row.prefillDetail || show ? (
                  <div className={row.prefillDetail ? 'leading-snug text-slate-800' : 'ans leading-snug'}>
                    <Editable
                      value={row.detail}
                      multiline
                      onCommit={(detail) =>
                        ub(b.id, (p) => {
                          const eb = p as EvidenceBlock
                          return { ...eb, rows: eb.rows.map((r, j) => (j === idx ? { ...r, detail } : r)) }
                        })
                      }
                    />
                  </div>
                ) : (
                  <div className="border-b border-dotted border-slate-400 pb-0.5 text-[0.82em] italic text-slate-400">
                    {row.detailHint || '\u00A0'}
                  </div>
                )}
              </div>
              <div className="min-h-[1.9em] px-2 py-1">
                {show ? (
                  <div className="ans leading-snug">
                    <Editable
                      value={row.inference}
                      multiline
                      onCommit={(inference) =>
                        ub(b.id, (p) => {
                          const eb = p as EvidenceBlock
                          return { ...eb, rows: eb.rows.map((r, j) => (j === idx ? { ...r, inference } : r)) }
                        })
                      }
                    />
                  </div>
                ) : (
                  <div className="pt-2.5 border-b border-dotted border-slate-400" />
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {(b.mode === 'both' || b.mode === 'mcq') && b.mcqs.length > 0 && (
        <div className="space-y-1">
          {b.mcqs.map((q, qi) => (
            <div key={qi} className="rounded-lg border border-slate-200/90 bg-white/80 px-2 py-1">
              <div className="mb-1 text-[0.9em] font-bold text-slate-900">
                <Editable
                  value={q.question}
                  onCommit={(question) =>
                    ub(b.id, (p) => {
                      const eb = p as EvidenceBlock
                      return { ...eb, mcqs: eb.mcqs.map((x, j) => (j === qi ? { ...x, question } : x)) }
                    })
                  }
                />
              </div>
              <div className="grid grid-cols-2 gap-1 text-[0.87em]">
                {q.options.map((opt, oi) => {
                  const isCorrect = q.answerIndex === oi
                  return (
                    <div
                      key={oi}
                      onClick={() => {
                        if (!show) return
                        ub(b.id, (p) => {
                          const eb = p as EvidenceBlock
                          return { ...eb, mcqs: eb.mcqs.map((x, j) => (j === qi ? { ...x, answerIndex: oi } : x)) }
                        })
                      }}
                      className={`flex items-start gap-1.5 rounded-md border px-1.5 py-0.5 ${
                        show && isCorrect
                          ? 'border-rose-500 bg-rose-50 font-bold text-rose-700'
                          : 'border-slate-200 bg-white text-slate-800'
                      } ${show ? 'cursor-pointer' : ''}`}
                    >
                      <span
                        className={`mt-0.5 flex h-4.5 w-4.5 flex-none items-center justify-center rounded-full border text-[0.78em] font-extrabold ${
                          show && isCorrect
                            ? 'border-rose-600 bg-rose-600 text-white'
                            : 'border-slate-400 text-slate-700'
                        }`}
                      >
                        {LETTERS[oi]}
                      </span>
                      <span className="min-w-0 flex-1 leading-snug">
                        <Editable
                          value={opt}
                          onCommit={(val) =>
                            ub(b.id, (p) => {
                              const eb = p as EvidenceBlock
                              return {
                                ...eb,
                                mcqs: eb.mcqs.map((x, j) =>
                                  j === qi ? { ...x, options: x.options.map((o, k) => (k === oi ? val : o)) } : x,
                                ),
                              }
                            })
                          }
                        />
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {b.shortQuestion && (
        <div className="pt-0.5">
          <div className="text-[0.94em] font-bold text-slate-800">
            <Editable
              value={b.shortQuestion}
              onCommit={(shortQuestion) => ub(b.id, (p) => ({ ...(p as EvidenceBlock), shortQuestion }))}
            />
          </div>
          <WritingLines
            count={b.shortLines || 2}
            styleMode={lineStyle}
            sampleText={b.shortAnswer}
            showSample={show}
          />
        </div>
      )}
      <ZpdScaffolds block={b} />
    </div>
  )
}

/* ==================== 3. SƠ ĐỒ NGUYÊN NHÂN – KẾT QUẢ / TÓM TẮT SỰ VIỆC ==================== */
const CauseEffectBlockView: React.FC<{ b: CauseEffectBlock }> = ({ b }) => {
  const { show, ub, lineArt } = useSheetCtx()
  const toggleVariant = () => {
    ub(b.id, (p) => {
      const cb = p as CauseEffectBlock
      return { ...cb, variant: cb.variant === 'timeline' ? 'pairs' : 'timeline' }
    })
  }
  return (
    <div>
      <div data-export-ignore="true" className="no-print print:hidden mb-1.5 flex items-center justify-end gap-1.5">
        <button
          type="button"
          onClick={toggleVariant}
          className="cursor-pointer rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10.5px] font-bold text-slate-600 hover:border-slate-400"
        >
          Dạng: {b.variant === 'timeline' ? 'Chuỗi mốc sự việc' : 'Cặp Nguyên nhân → Kết quả'} (Đổi)
        </button>
      </div>

      {b.variant === 'timeline' ? (
        <div className="flex flex-wrap items-stretch gap-2">
          {b.steps.map((step, idx) => (
            <React.Fragment key={idx}>
              <div
                className="flex min-w-[130px] flex-1 flex-col rounded-xl border p-2"
                style={{
                  borderColor: lineArt ? '#111827' : 'var(--accent)',
                  backgroundColor: lineArt ? '#FFFFFF' : idx === 0 ? 'var(--soft)' : '#FFFFFF',
                }}
              >
                <div
                  className="mb-1 text-[0.8em] font-extrabold uppercase tracking-wide"
                  style={{ color: lineArt ? '#111827' : 'var(--accent)' }}
                >
                  <Editable
                    value={step.label}
                    onCommit={(label) =>
                      ub(b.id, (p) => {
                        const cb = p as CauseEffectBlock
                        return { ...cb, steps: cb.steps.map((s, j) => (j === idx ? { ...s, label } : s)) }
                      })
                    }
                  />
                </div>
                <div className="min-h-[3.1em] flex-1 text-[0.88em] leading-snug">
                  {step.prefilled && step.content ? (
                    <Editable
                      value={step.content}
                      multiline
                      onCommit={(content) =>
                        ub(b.id, (p) => {
                          const cb = p as CauseEffectBlock
                          return { ...cb, steps: cb.steps.map((s, j) => (j === idx ? { ...s, content } : s)) }
                        })
                      }
                    />
                  ) : show ? (
                    <span className="ans">{step.answer}</span>
                  ) : (
                    <div className="flex flex-col gap-2 pt-2">
                      <div className="border-b border-dotted border-slate-400" />
                      <div className="border-b border-dotted border-slate-400" />
                      <div className="border-b border-dotted border-slate-400" />
                    </div>
                  )}
                </div>
              </div>
              {idx < b.steps.length - 1 && (
                <div className="flex flex-none items-center justify-center text-slate-500">
                  <ArrowRight size={16} strokeWidth={2.5} />
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {b.pairs.map((pair, idx) => (
            <div key={idx} className="grid grid-cols-[1fr_24px_1fr] items-center gap-1.5">
              <div
                className="min-h-[3.3em] rounded-xl border p-2 text-[0.9em]"
                style={{
                  borderColor: lineArt ? '#111827' : '#93C5FD',
                  backgroundColor: lineArt ? '#FFFFFF' : '#F8FAFC',
                }}
              >
                <div className="mb-0.5 text-[0.76em] font-extrabold uppercase text-[#1E4E79]">Nguyên nhân {idx + 1}</div>
                <Editable
                  value={pair.cause}
                  multiline
                  onCommit={(cause) =>
                    ub(b.id, (p) => {
                      const cb = p as CauseEffectBlock
                      return { ...cb, pairs: cb.pairs.map((x, j) => (j === idx ? { ...x, cause } : x)) }
                    })
                  }
                />
              </div>
              <div className="flex justify-center font-extrabold text-slate-600">
                <ArrowRight size={18} strokeWidth={2.6} />
              </div>
              <div
                className="min-h-[3.3em] rounded-xl border p-2 text-[0.9em]"
                style={{
                  borderColor: lineArt ? '#111827' : '#5EEAD4',
                  backgroundColor: lineArt ? '#FFFFFF' : '#F0FDFA',
                }}
              >
                <div className="mb-0.5 text-[0.76em] font-extrabold uppercase text-[#0F766E]">Kết quả {idx + 1}</div>
                {show ? (
                  <div className="ans">
                    <Editable
                      value={pair.effect}
                      multiline
                      onCommit={(effect) =>
                        ub(b.id, (p) => {
                          const cb = p as CauseEffectBlock
                          return { ...cb, pairs: cb.pairs.map((x, j) => (j === idx ? { ...x, effect } : x)) }
                        })
                      }
                    />
                  </div>
                ) : (
                  <div className="flex flex-col gap-2.5 pt-2">
                    <div className="border-b border-dotted border-slate-400" />
                    <div className="border-b border-dotted border-slate-400" />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      <ZpdScaffolds block={b} />
    </div>
  )
}

/* ==================== 4. PHÂN LOẠI TỪ LOẠI ==================== */
const WordClassifyBlockView: React.FC<{ b: WordClassifyBlock }> = ({ b }) => {
  const { show, ub, lineArt } = useSheetCtx()
  return (
    <div className="space-y-1.5">
      <div
        className="flex flex-wrap items-center gap-1 rounded-lg border border-dashed px-2 py-1"
        style={{
          borderColor: lineArt ? '#111827' : 'var(--accent)',
          backgroundColor: lineArt ? '#FFFFFF' : 'var(--soft)',
        }}
      >
        <span className="mr-1 text-[0.8em] font-extrabold uppercase text-slate-600">Ngân hàng từ:</span>
        {b.wordBank.map((w, idx) => (
          <span
            key={idx}
            className="inline-flex items-center rounded-md border bg-white px-1.5 py-0 text-[0.86em] font-bold text-slate-800"
            style={{ borderColor: lineArt ? '#111827' : '#CBD5E1' }}
          >
            <Editable
              value={w}
              onCommit={(val) =>
                ub(b.id, (p) => {
                  const wb = p as WordClassifyBlock
                  return { ...wb, wordBank: wb.wordBank.map((x, j) => (j === idx ? val : x)) }
                })
              }
            />
          </span>
        ))}
      </div>

      <div
        className="grid gap-1.5"
        style={{ gridTemplateColumns: `repeat(${Math.min(4, Math.max(2, b.categories.length))}, minmax(0, 1fr))` }}
      >
        {b.categories.map((cat, idx) => (
          <div
            key={cat.id}
            className="flex flex-col overflow-hidden rounded-lg border bg-white"
            style={{ borderColor: lineArt ? '#111827' : '#CBD5E1' }}
          >
            <div
              className="border-b px-2 py-1 text-center"
              style={{
                borderColor: lineArt ? '#111827' : '#CBD5E1',
                backgroundColor: lineArt ? '#FFFFFF' : 'var(--band)',
              }}
            >
              <div className="font-head text-[0.86em] font-extrabold" style={{ color: lineArt ? '#111827' : 'var(--accent)' }}>
                <Editable
                  value={cat.title}
                  onCommit={(title) =>
                    ub(b.id, (p) => {
                      const wb = p as WordClassifyBlock
                      return { ...wb, categories: wb.categories.map((c, j) => (j === idx ? { ...c, title } : c)) }
                    })
                  }
                />
              </div>
              {cat.subtitle && <div className="text-[0.72em] leading-tight text-slate-600">{cat.subtitle}</div>}
            </div>
            <div className="min-h-[2.3em] flex-1 p-1.5 text-[0.86em]">
              {show ? (
                <div className="ans leading-snug">{cat.answers.join(', ')}</div>
              ) : (
                <div className="flex flex-col gap-1.5">
                  {cat.sampleWord && (
                    <div className="text-[0.82em] italic text-slate-500">
                      M: <span className="font-bold text-slate-700">{cat.sampleWord}</span>
                    </div>
                  )}
                  <div className="border-b border-dotted border-slate-400 pt-1" />
                  <div className="border-b border-dotted border-slate-400 pt-1" />
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
      <ZpdScaffolds block={b} />
    </div>
  )
}

/* ==================== 5. PHÂN TÍCH CẤU TRÚC CÂU (TN - CN - VN) ==================== */
const SentenceStructureBlockView: React.FC<{ b: SentenceStructureBlock }> = ({ b }) => {
  const { show, ub, lineArt } = useSheetCtx()
  const toggleDisplay = () => {
    ub(b.id, (p) => {
      const sb = p as SentenceStructureBlock
      return { ...sb, displayMode: sb.displayMode === 'table' ? 'slash' : 'table' }
    })
  }
  return (
    <div className="space-y-1.5">
      <div data-export-ignore="true" className="no-print print:hidden flex justify-end">
        <button
          type="button"
          onClick={toggleDisplay}
          className="cursor-pointer rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10.5px] font-bold text-slate-600 hover:border-slate-400"
        >
          Chế độ: {b.displayMode === 'table' ? 'Bảng 3 cột TN | CN | VN' : 'Gạch chéo / trực tiếp'} (Đổi)
        </button>
      </div>

      {b.displayMode === 'slash' ? (
        <div className="space-y-2">
          {b.items.map((item, idx) => (
            <div key={idx} className="rounded-lg border border-slate-200 bg-white px-2.5 py-2">
              <div className="font-medium text-slate-900">
                <span className="mr-1.5 font-extrabold text-slate-500">{String.fromCharCode(97 + idx)})</span>
                {show ? (
                  <span className="ans">{item.slashed}</span>
                ) : (
                  <Editable
                    value={item.sentence}
                    onCommit={(sentence) =>
                      ub(b.id, (p) => {
                        const sb = p as SentenceStructureBlock
                        return { ...sb, items: sb.items.map((x, j) => (j === idx ? { ...x, sentence } : x)) }
                      })
                    }
                  />
                )}
              </div>
              <div className="mt-1.5 flex flex-wrap gap-3 text-[0.84em] text-slate-600">
                <span>
                  <strong>TN:</strong> {show ? <span className="ans">{item.tn || '(Không có)'}</span> : '………………………'}
                </span>
                <span>
                  <strong>CN:</strong> {show ? <span className="ans">{item.cn}</span> : '………………………'}
                </span>
                <span>
                  <strong>VN:</strong> {show ? <span className="ans">{item.vn}</span> : '……………………………'}
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-1.5">
          <div className="rounded-lg border border-slate-200/90 bg-slate-50/70 px-2.5 py-1.5 text-[0.9em]">
            {b.items.map((it, idx) => (
              <div key={idx} className="leading-relaxed">
                <strong className="mr-1 text-[#1E4E79]">{String.fromCharCode(97 + idx)})</strong>
                <Editable
                  value={it.sentence}
                  onCommit={(sentence) =>
                    ub(b.id, (p) => {
                      const sb = p as SentenceStructureBlock
                      return { ...sb, items: sb.items.map((x, j) => (j === idx ? { ...x, sentence } : x)) }
                    })
                  }
                />
              </div>
            ))}
          </div>

          <div className="overflow-hidden rounded-lg border" style={{ borderColor: lineArt ? '#111827' : '#CBD5E1' }}>
            <div
              className="grid grid-cols-[28px_1fr_1fr_1.2fr] border-b text-center text-[0.84em] font-extrabold"
              style={{
                borderColor: lineArt ? '#111827' : '#CBD5E1',
                backgroundColor: lineArt ? '#FFFFFF' : 'var(--soft)',
                color: lineArt ? '#111827' : 'var(--accent)',
              }}
            >
              <div className="border-r py-1.5" style={{ borderColor: lineArt ? '#111827' : '#CBD5E1' }}>Câu</div>
              <div className="border-r px-1.5 py-1" style={{ borderColor: lineArt ? '#111827' : '#CBD5E1' }}>
                Trạng ngữ (TN)
                {b.showDiagnosticQuestions && (
                  <div className="text-[0.8em] font-medium text-slate-500">Khi nào? Ở đâu? Vì sao? Bằng gì?</div>
                )}
              </div>
              <div className="border-r px-1.5 py-1" style={{ borderColor: lineArt ? '#111827' : '#CBD5E1' }}>
                Chủ ngữ (CN)
                {b.showDiagnosticQuestions && (
                  <div className="text-[0.8em] font-medium text-slate-500">Ai? Cái gì? Con gì?</div>
                )}
              </div>
              <div className="px-1.5 py-1">
                Vị ngữ (VN)
                {b.showDiagnosticQuestions && (
                  <div className="text-[0.8em] font-medium text-slate-500">Làm gì? Thế nào? Là gì?</div>
                )}
              </div>
            </div>

            {b.items.map((it, idx) => (
              <div
                key={idx}
                className="grid grid-cols-[28px_1fr_1fr_1.2fr] border-b last:border-b-0 text-[0.88em]"
                style={{ borderColor: lineArt ? '#111827' : '#E2E8F0' }}
              >
                <div className="flex items-center justify-center border-r font-bold text-slate-600" style={{ borderColor: lineArt ? '#111827' : '#E2E8F0' }}>
                  {String.fromCharCode(97 + idx)}
                </div>
                <div className="min-h-[2.4em] border-r px-2 py-1.5" style={{ borderColor: lineArt ? '#111827' : '#E2E8F0' }}>
                  {show ? (
                    <span className="ans">
                      {it.tn || '—'} {it.tnType ? <em className="text-[0.85em] font-semibold">({it.tnType})</em> : ''}
                    </span>
                  ) : null}
                </div>
                <div className="min-h-[2.4em] border-r px-2 py-1.5" style={{ borderColor: lineArt ? '#111827' : '#E2E8F0' }}>
                  {show ? <span className="ans">{it.cn}</span> : null}
                </div>
                <div className="min-h-[2.4em] px-2 py-1.5">{show ? <span className="ans">{it.vn}</span> : null}</div>
              </div>
            ))}
          </div>
        </div>
      )}
      <ZpdScaffolds block={b} />
    </div>
  )
}

/* ==================== 6. BIỆN PHÁP TU TỪ & DẤU CÂU ==================== */
const renderClozeText = (text: string, show: boolean) => {
  const parts = text.split(/(\[[^\]]+\])/g)
  return parts.map((seg, i) => {
    const m = seg.match(/^\[([^\]]+)\]$/)
    if (!m) return <React.Fragment key={i}>{seg}</React.Fragment>
    return (
      <span key={i} className="cloze-box">
        {show ? <span className="ans">{m[1]}</span> : '\u00A0'}
      </span>
    )
  })
}

const RhetoricPunctBlockView: React.FC<{ b: RhetoricPunctBlock }> = ({ b }) => {
  const { show, ub, lineArt } = useSheetCtx()
  return (
    <div className="space-y-2">
      {b.items.map((item, idx) => (
        <div
          key={idx}
          className="rounded-xl border bg-white p-2.5 text-[0.92em]"
          style={{ borderColor: lineArt ? '#111827' : '#CBD5E1' }}
        >
          <div className="leading-[1.7] text-slate-900">
            <strong className="mr-1.5" style={{ color: lineArt ? '#111827' : 'var(--accent)' }}>
              {String.fromCharCode(97 + idx)})
            </strong>
            {b.subMode === 'punctuation' ? (
              renderClozeText(item.sentence, show)
            ) : (
              <Editable
                value={item.sentence}
                multiline
                onCommit={(sentence) =>
                  ub(b.id, (p) => {
                    const rp = p as RhetoricPunctBlock
                    return { ...rp, items: rp.items.map((x, j) => (j === idx ? { ...x, sentence } : x)) }
                  })
                }
              />
            )}
          </div>
          <div className="mt-1.5 grid grid-cols-2 gap-2 border-t border-dashed border-slate-200 pt-1.5 text-[0.88em]">
            <div>
              <span className="font-bold text-slate-700">
                {b.subMode === 'punctuation' ? 'Dấu câu đã điền:' : 'Hình ảnh tu từ:'}{' '}
              </span>
              {show ? <span className="ans">{item.targetFeature}</span> : <span className="inline-block w-36 border-b border-dotted border-slate-400" />}
            </div>
            <div>
              <span className="font-bold text-slate-700">
                {b.subMode === 'punctuation' ? 'Công dụng:' : 'Cách nhân hoá / Tác dụng:'}{' '}
              </span>
              {show ? <span className="ans">{item.methodOrRole}</span> : <span className="inline-block w-44 border-b border-dotted border-slate-400" />}
            </div>
          </div>
        </div>
      ))}
      <ZpdScaffolds block={b} />
    </div>
  )
}

/* ==================== 7. QUY TẮC VIẾT HOA & TRA TỪ ĐIỂN 4 BƯỚC ==================== */
const CapitalDictBlockView: React.FC<{ b: CapitalDictBlock }> = ({ b }) => {
  const { show, ub, lineArt } = useSheetCtx()
  const cycleSub = () => {
    const order: CapitalDictBlock['subMode'][] = ['capital', 'dictionary', 'both']
    const next = order[(order.indexOf(b.subMode) + 1) % order.length]
    ub(b.id, (p) => ({ ...(p as CapitalDictBlock), subMode: next }))
  }
  return (
    <div className="space-y-2">
      <div data-export-ignore="true" className="no-print print:hidden flex justify-end">
        <button
          type="button"
          onClick={cycleSub}
          className="cursor-pointer rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10.5px] font-bold text-slate-600 hover:border-slate-400"
        >
          Hiển thị: {b.subMode === 'capital' ? 'Viết hoa cơ quan' : b.subMode === 'dictionary' ? 'Tra từ điển 4 bước' : 'Cả hai'}
        </button>
      </div>

      {(b.subMode === 'capital' || b.subMode === 'both') && (
        <div className="overflow-hidden rounded-lg border" style={{ borderColor: lineArt ? '#111827' : '#CBD5E1' }}>
          <div
            className="grid grid-cols-[1.1fr_1.1fr_1.2fr] border-b text-[0.84em] font-extrabold"
            style={{
              borderColor: lineArt ? '#111827' : '#CBD5E1',
              backgroundColor: lineArt ? '#FFFFFF' : 'var(--soft)',
              color: lineArt ? '#111827' : 'var(--accent)',
            }}
          >
            <div className="border-r px-2 py-1.5" style={{ borderColor: lineArt ? '#111827' : '#CBD5E1' }}>Tên chưa viết hoa</div>
            <div className="border-r px-2 py-1.5" style={{ borderColor: lineArt ? '#111827' : '#CBD5E1' }}>Tách bộ phận (dấu /)</div>
            <div className="px-2 py-1.5">Viết lại đúng (NĐ 30/2020)</div>
          </div>
          {b.orgRows.map((row, idx) => (
            <div
              key={idx}
              className="grid grid-cols-[1.1fr_1.1fr_1.2fr] border-b last:border-b-0 text-[0.88em]"
              style={{ borderColor: lineArt ? '#111827' : '#E2E8F0' }}
            >
              <div className="border-r px-2 py-1.5 text-slate-700" style={{ borderColor: lineArt ? '#111827' : '#E2E8F0' }}>
                <Editable
                  value={row.rawName}
                  onCommit={(rawName) =>
                    ub(b.id, (p) => {
                      const cd = p as CapitalDictBlock
                      return { ...cd, orgRows: cd.orgRows.map((r, j) => (j === idx ? { ...r, rawName } : r)) }
                    })
                  }
                />
              </div>
              <div className="min-h-[2.2em] border-r px-2 py-1.5" style={{ borderColor: lineArt ? '#111827' : '#E2E8F0' }}>
                {show ? <span className="ans">{row.parts.join(' / ')}</span> : idx === 0 ? <span className="text-slate-400 italic">M: Tập đoàn / Điện lực / Việt Nam</span> : null}
              </div>
              <div className="min-h-[2.2em] px-2 py-1.5">
                {show ? <span className="ans">{row.correctName}</span> : null}
              </div>
            </div>
          ))}
        </div>
      )}

      {(b.subMode === 'dictionary' || b.subMode === 'both') && (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-300 bg-white p-2.5 text-[0.88em]">
            <div className="mb-1 font-head font-extrabold text-[#1E4E79]">4 bước tra từ điển Tiếng Việt</div>
            <ol className="m-0 list-decimal space-y-0.5 pl-4 text-slate-700">
              <li>Xác định chữ cái đầu của từ cần tra theo bảng chữ cái.</li>
              <li>Mở mục chữ cái đó trong từ điển; dò theo chữ cái tiếp theo.</li>
              <li>Đọc kí hiệu từ loại (d., đg., t.) và các nghĩa của từ.</li>
              <li>Chọn đúng nghĩa phù hợp với ngữ cảnh trong câu.</li>
            </ol>
          </div>
          <div
            className="rounded-xl border p-2.5 text-[0.88em]"
            style={{
              borderColor: lineArt ? '#111827' : '#99F6E4',
              backgroundColor: lineArt ? '#FFFFFF' : '#F0FDFA',
            }}
          >
            <div className="mb-1 font-head font-extrabold text-[#0F766E]">Phiếu mục từ từ điển</div>
            <div className="space-y-1">
              <div>
                <strong>Từ cần tra:</strong>{' '}
                <span className="font-extrabold text-[#1E4E79]">
                  <Editable
                    value={b.dictEntry.word}
                    onCommit={(word) =>
                      ub(b.id, (p) => ({ ...(p as CapitalDictBlock), dictEntry: { ...(p as CapitalDictBlock).dictEntry, word } }))
                    }
                  />
                </span>
              </div>
              <div>
                <strong>Từ loại:</strong> {show ? <span className="ans">{b.dictEntry.pos}</span> : '…………………'}
              </div>
              <div>
                <strong>Nghĩa:</strong> {show ? <span className="ans">{b.dictEntry.definition}</span> : '…………………………………………'}
              </div>
              <div>
                <strong>Đặt câu ví dụ:</strong> {show ? <span className="ans">{b.dictEntry.example}</span> : '………………………………'}
              </div>
            </div>
          </div>
        </div>
      )}
      <ZpdScaffolds block={b} />
    </div>
  )
}

/* ==================== 8. QUAN SÁT 5 GIÁC QUAN & LẬP DÀN Ý 3 PHẦN ==================== */
const SensesOutlineBlockView: React.FC<{ b: SensesOutlineBlock }> = ({ b }) => {
  const { show, ub, lineArt } = useSheetCtx()
  return (
    <div className="space-y-2">
      <div data-export-ignore="true" className="no-print print:hidden flex justify-end gap-1.5">
        <button
          type="button"
          onClick={() => ub(b.id, (p) => ({ ...(p as SensesOutlineBlock), showSenses: !(p as SensesOutlineBlock).showSenses }))}
          className="cursor-pointer rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10.5px] font-bold text-slate-600"
        >
          {b.showSenses ? 'Ẩn bảng 5 giác quan' : 'Hiện bảng 5 giác quan'}
        </button>
      </div>

      {b.showSenses && (
        <div className="grid grid-cols-5 gap-1.5 text-[0.84em]">
          {b.senses.map((s, idx) => (
            <div
              key={idx}
              className="flex flex-col rounded-xl border bg-white p-1.5"
              style={{ borderColor: lineArt ? '#111827' : '#CBD5E1' }}
            >
              <div className="mb-0.5 font-head font-extrabold" style={{ color: lineArt ? '#111827' : 'var(--accent)' }}>
                {s.sense}
              </div>
              <div className="mb-1 text-[0.84em] text-slate-500">{s.prompt}</div>
              <div className="min-h-[2.6em] flex-1 border-t border-dotted border-slate-300 pt-1">
                {show ? <span className="ans">{s.sampleAnswer}</span> : null}
              </div>
            </div>
          ))}
        </div>
      )}

      {b.showOutline && (
        <div className="grid grid-cols-3 gap-2 text-[0.88em]">
          {b.outline.map((part, idx) => (
            <div
              key={idx}
              className="flex flex-col rounded-xl border bg-white p-2"
              style={{ borderColor: lineArt ? '#111827' : 'var(--accent)' }}
            >
              <div className="flex items-center justify-between gap-1 border-b border-dashed border-slate-200 pb-1">
                <span className="font-head font-extrabold" style={{ color: lineArt ? '#111827' : 'var(--accent)' }}>
                  {idx + 1}. {part.part}
                </span>
                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[0.75em] font-bold text-slate-600">{part.subStyle}</span>
              </div>
              <div className="mt-1 text-[0.85em] text-slate-600">{part.guide}</div>
              <div className="mt-1.5 min-h-[3.2em] flex-1">
                {show ? (
                  <span className="ans">{part.sample}</span>
                ) : (
                  <div className="flex flex-col gap-2.5 pt-2">
                    <div className="border-b border-dotted border-slate-400" />
                    <div className="border-b border-dotted border-slate-400" />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      <ZpdScaffolds block={b} />
    </div>
  )
}

/* ==================== 9. VĂN BẢN CHỨC NĂNG (5 BIỂU MẪU CHUẨN SGK TV4) ==================== */
const DOC_KINDS: { id: FunctionalDocKind; label: string }[] = [
  { id: 'report', label: 'Báo cáo nhóm' },
  { id: 'application', label: 'Đơn' },
  { id: 'guide', label: 'Hướng dẫn' },
  { id: 'email', label: 'Thư điện tử (Email)' },
  { id: 'invitation', label: 'Giấy mời' },
]

const FunctionalDocBlockView: React.FC<{ b: FunctionalDocBlock }> = ({ b }) => {
  const { show, ub, lineArt } = useSheetCtx()
  const switchKind = (kind: FunctionalDocKind) => {
    const titles: Record<FunctionalDocKind, string> = {
      report: 'BÁO CÁO THẢO LUẬN NHÓM',
      application: 'ĐƠN XIN THAM GIA CÂU LẠC BỘ',
      guide: 'HƯỚNG DẪN THỰC HIỆN CÔNG VIỆC / SỬ DỤNG SẢN PHẨM',
      email: 'SOẠN THƯ ĐIỆN TỬ (EMAIL)',
      invitation: 'GIẤY MỜI THAM DỰ NGÀY HỘI',
    }
    ub(b.id, (p) => ({ ...(p as FunctionalDocBlock), docKind: kind, docTitle: titles[kind] }))
  }

  return (
    <div className="space-y-1.5">
      <div data-export-ignore="true" className="no-print print:hidden flex flex-wrap justify-end gap-1">
        {DOC_KINDS.map((k) => (
          <button
            key={k.id}
            type="button"
            onClick={() => switchKind(k.id)}
            className={`cursor-pointer rounded-md border px-2 py-0.5 text-[10.5px] font-bold transition-colors ${
              b.docKind === k.id
                ? 'border-[#1E4E79] bg-[#1E4E79] text-white'
                : 'border-slate-200 bg-white text-slate-600 hover:border-slate-400'
            }`}
          >
            {k.label}
          </button>
        ))}
      </div>

      {b.docKind === 'email' ? (
        <div
          className="overflow-hidden rounded-xl border bg-white text-[0.9em]"
          style={{ borderColor: lineArt ? '#111827' : '#94A3B8' }}
        >
          <div
            className="flex items-center justify-between border-b px-3 py-1.5 font-head text-[0.88em] font-extrabold"
            style={{
              borderColor: lineArt ? '#111827' : '#CBD5E1',
              backgroundColor: lineArt ? '#FFFFFF' : 'var(--band)',
              color: lineArt ? '#111827' : 'var(--accent)',
            }}
          >
            <span>Thư mới (Email)</span>
            <span className="text-[0.85em] font-semibold text-slate-500">Soạn thảo chuẩn Tiếng Việt 4</span>
          </div>
          <div className="divide-y divide-slate-200 px-3">
            <div className="flex gap-2 py-1.5">
              <strong className="w-20 flex-none text-slate-600">Đến:</strong>
              <span className="flex-1 text-slate-800">{b.fields.to || '……………………………………………………'}</span>
            </div>
            <div className="flex gap-2 py-1.5">
              <strong className="w-20 flex-none text-slate-600">Chủ đề:</strong>
              <span className="flex-1 font-semibold text-slate-900">
                <Editable
                  value={b.fields.subject || ''}
                  onCommit={(subject) => ub(b.id, (p) => ({ ...(p as FunctionalDocBlock), fields: { ...(p as FunctionalDocBlock).fields, subject } }))}
                />
              </span>
            </div>
            <div className="py-2">
              <div className="font-semibold text-slate-700">{b.fields.greeting || 'Chào bạn thân mến,'}</div>
              {show && b.answers?.body ? (
                <div className="ans my-1.5">{b.answers.body}</div>
              ) : (
                <div className="my-2 flex flex-col gap-3">
                  <div className="border-b border-dotted border-slate-400" />
                  <div className="border-b border-dotted border-slate-400" />
                  <div className="border-b border-dotted border-slate-400" />
                </div>
              )}
              <div className="mt-1 text-right italic text-slate-700">{b.fields.closing || 'Thân ái, Bạn của cậu'}</div>
            </div>
            <div className="flex items-center justify-between py-1.5 text-[0.86em] text-slate-600">
              <span>
                <strong>Tệp đính kèm:</strong> {b.fields.attachment || '…………………………'}
              </span>
              <span className="rounded-md border border-slate-300 px-2.5 py-0.5 font-bold">Gửi thư</span>
            </div>
          </div>
        </div>
      ) : b.docKind === 'application' ? (
        <div className="rounded-xl border bg-white p-3 text-[0.9em]" style={{ borderColor: lineArt ? '#111827' : '#94A3B8' }}>
          <div className="text-center font-head font-extrabold uppercase leading-tight text-slate-900">
            CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
            <div className="text-[0.9em] font-bold normal-case underline">Độc lập – Tự do – Hạnh phúc</div>
          </div>
          <div className="my-2 text-center font-head text-[1.06em] font-extrabold uppercase" style={{ color: lineArt ? '#111827' : 'var(--accent)' }}>
            <Editable value={b.docTitle} onCommit={(docTitle) => ub(b.id, (p) => ({ ...(p as FunctionalDocBlock), docTitle }))} />
          </div>
          <div className="space-y-1.5">
            <div><strong>Kính gửi:</strong> {b.fields.recipient || '………………………………………………………………'}</div>
            <div>{b.fields.applicant || 'Em tên là: …………………………………… Học sinh lớp: 4……'}</div>
            <div><strong>Nội dung trình bày &amp; lời hứa:</strong></div>
            {show && b.answers?.reason ? (
              <div className="ans">{b.answers.reason}</div>
            ) : (
              <div className="space-y-3 pt-1">
                <div className="border-b border-dotted border-slate-400" />
                <div className="border-b border-dotted border-slate-400" />
              </div>
            )}
            <div className="pt-1 text-right italic text-slate-600">{b.fields.placeDate || '…………, ngày … tháng … năm 202…'}</div>
            <div className="grid grid-cols-2 pt-1 text-center font-bold">
              <div>
                Ý kiến của phụ huynh
                <div className="mt-5 text-[0.82em] font-normal italic text-slate-500">(Kí và ghi rõ họ tên)</div>
              </div>
              <div>
                Người viết đơn
                <div className="mt-5 text-[0.82em] font-normal italic text-slate-500">(Kí và ghi rõ họ tên)</div>
              </div>
            </div>
          </div>
        </div>
      ) : b.docKind === 'guide' ? (
        <div className="rounded-xl border bg-white p-3 text-[0.9em]" style={{ borderColor: lineArt ? '#111827' : '#94A3B8' }}>
          <div className="mb-2 text-center font-head text-[1.02em] font-extrabold uppercase" style={{ color: lineArt ? '#111827' : 'var(--accent)' }}>
            <Editable value={b.docTitle} onCommit={(docTitle) => ub(b.id, (p) => ({ ...(p as FunctionalDocBlock), docTitle }))} />
          </div>
          <div className="space-y-2">
            <div className="rounded-lg bg-slate-50 px-2.5 py-1.5">
              <strong>1. Chuẩn bị:</strong> {show ? <span className="ans">{b.answers?.prepare}</span> : '…………………………………………………………………'}
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(['step1', 'step2', 'step3'] as const).map((sk, idx) => (
                <div key={sk} className="min-h-[4.2em] rounded-lg border border-slate-300 p-2">
                  <div className="font-head font-extrabold text-[#0F766E]">Bước {idx + 1}</div>
                  {show ? <div className="ans mt-0.5 text-[0.9em]">{b.answers?.[sk]}</div> : <div className="mt-3 border-b border-dotted border-slate-400" />}
                </div>
              ))}
            </div>
            <div className="rounded-lg border border-dashed border-amber-400 bg-amber-50/50 px-2.5 py-1.5">
              <strong>Lưu ý:</strong> {show ? <span className="ans">{b.answers?.note}</span> : '………………………………………………………………………'}
            </div>
          </div>
        </div>
      ) : b.docKind === 'invitation' ? (
        <div className="rounded-xl border-2 border-dashed bg-white p-3 text-[0.92em]" style={{ borderColor: lineArt ? '#111827' : 'var(--accent)' }}>
          <div className="mb-2 text-center font-head text-[1.12em] font-extrabold uppercase" style={{ color: lineArt ? '#111827' : 'var(--accent)' }}>
            <Editable value={b.docTitle} onCommit={(docTitle) => ub(b.id, (p) => ({ ...(p as FunctionalDocBlock), docTitle }))} />
          </div>
          <div className="space-y-1.5">
            <div><strong>Thân mời:</strong> {show ? <span className="ans">{b.answers?.invitee}</span> : '………………………………………………………………'}</div>
            <div><strong>Sự kiện:</strong> {b.fields.event}</div>
            <div><strong>Thời gian:</strong> {b.fields.time}</div>
            <div><strong>Địa điểm:</strong> {b.fields.location}</div>
            <div className="pt-2 text-right font-bold italic text-slate-700">{b.fields.host}</div>
          </div>
        </div>
      ) : (
        /* Báo cáo thảo luận nhóm */
        <div className="rounded-xl border bg-white p-3 text-[0.9em]" style={{ borderColor: lineArt ? '#111827' : '#94A3B8' }}>
          <div className="mb-1.5 text-center font-head text-[1.04em] font-extrabold uppercase" style={{ color: lineArt ? '#111827' : 'var(--accent)' }}>
            <Editable value={b.docTitle} onCommit={(docTitle) => ub(b.id, (p) => ({ ...(p as FunctionalDocBlock), docTitle }))} />
          </div>
          <div className="space-y-1">
            <div><strong>Kính gửi:</strong> {b.fields.recipient}</div>
            <div>{b.fields.timePlace}</div>
            <div>{b.fields.topic}</div>
            <div>{b.fields.members}</div>
            <div className="pt-1 font-bold text-[#1E4E79]">Kết quả thảo luận &amp; Phân công (dùng dấu gạch ngang đầu dòng):</div>
            {show && b.answers?.results ? (
              <div className="ans whitespace-pre-line">{b.answers.results}</div>
            ) : (
              <div className="space-y-2.5 pl-2 pt-1">
                <div className="flex gap-2"><span>–</span><span className="flex-1 border-b border-dotted border-slate-400" /></div>
                <div className="flex gap-2"><span>–</span><span className="flex-1 border-b border-dotted border-slate-400" /></div>
                <div className="flex gap-2"><span>–</span><span className="flex-1 border-b border-dotted border-slate-400" /></div>
              </div>
            )}
            <div className="pt-2 text-right font-bold">
              {b.fields.writer || 'Người viết báo cáo'}
              <div className="mt-4 text-[0.82em] font-normal italic text-slate-500">(Kí và ghi rõ họ tên)</div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

/* ==================== 10. VIẾT ĐOẠN / BÀI VĂN + DÒNG KẺ LINH HOẠT ==================== */
const WritingBlockView: React.FC<{ b: WritingBlock }> = ({ b }) => {
  const { show, ub, lineStyle, lineArt } = useSheetCtx()
  const activeStyle: LineStyle = b.lineStyleOverride && b.lineStyleOverride !== 'inherit' ? b.lineStyleOverride : lineStyle
  return (
    <div>
      <div data-export-ignore="true" className="no-print print:hidden mb-1 flex flex-wrap items-center justify-end gap-1.5 text-[10.5px]">
        <button
          type="button"
          onClick={() => ub(b.id, (p) => ({ ...(p as WritingBlock), lines: Math.max(3, (p as WritingBlock).lines - 1) }))}
          className="flex h-6 w-6 cursor-pointer items-center justify-center rounded border border-slate-200 bg-white hover:bg-slate-50"
          title="Bớt dòng"
        >
          <Minus size={11} />
        </button>
        <span className="font-bold text-slate-600">{b.lines} dòng</span>
        <button
          type="button"
          onClick={() => ub(b.id, (p) => ({ ...(p as WritingBlock), lines: Math.min(20, (p as WritingBlock).lines + 1) }))}
          className="flex h-6 w-6 cursor-pointer items-center justify-center rounded border border-slate-200 bg-white hover:bg-slate-50"
          title="Thêm dòng"
        >
          <Plus size={11} />
        </button>
        <select
          value={b.lineStyleOverride || 'inherit'}
          onChange={(e) =>
            ub(b.id, (p) => ({ ...(p as WritingBlock), lineStyleOverride: e.target.value as WritingBlock['lineStyleOverride'] }))
          }
          className="h-6 cursor-pointer rounded border border-slate-200 bg-white px-1.5 font-bold text-slate-700"
        >
          <option value="inherit">Theo dòng kẻ phiếu</option>
          <option value="lined4">Kẻ ngang lớp 4</option>
          <option value="oly4">4-ô-ly cỡ nhỏ</option>
          <option value="dotgrid">Dot-grid lập dàn ý</option>
        </select>
      </div>

      {b.wordBank && b.wordBank.length > 0 && (
        <div
          className="mb-1.5 flex flex-wrap items-center gap-1 rounded-lg border px-2 py-1 text-[0.84em]"
          style={{
            borderColor: lineArt ? '#111827' : '#CBD5E1',
            backgroundColor: lineArt ? '#FFFFFF' : 'var(--soft)',
          }}
        >
          <strong className="mr-1 text-[#0F766E]">G: Từ gợi ý:</strong>
          {b.wordBank.map((w, i) => (
            <span key={i} className="rounded bg-white px-1.5 py-0.5 font-semibold text-slate-700 ring-1 ring-slate-200">
              {w}
            </span>
          ))}
        </div>
      )}

      <WritingLines count={b.lines} styleMode={activeStyle} sampleText={b.sampleParagraph} showSample={show} />
      <ZpdScaffolds block={b} />
    </div>
  )
}

/* ==================== 11. PHIẾU ĐỌC SÁCH (ĐỌC MỞ RỘNG SGK TV4) ==================== */
const BookCardBlockView: React.FC<{ b: BookCardBlock }> = ({ b }) => {
  const { show, lineArt } = useSheetCtx()
  return (
    <div className="overflow-hidden rounded-xl border bg-white text-[0.9em]" style={{ borderColor: lineArt ? '#111827' : 'var(--accent)' }}>
      <div
        className="flex items-center justify-between border-b px-3 py-1.5 font-head font-extrabold"
        style={{
          borderColor: lineArt ? '#111827' : 'var(--accent)',
          backgroundColor: lineArt ? '#FFFFFF' : 'var(--band)',
          color: lineArt ? '#111827' : 'var(--accent)',
        }}
      >
        <span>PHIẾU ĐỌC SÁCH – LỚP 4</span>
        <span className="text-[0.82em] font-semibold">Ngày đọc: …… / …… / 202…</span>
      </div>
      <div className="divide-y divide-slate-200">
        <div className="grid grid-cols-2 divide-x divide-slate-200">
          <div className="p-2">
            <strong>Tên truyện / bài thơ / sách báo:</strong>
            <div className="mt-1 min-h-[1.6em]">{show ? <span className="ans">{b.sampleTitle}</span> : <div className="mt-3 border-b border-dotted border-slate-400" />}</div>
          </div>
          <div className="p-2">
            <strong>Tác giả:</strong>
            <div className="mt-1 min-h-[1.6em]">{show ? <span className="ans">{b.sampleAuthor}</span> : <div className="mt-3 border-b border-dotted border-slate-400" />}</div>
          </div>
        </div>
        <div className="p-2">
          <strong>Nội dung chính của văn bản:</strong>
          <div className="mt-1 min-h-[2.6em]">
            {show ? (
              <span className="ans">{b.sampleMainIdea}</span>
            ) : (
              <div className="space-y-3 pt-2">
                <div className="border-b border-dotted border-slate-400" />
                <div className="border-b border-dotted border-slate-400" />
              </div>
            )}
          </div>
        </div>
        <div className="grid grid-cols-2 divide-x divide-slate-200">
          <div className="p-2">
            <strong>Nhân vật / Chi tiết ấn tượng nhất:</strong>
            <div className="mt-1 min-h-[2.6em]">
              {show ? <span className="ans">{b.sampleFavorite}</span> : <div className="mt-5 border-b border-dotted border-slate-400" />}
            </div>
          </div>
          <div className="p-2">
            <strong>Bài học rút ra / Điều em muốn chia sẻ:</strong>
            <div className="mt-1 min-h-[2.6em]">
              {show ? <span className="ans">{b.sampleLesson}</span> : <div className="mt-5 border-b border-dotted border-slate-400" />}
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between px-3 py-1.5">
          <strong>Mức độ yêu thích của em (tô màu sao):</strong>
          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4, 5].map((n) => (
              <Star
                key={n}
                size={18}
                className={show ? 'fill-amber-400 text-amber-500' : 'text-slate-400'}
                strokeWidth={1.8}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ==================== 12. TỰ RÀ SOÁT & CHỈNH SỬA BÀI VIẾT ==================== */
const EditingChecklistBlockView: React.FC<{ b: EditingChecklistBlock }> = ({ b }) => {
  const { show, lineArt, lineStyle } = useSheetCtx()
  return (
    <div className="space-y-2">
      <div className="overflow-hidden rounded-xl border bg-white text-[0.88em]" style={{ borderColor: lineArt ? '#111827' : '#CBD5E1' }}>
        <div
          className="grid grid-cols-[1.1fr_2fr_54px] border-b px-2.5 py-1.5 font-head font-extrabold"
          style={{
            borderColor: lineArt ? '#111827' : '#CBD5E1',
            backgroundColor: lineArt ? '#FFFFFF' : 'var(--soft)',
            color: lineArt ? '#111827' : 'var(--accent)',
          }}
        >
          <div>Tiêu chí rà soát</div>
          <div>Gợi ý kiểm tra</div>
          <div className="text-center">Đạt ✓</div>
        </div>
        {b.criteria.map((c, idx) => (
          <div key={idx} className="grid grid-cols-[1.1fr_2fr_54px] items-center border-b px-2.5 py-1 last:border-b-0" style={{ borderColor: lineArt ? '#111827' : '#E2E8F0' }}>
            <div className="font-bold text-slate-800">{c.label}</div>
            <div className="text-slate-600">{c.detail}</div>
            <div className="flex justify-center">
              <span className="inline-flex h-4 w-4 items-center justify-center rounded border border-slate-500 bg-white">
                {show && <Check size={11} className="text-rose-600" strokeWidth={3} />}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div>
        <div className="text-[0.9em] font-bold text-slate-800">{b.rewritePrompt}</div>
        <WritingLines count={b.rewriteLines} styleMode={lineStyle} sampleText={b.rewriteSample} showSample={show} />
      </div>
    </div>
  )
}

/* ==================== FOOTER CHUẨN THÔNG TƯ 27/2020 (KHÔNG Ô ĐIỂM SỐ) ==================== */
const FooterTT27View: React.FC<{ b: FooterTT27Block }> = ({ b }) => {
  const { lineArt } = useSheetCtx()
  return (
    <div className="mt-0.5 grid grid-cols-2 gap-2.5 text-[0.84em]">
      {/* Cột trái: Tự đánh giá nhanh của học sinh lớp 4 */}
      <div className="foot-card flex flex-col justify-between gap-1">
        <div className="font-head text-[0.92em] font-extrabold" style={{ color: lineArt ? '#111827' : 'var(--accent)' }}>
          Tự đánh giá nhanh của em (tích ✓)
        </div>
        <div className="grid grid-cols-3 gap-1 text-center text-[0.84em]">
          {[
            { label: 'Tự tin làm tốt', mark: '★' },
            { label: 'Cần xem lại vài chỗ', mark: '◐' },
            { label: 'Cần thầy cô gợi ý', mark: '✎' },
          ].map((lv, i) => (
            <div
              key={i}
              className="flex flex-col items-center justify-between gap-0.5 rounded-lg border bg-white px-1 py-1"
              style={{ borderColor: lineArt ? '#111827' : '#CBD5E1' }}
            >
              <span className="text-[1em] font-extrabold" style={{ color: lineArt ? '#111827' : 'var(--secondary)' }}>
                {lv.mark}
              </span>
              <span className="leading-tight font-semibold text-slate-700">{lv.label}</span>
              <span className="inline-block h-3 w-3 rounded border border-slate-500 bg-white" />
            </div>
          ))}
        </div>
        <div className="flex items-center gap-1.5 text-[0.84em] text-slate-700">
          <span className="inline-block h-3 w-3 flex-none rounded border border-slate-500 bg-white" />
          <span className="leading-tight">{b.selfCheckText}</span>
        </div>
      </div>

      {/* Cột phải: Nhận xét mức độ nhiệm vụ của giáo viên (Thông tư 27 - KHÔNG điểm số) */}
      <div className="foot-card flex flex-col justify-between gap-1">
        <div className="flex flex-wrap items-center justify-between gap-1">
          <span className="font-head text-[0.92em] font-extrabold" style={{ color: lineArt ? '#111827' : 'var(--accent)' }}>
            {b.teacherPrompt}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[0.82em] font-semibold text-slate-700">
          {['Hoàn thành tốt', 'Hoàn thành', 'Cần cố gắng'].map((lv) => (
            <span key={lv} className="inline-flex items-center gap-1 whitespace-nowrap">
              <span className="inline-block h-3 w-3 rounded border border-slate-500 bg-white" />
              {lv}
            </span>
          ))}
        </div>
        <div className="space-y-2.5 pt-1">
          {Array.from({ length: Math.max(2, b.teacherNoteLines) }).map((_, i) => (
            <div key={i} className="border-b border-dotted border-slate-500" />
          ))}
        </div>
      </div>
    </div>
  )
}

/* ==================== SHELL BỌC MỖI KHỐI BÀI TẬP ==================== */
export const BlockShell: React.FC<{
  b: WorksheetBlock
  index: number
  exerciseNo: number | null
  total: number
  freeform?: boolean
}> = ({ b, index, exerciseNo, total, freeform = false }) => {
  const ctx = useSheetCtx()
  const [dropOver, setDropOver] = useState(false)
  const isEval = isFooterOrEvalBlock(b)
  const isSelected = ctx.selectedId === b.id

  if (b.hidden) return null

  const st = b.style || {}
  const customStyle: React.CSSProperties = {
    fontFamily: st.fontFamily || undefined,
    fontSize: st.fontSize ? `${st.fontSize}pt` : undefined,
    color: st.color || undefined,
    fontWeight: st.bold ? 700 : undefined,
    fontStyle: st.italic ? 'italic' : undefined,
    textDecoration: st.underline ? 'underline' : undefined,
    textAlign: st.align || undefined,
  }

  return (
    <section
      data-block-id={b.id}
      draggable={!freeform}
      onDragStart={(e) => {
        if (freeform) return
        const target = e.target as HTMLElement
        if (target.isContentEditable || target.closest('.is-editing')) {
          e.preventDefault()
          return
        }
        ctx.dragId.current = b.id
        e.dataTransfer.effectAllowed = 'move'
      }}
      onDragOver={(e) => {
        if (freeform || !ctx.dragId.current || ctx.dragId.current === b.id) return
        e.preventDefault()
        setDropOver(true)
      }}
      onDragLeave={() => setDropOver(false)}
      onDrop={(e) => {
        e.preventDefault()
        setDropOver(false)
        if (ctx.dragId.current && ctx.dragId.current !== b.id) {
          ctx.reorder(ctx.dragId.current, b.id)
        }
        ctx.dragId.current = null
      }}
      onMouseDown={(e) => {
        e.stopPropagation()
        ctx.onSelect(b.id, 'block')
      }}
      style={customStyle}
      className={`block-shell ${isSelected ? 'is-selected' : ''} ${dropOver ? 'drop-over' : ''}`}
    >
      {/* Thanh công cụ nổi của khối — đặt trên mép trên, tuyệt đối không che Footer */}
      {!freeform && (
        <div
          data-export-ignore="true"
          data-html2canvas-ignore="true"
          onMouseDown={(e) => e.stopPropagation()}
          className="block-tools no-print print:hidden"
        >
          <span className="tool-label text-[10.5px]">{BLOCK_TYPE_NAMES[b.type]}</span>
          <span className="flex h-6 w-5 cursor-grab items-center justify-center text-slate-400" title="Kéo thả để đổi vị trí">
            <GripVertical size={13} />
          </span>
          <button type="button" disabled={index === 0} onClick={() => ctx.move(b.id, -1)} title="Đưa lên" className="tbtn"><ArrowUp size={13} /></button>
          <button type="button" disabled={index === total - 1} onClick={() => ctx.move(b.id, 1)} title="Đưa xuống" className="tbtn"><ArrowDown size={13} /></button>
          <button type="button" onClick={() => ctx.ub(b.id, (x) => ({ ...x, hidden: true }))} title="Ẩn khối" className="tbtn"><EyeOff size={13} /></button>
          <button type="button" onClick={() => ctx.dup(b.id)} title="Nhân bản khối" className="tbtn"><Copy size={13} /></button>
          <button type="button" onClick={() => ctx.del(b.id)} title="Xóa khối" className="tbtn !text-rose-600 hover:!bg-rose-50"><Trash2 size={13} /></button>
        </div>
      )}

      {/* Tiêu đề & số thứ tự Bài 1, Bài 2... liên tục xuyên trang (bỏ tiêu đề lặp cho khối Ngữ liệu thuần) */}
      {!isEval && !b.hidePrompt && b.type !== 'tv4_reading' && (
        <div className="mb-1 flex items-start gap-1.5">
          {exerciseNo != null && !b.hideBadge && (
            <span className="badge flex-none text-[0.9em]">Bài {exerciseNo}</span>
          )}
          {b.icon && !(ctx.lineArt && ctx.hideStickersInBw) && (
            <span className="mt-0.5 flex-none">
              <StickerTV4 id={b.icon} size={20} lineArt={ctx.lineArt} />
            </span>
          )}
          <div className="min-w-0 flex-1 leading-snug">
            {b.title && (
              <span className="font-head font-extrabold" style={{ color: ctx.lineArt ? '#111827' : 'var(--accent)' }}>
                <Editable value={b.title} onCommit={(title) => ctx.ub(b.id, (x) => ({ ...x, title }))} />
                {b.prompt ? '. ' : ''}
              </span>
            )}
            {b.prompt && (
              <span className="font-medium text-slate-800">
                <Editable value={b.prompt} multiline onCommit={(prompt) => ctx.ub(b.id, (x) => ({ ...x, prompt }))} />
              </span>
            )}
          </div>
        </div>
      )}

      {/* Nội dung chuyên biệt của 12 loại block + Footer TT27 */}
      {b.type === 'tv4_reading' && <ReadingBlockView b={b} />}
      {b.type === 'tv4_evidence' && <EvidenceBlockView b={b} />}
      {b.type === 'tv4_cause_effect' && <CauseEffectBlockView b={b} />}
      {b.type === 'tv4_word_classify' && <WordClassifyBlockView b={b} />}
      {b.type === 'tv4_sentence_structure' && <SentenceStructureBlockView b={b} />}
      {b.type === 'tv4_rhetoric_punct' && <RhetoricPunctBlockView b={b} />}
      {b.type === 'tv4_capital_dict' && <CapitalDictBlockView b={b} />}
      {b.type === 'tv4_senses_outline' && <SensesOutlineBlockView b={b} />}
      {b.type === 'tv4_functional_doc' && <FunctionalDocBlockView b={b} />}
      {b.type === 'tv4_writing' && <WritingBlockView b={b} />}
      {b.type === 'tv4_bookcard' && <BookCardBlockView b={b} />}
      {b.type === 'tv4_editing_checklist' && <EditingChecklistBlockView b={b} />}
      {b.type === 'tv4_footer_tt27' && <FooterTT27View b={b} />}
    </section>
  )
}
