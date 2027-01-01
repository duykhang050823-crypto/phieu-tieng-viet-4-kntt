import React from 'react'

export interface StickerSpecTV4 {
  id: string
  name: string
  category: 'sgk' | 'explore' | 'editorial' | 'badges'
}

export const STICKER_CATEGORIES_TV4 = [
  { id: 'all', label: 'Tất cả (32)' },
  { id: 'sgk', label: 'Chuẩn SGK TV4 (8)' },
  { id: 'explore', label: 'Khám phá (10)' },
  { id: 'editorial', label: 'Biên tập & Viết (10)' },
  { id: 'badges', label: 'Huy hiệu lớp 4 (4)' },
] as const

export const STICKERS_TV4: StickerSpecTV4[] = [
  // 8 Kí hiệu chuẩn SGK TV4
  { id: 'sgk_khoidong', name: 'Khởi động', category: 'sgk' },
  { id: 'sgk_doc', name: 'Đọc văn bản', category: 'sgk' },
  { id: 'sgk_cauhoi', name: 'Trả lời câu hỏi (?)', category: 'sgk' },
  { id: 'sgk_luyentap', name: 'Luyện tập (Kính lúp)', category: 'sgk' },
  { id: 'sgk_vandung', name: 'Vận dụng (Ngôi nhà)', category: 'sgk' },
  { id: 'sgk_ghinho', name: 'Ghi nhớ (Kẹp giấy)', category: 'sgk' },
  { id: 'sgk_mau', name: 'M: Mẫu', category: 'sgk' },
  { id: 'sgk_goiy', name: 'G: Gợi ý', category: 'sgk' },

  // 10 Khám phá
  { id: 'detective_lens', name: 'Kính lúp thám tử', category: 'explore' },
  { id: 'compass', name: 'La bàn khám phá', category: 'explore' },
  { id: 'globe', name: 'Quả địa cầu', category: 'explore' },
  { id: 'dream_sail', name: 'Cánh buồm ước mơ', category: 'explore' },
  { id: 'paper_rocket', name: 'Tên lửa giấy', category: 'explore' },
  { id: 'binoculars', name: 'Ống nhòm quan sát', category: 'explore' },
  { id: 'treasure_map', name: 'Bản đồ di sản', category: 'explore' },
  { id: 'hourglass', name: 'Đồng hồ cát', category: 'explore' },
  { id: 'trophy', name: 'Cúp khám phá', category: 'explore' },
  { id: 'star_knowledge', name: 'Ngôi sao tri thức', category: 'explore' },

  // 10 Biên tập & Viết
  { id: 'notebook', name: 'Sổ tay ghi chép', category: 'editorial' },
  { id: 'fountain_pen', name: 'Bút máy', category: 'editorial' },
  { id: 'idea_lamp', name: 'Đèn ý tưởng', category: 'editorial' },
  { id: 'dictionary', name: 'Quyển từ điển', category: 'editorial' },
  { id: 'envelope', name: 'Thư tay', category: 'editorial' },
  { id: 'email_inbox', name: 'Hộp thư Email', category: 'editorial' },
  { id: 'wall_board', name: 'Báo tường lớp 4', category: 'editorial' },
  { id: 'quill', name: 'Ngòi bút lông', category: 'editorial' },
  { id: 'bookmark', name: 'Dấu trang sách', category: 'editorial' },
  { id: 'magnifying_book', name: 'Đọc có bằng chứng', category: 'editorial' },

  // 4 Huy hiệu lớp 4
  { id: 'badge_reader', name: 'Nhà đọc hiểu sâu', category: 'badges' },
  { id: 'badge_writer', name: 'Cây bút sáng tạo', category: 'badges' },
  { id: 'badge_wordmaster', name: 'Bậc thầy câu chữ', category: 'badges' },
  { id: 'badge_secretary', name: 'Thư kí xuất sắc', category: 'badges' },
]

interface Props {
  id: string
  size?: number | string
  lineArt?: boolean
  className?: string
}

