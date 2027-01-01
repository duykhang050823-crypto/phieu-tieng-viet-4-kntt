import { toPng } from 'html-to-image'
import { jsPDF } from 'jspdf'
import type { Orientation } from '../types/worksheet'

export interface ExportPageItem {
  el: HTMLElement
  pageNo: number
}

const waitNextFrame = () =>
  new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))

function snapshotAndLockColors(root: HTMLElement): () => void {
  const restored: [HTMLElement, string, string, string][] = []
  const targets = root.querySelectorAll<HTMLElement>(
    '.badge, .goal-pill, .foot-card, .title-band, .tv-card, .cloze-box, .zpd-pill, .block-shell, header, th, td',
  )
  targets.forEach((node) => {
    const cs = window.getComputedStyle(node)
    const prevBg = node.style.backgroundColor
    const prevColor = node.style.color
    const prevBorder = node.style.borderColor
    if (cs.backgroundColor && cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent') {
      node.style.backgroundColor = cs.backgroundColor
    }
    if (cs.color) node.style.color = cs.color
    if (cs.borderColor && cs.borderColor !== 'rgba(0, 0, 0, 0)' && cs.borderColor !== 'transparent') {
      node.style.borderColor = cs.borderColor
    }
    restored.push([node, prevBg, prevColor, prevBorder])
  })
  return () => {
    restored.forEach(([node, bg, col, bd]) => {
      node.style.backgroundColor = bg
      node.style.color = col
      node.style.borderColor = bd
    })
  }
}

function shouldIncludeExportNode(node: Node): boolean {
  if (!(node instanceof HTMLElement)) return true
  if (node.classList.contains('no-print') || node.classList.contains('print:hidden')) return false
  if (node.getAttribute('data-export-ignore') === 'true' || node.getAttribute('data-html2canvas-ignore') === 'true') {
    return false
  }
  return true
}

async function capturePageDataUrl(el: HTMLElement, pixelRatio: number): Promise<string> {
  try {
    if (document.fonts?.ready) await document.fonts.ready
  } catch {
    // ignore
  }
  const zoomWrap = el.closest<HTMLElement>('.zoom-wrap')
  const prevZoom = zoomWrap ? zoomWrap.style.zoom : ''
  el.classList.add('export-clean')
  let restoreColors: (() => void) | null = null
  try {
    if (zoomWrap) zoomWrap.style.zoom = '1'
    await waitNextFrame()
    restoreColors = snapshotAndLockColors(el)
    await waitNextFrame()
    return await toPng(el, {
      pixelRatio,
      width: el.offsetWidth || undefined,
      height: el.offsetHeight || undefined,
      backgroundColor: '#ffffff',
      filter: shouldIncludeExportNode,
      cacheBust: true,
    })
  } finally {
    restoreColors?.()
    if (zoomWrap) zoomWrap.style.zoom = prevZoom
    el.classList.remove('export-clean')
  }
}

/**
 * Xuất PNG độ phân giải 3x siêu nét cho từng trang A4 đã chọn.
 */
export async function exportPagesToPng(pageItems: ExportPageItem[], lessonNo: number): Promise<void> {
  const valid = pageItems.filter((item) => Boolean(item.el))
  if (!valid.length) throw new Error('Không tìm thấy trang phiếu để xuất ảnh PNG.')

  for (let i = 0; i < valid.length; i += 1) {
    const { el, pageNo } = valid[i]
    const dataUrl = await capturePageDataUrl(el, 3)
    const a = document.createElement('a')
    a.download = `phieu-tieng-viet-4-bai-${lessonNo}-trang-${pageNo}.png`
    a.href = dataUrl
    a.click()
    if (valid.length > 1) await new Promise((r) => setTimeout(r, 240))
  }
}

/**
 * Xuất file PDF chuẩn khổ giấy A4 (Dọc 210×297mm / Ngang 297×210mm) trực tiếp bằng jsPDF + html-to-image.
 */
export async function exportPagesToPdf(
  pageItems: ExportPageItem[],
  lessonNo: number,
  orientation: Orientation,
): Promise<void> {
  const valid = pageItems.filter((item) => Boolean(item.el))
  if (!valid.length) throw new Error('Không tìm thấy trang phiếu để xuất PDF.')

  const isLand = orientation === 'landscape'
  const pdf = new jsPDF({
    orientation: isLand ? 'landscape' : 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  })
  const pageW = isLand ? 297 : 210
  const pageH = isLand ? 210 : 297

  for (let i = 0; i < valid.length; i += 1) {
    const { el } = valid[i]
    const dataUrl = await capturePageDataUrl(el, 2.5)
    if (i > 0) pdf.addPage('a4', isLand ? 'landscape' : 'portrait')
    pdf.addImage(dataUrl, 'PNG', 0, 0, pageW, pageH, undefined, 'FAST')
  }

  pdf.save(`phieu-tieng-viet-4-kntt-bai-${lessonNo}.pdf`)
}
