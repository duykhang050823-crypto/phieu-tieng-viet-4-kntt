import { generateSheetTV4 } from './generatorTV4'
import { uid } from './id'
import type { WorksheetDocument, WorksheetPage } from '../types/worksheet'

export function buildABVariantsTV4(doc: WorksheetDocument): WorksheetPage[] {
  const sheetA = generateSheetTV4(doc.meta.lessonNo, doc.meta.goal, doc.meta, (doc.meta.seed || 7) + 1)
  const sheetB = generateSheetTV4(doc.meta.lessonNo, doc.meta.goal, doc.meta, (doc.meta.seed || 7) + 5)

  const pageA: WorksheetPage = {
    ...sheetA.pages[0],
    id: uid('pg'),
    label: 'Trang 1 – Mã đề A',
    showHeader: true,
    resetNumbering: true,
  }
  const pageB: WorksheetPage = {
    ...sheetB.pages[0],
    id: uid('pg'),
    label: 'Trang 2 – Mã đề B',
    showHeader: true,
    resetNumbering: true,
  }
  return [pageA, pageB]
}

export function buildThreeLevelZpdPagesTV4(doc: WorksheetDocument): WorksheetPage[] {
  const s1 = generateSheetTV4(doc.meta.lessonNo, doc.meta.goal, { ...doc.meta, zpd: 'support' }, doc.meta.seed)
  const s2 = generateSheetTV4(doc.meta.lessonNo, doc.meta.goal, { ...doc.meta, zpd: 'standard' }, doc.meta.seed)
  const s3 = generateSheetTV4(doc.meta.lessonNo, doc.meta.goal, { ...doc.meta, zpd: 'challenge' }, doc.meta.seed)

  return [
    { ...s1.pages[0], id: uid('pg'), label: 'Trang 1 – Mức Hỗ trợ (ZPD)', showHeader: true, resetNumbering: true },
    { ...s2.pages[0], id: uid('pg'), label: 'Trang 2 – Mức Chuẩn SGK', showHeader: true, resetNumbering: true },
    { ...s3.pages[0], id: uid('pg'), label: 'Trang 3 – Mức Thử thách (ZPD)', showHeader: true, resetNumbering: true },
  ]
}
