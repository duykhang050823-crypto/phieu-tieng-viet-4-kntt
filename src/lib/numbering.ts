import type { WorksheetBlock, WorksheetPage } from '../types/worksheet'

export const EVAL_BLOCK_TYPES = new Set<string>(['tv4_footer_tt27'])
export const NON_NUMBERED_TYPES = new Set<string>(['tv4_footer_tt27'])

export function isFooterOrEvalBlock(block: WorksheetBlock | null | undefined): boolean {
  return Boolean(block && EVAL_BLOCK_TYPES.has(block.type))
}

/**
 * Single Source of Truth: xác định khối bài tập có được đánh số (Bài 1, Bài 2...) hay không.
 * - Bỏ qua khối bị ẩn, khối chân trang TT27, và các khối ngữ liệu thuần / banner có unnumbered === true hoặc hideBadge === true.
 */
export function isNumberedExerciseBlock(block: WorksheetBlock | null | undefined): boolean {
  if (!block || typeof block !== 'object') return false
  if (block.hidden) return false
  if (NON_NUMBERED_TYPES.has(block.type)) return false
  if (block.unnumbered === true || block.hideBadge === true) return false
  return true
}

function shouldResetNumbering(page: WorksheetPage, studentPageIdx: number): boolean {
  if (studentPageIdx === 0) return true
  if (page.resetNumbering === true) return true
  const label = String(page.label || '')
  if (page.showHeader && /(mã đề|mức\s*\d|phiếu\s*[ab]\b)/i.test(label)) return true
  return false
}

/**
 * Pure function: tính số thứ tự liên tục xuyên suốt các trang A4 (Bài 1 -> Bài 2 -> Bài 3 -> Bài 4...).
 * Đồng bộ 100% giữa Canvas, Trang Đáp án GV, Xem trước In, PDF và PNG.
 */
export function computeGlobalBlockNumbers(pages: WorksheetPage[] = []): Record<string, number> {
  const map: Record<string, number> = {}
  let counter = 0
  let studentPageIdx = 0

  for (const pg of pages) {
    if (!pg) continue
    if (pg.forceAnswer || pg.isAnswerSheet) continue

    if (shouldResetNumbering(pg, studentPageIdx)) {
      counter = 0
    }
    studentPageIdx += 1

    for (const b of pg.blocks || []) {
      if (!isNumberedExerciseBlock(b)) continue
      counter += 1
      map[b.id] = counter
    }
  }

  // Đồng bộ chính xác số thứ tự cho các khối phái sinh trên Trang Đáp án GV
  for (const pg of pages) {
    if (!pg || (!pg.forceAnswer && !pg.isAnswerSheet)) continue
    for (const b of pg.blocks || []) {
      if (b._srcBlockId && map[b._srcBlockId] != null) {
        map[b.id] = map[b._srcBlockId]
      }
    }
  }

  return map
}

/**
 * Chèn bài tập mới luôn nằm ngay phía trên khối chân trang Thông tư 27 (không bao giờ chèn xuống dưới Footer).
 */
export function insertBlockBeforeFooter(
  blocks: WorksheetBlock[] = [],
  newBlock: WorksheetBlock,
): WorksheetBlock[] {
  const list = Array.isArray(blocks) ? blocks : []
  if (!newBlock) return list
  if (isFooterOrEvalBlock(newBlock)) {
    return [...list, newBlock]
  }
  const firstFooterIdx = list.findIndex((b) => isFooterOrEvalBlock(b))
  if (firstFooterIdx === -1) {
    return [...list, newBlock]
  }
  return [...list.slice(0, firstFooterIdx), newBlock, ...list.slice(firstFooterIdx)]
}
