import type { CSSProperties } from 'react'
import type { A4BackgroundPresetId } from '../types/worksheet'

export interface A4BackgroundPreset {
  id: A4BackgroundPresetId
  name: string
  subtitle: string
  paperColor: string
  patternCss: CSSProperties
  borderStyle: 'solid' | 'dashed' | 'double' | 'none'
  borderWidth: number
  borderRadius: string
  innerLine?: boolean
  headerAccentClass?: string
  cornerAccent?: 'tape' | 'brackets' | 'airmail' | 'notebook' | 'compass' | 'none'
}

export const A4_BACKGROUNDS_TV4: Record<A4BackgroundPresetId, A4BackgroundPreset> = {
  clean: {
    id: 'clean',
    name: 'Nền trắng sạch chuẩn in',
    subtitle: 'Tối ưu độ rõ nét, tiết kiệm mực',
    paperColor: '#FFFFFF',
    patternCss: {},
    borderStyle: 'solid',
    borderWidth: 2,
    borderRadius: '10px',
    cornerAccent: 'none',
  },
  dotgrid: {
    id: 'dotgrid',
    name: 'Nền lưới chấm (Dot-grid)',
    subtitle: 'Thuận tiện vẽ sơ đồ & lập dàn ý',
    paperColor: '#FDFCF9',
    patternCss: {
      backgroundImage: 'radial-gradient(rgba(30, 78, 121, 0.22) 1px, transparent 1px)',
      backgroundSize: '18px 18px',
    },
    borderStyle: 'solid',
    borderWidth: 2,
    borderRadius: '12px',
    cornerAccent: 'brackets',
  },
  notebook: {
    id: 'notebook',
    name: 'Vở kẻ ngang hiện đại',
    subtitle: 'Dòng kẻ nhạt thanh lịch lớp 4',
    paperColor: '#FFFFFF',
    patternCss: {
      backgroundImage:
        'linear-gradient(to right, transparent 22mm, rgba(225, 29, 72, 0.22) 22mm, rgba(225, 29, 72, 0.22) 22.4mm, transparent 22.4mm), linear-gradient(to bottom, transparent 27px, rgba(30, 78, 121, 0.11) 28px)',
      backgroundSize: '100% 100%, 100% 28px',
    },
    borderStyle: 'solid',
    borderWidth: 2,
    borderRadius: '8px',
    cornerAccent: 'notebook',
  },
  journal: {
    id: 'journal',
    name: 'Nhật kí khám phá',
    subtitle: 'Khung đôi chỉ mảnh kèm góc dấu trang',
    paperColor: '#FDFCF9',
    patternCss: {
      backgroundImage:
        'linear-gradient(rgba(15, 118, 110, 0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(15, 118, 110, 0.045) 1px, transparent 1px)',
      backgroundSize: '28px 28px',
    },
    borderStyle: 'double',
    borderWidth: 4,
    borderRadius: '14px',
    innerLine: true,
    cornerAccent: 'brackets',
  },
  wallnews: {
    id: 'wallnews',
    name: 'Khung Báo tường lớp 4',
    subtitle: 'Bố cục ấn phẩm tập san học đường',
    paperColor: '#FFFDF7',
    patternCss: {
      backgroundImage: 'radial-gradient(rgba(217, 119, 6, 0.12) 1.2px, transparent 1.2px)',
      backgroundSize: '24px 24px',
    },
    borderStyle: 'solid',
    borderWidth: 3,
    borderRadius: '6px',
    innerLine: true,
    cornerAccent: 'tape',
  },
  mail: {
    id: 'mail',
    name: 'Khung Thư điện tử / Giấy mời',
    subtitle: 'Viền phong bì thư bưu điện tinh gọn',
    paperColor: '#FFFFFF',
    patternCss: {},
    borderStyle: 'dashed',
    borderWidth: 2,
    borderRadius: '12px',
    cornerAccent: 'airmail',
  },
  writer: {
    id: 'writer',
    name: 'Sổ tay nhà văn nhí',
    subtitle: 'Nền giấy kem dịu mắt khi viết văn',
    paperColor: '#FCFBF5',
    patternCss: {
      backgroundImage:
        'radial-gradient(circle at 12px 12px, rgba(67, 56, 202, 0.08) 1px, transparent 1px)',
      backgroundSize: '22px 22px',
    },
    borderStyle: 'solid',
    borderWidth: 2,
    borderRadius: '16px',
    innerLine: true,
    cornerAccent: 'brackets',
  },
  heritage: {
    id: 'heritage',
    name: 'Bản đồ di sản',
    subtitle: 'Lưới tọa độ mảnh, phong cách thám hiểm',
    paperColor: '#FAF9F4',
    patternCss: {
      backgroundImage:
        'linear-gradient(rgba(156, 102, 68, 0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(156, 102, 68, 0.08) 1px, transparent 1px)',
      backgroundSize: '36px 36px',
    },
    borderStyle: 'double',
    borderWidth: 4,
    borderRadius: '10px',
    innerLine: true,
    cornerAccent: 'compass',
  },
}

export const A4_BACKGROUND_LIST: A4BackgroundPreset[] = Object.values(A4_BACKGROUNDS_TV4)

export const PAPER_TINTS_TV4 = [
  { id: 'white', name: 'Trắng tinh', color: '#FFFFFF' },
  { id: 'ivory', name: 'Trắng ngà SGK', color: '#FDFCF9' },
  { id: 'sky', name: 'Xanh trời nhạt', color: '#F0F9FF' },
  { id: 'mint', name: 'Xanh rừng nhạt', color: '#F2FBF7' },
  { id: 'cream', name: 'Kem ấm', color: '#FFFBEB' },
  { id: 'lavender', name: 'Chàm dịu', color: '#F5F3FF' },
]

export const GRADIENT_PRESETS_TV4 = [
  { id: 'g1', name: 'Bình minh tri thức', c1: '#F8FAFC', c2: '#E0F2FE' },
  { id: 'g2', name: 'Giấy cổ điển', c1: '#FDFCF9', c2: '#FEF3C7' },
  { id: 'g3', name: 'Rừng thông sớm', c1: '#F0FDF4', c2: '#E0F2FE' },
  { id: 'g4', name: 'Xưởng sáng tạo', c1: '#FAF5FF', c2: '#FFFBEB' },
]
