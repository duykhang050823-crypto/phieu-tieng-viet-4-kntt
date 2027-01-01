import type { ThemeId } from '../types/worksheet'

export interface ThemeSpecTV4 {
  id: ThemeId
  name: string
  tagline: string
  desc: string
  primary: string
  secondary: string
  highlight: string
  paper: string
  soft: string
  band: string
  border: string
  borderStyle: 'solid' | 'dashed' | 'double'
  lineArt?: boolean
  cornerStickers: [string, string, string, string]
}

export const THEMES_TV4: Record<ThemeId, ThemeSpecTV4> = {
  khampha: {
    id: 'khampha',
    name: 'Khám Phá Tri Thức',
    tagline: 'Cảm hứng bìa SGK TV4 KNTT',
    desc: 'Xanh lam cổ điển · Xanh ngọc biển · Vàng hổ phách ấm',
    primary: '#1E4E79',
    secondary: '#0F766E',
    highlight: '#D97706',
    paper: '#FDFCF9',
    soft: '#F0F7FB',
    band: '#EAF3FA',
    border: '#1E4E79',
    borderStyle: 'solid',
    cornerStickers: ['compass', 'detective_lens', 'fountain_pen', 'dream_sail'],
  },
  thamhiem: {
    id: 'thamhiem',
    name: 'Sổ Tay Nhà Thám Hiểm',
    tagline: 'Điềm tĩnh · Tự nhiên · Gần gũi',
    desc: 'Xanh rừng thông · Nâu đất ấm · Xanh trời nhạt',
    primary: '#2D6A4F',
    secondary: '#9C6644',
    highlight: '#0284C7',
    paper: '#FAFDFB',
    soft: '#F0F9F4',
    band: '#E0F2FE',
    border: '#2D6A4F',
    borderStyle: 'double',
    cornerStickers: ['binoculars', 'notebook', 'globe', 'treasure_map'],
  },
  sangtao: {
    id: 'sangtao',
    name: 'Xưởng Sáng Tạo',
    tagline: 'Hiện đại · Năng động · Biên tập nhí',
    desc: 'Tím chàm nhẹ · Hồng san hô dịu · Nền kem tinh gọn',
    primary: '#4338CA',
    secondary: '#E11D48',
    highlight: '#D97706',
    paper: '#FFFBEB',
    soft: '#F5F3FF',
    band: '#EEF2FF',
    border: '#4338CA',
    borderStyle: 'solid',
    cornerStickers: ['idea_lamp', 'paper_rocket', 'quill', 'badge_writer'],
  },
  toigian: {
    id: 'toigian',
    name: 'Bản In Tối Giản (Đen Trắng)',
    tagline: 'Chuẩn photocopy · Tương phản ≥ 4.5:1',
    desc: 'Đen than · Xám trung tính · Khung sắc nét tiết kiệm mực',
    primary: '#111827',
    secondary: '#4B5563',
    highlight: '#1F2937',
    paper: '#FFFFFF',
    soft: '#FFFFFF',
    band: '#F9FAFB',
    border: '#111827',
    borderStyle: 'dashed',
    lineArt: true,
    cornerStickers: ['dictionary', 'fountain_pen', 'bookmark', 'star_knowledge'],
  },
}

export const THEME_LIST_TV4: ThemeSpecTV4[] = [
  THEMES_TV4.khampha,
  THEMES_TV4.thamhiem,
  THEMES_TV4.sangtao,
  THEMES_TV4.toigian,
]