export const StickerTV4: React.FC<Props> = ({ id, size = 36, lineArt = false, className = '' }) => {
  const stroke = lineArt ? '#111827' : '#1E3A5F'
  const blue = lineArt ? '#FFFFFF' : '#1E4E79'
  const teal = lineArt ? '#FFFFFF' : '#0F766E'
  const amber = lineArt ? '#FFFFFF' : '#D97706'
  const softBlue = lineArt ? '#FFFFFF' : '#DBEAFE'
  const softTeal = lineArt ? '#FFFFFF' : '#CCFBF1'
  const softAmber = lineArt ? '#FFFFFF' : '#FEF3C7'
  const rose = lineArt ? '#FFFFFF' : '#E11D48'
  const textFill = lineArt ? '#111827' : '#FFFFFF'

  const common = {
    width: size,
    height: size,
    viewBox: '0 0 64 64',
    fill: 'none',
    xmlns: 'http://www.w3.org/2000/svg',
    className: `${lineArt ? 'svg-lineart-soft' : ''} ${className}`.trim(),
    'aria-hidden': true as const,
  }

  switch (id) {
    case 'sgk_khoidong':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="27" fill={softAmber} stroke={amber} strokeWidth="2.8" />
          <path d="M26 20l18 12-18 12V20z" fill={amber} stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" />
        </svg>
      )
    case 'sgk_doc':
      return (
        <svg {...common}>
          <rect x="7" y="13" width="50" height="38" rx="9" fill={softBlue} stroke={blue} strokeWidth="2.6" />
          <path d="M32 19v26M14 21c6-2 12-1 18 2 6-3 12-4 18-2v21c-6-2-12-1-18 2-6-3-12-4-18-2V21z" fill="#FFFFFF" stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
      )
    case 'sgk_cauhoi':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="26" fill={blue} stroke={stroke} strokeWidth="2.5" />
          <path d="M24 25c0-4.5 3.6-8 8.2-8 4.4 0 7.8 3 7.8 7 0 3.2-1.8 5.2-5 6.8-2 1-3 2-3 4.2v1.5" stroke={textFill} strokeWidth="4.2" strokeLinecap="round" />
          <circle cx="32" cy="45" r="2.8" fill={textFill} />
        </svg>
      )
    case 'sgk_luyentap':
      return (
        <svg {...common}>
          <circle cx="28" cy="28" r="16" fill={softTeal} stroke={teal} strokeWidth="3.5" />
          <path d="M40 40l14 14" stroke={stroke} strokeWidth="5" strokeLinecap="round" />
          <path d="M22 28h12M28 22v12" stroke={teal} strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      )
    case 'sgk_vandung':
      return (
        <svg {...common}>
          <path d="M10 31L32 12l22 19" stroke={amber} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M16 27v24h32V27" fill={softAmber} stroke={stroke} strokeWidth="2.6" strokeLinejoin="round" />
          <rect x="27" y="36" width="10" height="15" rx="2" fill={amber} stroke={stroke} strokeWidth="2" />
        </svg>
      )
    case 'sgk_ghinho':
      return (
        <svg {...common}>
          <rect x="11" y="14" width="42" height="40" rx="7" fill={softAmber} stroke={amber} strokeWidth="2.6" />
          <path d="M24 14V10a8 8 0 0 1 16 0v14a5 5 0 0 1-10 0V14" stroke={stroke} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M19 33h26M19 41h18" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      )
    case 'sgk_mau':
      return (
        <svg {...common}>
          <rect x="8" y="12" width="48" height="40" rx="10" fill={blue} stroke={stroke} strokeWidth="2.5" />
          <path d="M18 42V22l8 11 8-11v20" stroke={textFill} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="44" cy="27" r="2.6" fill={textFill} />
          <circle cx="44" cy="39" r="2.6" fill={textFill} />
        </svg>
      )
    case 'sgk_goiy':
      return (
        <svg {...common}>
          <rect x="8" y="12" width="48" height="40" rx="10" fill={teal} stroke={stroke} strokeWidth="2.5" />
          <path d="M35 26a9 9 0 1 0 0 12h-8v-5h9" stroke={textFill} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="45" cy="27" r="2.5" fill={textFill} />
          <circle cx="45" cy="39" r="2.5" fill={textFill} />
        </svg>
      )

    // Exploration
    case 'detective_lens':
      return (
        <svg {...common}>
          <circle cx="27" cy="27" r="17" fill={softBlue} stroke={blue} strokeWidth="3.4" />
          <circle cx="27" cy="27" r="10" fill="#FFFFFF" stroke={teal} strokeWidth="2" strokeDasharray="3 2" />
          <path d="M40 40l15 15" stroke={amber} strokeWidth="5.5" strokeLinecap="round" />
          <path d="M22 22l4 4" stroke={blue} strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      )
    case 'compass':
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="24" fill={softBlue} stroke={blue} strokeWidth="3" />
          <circle cx="32" cy="32" r="19" fill="#FFFFFF" stroke={stroke} strokeWidth="1.6" />
          <polygon points="32,16 38,32 32,48 26,32" fill={amber} stroke={stroke} strokeWidth="1.8" strokeLinejoin="round" />
          <polygon points="32,16 38,32 26,32" fill={rose} stroke={stroke} strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="32" cy="32" r="3" fill="#FFFFFF" stroke={stroke} strokeWidth="1.8" />
        </svg>
      )
    case 'globe':
      return (
        <svg {...common}>
          <circle cx="32" cy="28" r="18" fill={softBlue} stroke={blue} strokeWidth="2.6" />
          <ellipse cx="32" cy="28" rx="9" ry="18" stroke={teal} strokeWidth="2" />
          <path d="M14 28h36M17 20h30M17 36h30" stroke={teal} strokeWidth="1.8" />
          <path d="M20 52h24M32 46v6" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
        </svg>
      )
    case 'dream_sail':
      return (
        <svg {...common}>
          <path d="M31 11v33" stroke={stroke} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M31 13L50 39H31V13z" fill={softAmber} stroke={amber} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M29 19L15 39h14V19z" fill={softBlue} stroke={blue} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M12 44h40l-6 9H18l-6-9z" fill={teal} stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" />
        </svg>
      )
    case 'paper_rocket':
      return (
        <svg {...common}>
          <path d="M54 11L10 29l17 6 7 18 20-42z" fill={softBlue} stroke={blue} strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M54 11L27 35v13l7-9" stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
      )
    case 'binoculars':
      return (
        <svg {...common}>
          <rect x="10" y="20" width="16" height="28" rx="8" fill={softTeal} stroke={teal} strokeWidth="2.6" />
          <rect x="38" y="20" width="16" height="28" rx="8" fill={softTeal} stroke={teal} strokeWidth="2.6" />
          <path d="M26 28h12M26 36h12" stroke={stroke} strokeWidth="3" />
          <circle cx="18" cy="40" r="5" fill={softBlue} stroke={blue} strokeWidth="2" />
          <circle cx="46" cy="40" r="5" fill={softBlue} stroke={blue} strokeWidth="2" />
        </svg>
      )
    case 'treasure_map':
      return (
        <svg {...common}>
          <path d="M9 17l15-5 16 5 15-5v35l-15 5-16-5-15 5V17z" fill={softAmber} stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M24 12v35M40 17v35" stroke={stroke} strokeWidth="1.8" strokeDasharray="3 3" />
          <path d="M18 33c5-7 13-6 18 1s9 2 11-4" stroke={teal} strokeWidth="2.2" strokeDasharray="3 2" strokeLinecap="round" />
          <path d="M44 24l6 6M50 24l-6 6" stroke={rose} strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      )
    case 'hourglass':
      return (
        <svg {...common}>
          <path d="M18 10h28M18 54h28" stroke={stroke} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M21 10v9c0 6 11 10 11 13s-11 7-11 13v9h22v-9c0-6-11-10-11-13s11-7 11-13v-9H21z" fill={softAmber} stroke={amber} strokeWidth="2.4" strokeLinejoin="round" />
        </svg>
      )
    case 'trophy':
      return (
        <svg {...common}>
          <path d="M20 13h24v14a12 12 0 0 1-24 0V13z" fill={softAmber} stroke={amber} strokeWidth="2.8" />
          <path d="M20 17h-7a5 5 0 0 0 5 10h2M44 17h7a5 5 0 0 1-5 10h-2" stroke={amber} strokeWidth="2.4" />
          <path d="M32 39v10M22 52h20" stroke={stroke} strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      )
    case 'star_knowledge':
      return (
        <svg {...common}>
          <polygon points="32,8 39,23 56,25 43,37 46,54 32,45 18,54 21,37 8,25 25,23" fill={softAmber} stroke={amber} strokeWidth="2.8" strokeLinejoin="round" />
          <circle cx="32" cy="33" r="6" fill={blue} stroke={stroke} strokeWidth="2" />
        </svg>
      )

    // Editorial
    case 'notebook':
      return (
        <svg {...common}>
          <rect x="14" y="10" width="38" height="44" rx="5" fill={softBlue} stroke={blue} strokeWidth="2.6" />
          <path d="M22 10v44M27 22h18M27 30h18M27 38h13" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M10 18h6M10 28h6M10 38h6M10 46h6" stroke={amber} strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      )
    case 'fountain_pen':
      return (
        <svg {...common}>
          <path d="M46 10l8 8-22 22-14 4 4-14L46 10z" fill={softBlue} stroke={blue} strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M39 17l8 8M18 44l7-7" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="29" cy="35" r="2.2" fill={amber} />
        </svg>
      )
    case 'idea_lamp':
      return (
        <svg {...common}>
          <path d="M32 10a15 15 0 0 0-9 27c2 2 3 4 3 7h12c0-3 1-5 3-7a15 15 0 0 0-9-27z" fill={softAmber} stroke={amber} strokeWidth="2.6" />
          <path d="M26 49h12M28 54h8" stroke={stroke} strokeWidth="2.8" strokeLinecap="round" />
          <path d="M32 20v9M28 25h8" stroke={amber} strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      )
    case 'dictionary':
      return (
        <svg {...common}>
          <rect x="13" y="9" width="38" height="46" rx="5" fill={blue} stroke={stroke} strokeWidth="2.6" />
          <rect x="20" y="16" width="24" height="14" rx="3" fill="#FFFFFF" stroke={stroke} strokeWidth="1.8" />
          <path d="M25 25l3-6 3 6M26 23h4M34 19h5l-5 6h5" stroke={blue} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M21 40h22M21 46h16" stroke={textFill} strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      )
    case 'envelope':
      return (
        <svg {...common}>
          <rect x="9" y="16" width="46" height="32" rx="5" fill={softBlue} stroke={blue} strokeWidth="2.6" />
          <path d="M10 18l22 17 22-17" stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" />
        </svg>
      )
    case 'email_inbox':
      return (
        <svg {...common}>
          <rect x="8" y="14" width="48" height="36" rx="7" fill={softTeal} stroke={teal} strokeWidth="2.6" />
          <circle cx="32" cy="32" r="8" stroke={blue} strokeWidth="2.4" />
          <path d="M40 32v2a4 4 0 0 0 8 0v-2a16 16 0 1 0-6 12" stroke={blue} strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      )
    case 'wall_board':
      return (
        <svg {...common}>
          <rect x="8" y="12" width="48" height="40" rx="5" fill={softAmber} stroke={stroke} strokeWidth="2.6" />
          <rect x="14" y="18" width="16" height="14" rx="2" fill="#FFFFFF" stroke={teal} strokeWidth="1.8" />
          <rect x="34" y="18" width="16" height="28" rx="2" fill="#FFFFFF" stroke={blue} strokeWidth="1.8" />
          <rect x="14" y="36" width="16" height="10" rx="2" fill={softBlue} stroke={blue} strokeWidth="1.8" />
        </svg>
      )
    case 'quill':
      return (
        <svg {...common}>
          <path d="M51 11C35 12 22 25 17 44l-5 9 9-5c19-5 32-18 30-37z" fill={softTeal} stroke={teal} strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M12 53L44 21" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      )
    case 'bookmark':
      return (
        <svg {...common}>
          <path d="M18 10h28v44L32 43 18 54V10z" fill={softAmber} stroke={amber} strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M25 22h14M25 29h14" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      )
    case 'magnifying_book':
      return (
        <svg {...common}>
          <rect x="10" y="13" width="32" height="38" rx="4" fill={softBlue} stroke={blue} strokeWidth="2.4" />
          <path d="M17 22h18M17 29h12M17 36h10" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
          <circle cx="42" cy="39" r="10" fill="#FFFFFF" stroke={teal} strokeWidth="3" />
          <path d="M49 46l7 7" stroke={amber} strokeWidth="4" strokeLinecap="round" />
        </svg>
      )

    // 4 Badges
    case 'badge_reader':
      return (
        <svg {...common}>
          <path d="M32 7l20 8v16c0 12-8.5 21.5-20 26-11.5-4.5-20-14-20-26V15l20-8z" fill={softBlue} stroke={blue} strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M21 25h22v14H21zM32 25v14" fill="#FFFFFF" stroke={stroke} strokeWidth="2" />
          <circle cx="32" cy="18" r="3" fill={amber} />
        </svg>
      )
    case 'badge_writer':
      return (
        <svg {...common}>
          <circle cx="32" cy="27" r="18" fill={softAmber} stroke={amber} strokeWidth="2.8" />
          <path d="M22 43l-4 13 14-6 14 6-4-13" fill={softBlue} stroke={blue} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M24 33l14-14 4 4-14 14-5 1 1-5z" fill={blue} stroke={stroke} strokeWidth="1.8" />
        </svg>
      )
    case 'badge_wordmaster':
      return (
        <svg {...common}>
          <polygon points="32,8 52,18 52,42 32,54 12,42 12,18" fill={softTeal} stroke={teal} strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M23 36l9-16 9 16M26 31h12" stroke={stroke} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'badge_secretary':
    default:
      return (
        <svg {...common}>
          <rect x="14" y="12" width="36" height="44" rx="6" fill={softBlue} stroke={blue} strokeWidth="2.6" />
          <rect x="23" y="7" width="18" height="9" rx="3" fill={amber} stroke={stroke} strokeWidth="2" />
          <path d="M22 27l3 3 6-6M35 27h9M22 38l3 3 6-6M35 38h9" stroke={teal} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
  }
}
