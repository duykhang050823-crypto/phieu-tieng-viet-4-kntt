import type { ActivityGoalId, FunctionalDocKind, VolumeNo } from '../types/worksheet'

export type LtvcCategory =
  | 'danh_tu'
  | 'danh_tu_chung_rieng'
  | 'viet_hoa_co_quan'
  | 'dong_tu'
  | 'tu_dien'
  | 'nhan_hoa'
  | 'tinh_tu'
  | 'dau_gach_ngang'
  | 'tu_loai_tong_hop'
  | 'cau_cn_vn'
  | 'trang_ngu'
  | 'dau_ngoac_kep'
  | 'dau_ngoac_don'
  | 'lua_chon_tu'
  | 'dau_cau_tong_hop'

export type WritingCategory =
  | 'doan_van_y_kien'
  | 'bao_cao'
  | 'thuat_su_viec'
  | 'ke_chuyen'
  | 'tuong_tuong'
  | 'huong_dan'
  | 'don'
  | 'ta_con_vat'
  | 'thu_tay'
  | 'cam_xuc'
  | 'ta_cay_coi'
  | 'thu_dien_tu'
  | 'giay_moi'
  | 'tra_bai'

export interface ActivityGoalSpec {
  id: ActivityGoalId
  label: string
  shortLabel: string
  desc: string
  accent: string
  band: string
  border: string
  text: string
}

export interface TopicTV4 {
  no: number
  vol: VolumeNo
  title: string
  weeks: string
  isReview?: boolean
  lessons: LessonTV4[]
}

export interface LessonTV4 {
  no: number
  vol: VolumeNo
  topicNo: number
  topicTitle: string
  week: number
  bookLabel: string
  title: string
  genre: 'Truyện' | 'Thơ' | 'Văn bản thông tin' | 'Kịch' | 'Ôn tập'
  author: string
  ltvcTopic: string
  ltvcCategory: LtvcCategory
  writingTopic: string
  writingCategory: WritingCategory
  functionalKind?: FunctionalDocKind
  speakingOrExtended: string
  hasExtendedReading?: boolean
  isReview?: boolean
  readingSegments: string[]
  glossary: { term: string; meaning: string }[]
  evidencePairs: { detail: string; inference: string }[]
  mcqSample: {
    question: string
    options: string[]
    answerIndex: number
  }
  timelineSteps: { label: string; content: string }[]
  causeEffectPairs: { cause: string; effect: string }[]
  focusSentence: {
    sentence: string
    slashed: string
    tn: string
    tnType: string
    cn: string
    vn: string
  }
  wordBankSample: string[]
  writingTaskPrompt: string
}

export const GOALS: ActivityGoalSpec[] = [
  {
    id: 'tonghop',
    label: 'Tổng hợp tiết học',
    shortLabel: 'Tổng hợp',
    desc: 'Đọc hiểu bằng chứng + LTVC + Vận dụng ngắn (15–20 phút)',
    accent: '#1E4E79',
    band: '#EFF6FF',
    border: '#93C5FD',
    text: '#1E3A5F',
  },
  {
    id: 'dochieu',
    label: 'Đọc hiểu',
    shortLabel: 'Đọc hiểu',
    desc: 'Ngữ liệu đánh số + Suy luận gắn bằng chứng + Sơ đồ mạch sự việc',
    accent: '#0F766E',
    band: '#F0FDFA',
    border: '#5EEAD4',
    text: '#115E59',
  },
  {
    id: 'ltvc',
    label: 'Luyện từ và câu',
    shortLabel: 'LT & Câu',
    desc: 'Phân loại từ loại, phân tích CN–VN–TN, tu từ, dấu câu, từ điển',
    accent: '#B45309',
    band: '#FFFBEB',
    border: '#FCD34D',
    text: '#92400E',
  },
  {
    id: 'viet',
    label: 'Viết',
    shortLabel: 'Viết',
    desc: 'Quan sát 5 giác quan, lập dàn ý 3 phần, văn bản chức năng & tự soát',
    accent: '#4338CA',
    band: '#EEF2FF',
    border: '#A5B4FC',
    text: '#3730A3',
  },
  {
    id: 'noinghe',
    label: 'Nói và nghe',
    shortLabel: 'Nói và nghe',
    desc: 'Dàn ý trao đổi, kể chuyện theo mốc sự việc & phản hồi tích cực',
    accent: '#0369A1',
    band: '#F0F9FF',
    border: '#7DD3FC',
    text: '#0C4A6E',
  },
  {
    id: 'docmr',
    label: 'Đọc mở rộng',
    shortLabel: 'Đọc mở rộng',
    desc: 'Phiếu đọc sách chuẩn SGK TV4 + Trao đổi chi tiết ấn tượng',
    accent: '#15803D',
    band: '#F0FDF4',
    border: '#86EFAC',
    text: '#166534',
  },
  {
    id: 'ontap',
    label: 'Ôn tập & Đánh giá',
    shortLabel: 'Ôn tập & ĐG',
    desc: 'Tổng hợp chuẩn Thông tư 27 (không điểm số), đọc hiểu + LTVC + viết',
    accent: '#9F1239',
    band: '#FFF1F2',
    border: '#FDA4AF',
    text: '#881337',
  },
]

export const goalById = (id: ActivityGoalId): ActivityGoalSpec =>
  GOALS.find((g) => g.id === id) || GOALS[0]

interface RawLessonInput {
  no: number
  vol: VolumeNo
  topicNo: number
  topicTitle: string
  week: number
  bookLabel: string
  title: string
  genre: LessonTV4['genre']
  author: string
  ltvcTopic: string
  ltvcCategory: LtvcCategory
  writingTopic: string
  writingCategory: WritingCategory
  functionalKind?: FunctionalDocKind
  speakingOrExtended: string
  hasExtendedReading?: boolean
  isReview?: boolean
  segments?: string[]
  glossary?: { term: string; meaning: string }[]
  evidence?: { detail: string; inference: string }[]
  causeEffect?: { cause: string; effect: string }[]
  timeline?: { label: string; content: string }[]
  focusSentence?: LessonTV4['focusSentence']
  wordBank?: string[]
  mcq?: LessonTV4['mcqSample']
}

function buildLesson(r: RawLessonInput): LessonTV4 {
  const defaultSegments = [
    `Trong bài đọc "${r.title}" (Tuần ${r.week}, chủ điểm ${r.topicTitle}), tác giả khắc họa những chi tiết giàu cảm xúc, gần gũi với lứa tuổi học sinh lớp 4.`,
    `Nhân vật và sự việc trong bài giúp người đọc nhận ra giá trị của sự nỗ lực, lòng nhân ái và tinh thần khám phá cuộc sống xung quanh.`,
    `Mỗi hình ảnh, lời nói trong văn bản đều là bằng chứng quan trọng giúp em hiểu sâu hơn thông điệp mà tác giả gửi gắm.`,
  ]
  const defaultGlossary = [
    { term: 'chi tiết tiêu biểu', meaning: 'Chi tiết nổi bật, giúp thể hiện rõ tính cách nhân vật hoặc ý chính của bài.' },
    { term: 'suy luận', meaning: 'Dựa vào bằng chứng cụ thể trong văn bản để rút ra nhận xét hoặc ý nghĩa ẩn.' },
  ]
  const defaultEvidence = [
    {
      detail: `Chi tiết mở đầu gắn với bối cảnh bài "${r.title}".`,
      inference: 'Giúp người đọc hình dung rõ hoàn cảnh và tâm trạng nhân vật ngay từ đầu.',
    },
    {
      detail: 'Lời nói hoặc hành động nổi bật của nhân vật ở phần chính.',
      inference: `Thể hiện phẩm chất đáng quý phù hợp chủ điểm "${r.topicTitle}".`,
    },
    {
      detail: 'Chi tiết kết thúc hoặc hình ảnh giàu sức gợi ở cuối văn bản.',
      inference: 'Gửi gắm bài học ý nghĩa và để lại ấn tượng sâu sắc cho người đọc.',
    },
  ]
  const defaultTimeline = [
    { label: 'Mốc 1 – Mở đầu', content: `Giới thiệu nhân vật và bối cảnh câu chuyện "${r.title}".` },
    { label: 'Mốc 2 – Diễn biến', content: 'Sự việc chính hoặc thử thách khiến nhân vật bộc lộ suy nghĩ, hành động.' },
    { label: 'Mốc 3 – Kết quả', content: 'Cách giải quyết sự việc và điều thay đổi tích cực sau trải nghiệm.' },
    { label: 'Mốc 4 – Ý nghĩa', content: `Thông điệp gắn với chủ điểm "${r.topicTitle}".` },
  ]
  const defaultCauseEffect = [
    { cause: 'Nhân vật kiên trì quan sát, lắng nghe và không bỏ cuộc trước khó khăn.', effect: 'Nhân vật tìm ra hướng giải quyết hợp lí và trưởng thành hơn.' },
    { cause: 'Mọi người xung quanh biết chia sẻ, tôn trọng sự khác biệt của nhau.', effect: 'Tình cảm thêm gắn bó, tạo nên kết quả tốt đẹp.' },
  ]
  const defaultFocusSentence = {
    sentence: `Trong giờ Tiếng Việt tuần ${r.week}, lớp em hào hứng tìm hiểu bài "${r.title}".`,
    slashed: `Trong giờ Tiếng Việt tuần ${r.week}, / lớp em / hào hứng tìm hiểu bài "${r.title}".`,
    tn: `Trong giờ Tiếng Việt tuần ${r.week}`,
    tnType: 'Trạng ngữ chỉ thời gian',
    cn: 'lớp em',
    vn: `hào hứng tìm hiểu bài "${r.title}"`,
  }
  const defaultWordBank = ['sáng tạo', 'khám phá', 'kiên trì', 'tinh tế', 'chia sẻ', 'trải nghiệm', 'bằng chứng', 'tự hào']
  const defaultMcq = {
    question: `Nội dung chính của bài đọc "${r.title}" gắn chặt với điều nào sau đây?`,
    options: [
      `Thông điệp ý nghĩa thuộc chủ điểm "${r.topicTitle}"`,
      'Cách ghi chép bảng điểm thi đấu thể thao',
      'Hướng dẫn lập kế hoạch mua sắm đồ dùng',
      'Quy tắc giải bài toán tìm hai số khi biết tổng và hiệu',
    ],
    answerIndex: 0,
  }

  return {
    no: r.no,
    vol: r.vol,
    topicNo: r.topicNo,
    topicTitle: r.topicTitle,
    week: r.week,
    bookLabel: r.bookLabel,
    title: r.title,
    genre: r.genre,
    author: r.author,
    ltvcTopic: r.ltvcTopic,
    ltvcCategory: r.ltvcCategory,
    writingTopic: r.writingTopic,
    writingCategory: r.writingCategory,
    functionalKind: r.functionalKind,
    speakingOrExtended: r.speakingOrExtended,
    hasExtendedReading: r.hasExtendedReading,
    isReview: r.isReview,
    readingSegments: r.segments || defaultSegments,
    glossary: r.glossary || defaultGlossary,
    evidencePairs: r.evidence || defaultEvidence,
    mcqSample: r.mcq || defaultMcq,
    timelineSteps: r.timeline || defaultTimeline,
    causeEffectPairs: r.causeEffect || defaultCauseEffect,
    focusSentence: r.focusSentence || defaultFocusSentence,
    wordBankSample: r.wordBank || defaultWordBank,
    writingTaskPrompt: `${r.writingTopic} (gắn với bài "${r.title}", chủ điểm ${r.topicTitle}).`,
  }
}

const RAW_LESSONS: RawLessonInput[] = [
  // ==================== TẬP MỘT (TUẦN 1 - 18) ====================
  // Chủ điểm 1: Mỗi người một vẻ (Tuần 1-4)
  {
    no: 1, vol: 1, topicNo: 1, topicTitle: 'Mỗi người một vẻ', week: 1, bookLabel: 'Bài 1',
    title: 'Điều kì diệu', genre: 'Thơ', author: 'Hoàng Anh Tuấn',
    ltvcTopic: 'Danh từ', ltvcCategory: 'danh_tu',
    writingTopic: 'Tìm hiểu đoạn văn và câu chủ đề', writingCategory: 'doan_van_y_kien',
    speakingOrExtended: 'Chia sẻ điều em thấy thú vị ở bản thân và bạn bè',
    segments: [
      'Mỗi bạn nhỏ đều có giọng nói, sở thích và nét đáng yêu riêng, không ai giống hệt ai trên thế giới này.',
      'Có bạn say mê hội họa với sắc màu rực rỡ, có bạn thích khám phá thiên nhiên hay ngân nga giai điệu dịu êm.',
      'Chính sự khác biệt ấy làm cho tập thể lớp 4 thêm sinh động, giống như khu vườn rực rỡ nhờ trăm loài hoa cùng khoe sắc.',
    ],
    glossary: [
      { term: 'kì diệu', meaning: 'Lạ lùng và đẹp đẽ đến mức khiến người ta phải ngạc nhiên, ngưỡng mộ.' },
      { term: 'câu chủ đề', meaning: 'Câu nêu ý chính của cả đoạn văn, thường đứng ở đầu hoặc cuối đoạn.' },
    ],
    evidence: [
      { detail: 'Mỗi bạn nhỏ có một giọng nói, dáng vẻ và sở thích riêng.', inference: 'Mỗi người sinh ra đều là một bản thể độc đáo, đáng trân trọng.' },
      { detail: 'Hình ảnh trăm loài hoa cùng khoe sắc trong một khu vườn.', inference: 'Sự khác biệt không chia rẽ mà làm tập thể thêm phong phú, tươi đẹp.' },
    ],
    focusSentence: {
      sentence: 'Ở lớp em, mỗi bạn nhỏ đều có một năng khiếu đáng quý.',
      slashed: 'Ở lớp em, / mỗi bạn nhỏ / đều có một năng khiếu đáng quý.',
      tn: 'Ở lớp em', tnType: 'Trạng ngữ chỉ nơi chốn', cn: 'mỗi bạn nhỏ', vn: 'đều có một năng khiếu đáng quý',
    },
    wordBank: ['học sinh', 'bức tranh', 'mùa thu', 'tiếng hát', 'sân trường', 'bạn bè', 'ước mơ', 'quyển sách'],
    mcq: {
      question: 'Theo bài thơ "Điều kì diệu", vì sao sự khác biệt giữa mỗi người lại đáng quý?',
      options: [
        'Vì giúp cuộc sống và tập thể thêm phong phú, sinh động',
        'Vì khiến mọi người không cần giúp đỡ nhau',
        'Vì ai cũng phải làm giống hệt một khuôn mẫu',
        'Vì chỉ có một sở thích duy nhất mới là hay',
      ],
      answerIndex: 0,
    },
  },
  {
    no: 2, vol: 1, topicNo: 1, topicTitle: 'Mỗi người một vẻ', week: 1, bookLabel: 'Bài 2',
    title: 'Thi nhạc', genre: 'Truyện', author: 'Nguyễn Phan Hách',
    ltvcTopic: 'Luyện tập nhận diện Danh từ trong văn bản', ltvcCategory: 'danh_tu',
    writingTopic: 'Tìm hiểu cách viết đoạn văn nêu ý kiến', writingCategory: 'doan_van_y_kien',
    speakingOrExtended: 'Nói và nghe: Tôi và bạn',
    segments: [
      'Trong khu rừng xanh mát, bác Gà Trống tổ chức cuộc thi âm nhạc thu hút đông đảo các nhạc sĩ tài năng như Dế Mèn, Ve Sầu, Họa Mi và Vành Khuyên.',
      'Mỗi thí sinh đều mang đến một nhạc cụ và phong cách biểu diễn độc đáo: Dế Mèn kéo đàn vĩ cầm rộn rã, Ve Sầu gảy đàn ghi-ta vang lừng, còn chim Họa Mi cất giọng trong trẻo.',
      'Cuối cùng, ban giám khảo nhận ra mỗi giai điệu đều có vẻ đẹp riêng không thể thay thế, nên tất cả đều xứng đáng nhận giải thưởng.',
    ],
    glossary: [
      { term: 'vĩ cầm', meaning: 'Đàn vi-ô-lông có bốn dây, chơi bằng cách kéo vĩ.' },
      { term: 'độc đáo', meaning: 'Có nét riêng đặc biệt, không lẫn với bất kì ai khác.' },
    ],
    evidence: [
      { detail: 'Dế Mèn, Ve Sầu, Họa Mi mỗi bạn chơi một nhạc cụ và giai điệu khác nhau.', inference: 'Tài năng nghệ thuật muôn màu muôn vẻ, mỗi người có thế mạnh riêng.' },
      { detail: 'Cả khu rừng đều vui sướng lắng nghe và trân trọng mọi tiết mục.', inference: 'Biết thưởng thức cái hay của người khác giúp niềm vui được nhân đôi.' },
    ],
    wordBank: ['Dế Mèn', 'Ve Sầu', 'vĩ cầm', 'giai điệu', 'khu rừng', 'ban giám khảo', 'tiết mục', 'giải thưởng'],
  },
  {
    no: 3, vol: 1, topicNo: 1, topicTitle: 'Mỗi người một vẻ', week: 2, bookLabel: 'Bài 3',
    title: 'Anh em sinh đôi', genre: 'Truyện', author: 'Theo Đinh Hương',
    ltvcTopic: 'Danh từ chung, danh từ riêng', ltvcCategory: 'danh_tu_chung_rieng',
    writingTopic: 'Tìm ý cho đoạn văn nêu ý kiến', writingCategory: 'doan_van_y_kien',
    speakingOrExtended: 'Trao đổi về điểm giống và khác nhau giữa hai anh em',
    segments: [
      'Long và Khánh là hai anh em sinh đôi có gương mặt giống nhau như đúc khiến ngay cả thầy cô và bạn bè thỉnh thoảng cũng nhận nhầm.',
      'Thế nhưng tính cách và sở thích của hai anh em lại hoàn toàn khác biệt: Long trầm tĩnh, thích đọc sách khoa học, còn Khánh sôi nổi, đam mê bóng đá.',
      'Nhờ biết tôn trọng sở thích riêng của nhau, Long và Khánh luôn là đôi bạn đồng hành ăn ý trong học tập và cuộc sống.',
    ],
    glossary: [
      { term: 'sinh đôi', meaning: 'Hai người con được sinh ra trong cùng một lần sinh.' },
      { term: 'danh từ riêng', meaning: 'Tên riêng của một người, một sự vật, địa danh cụ thể; luôn phải viết hoa.' },
    ],
    evidence: [
      { detail: 'Gương mặt Long và Khánh giống nhau như đúc.', inference: 'Vẻ bề ngoài có thể rất giống nhau nhưng nội tâm mỗi người vẫn riêng biệt.' },
      { detail: 'Long thích sách khoa học, Khánh say mê bóng đá nhưng vẫn hỗ trợ nhau.', inference: 'Sự khác biệt về tính cách giúp hai anh em bổ sung điểm mạnh cho nhau.' },
    ],
    wordBank: ['Long', 'Khánh', 'Hà Nội', 'anh em', 'sách khoa học', 'Việt Nam', 'bóng đá', 'trường học'],
  },
  {
    no: 4, vol: 1, topicNo: 1, topicTitle: 'Mỗi người một vẻ', week: 2, bookLabel: 'Bài 4',
    title: 'Công chúa và người dẫn chuyện', genre: 'Truyện', author: 'Theo Lê Phương Liên',
    ltvcTopic: 'Ôn tập Danh từ chung, danh từ riêng', ltvcCategory: 'danh_tu_chung_rieng',
    writingTopic: 'Viết đoạn văn nêu ý kiến', writingCategory: 'doan_van_y_kien',
    speakingOrExtended: 'Đọc mở rộng: Đọc câu chuyện về tài năng hoặc sở thích của thiếu nhi',
    hasExtendedReading: true,
    segments: [
      'Khi lớp chuẩn bị dựng vở kịch, Jessie rất mong được đóng vai công chúa xinh đẹp nhưng cuối cùng cô giáo lại giao cho bạn vai người dẫn chuyện.',
      'Ban đầu Jessie thoáng buồn, nhưng mẹ đã nhẹ nhàng chỉ cho em thấy người dẫn chuyện chính là chiếc cầu nối quan trọng giúp khán giả hiểu cả vở kịch.',
      'Từ đó, Jessie chăm chỉ luyện đọc diễn cảm và tỏa sáng trên sân khấu theo cách riêng đầy tự tin.',
    ],
    glossary: [
      { term: 'người dẫn chuyện', meaning: 'Người giới thiệu bối cảnh và kết nối các cảnh diễn trong vở kịch.' },
      { term: 'diễn cảm', meaning: 'Thể hiện giọng đọc, cử chỉ giàu cảm xúc để truyền tải đúng tâm trạng.' },
    ],
    evidence: [
      { detail: 'Jessie ban đầu thất vọng vì không được đóng vai công chúa.', inference: 'Tâm lí rất tự nhiên khi chưa đạt mong muốn ban đầu.' },
      { detail: 'Em chăm chỉ tập luyện và hoàn thành xuất sắc vai người dẫn chuyện.', inference: 'Vai trò nào cũng đáng quý nếu ta làm hết mình bằng sự trân trọng.' },
    ],
  },
  {
    no: 5, vol: 1, topicNo: 1, topicTitle: 'Mỗi người một vẻ', week: 3, bookLabel: 'Bài 5',
    title: 'Thằn lằn xanh và tắc kè', genre: 'Truyện', author: 'Theo Trần Hoài Dương',
    ltvcTopic: 'Luyện tập về danh từ', ltvcCategory: 'danh_tu',
    writingTopic: 'Trả bài viết đoạn văn nêu ý kiến', writingCategory: 'tra_bai',
    speakingOrExtended: 'Nhận xét và chỉnh sửa đoạn văn nêu ý kiến của em',
    segments: [
      'Thằn lằn xanh quen sống giữa ban ngày ngập tràn nắng ấm, còn tắc kè lại thích săn mồi dưới ánh trăng đêm yên tĩnh.',
      'Hai bạn quyết định đổi cuộc sống cho nhau một ngày để thử xem cuộc sống của bạn có thú vị hơn không.',
      'Trải qua bao tình huống dở khóc dở cười, cả hai nhận ra mỗi loài đều có tập tính phù hợp với riêng mình và biết trân quý cuộc sống hiện tại.',
    ],
    glossary: [
      { term: 'tập tính', meaning: 'Thói quen sinh hoạt, kiếm ăn quen thuộc của một loài vật.' },
      { term: 'đổi vai', meaning: 'Thử sống và làm việc ở vị trí của người khác để thấu hiểu hơn.' },
    ],
    causeEffect: [
      { cause: 'Thằn lằn xanh và tắc kè tò mò muốn trải nghiệm cuộc sống của nhau.', effect: 'Cả hai gặp nhiều bỡ ngỡ vì không hợp giờ giấc và thói quen.' },
      { cause: 'Cả hai tự mình trải nghiệm thực tế sau một ngày đổi chỗ.', effect: 'Hiểu ra giá trị riêng của bản thân và thêm tôn trọng bạn bè.' },
    ],
  },
  {
    no: 6, vol: 1, topicNo: 1, topicTitle: 'Mỗi người một vẻ', week: 3, bookLabel: 'Bài 6',
    title: 'Nghệ sĩ trống', genre: 'Truyện', author: 'Theo Mác-ga-rít Ên-gồ',
    ltvcTopic: 'Danh từ chỉ người, nhạc cụ và cảm xúc', ltvcCategory: 'danh_tu',
    writingTopic: 'Tìm hiểu cách viết báo cáo thảo luận nhóm', writingCategory: 'bao_cao', functionalKind: 'report',
    speakingOrExtended: 'Nói và nghe: Kể chuyện Bốn anh tài',
    segments: [
      'Cô bé Mi-lô lớn lên trên hòn đảo tràn ngập âm thanh rộn ràng của sóng biển, tiếng lá cọ và nhịp trống lễ hội.',
      'Dù xung quanh nhiều người nghĩ con gái không nên đánh trống, Mi-lô vẫn bền bỉ lắng nghe nhịp điệu của thiên nhiên và luyện tập mỗi ngày.',
      'Tiếng trống mạnh mẽ, giàu cảm xúc của em cuối cùng đã chạm tới trái tim mọi người, chứng minh đam mê không phân biệt ai cả.',
    ],
    glossary: [
      { term: 'bền bỉ', meaning: 'Kiên trì, dẻo dai theo đuổi mục tiêu trong thời gian dài.' },
      { term: 'báo cáo thảo luận nhóm', meaning: 'Văn bản trình bày ngắn gọn kết quả trao đổi và phân công nhiệm vụ của nhóm.' },
    ],
  },
  {
    no: 7, vol: 1, topicNo: 1, topicTitle: 'Mỗi người một vẻ', week: 4, bookLabel: 'Bài 7',
    title: 'Những bức chân dung', genre: 'Truyện', author: 'Theo Nguyễn Nhật Ánh',
    ltvcTopic: 'Quy tắc viết tên cơ quan, tổ chức', ltvcCategory: 'viet_hoa_co_quan',
    writingTopic: 'Lập dàn ý cho báo cáo thảo luận nhóm', writingCategory: 'bao_cao', functionalKind: 'report',
    speakingOrExtended: 'Thảo luận nhóm phân công chuẩn bị hoạt động lớp',
    segments: [
      'Mỗi khi vẽ chân dung cho bạn bè, cậu bé họa sĩ nhí không chỉ vẽ nét mặt mà còn tinh ý ghi lại nụ cười, ánh mắt và điều khiến bạn vui nhất.',
      'Nhờ sự quan sát chân thành, từng bức vẽ đều toát lên vẻ đẹp riêng mà chính người được vẽ đôi khi chưa từng nhận ra ở mình.',
    ],
    glossary: [
      { term: 'chân dung', meaning: 'Tranh vẽ hoặc ảnh chụp tập trung khắc họa gương mặt và thần thái một người.' },
      { term: 'viết hoa cơ quan, tổ chức', meaning: 'Viết hoa chữ cái đầu của các từ, cụm từ chỉ loại hình và chức năng, lĩnh vực hoạt động.' },
    ],
  },
  {
    no: 8, vol: 1, topicNo: 1, topicTitle: 'Mỗi người một vẻ', week: 4, bookLabel: 'Bài 8',
    title: 'Đò ngang', genre: 'Truyện', author: 'Theo Võ Quảng',
    ltvcTopic: 'Ôn tập Quy tắc viết tên cơ quan, tổ chức', ltvcCategory: 'viet_hoa_co_quan',
    writingTopic: 'Viết báo cáo thảo luận nhóm', writingCategory: 'bao_cao', functionalKind: 'report',
    speakingOrExtended: 'Đọc mở rộng: Đọc truyện/bài báo về tinh thần hợp tác và tôn trọng nhau',
    hasExtendedReading: true,
    segments: [
      'Trên dòng sông rộng, thuyền Mành dong buồm ra khơi xa đầy kiêu hãnh, còn Đò Ngang ngày ngày cần mẫn đưa bà con qua lại hai bờ sông.',
      'Dù hành trình ngắn dài khác nhau, cả thuyền Mành lẫn Đò Ngang đều đóng góp công sức thiết thực cho cuộc sống bình yên của con người.',
    ],
    glossary: [
      { term: 'đò ngang', meaning: 'Thuyền nhỏ chuyên chở khách và hàng hóa qua lại hai bờ sông.' },
      { term: 'cần mẫn', meaning: 'Chăm chỉ, đều đặn và tận tụy với công việc hằng ngày.' },
    ],
  },

  // Chủ điểm 2: Trải nghiệm và khám phá (Tuần 5-8)
  {
    no: 9, vol: 1, topicNo: 2, topicTitle: 'Trải nghiệm và khám phá', week: 5, bookLabel: 'Bài 9',
    title: 'Bầu trời trong quả trứng', genre: 'Thơ', author: 'Xuân Quỳnh',
    ltvcTopic: 'Động từ', ltvcCategory: 'dong_tu',
    writingTopic: 'Tìm hiểu cách viết bài văn thuật lại một sự việc', writingCategory: 'thuat_su_viec',
    speakingOrExtended: 'Chia sẻ cảm nhận khi chú gà con bước ra thế giới rộng lớn',
    segments: [
      'Khi còn nằm trong vỏ trứng bé nhỏ, chú gà con tưởng cả bầu trời chỉ có màu nâu yên lặng và chật hẹp.',
      'Đến ngày đập vỡ lớp vỏ bước ra ngoài, chú ngỡ ngàng trước bầu trời xanh ngát, giọt sương long lanh và tiếng gió lao xao gọi mời khám phá.',
    ],
    glossary: [
      { term: 'động từ', meaning: 'Từ chỉ hoạt động hoặc trạng thái của sự vật.' },
      { term: 'ngỡ ngàng', meaning: 'Ngạc nhiên trước điều mới mẻ, bất ngờ.' },
    ],
    wordBank: ['mổ vỏ', 'bước ra', 'ngước nhìn', 'ngỡ ngàng', 'vỗ cánh', 'lắng nghe', 'khám phá', 'réo rắt'],
  },
  {
    no: 10, vol: 1, topicNo: 2, topicTitle: 'Trải nghiệm và khám phá', week: 5, bookLabel: 'Bài 10',
    title: 'Tiếng nói của cỏ cây', genre: 'Truyện', author: 'Theo Trần Đức Tiến',
    ltvcTopic: 'Động từ chỉ hoạt động và trạng thái', ltvcCategory: 'dong_tu',
    writingTopic: 'Lập dàn ý cho bài văn thuật lại một sự việc', writingCategory: 'thuat_su_viec',
    speakingOrExtended: 'Nói và nghe: Trải nghiệm đáng nhớ',
    segments: [
      'Nhờ chăm chú quan sát khu vườn cùng ông, bạn nhỏ dần nhận ra từng chiếc lá cụp xuống hay cành hoa vươn về phía nắng đều là "tiếng nói" của cỏ cây.',
      'Khi ta chậm lại để lắng nghe thiên nhiên bằng cả trái tim, thế giới xung quanh sẽ mở ra vô vàn điều kì thú.',
    ],
    glossary: [
      { term: 'quan sát', meaning: 'Nhìn ngắm, lắng nghe kĩ lưỡng để phát hiện những chi tiết tinh tế.' },
      { term: 'trải nghiệm', meaning: 'Tự mình trực tiếp tham gia, cảm nhận để rút ra hiểu biết mới.' },
    ],
  },
  {
    no: 11, vol: 1, topicNo: 2, topicTitle: 'Trải nghiệm và khám phá', week: 6, bookLabel: 'Bài 11',
    title: 'Tập làm văn', genre: 'Truyện', author: 'Theo Pi-vô-va-rô-va',
    ltvcTopic: 'Luyện tập về động từ', ltvcCategory: 'dong_tu',
    writingTopic: 'Viết bài văn thuật lại một sự việc', writingCategory: 'thuat_su_viec',
    speakingOrExtended: 'Kể lại một việc em đã trực tiếp làm giúp gia đình',
    segments: [
      'Cô giáo ra đề tập làm văn kể về những việc em đã làm giúp mẹ; Cô-li-a loay hoay mãi vì trước giờ ở nhà cậu ít khi làm việc vặt.',
      'Để viết bài thật trung thực, hôm sau Cô-li-a vui vẻ nhận giặt khăn mùi soa và rửa bát đĩa giúp mẹ, từ đó hiểu rằng lao động mang lại niềm vui rất thật.',
    ],
    glossary: [
      { term: 'loay hoay', meaning: 'Cố gắng xoay xở tìm cách làm nhưng chưa xong ngay.' },
      { term: 'trung thực', meaning: 'Nói và viết đúng sự thật, không bịa đặt.' },
    ],
    causeEffect: [
      { cause: 'Cô-li-a muốn bài văn viết về việc giúp mẹ thật chân thực.', effect: 'Cậu chủ động làm việc nhà và cảm thấy rất vui khi giúp được mẹ.' },
    ],
  },
  {
    no: 12, vol: 1, topicNo: 2, topicTitle: 'Trải nghiệm và khám phá', week: 6, bookLabel: 'Bài 12',
    title: 'Nhà phát minh 6 tuổi', genre: 'Truyện', author: 'Theo Nguyễn Minh',
    ltvcTopic: 'Động từ chỉ hoạt động nghiên cứu, chế tạo', ltvcCategory: 'dong_tu',
    writingTopic: 'Tìm hiểu cách viết bài văn kể lại một câu chuyện', writingCategory: 'ke_chuyen',
    speakingOrExtended: 'Đọc mở rộng: Đọc câu chuyện về những trải nghiệm sáng tạo của thiếu nhi',
    hasExtendedReading: true,
    segments: [
      'Mới sáu tuổi, cô bé Ma-ri-a đã say mê quan sát chiếc cốc đựng nước và nảy ra ý tưởng sáng tạo chiếc khay chống trượt giúp mang đồ uống an toàn.',
      'Tinh thần tò mò đặt câu hỏi "Vì sao?" và dám thử nghiệm từ việc nhỏ hằng ngày chính là bước khởi đầu của mọi phát minh lớn.',
    ],
    glossary: [
      { term: 'phát minh', meaning: 'Tìm ra, chế tạo ra điều mới mẻ có ích cho đời sống.' },
      { term: 'thử nghiệm', meaning: 'Làm thử nhiều lần để kiểm tra xem ý tưởng có hiệu quả hay không.' },
    ],
  },
  {
    no: 13, vol: 1, topicNo: 2, topicTitle: 'Trải nghiệm và khám phá', week: 7, bookLabel: 'Bài 13',
    title: 'Con vẹt xanh', genre: 'Truyện', author: 'Theo Nguyên Hương',
    ltvcTopic: 'Luyện tập về động từ', ltvcCategory: 'dong_tu',
    writingTopic: 'Luyện viết mở bài, kết bài cho bài văn kể lại một câu chuyện', writingCategory: 'ke_chuyen',
    speakingOrExtended: 'Thảo luận về cách đối xử nhân ái với loài vật',
    segments: [
      'Tuấn nhặt được một chú vẹt xanh bị thương ở cánh, cậu cẩn thận băng bó, chăm sóc và trò chuyện cùng chú mỗi buổi chiều.',
      'Khi đôi cánh của vẹt đã lành hẳn, dù rất quyến luyến, Tuấn vẫn mở cửa lồng để chú bay về với bầu trời tự do rộng mở.',
    ],
    glossary: [
      { term: 'quyến luyến', meaning: 'Gắn bó tha thiết, không nỡ rời xa.' },
      { term: 'mở bài gián tiếp', meaning: 'Dẫn dắt từ chuyện khác có liên quan trước khi giới thiệu câu chuyện chính.' },
    ],
  },
  {
    no: 14, vol: 1, topicNo: 2, topicTitle: 'Trải nghiệm và khám phá', week: 7, bookLabel: 'Bài 14',
    title: 'Chân trời cuối phố', genre: 'Truyện', author: 'Theo Phong Thu',
    ltvcTopic: 'Động từ thể hiện cảm xúc, suy nghĩ', ltvcCategory: 'dong_tu',
    writingTopic: 'Lập dàn ý cho bài văn kể lại một câu chuyện', writingCategory: 'ke_chuyen',
    speakingOrExtended: 'Nói và nghe: Việc làm có ích',
    segments: [
      'Chú chó Cún tò mò muốn đi tới tận chân trời cuối con phố để xem đằng sau dãy nhà có điều gì kì lạ.',
      'Trên đường đi, chú gặp bác Đực, cô Mướp và nhận ra ngay quanh khu phố thân quen đã ẩn chứa biết bao tình thân và câu chuyện thú vị.',
    ],
    glossary: [
      { term: 'chân trời', meaning: 'Đường giới hạn xa tít nơi bầu trời như chạm vào mặt đất hoặc mặt biển.' },
    ],
  },
  {
    no: 15, vol: 1, topicNo: 2, topicTitle: 'Trải nghiệm và khám phá', week: 8, bookLabel: 'Bài 15',
    title: 'Gặt chữ trên non', genre: 'Thơ', author: 'Bích Ngọc',
    ltvcTopic: 'Cách dùng và công dụng của từ điển', ltvcCategory: 'tu_dien',
    writingTopic: 'Viết bài văn kể lại một câu chuyện', writingCategory: 'ke_chuyen',
    speakingOrExtended: 'Thực hành tra từ điển 4 bước theo bảng chữ cái',
    segments: [
      'Sáng sớm sương còn giăng trắng sườn đồi, các bạn nhỏ vùng cao đã ríu rít rủ nhau vượt dốc, băng suối đến lớp học gieo chữ.',
      'Tiếng đánh vần vang vọng giữa núi rừng hòa cùng tiếng chim hót, mang theo niềm vui tri thức bừng sáng bản làng.',
    ],
    glossary: [
      { term: 'gặt chữ', meaning: 'Cách nói giàu hình ảnh chỉ việc học tập, thu nhận tri thức như gặt mùa vàng.' },
      { term: 'từ điển', meaning: 'Sách tra cứu nghĩa, từ loại và cách dùng của từ, sắp xếp theo trật tự bảng chữ cái.' },
    ],
    wordBank: ['vượt dốc', 'gieo chữ', 'từ điển', 'tri thức', 'bản làng', 'kiên trì'],
  },
  {
    no: 16, vol: 1, topicNo: 2, topicTitle: 'Trải nghiệm và khám phá', week: 8, bookLabel: 'Bài 16',
    title: 'Trước ngày xa quê', genre: 'Truyện', author: 'Theo Đỗ Chu',
    ltvcTopic: 'Thực hành tra từ điển giải nghĩa từ khó', ltvcCategory: 'tu_dien',
    writingTopic: 'Trả bài văn kể lại một câu chuyện', writingCategory: 'tra_bai',
    speakingOrExtended: 'Đọc mở rộng: Đọc truyện về những chuyến đi và trải nghiệm mới',
    hasExtendedReading: true,
    segments: [
      'Trước ngày cùng gia đình chuyển ra thành phố, bạn nhỏ đi chào từng góc vườn, lũy tre, con mương nhỏ và nhóm bạn thân thuở ấu thơ.',
      'Những kỉ niệm mộc mạc nơi quê nhà trở thành hành trang ấm áp theo em suốt chặng đường lớn khôn.',
    ],
    glossary: [
      { term: 'hành trang', meaning: 'Đồ dùng mang theo khi đi xa; nghĩa bóng là những kỉ niệm, vốn sống quý giá.' },
    ],
  },

  // Tuần 9: Ôn tập và Đánh giá giữa học kì I
  {
    no: 17, vol: 1, topicNo: 91, topicTitle: 'Ôn tập và Đánh giá giữa học kì I', week: 9, bookLabel: 'Tuần 9',
    title: 'Ôn tập giữa HKI (Nai con Bam-bi · Con chim chiền chiện · Trai ngọc và hải quỳ)', genre: 'Ôn tập', author: 'SGK Tiếng Việt 4 KNTT',
    ltvcTopic: 'Ôn tập Danh từ, Động từ, Câu chủ đề, Từ điển', ltvcCategory: 'danh_tu',
    writingTopic: 'Ôn tập viết đoạn văn nêu ý kiến / kể lại câu chuyện', writingCategory: 'ke_chuyen',
    speakingOrExtended: 'Đề tham khảo: Con chim chiền chiện · Trai ngọc và hải quỳ',
    isReview: true,
    segments: [
      'Nai con Bam-bi lần đầu theo mẹ bước ra trảng cỏ rộng lớn, ngỡ ngàng trước ánh nắng chan hòa và cánh bướm rực rỡ bay lượn.',
      'Trong thế giới tự nhiên, mỗi sinh vật như chim chiền chiện trên đồng lúa hay trai ngọc và hải quỳ dưới biển sâu đều có cách thích nghi và hỗ trợ lẫn nhau thật kì diệu.',
    ],
    glossary: [
      { term: 'trảng cỏ', meaning: 'Khoảng đất rộng và bằng phẳng có nhiều cỏ mọc xanh rì.' },
      { term: 'cộng sinh', meaning: 'Hai loài sinh vật sống gắn bó và cùng giúp đỡ nhau tồn tại.' },
    ],
  },

  // Chủ điểm 3: Niềm vui sáng tạo (Tuần 10-13)
  {
    no: 18, vol: 1, topicNo: 3, topicTitle: 'Niềm vui sáng tạo', week: 10, bookLabel: 'Bài 17',
    title: 'Vẽ màu', genre: 'Thơ', author: 'Định Hải',
    ltvcTopic: 'Biện pháp nhân hoá', ltvcCategory: 'nhan_hoa',
    writingTopic: 'Tìm hiểu cách viết đoạn văn tưởng tượng', writingCategory: 'tuong_tuong',
    speakingOrExtended: 'Tưởng tượng một thế giới đầy sắc màu từ hộp bút của em',
    segments: [
      'Bạn nhỏ cầm cây cọ chấm sắc xanh của bầu trời, sắc vàng của nắng mới và sắc đỏ ấm áp của cánh phượng mùa hè để vẽ nên bức tranh quê hương.',
      'Qua lăng kính sáng tạo, từng giọt màu như biết mỉm cười, trò chuyện và đánh thức cả khu vườn bừng dậy sau cơn mưa.',
    ],
    glossary: [
      { term: 'nhân hoá', meaning: 'Gọi hoặc tả con vật, cây cối, đồ vật bằng những từ ngữ vốn dùng để gọi hoặc tả con người.' },
    ],
    wordBank: ['chị gió', 'ông mặt trời', 'mỉm cười', 'thì thầm', 'vươn vai', 'rực rỡ'],
  },
  {
    no: 19, vol: 1, topicNo: 3, topicTitle: 'Niềm vui sáng tạo', week: 10, bookLabel: 'Bài 18',
    title: 'Đồng cỏ nở hoa', genre: 'Truyện', author: 'Theo Ma Văn Kháng',
    ltvcTopic: 'Nhận biết hình ảnh nhân hoá trong văn bản đọc', ltvcCategory: 'nhan_hoa',
    writingTopic: 'Tìm ý cho đoạn văn tưởng tượng', writingCategory: 'tuong_tuong',
    speakingOrExtended: 'Nói và nghe: Chúng em sáng tạo',
    segments: [
      'Cô bé Bống có trí tưởng tượng phong phú; mỗi khi vẽ trên giấy hay ngắm đồng cỏ xanh, em thấy muôn loài hoa như đang thì thầm kể chuyện.',
      'Nhờ sự động viên của chú họa sĩ, nét vẽ hồn nhiên của Bống ngày càng bay bổng, mang lại niềm vui bất ngờ cho cả nhà.',
    ],
    glossary: [
      { term: 'hồn nhiên', meaning: 'Trong sáng, tự nhiên, không gượng gạo.' },
    ],
  },
  {
    no: 20, vol: 1, topicNo: 3, topicTitle: 'Niềm vui sáng tạo', week: 11, bookLabel: 'Bài 19',
    title: 'Thanh âm của núi', genre: 'Truyện', author: 'Theo Nguyễn Thị Kim Hòa',
    ltvcTopic: 'Luyện tập về biện pháp nhân hoá', ltvcCategory: 'nhan_hoa',
    writingTopic: 'Viết đoạn văn tưởng tượng', writingCategory: 'tuong_tuong',
    speakingOrExtended: 'Lắng nghe và miêu tả thanh âm của thiên nhiên quanh em',
    segments: [
      'Từ cây sáo trúc mộc mạc bên sườn núi, cậu bé thổi lên những giai điệu hòa quyện tiếng suối róc rách, tiếng gió rừng xào xạc và tiếng chim gọi bầy.',
      'Âm nhạc khiến cả núi rừng như lắng lại, nâng niu từng nốt nhạc trong trẻo bay xa.',
    ],
    glossary: [
      { term: 'thanh âm', meaning: 'Âm thanh vang lên trong không gian, thường gợi vẻ trong trẻo, giàu nhạc điệu.' },
    ],
  },
  {
    no: 21, vol: 1, topicNo: 3, topicTitle: 'Niềm vui sáng tạo', week: 11, bookLabel: 'Bài 20',
    title: 'Bầu trời mùa thu', genre: 'Truyện', author: 'Theo Xu-khôm-lin-xki',
    ltvcTopic: 'Dùng biện pháp nhân hoá để làm sinh động câu văn', ltvcCategory: 'nhan_hoa',
    writingTopic: 'Trả bài viết đoạn văn tưởng tượng', writingCategory: 'tra_bai',
    speakingOrExtended: 'Đọc mở rộng: Đọc bài thơ/truyện về vẻ đẹp sáng tạo của trẻ thơ',
    hasExtendedReading: true,
    segments: [
      'Thầy giáo dẫn các em học sinh ra cánh đồng ngập tràn nắng thu và hỏi: "Các em hãy nhìn bầu trời và dùng từ ngữ của riêng mình để tả lại nhé!"',
      'Mỗi bạn nhỏ đều tìm thấy một cách diễn đạt mới mẻ: bầu trời xanh như mặt hồ yên ả, dịu dàng như ánh mắt mẹ, trong vắt như giọt sương mai.',
    ],
    glossary: [
      { term: 'cánh đồng', meaning: 'Khoảng đất rộng lớn dùng để trồng trọt.' },
    ],
  },
  {
    no: 22, vol: 1, topicNo: 3, topicTitle: 'Niềm vui sáng tạo', week: 12, bookLabel: 'Bài 21',
    title: 'Làm thỏ con bằng giấy', genre: 'Văn bản thông tin', author: 'SGK Tiếng Việt 4 KNTT',
    ltvcTopic: 'Tính từ', ltvcCategory: 'tinh_tu',
    writingTopic: 'Tìm hiểu cách viết hướng dẫn thực hiện một công việc', writingCategory: 'huong_dan', functionalKind: 'guide',
    speakingOrExtended: 'Thực hành gấp thỏ giấy theo trình tự các bước',
    segments: [
      'Để làm chú thỏ con xinh xắn bằng giấy màu, em cần chuẩn bị một tờ giấy hình vuông, bút màu đen và kéo thủ công.',
      'Các bước gấp được trình bày rõ ràng theo trình tự từ Bước 1 đến Bước 4, kèm lưu ý miết thẳng nếp gấp để đôi tai thỏ cân đối, đẹp mắt.',
    ],
    glossary: [
      { term: 'tính từ', meaning: 'Từ miêu tả đặc điểm hoặc tính chất của sự vật, hoạt động, trạng thái.' },
      { term: 'miết nếp gấp', meaning: 'Dùng ngón tay vuốt nhẹ nhưng chắc dọc đường gấp để giấy phẳng và sắc nét.' },
    ],
    wordBank: ['xinh xắn', 'cân đối', 'sắc nét', 'mềm mại', 'vuông vức', 'ngộ nghĩnh', 'tỉ mỉ', 'gọn gàng'],
  },
  {
    no: 23, vol: 1, topicNo: 3, topicTitle: 'Niềm vui sáng tạo', week: 12, bookLabel: 'Bài 22',
    title: 'Bức tường có nhiều phép lạ', genre: 'Truyện', author: 'Theo Nguyễn Quang Thiều',
    ltvcTopic: 'Tính từ miêu tả sắc thái cảm xúc và không gian', ltvcCategory: 'tinh_tu',
    writingTopic: 'Viết hướng dẫn thực hiện một công việc', writingCategory: 'huong_dan', functionalKind: 'guide',
    speakingOrExtended: 'Nói và nghe: Kể chuyện Nhà phát minh và bà cụ',
    segments: [
      'Quy thích ngồi ngắm bức tường vôi cũ trước hiên nhà và tưởng tượng những vệt nắng, bóng cây tạo thành cánh rừng cổ tích đầy bí ẩn.',
      'Bố kể rằng chính sự tưởng tượng và niềm say mê đọc sách đã biến bức tường bình dị thành cánh cửa mở ra bao câu chuyện kì diệu.',
    ],
    glossary: [
      { term: 'bình dị', meaning: 'Giản dị, mộc mạc, gần gũi trong đời sống thường ngày.' },
    ],
  },
  {
    no: 24, vol: 1, topicNo: 3, topicTitle: 'Niềm vui sáng tạo', week: 13, bookLabel: 'Bài 23',
    title: 'Bét-tô-ven và bản xô-nát Ánh trăng', genre: 'Truyện', author: 'Theo Truyện danh nhân thế giới',
    ltvcTopic: 'Luyện tập về tính từ', ltvcCategory: 'tinh_tu',
    writingTopic: 'Tìm hiểu cách viết đơn', writingCategory: 'don', functionalKind: 'application',
    speakingOrExtended: 'Tìm hiểu bố cục chuẩn của một lá đơn',
    segments: [
      'Một đêm trăng sáng thanh tĩnh, nhạc sĩ thiên tài Bét-tô-ven đi dạo qua con phố nhỏ và nghe thấy tiếng đàn dương cầm tha thiết vang lên từ căn nhà nghèo của cô gái mù.',
      'Xúc động trước tấm lòng yêu âm nhạc của cô gái, ông bước vào ngồi bên phím đàn, để ánh trăng bạc tràn qua khung cửa và ứng tác nên bản xô-nát Ánh trăng bất hủ.',
    ],
    glossary: [
      { term: 'ứng tác', meaning: 'Sáng tác ngay tại chỗ theo cảm hứng dâng trào.' },
      { term: 'bất hủ', meaning: 'Có giá trị bền vững mãi mãi với thời gian.' },
    ],
    wordBank: ['thanh tĩnh', 'tha thiết', 'dịu êm', 'trầm ấm', 'lung linh', 'bất hủ', 'xúc động', 'trong trẻo'],
  },
  {
    no: 25, vol: 1, topicNo: 3, topicTitle: 'Niềm vui sáng tạo', week: 13, bookLabel: 'Bài 24',
    title: 'Người tìm đường lên các vì sao', genre: 'Truyện', author: 'Theo Lê Quang Long – Phạm Ngọc Toàn',
    ltvcTopic: 'Tính từ thể hiện ý chí, nghị lực', ltvcCategory: 'tinh_tu',
    writingTopic: 'Viết đơn', writingCategory: 'don', functionalKind: 'application',
    speakingOrExtended: 'Đọc mở rộng: Đọc truyện về các nhà khoa học, nhà phát minh',
    hasExtendedReading: true,
    segments: [
      'Từ nhỏ, Xi-ôn-cốp-xki đã say mê bầu trời đầy sao và khao khát tìm cách chế tạo khí cầu, tên lửa đưa con người bay vào vũ trụ.',
      'Suốt hơn bốn mươi năm kiên trì nghiên cứu trong điều kiện thiếu thốn, ông đã đặt nền móng khoa học vững chắc cho ngành du hành vũ trụ hiện đại.',
    ],
    glossary: [
      { term: 'vũ trụ', meaning: 'Không gian vô tận bao gồm Trái Đất, Mặt Trời và muôn vàn tinh tú.' },
      { term: 'nền móng', meaning: 'Cơ sở vững chắc ban đầu để xây dựng và phát triển về sau.' },
    ],
  },

  // Chủ điểm 4: Chắp cánh ước mơ (Tuần 14-17)
  {
    no: 26, vol: 1, topicNo: 4, topicTitle: 'Chắp cánh ước mơ', week: 14, bookLabel: 'Bài 25',
    title: 'Bay cùng ước mơ', genre: 'Truyện', author: 'Theo Hải Châu',
    ltvcTopic: 'Luyện tập về tính từ', ltvcCategory: 'tinh_tu',
    writingTopic: 'Tìm hiểu cách viết bài văn miêu tả con vật', writingCategory: 'ta_con_vat',
    speakingOrExtended: 'Chia sẻ về ước mơ nghề nghiệp trong tương lai',
    segments: [
      'Mỗi lần ngước nhìn những cánh máy bay lướt nhẹ giữa tầng mây trắng xốp, cậu bé lại ấp ủ ước mơ trở thành phi công đưa hành khách tới khắp năm châu.',
      'Ước mơ đẹp thôi thúc em chăm chỉ học tập, rèn luyện sức khỏe và tích lũy kiến thức ngay từ bậc tiểu học.',
    ],
    glossary: [
      { term: 'ấp ủ', meaning: 'Giữ gìn, nuôi dưỡng trong lòng với nhiều hi vọng và nâng niu.' },
    ],
  },
  {
    no: 27, vol: 1, topicNo: 4, topicTitle: 'Chắp cánh ước mơ', week: 14, bookLabel: 'Bài 26',
    title: 'Con trai người làm vườn', genre: 'Truyện', author: 'Theo Pa-u-xtốp-xki',
    ltvcTopic: 'Tính từ miêu tả hình dáng và đặc điểm con vật', ltvcCategory: 'tinh_tu',
    writingTopic: 'Quan sát con vật', writingCategory: 'ta_con_vat',
    speakingOrExtended: 'Nói và nghe: Ước mơ của em',
    segments: [
      'Cậu con trai người làm vườn luôn kiên nhẫn chăm chút từng mầm cây nhỏ, nâng niu từng nụ hoa hé nở như nâng niu ước mơ của chính mình.',
      'Tình yêu thiên nhiên và bàn tay cần cù giúp cậu biến mảnh đất khô cằn thành khu vườn ngát hương sắc.',
    ],
    glossary: [
      { term: 'cần cù', meaning: 'Chăm chỉ, chịu khó lao động không ngại vất vả.' },
    ],
  },
  {
    no: 28, vol: 1, topicNo: 4, topicTitle: 'Chắp cánh ước mơ', week: 15, bookLabel: 'Bài 27',
    title: 'Nếu em có một khu vườn', genre: 'Truyện', author: 'Theo Hoàng Dạ Thi',
    ltvcTopic: 'Dấu gạch ngang', ltvcCategory: 'dau_gach_ngang',
    writingTopic: 'Luyện viết đoạn văn miêu tả con vật', writingCategory: 'ta_con_vat',
    speakingOrExtended: 'Thực hành dùng dấu gạch ngang đánh dấu lời nói trực tiếp và ý liệt kê',
    segments: [
      'Em mơ ước có một khu vườn nhỏ ngay bên hiên nhà với thật nhiều góc thú vị: – Góc trồng hoa thu hút ong bướm; – Góc đọc sách dưới tán cây mát rượi; – Góc gieo hạt rau xanh tặng bà con.',
      'Khu vườn trong mơ ấy là nơi thiên nhiên và tiếng cười bạn bè luôn hòa quyện dịu dàng.',
    ],
    glossary: [
      { term: 'dấu gạch ngang', meaning: 'Dùng đặt ở đầu dòng đánh dấu lời nói trực tiếp, đánh dấu các ý liệt kê hoặc nối các từ ngữ trong một liên danh.' },
    ],
  },
  {
    no: 29, vol: 1, topicNo: 4, topicTitle: 'Chắp cánh ước mơ', week: 15, bookLabel: 'Bài 28',
    title: 'Bốn mùa mơ ước', genre: 'Thơ', author: 'Nguyễn Lãm Thắng',
    ltvcTopic: 'Công dụng của dấu gạch ngang trong văn bản', ltvcCategory: 'dau_gach_ngang',
    writingTopic: 'Lập dàn ý cho bài văn miêu tả con vật', writingCategory: 'ta_con_vat',
    speakingOrExtended: 'Đọc mở rộng: Đọc bài thơ/truyện về ước mơ đẹp của tuổi thơ',
    hasExtendedReading: true,
    segments: [
      'Mùa xuân em mơ làm én nhỏ gọi nắng về; mùa hạ em mơ làm cơn mưa rào mát dịu; mùa thu em hóa vầng trăng rằm; mùa đông em làm ngọn lửa ấm áp.',
      'Bốn mùa trôi qua đều đầy ắp ước mong đem lại điều tốt lành cho cuộc đời.',
    ],
    glossary: [
      { term: 'dàn ý 3 phần', meaning: 'Khung ý chính của bài văn gồm Mở bài, Thân bài và Kết bài.' },
    ],
  },
  {
    no: 30, vol: 1, topicNo: 4, topicTitle: 'Chắp cánh ước mơ', week: 16, bookLabel: 'Bài 29',
    title: 'Ở Vương quốc Tương Lai', genre: 'Kịch', author: 'Mát-téc-lích',
    ltvcTopic: 'Luyện tập về dấu gạch ngang', ltvcCategory: 'dau_gach_ngang',
    writingTopic: 'Viết bài văn miêu tả con vật', writingCategory: 'ta_con_vat',
    speakingOrExtended: 'Phân vai đọc diễn cảm đoạn kịch ngắn',
    segments: [
      'Tin-tin và Mi-tin lạc vào Vương quốc Tương Lai, nơi các em bé sắp chào đời đang hăng say chế tạo đôi cánh xanh, vị thuốc trường sinh và cỗ máy biết bay.',
      '– Cậu đang làm gì với đôi cánh xanh ấy? – Tin-tin tò mò hỏi. – Mình chế tạo nó để mang lại hạnh phúc cho loài người! – Em bé thứ nhất tự hào đáp.',
    ],
    glossary: [
      { term: 'công xưởng xanh', meaning: 'Nơi sáng chế những phát minh thân thiện, mang lại hạnh phúc cho con người.' },
    ],
  },
  {
    no: 31, vol: 1, topicNo: 4, topicTitle: 'Chắp cánh ước mơ', week: 16, bookLabel: 'Bài 30',
    title: 'Cánh chim nhỏ', genre: 'Truyện', author: 'Theo Đỗ Xuân Thảo',
    ltvcTopic: 'Ôn tập dấu gạch ngang nối liên danh', ltvcCategory: 'dau_gach_ngang',
    writingTopic: 'Trả bài văn miêu tả con vật', writingCategory: 'tra_bai',
    speakingOrExtended: 'Nói và nghe: Kể chuyện Đôi cánh của ngựa trắng',
    segments: [
      'Chú chim non từng rụt rè trên cành cao, nhưng khi dám dang rộng đôi cánh đón làn gió đầu tiên, chú đã cảm nhận được niềm hạnh phúc tự do giữa bầu trời rộng lớn.',
    ],
    glossary: [
      { term: 'rụt rè', meaning: 'Còn e ngại, chưa thật mạnh dạn bước tới.' },
    ],
  },
  {
    no: 32, vol: 1, topicNo: 4, topicTitle: 'Chắp cánh ước mơ', week: 17, bookLabel: 'Bài 31',
    title: 'Nếu chúng mình có phép lạ', genre: 'Thơ', author: 'Định Hải',
    ltvcTopic: 'Luyện tập về danh từ, động từ, tính từ', ltvcCategory: 'tu_loai_tong_hop',
    writingTopic: 'Tìm hiểu cách viết thư', writingCategory: 'thu_tay', functionalKind: 'email',
    speakingOrExtended: 'Chia sẻ điều ước hòa bình cho trẻ em khắp thế giới',
    segments: [
      'Nếu chúng mình có phép lạ, em ước hạt giống nảy mầm nhanh thành trái ngọt, mùa đông không còn giá lạnh và khắp hành tinh không còn tiếng bom đạn.',
      'Những điều ước trong trẻo ấy thể hiện khát vọng nhân ái, mong thế giới mãi ấm no và bình yên.',
    ],
    glossary: [
      { term: 'khát vọng', meaning: 'Mong muốn lớn lao, cháy bỏng hướng tới điều tốt đẹp.' },
    ],
    wordBank: ['phép lạ', 'nảy mầm', 'trái ngọt', 'hòa bình', 'ấm áp', 'rực rỡ', 'ươm mầm', 'đồng xanh'],
  },
  {
    no: 33, vol: 1, topicNo: 4, topicTitle: 'Chắp cánh ước mơ', week: 17, bookLabel: 'Bài 32',
    title: 'Anh Ba', genre: 'Truyện', author: 'Theo Sơn Tùng',
    ltvcTopic: 'Tổng hợp Danh từ, Động từ, Tính từ trong văn bản đọc', ltvcCategory: 'tu_loai_tong_hop',
    writingTopic: 'Viết thư', writingCategory: 'thu_tay', functionalKind: 'email',
    speakingOrExtended: 'Đọc mở rộng: Đọc truyện về những tấm gương giàu hoài bão',
    hasExtendedReading: true,
    segments: [
      'Với hai bàn tay trắng nhưng mang trong tim khát vọng lớn lao tìm đường cứu nước, anh Ba đã bước lên con tàu vượt trùng khơi xa xôi.',
      'Ý chí kiên định và lòng yêu nước nồng nàn của anh Ba trở thành nguồn cảm hứng bất tận cho bao thế hệ người Việt Nam.',
    ],
    glossary: [
      { term: 'trùng khơi', meaning: 'Biển cả mênh mông, rộng lớn và xa xôi.' },
    ],
  },

  // Tuần 18: Ôn tập và Đánh giá cuối học kì I
  {
    no: 34, vol: 1, topicNo: 92, topicTitle: 'Ôn tập và Đánh giá cuối học kì I', week: 18, bookLabel: 'Tuần 18',
    title: 'Ôn tập cuối HKI (Nhắm mắt lại · Hương vị đồng quê)', genre: 'Ôn tập', author: 'SGK Tiếng Việt 4 KNTT',
    ltvcTopic: 'Ôn tập Danh từ, Động từ, Tính từ, Nhân hoá, Dấu gạch ngang', ltvcCategory: 'tu_loai_tong_hop',
    writingTopic: 'Ôn tập viết bài văn miêu tả con vật / viết thư / báo cáo', writingCategory: 'ta_con_vat',
    speakingOrExtended: 'Đề tham khảo: Nhắm mắt lại · Hương vị đồng quê',
    isReview: true,
    segments: [
      'Khi nhắm mắt lại và lắng nghe, hương vị đồng quê hiện về thật rõ nét: mùi lúa chín thoang thoảng, tiếng sáo diều vi vu và làn gió mát rượi từ triền đê.',
      'Mỗi cảm nhận tinh tế của năm giác quan giúp trang viết của em thêm chân thực, giàu cảm xúc và sinh động.',
    ],
    glossary: [
      { term: 'triền đê', meaning: 'Sườn dốc thoai thoải chạy dọc hai bên con đê.' },
    ],
  },

  // ==================== TẬP HAI (TUẦN 19 - 35) ====================
  // Chủ điểm 5: Sống để yêu thương (Tuần 19-22)
  {
    no: 35, vol: 2, topicNo: 5, topicTitle: 'Sống để yêu thương', week: 19, bookLabel: 'Bài 1',
    title: 'Hải Thượng Lãn Ông', genre: 'Truyện', author: 'Theo Trần Phương Hạnh',
    ltvcTopic: 'Câu', ltvcCategory: 'cau_cn_vn',
    writingTopic: 'Tìm hiểu cách viết đoạn văn nêu tình cảm, cảm xúc', writingCategory: 'cam_xuc',
    speakingOrExtended: 'Trao đổi về tấm lòng nhân hậu của danh y Hải Thượng Lãn Ông',
    segments: [
      'Danh y Hải Thượng Lãn Ông không quản đường xa mưa gió, tận tâm chữa bệnh cho người nghèo mà chẳng màng nhận lễ vật hay tiền công.',
      'Khi thấy gia đình người thuyền chài túng thiếu, ông chẳng những cho thuốc quý mà còn tặng thêm gạo, củi để họ vượt qua cơn hoạn nạn.',
    ],
    glossary: [
      { term: 'danh y', meaning: 'Thầy thuốc nổi tiếng tài giỏi và giàu y đức.' },
      { term: 'câu', meaning: 'Tập hợp từ ngữ diễn đạt một ý trọn vẹn, có cấu tạo rõ ràng và kết thúc bằng dấu chấm, chấm hỏi hoặc chấm than.' },
    ],
    focusSentence: {
      sentence: 'Hải Thượng Lãn Ông tận tình cứu chữa người bệnh nghèo.',
      slashed: 'Hải Thượng Lãn Ông / tận tình cứu chữa người bệnh nghèo.',
      tn: '', tnType: '', cn: 'Hải Thượng Lãn Ông', vn: 'tận tình cứu chữa người bệnh nghèo',
    },
  },
  {
    no: 36, vol: 2, topicNo: 5, topicTitle: 'Sống để yêu thương', week: 19, bookLabel: 'Bài 2',
    title: 'Vệt phấn trên mặt bàn', genre: 'Truyện', author: 'Theo Nguyễn Thị Kim Hòa',
    ltvcTopic: 'Nhận biết câu trọn vẹn ý trong đoạn văn', ltvcCategory: 'cau_cn_vn',
    writingTopic: 'Tìm ý cho đoạn văn nêu tình cảm, cảm xúc về một người gần gũi, thân thiết', writingCategory: 'cam_xuc',
    speakingOrExtended: 'Nói và nghe: Giúp bạn',
    segments: [
      'Minh từng kẻ một vệt phấn trắng phân chia ranh giới trên mặt bàn vì giận cô bạn cùng bàn hay vô tình đụng tay lúc viết.',
      'Đến khi thấy bạn đau tay phải nghỉ học, Minh chợt thấy ân hận, tự tay xóa đi vệt phấn và chép bài đầy đủ mang sang nhà thăm bạn.',
    ],
    glossary: [
      { term: 'ranh giới', meaning: 'Đường phân chia giữa hai khu vực; ở đây còn gợi khoảng cách giữa hai người bạn.' },
    ],
    causeEffect: [
      { cause: 'Minh giận dỗi, thiếu bao dung với bạn cùng bàn.', effect: 'Cậu kẻ vệt phấn ngăn cách khiến cả hai đều không vui.' },
      { cause: 'Minh nhận ra lỗi sai và chủ động xóa vệt phấn, chép bài giúp bạn.', effect: 'Tình bạn thêm gắn bó, ấm áp hơn trước.' },
    ],
  },
  {
    no: 37, vol: 2, topicNo: 5, topicTitle: 'Sống để yêu thương', week: 20, bookLabel: 'Bài 3',
    title: 'Ông Bụt đã đến', genre: 'Truyện', author: 'Theo Đỗ Văn Nhâm',
    ltvcTopic: 'Hai thành phần chính của câu', ltvcCategory: 'cau_cn_vn',
    writingTopic: 'Viết đoạn văn nêu tình cảm, cảm xúc về một người gần gũi, thân thiết', writingCategory: 'cam_xuc',
    speakingOrExtended: 'Phân tích Chủ ngữ – Vị ngữ trong câu kể',
    segments: [
      'Vô tình làm gãy cành lan quý của ông hàng xóm, Mai lo lắng đến bật khóc nhưng vẫn thật thà thú nhận lỗi lầm.',
      'Ngờ đâu, ông nhạc sĩ hiền hậu không những không trách mắng mà còn lặng lẽ đặt một chậu hoa lan mới vào chỗ cũ như phép màu của ông Bụt.',
    ],
    glossary: [
      { term: 'chủ ngữ', meaning: 'Thành phần chính nêu sự vật được nói đến trong câu (trả lời câu hỏi Ai? Cái gì? Con gì?).' },
      { term: 'vị ngữ', meaning: 'Thành phần chính nêu hoạt động, trạng thái, đặc điểm hoặc giới thiệu về chủ ngữ.' },
    ],
    focusSentence: {
      sentence: 'Ông nhạc sĩ hiền hậu đặt một chậu hoa lan mới bên hiên nhà.',
      slashed: 'Ông nhạc sĩ hiền hậu / đặt một chậu hoa lan mới bên hiên nhà.',
      tn: '', tnType: '', cn: 'Ông nhạc sĩ hiền hậu', vn: 'đặt một chậu hoa lan mới bên hiên nhà',
    },
  },
  {
    no: 38, vol: 2, topicNo: 5, topicTitle: 'Sống để yêu thương', week: 20, bookLabel: 'Bài 4',
    title: 'Quả ngọt cuối mùa', genre: 'Thơ', author: 'Võ Thanh An',
    ltvcTopic: 'Xác định Chủ ngữ, Vị ngữ trong câu văn', ltvcCategory: 'cau_cn_vn',
    writingTopic: 'Tìm ý cho đoạn văn nêu tình cảm, cảm xúc về một nhân vật trong văn học', writingCategory: 'cam_xuc',
    speakingOrExtended: 'Đọc mở rộng: Đọc bài thơ/truyện về tình cảm gia đình yêu thương',
    hasExtendedReading: true,
    segments: [
      'Giữa gió rét cuối đông, trên cành cam sau vườn vẫn còn đọng lại những quả chín vàng mọng mà bà nội nâng niu giữ dành phần cho con cháu đi xa về.',
      'Quả cam cuối mùa không chỉ ngọt vị thiên nhiên mà còn thấm đẫm tình thương âm thầm của bà.',
    ],
    glossary: [
      { term: 'thấm đẫm', meaning: 'Chứa chan, đong đầy tình cảm sâu nặng.' },
    ],
  },
  {
    no: 39, vol: 2, topicNo: 5, topicTitle: 'Sống để yêu thương', week: 21, bookLabel: 'Bài 5',
    title: 'Tờ báo tường của tôi', genre: 'Truyện', author: 'Theo Nguyễn Phan Hách',
    ltvcTopic: 'Luyện tập về chủ ngữ', ltvcCategory: 'cau_cn_vn',
    writingTopic: 'Viết đoạn văn nêu tình cảm, cảm xúc về một nhân vật trong văn học', writingCategory: 'cam_xuc',
    speakingOrExtended: 'Thực hành mở rộng và xác định chủ ngữ chính xác',
    segments: [
      'Gặp phải hoàn cảnh khó khăn trên đường đi học, bạn nhỏ đã được chú bộ đội tận tình giúp đỡ và tặng một lời động viên ấm áp.',
      'Kỉ niệm đẹp ấy trở thành bài viết chân thành nhất trên tờ báo tường của lớp 4 nhân dịp tri ân.',
    ],
    glossary: [
      { term: 'báo tường', meaning: 'Tờ báo khổ lớn do học sinh tự viết bài, trang trí và treo trên tường lớp học.' },
    ],
  },
  {
    no: 40, vol: 2, topicNo: 5, topicTitle: 'Sống để yêu thương', week: 21, bookLabel: 'Bài 6',
    title: 'Tiếng ru', genre: 'Thơ', author: 'Tố Hữu',
    ltvcTopic: 'Xác định chủ ngữ trong câu thơ chuyển thành câu văn', ltvcCategory: 'cau_cn_vn',
    writingTopic: 'Trả bài viết đoạn văn nêu tình cảm, cảm xúc về một nhân vật trong văn học', writingCategory: 'tra_bai',
    speakingOrExtended: 'Nói và nghe: Kể chuyện Bài học quý',
    segments: [
      'Con ong làm mật yêu hoa, con cá bơi yêu nước, con chim ca yêu trời; con người muốn sống hạnh phúc phải biết yêu thương đồng loại.',
      'Ngôi sao chẳng sáng một đêm mà sáng giữa bầu trời rộng; bông lúa chín vàng nhờ góp sức cả cánh đồng.',
    ],
    glossary: [
      { term: 'đồng loại', meaning: 'Những người cùng sống trong cộng đồng nhân loại.' },
    ],
  },
  {
    no: 41, vol: 2, topicNo: 5, topicTitle: 'Sống để yêu thương', week: 22, bookLabel: 'Bài 7',
    title: 'Con muốn làm một cái cây', genre: 'Truyện', author: 'Theo Võ Thu Hương',
    ltvcTopic: 'Luyện tập về vị ngữ', ltvcCategory: 'cau_cn_vn',
    writingTopic: 'Tìm hiểu cách viết hướng dẫn sử dụng một sản phẩm', writingCategory: 'huong_dan', functionalKind: 'guide',
    speakingOrExtended: 'Phân tích vị ngữ trả lời câu hỏi Làm gì? Thế nào? Là gì?',
    segments: [
      'Nhớ về cây ổi trĩu quả và kỉ niệm tuổi thơ bên ông nội, cậu bé Bum ước mình trở thành một cái cây tỏa bóng mát để ông và bạn bè quây quần mỗi trưa hè.',
    ],
    glossary: [
      { term: 'quây quần', meaning: 'Tụ họp lại quanh một chỗ trong bầu không khí đầm ấm, thân mật.' },
    ],
  },
  {
    no: 42, vol: 2, topicNo: 5, topicTitle: 'Sống để yêu thương', week: 22, bookLabel: 'Bài 8',
    title: 'Trên khóm tre đầu ngõ', genre: 'Truyện', author: 'Theo Hoàng Công Danh',
    ltvcTopic: 'Luyện đặt câu có vị ngữ sinh động', ltvcCategory: 'cau_cn_vn',
    writingTopic: 'Viết hướng dẫn sử dụng một sản phẩm', writingCategory: 'huong_dan', functionalKind: 'guide',
    speakingOrExtended: 'Đọc mở rộng: Đọc câu chuyện về sự gắn bó yêu thương giữa con người và thiên nhiên',
    hasExtendedReading: true,
    segments: [
      'Mỗi độ xuân về, đàn cò trắng lại bay về làm tổ trên khóm tre xanh đầu ngõ; ông bà dặn cháu giữ yên tĩnh để chim non yên tâm lớn lên.',
      'Khóm tre đầu ngõ trở thành mái nhà bình yên gắn kết tình thương của gia đình với thiên nhiên quê hương.',
    ],
    glossary: [
      { term: 'khóm tre', meaning: 'Bụi tre mọc thành cụm xanh rì nơi đầu ngõ làng quê.' },
    ],
  },

  // Chủ điểm 6: Uống nước nhớ nguồn (Tuần 23-26)
  {
    no: 43, vol: 2, topicNo: 6, topicTitle: 'Uống nước nhớ nguồn', week: 23, bookLabel: 'Bài 9',
    title: 'Sự tích con Rồng cháu Tiên', genre: 'Truyện', author: 'Truyện cổ tích Việt Nam',
    ltvcTopic: 'Luyện tập về hai thành phần chính của câu', ltvcCategory: 'cau_cn_vn',
    writingTopic: 'Lập dàn ý cho bài văn kể lại một câu chuyện', writingCategory: 'ke_chuyen',
    speakingOrExtended: 'Kể tóm tắt sự tích theo 4 mốc sự việc chính',
    segments: [
      'Ngày xưa, Lạc Long Quân thuộc nòi Rồng kết duyên cùng nàng Âu Cơ thuộc dòng Tiên, sinh ra một bọc trăm trứng nở thành trăm người con khôi ngô, tuấn tú.',
      'Sau đó, năm mươi con theo cha xuống biển, năm mươi con theo mẹ lên non, cùng nhau khai phá đất đai và luôn nhớ chung một cội nguồn "đồng bào".',
    ],
    glossary: [
      { term: 'đồng bào', meaning: 'Cùng sinh ra từ một bọc; chỉ những người cùng chung nòi giống, đất nước.' },
    ],
    timeline: [
      { label: 'Mốc 1', content: 'Lạc Long Quân kết duyên cùng nàng Âu Cơ.' },
      { label: 'Mốc 2', content: 'Âu Cơ sinh bọc trăm trứng, nở thành trăm người con.' },
      { label: 'Mốc 3', content: 'Năm mươi con xuống biển, năm mươi con lên núi lập nghiệp.' },
      { label: 'Mốc 4', content: 'Người con trưởng lên ngôi vua Hùng, dựng nước Văn Lang.' },
    ],
  },
  {
    no: 44, vol: 2, topicNo: 6, topicTitle: 'Uống nước nhớ nguồn', week: 23, bookLabel: 'Bài 10',
    title: 'Cảm xúc Trường Sa', genre: 'Thơ', author: 'Lê Cảnh Nhạc',
    ltvcTopic: 'Củng cố phân tích Chủ ngữ – Vị ngữ', ltvcCategory: 'cau_cn_vn',
    writingTopic: 'Viết bài văn kể lại một câu chuyện', writingCategory: 'ke_chuyen',
    speakingOrExtended: 'Nói và nghe: Những tấm gương sáng',
    segments: [
      'Giữa muôn trùng sóng gió biển Đông, những chiến sĩ hải quân ngày đêm vững tay súng bảo vệ chủ quyền thiêng liêng của quần đảo Trường Sa.',
      'Màu xanh cây bàng vuông và nụ cười lạc quan của các chú bộ đội khiến mỗi người con đất Việt thêm tự hào, biết ơn.',
    ],
    glossary: [
      { term: 'bàng vuông', meaning: 'Loài cây biểu tượng có sức sống mãnh liệt trên quần đảo Trường Sa.' },
    ],
  },
  {
    no: 45, vol: 2, topicNo: 6, topicTitle: 'Uống nước nhớ nguồn', week: 24, bookLabel: 'Bài 11',
    title: 'Sáng tháng Năm', genre: 'Thơ', author: 'Tố Hữu',
    ltvcTopic: 'Trạng ngữ', ltvcCategory: 'trang_ngu',
    writingTopic: 'Trả bài văn kể lại một câu chuyện', writingCategory: 'tra_bai',
    speakingOrExtended: 'Tìm hiểu vai trò bổ sung thông tin của trạng ngữ trong câu',
    segments: [
      'Vào một buổi sáng tháng Năm trong lành ở chiến khu Việt Bắc, ánh nắng chan hòa trên từng tán rừng làm sáng bừng nụ cười hiền từ của Bác Hồ.',
      'Bác ân cần thăm hỏi, chăm lo cho đồng bào và thiếu nhi bằng tình yêu thương bao la như trời biển.',
    ],
    glossary: [
      { term: 'trạng ngữ', meaning: 'Thành phần phụ của câu, giúp xác định thời gian, nơi chốn, nguyên nhân, mục đích, phương tiện của sự việc.' },
    ],
    focusSentence: {
      sentence: 'Vào sáng tháng Năm, nắng rừng Việt Bắc tỏa sáng ấm áp.',
      slashed: 'Vào sáng tháng Năm, / nắng rừng Việt Bắc / tỏa sáng ấm áp.',
      tn: 'Vào sáng tháng Năm', tnType: 'Trạng ngữ chỉ thời gian', cn: 'nắng rừng Việt Bắc', vn: 'tỏa sáng ấm áp',
    },
  },
  {
    no: 46, vol: 2, topicNo: 6, topicTitle: 'Uống nước nhớ nguồn', week: 24, bookLabel: 'Bài 12',
    title: 'Chàng trai làng Phù Ủng', genre: 'Truyện', author: 'Theo Nguyễn Đổng Chi',
    ltvcTopic: 'Nhận diện Trạng ngữ trong câu kể lịch sử', ltvcCategory: 'trang_ngu',
    writingTopic: 'Viết đoạn văn nêu ý kiến', writingCategory: 'doan_van_y_kien',
    speakingOrExtended: 'Đọc mở rộng: Đọc truyện lịch sử về các vị anh hùng dân tộc',
    hasExtendedReading: true,
    segments: [
      'Ngồi đan sọt bên vệ đường, chàng trai Phạm Ngũ Lão mải mê suy nghĩ kế sách đánh giặc giữ nước đến mức không hay biết đoàn quân của Trần Hưng Đạo đang đi qua.',
      'Dù bị lính mở đường chạm giáo vào đùi chảy máu, chàng vẫn điềm tĩnh trả lời rành mạch việc binh khiến Hưng Đạo Vương vô cùng khâm phục và trọng dụng.',
    ],
    glossary: [
      { term: 'trọng dụng', meaning: 'Tin cậy giao cho nhiệm vụ quan trọng vì nhận thấy tài đức lớn.' },
    ],
    causeEffect: [
      { cause: 'Phạm Ngũ Lão mải suy nghĩ việc nước nên không tránh đường khi quân lính đi qua.', effect: 'Quân lính lấy giáo chọc vào đùi nhưng chàng vẫn không hay biết.' },
      { cause: 'Trần Hưng Đạo thấy Phạm Ngũ Lão có chí lớn và am hiểu việc binh.', effect: 'Ngài mời chàng về giúp nước, trở thành danh tướng lẫy lừng thời Trần.' },
    ],
  },
  {
    no: 47, vol: 2, topicNo: 6, topicTitle: 'Uống nước nhớ nguồn', week: 25, bookLabel: 'Bài 13',
    title: 'Vườn của ông tôi', genre: 'Truyện', author: 'Theo Nguyễn Trí Công',
    ltvcTopic: 'Trạng ngữ chỉ thời gian, nơi chốn', ltvcCategory: 'trang_ngu',
    writingTopic: 'Trả bài viết đoạn văn nêu ý kiến', writingCategory: 'tra_bai',
    speakingOrExtended: 'Đặt câu có trạng ngữ chỉ thời gian và nơi chốn',
    segments: [
      'Mỗi dịp cuối tuần, trên khu vườn xanh mướt của ông, hai ông cháu lại cùng nhau tưới cây, bắt sâu và lắng nghe những câu chuyện xưa đầy ấm áp.',
      'Từng gốc cây trong vườn đều ghi dấu bàn tay chăm sóc cần mẫn và tình yêu thương ông dành cho con cháu.',
    ],
    glossary: [
      { term: 'trạng ngữ chỉ thời gian', meaning: 'Trả lời cho câu hỏi Khi nào? Bao giờ? Lúc nào?' },
      { term: 'trạng ngữ chỉ nơi chốn', meaning: 'Trả lời cho câu hỏi Ở đâu? Tại đâu?' },
    ],
    focusSentence: {
      sentence: 'Mỗi sáng Chủ nhật, ngoài khu vườn, ông cháu em cùng tưới những khóm hoa hồng.',
      slashed: 'Mỗi sáng Chủ nhật, ngoài khu vườn, / ông cháu em / cùng tưới những khóm hoa hồng.',
      tn: 'Mỗi sáng Chủ nhật, ngoài khu vườn', tnType: 'Thời gian & Nơi chốn', cn: 'ông cháu em', vn: 'cùng tưới những khóm hoa hồng',
    },
  },
  {
    no: 48, vol: 2, topicNo: 6, topicTitle: 'Uống nước nhớ nguồn', week: 25, bookLabel: 'Bài 14',
    title: 'Trong lời mẹ hát', genre: 'Thơ', author: 'Trương Nam Hương',
    ltvcTopic: 'Phân biệt trạng ngữ thời gian và nơi chốn', ltvcCategory: 'trang_ngu',
    writingTopic: 'Lập dàn ý cho bài văn thuật lại một sự việc', writingCategory: 'thuat_su_viec',
    speakingOrExtended: 'Nói và nghe: Truyền thống Uống nước nhớ nguồn',
    segments: [
      'Trong lời ru ngọt ngào của mẹ có cánh cò bay lả trên đồng xanh, có vị gừng cay muối mặn và cả tình thương dạt dào nâng bước con lớn khôn.',
      'Thời gian trôi qua làm tóc mẹ thêm sợi bạc nhưng tiếng hát ru vẫn mãi xanh trong kí ức người con.',
    ],
    glossary: [
      { term: 'uống nước nhớ nguồn', meaning: 'Tục ngữ khuyên con người luôn ghi nhớ công ơn của những người đã sinh thành, gây dựng.' },
    ],
  },
  {
    no: 49, vol: 2, topicNo: 6, topicTitle: 'Uống nước nhớ nguồn', week: 26, bookLabel: 'Bài 15',
    title: 'Người thầy đầu tiên của bố tôi', genre: 'Truyện', author: 'Theo Nguyễn Quang Lập',
    ltvcTopic: 'Trạng ngữ chỉ nguyên nhân, mục đích', ltvcCategory: 'trang_ngu',
    writingTopic: 'Viết bài văn thuật lại một sự việc', writingCategory: 'thuat_su_viec',
    speakingOrExtended: 'Chia sẻ kỉ niệm đáng nhớ về thầy cô giáo của em',
    segments: [
      'Vì lòng biết ơn sâu nặng, mỗi dịp lễ Tết, bố đều đưa em đến thăm thầy giáo cũ – người đã dạy bố những nét chữ đầu đời trong năm tháng gian khó.',
      'Để giữ gìn truyền thống tôn sư trọng đạo, em luôn khắc ghi bài học về sự lễ phép và lòng tri ân.',
    ],
    glossary: [
      { term: 'trạng ngữ chỉ nguyên nhân', meaning: 'Trả lời câu hỏi Vì sao? Nhờ đâu? Do đâu?' },
      { term: 'trạng ngữ chỉ mục đích', meaning: 'Trả lời câu hỏi Để làm gì? Nhằm mục đích gì?' },
    ],
    focusSentence: {
      sentence: 'Để tri ân thầy giáo cũ, bố con em chuẩn bị một bó hoa tươi thắm.',
      slashed: 'Để tri ân thầy giáo cũ, / bố con em / chuẩn bị một bó hoa tươi thắm.',
      tn: 'Để tri ân thầy giáo cũ', tnType: 'Trạng ngữ chỉ mục đích', cn: 'bố con em', vn: 'chuẩn bị một bó hoa tươi thắm',
    },
  },
  {
    no: 50, vol: 2, topicNo: 6, topicTitle: 'Uống nước nhớ nguồn', week: 26, bookLabel: 'Bài 16',
    title: 'Ngựa biên phòng', genre: 'Thơ', author: 'Nguyễn Trọng Hoàn',
    ltvcTopic: 'Luyện tập Trạng ngữ chỉ nguyên nhân, mục đích', ltvcCategory: 'trang_ngu',
    writingTopic: 'Trả bài văn thuật lại một sự việc', writingCategory: 'tra_bai',
    speakingOrExtended: 'Đọc mở rộng: Đọc bài thơ/truyện về lòng biết ơn và bảo vệ Tổ quốc',
    hasExtendedReading: true,
    segments: [
      'Trên những cung đường dốc đá cheo leo nơi biên cương, những chú ngựa biên phòng bền bỉ đồng hành cùng các chú bộ đội tuần tra giữ gìn từng tấc đất quê hương.',
    ],
    glossary: [
      { term: 'biên cương', meaning: 'Vùng đất nơi biên giới của Tổ quốc.' },
    ],
  },

  // Tuần 27: Ôn tập và Đánh giá giữa học kì II
  {
    no: 51, vol: 2, topicNo: 93, topicTitle: 'Ôn tập và Đánh giá giữa học kì II', week: 27, bookLabel: 'Tuần 27',
    title: 'Ôn tập giữa HKII (Trứng bọ ngựa nở · Mẹ vắng nhà ngày bão · Con rắn vuông · Người nông dân và con chim ưng)', genre: 'Ôn tập', author: 'SGK Tiếng Việt 4 KNTT',
    ltvcTopic: 'Ôn tập CN–VN, Trạng ngữ, Câu chủ đề', ltvcCategory: 'trang_ngu',
    writingTopic: 'Ôn tập viết đoạn văn nêu tình cảm, cảm xúc / thuật lại sự việc', writingCategory: 'cam_xuc',
    speakingOrExtended: 'Đề tham khảo: Con rắn vuông · Người nông dân và con chim ưng',
    isReview: true,
    segments: [
      'Giữa buổi sáng xuân ấm áp, ổ trứng bọ ngựa trên cành cây khe khẽ rung rinh rồi hàng chục chú bọ ngựa nhỏ xíu như hạt vừng nối đuôi nhau bước ra đón nắng.',
      'Qua các câu chuyện ngụ ngôn như "Người nông dân và con chim ưng", ta càng thấm thía bài học về lòng nhân ái và cách cư xử khôn ngoan.',
    ],
    glossary: [
      { term: 'câu chủ đề', meaning: 'Câu khái quát ý trọng tâm của cả đoạn văn.' },
    ],
  },

  // Chủ điểm 7: Quê hương trong tôi (Tuần 28-31)
  {
    no: 52, vol: 2, topicNo: 7, topicTitle: 'Quê hương trong tôi', week: 28, bookLabel: 'Bài 17',
    title: 'Cây đa quê hương', genre: 'Truyện', author: 'Nguyễn Khắc Viện',
    ltvcTopic: 'Trạng ngữ chỉ phương tiện', ltvcCategory: 'trang_ngu',
    writingTopic: 'Tìm hiểu cách viết bài văn miêu tả cây cối', writingCategory: 'ta_cay_coi',
    speakingOrExtended: 'Quan sát và miêu tả một cây bóng mát quen thuộc',
    segments: [
      'Cây đa nghìn năm gắn liền với thời thơ ấu của chúng tôi; thân cây to lớn chín mười đứa bé ôm không xuể, cành lá sum suê tỏa bóng mát rượi cả một khoảng sân đình.',
      'Bằng bộ rễ phụ buông dài chạm đất, cây đa đứng hiên ngang qua bao mùa mưa bão như người bảo vệ trầm mặc của làng quê.',
    ],
    glossary: [
      { term: 'trạng ngữ chỉ phương tiện', meaning: 'Bắt đầu bằng từ "bằng", "với"…, trả lời câu hỏi Bằng cái gì? Với cái gì?' },
      { term: 'sum suê', meaning: 'Cành lá mọc rậm rạp, xanh tốt, xòe rộng.' },
    ],
    focusSentence: {
      sentence: 'Bằng bộ rễ vững chắc, cây đa cổ thụ đứng sừng sững đầu làng.',
      slashed: 'Bằng bộ rễ vững chắc, / cây đa cổ thụ / đứng sừng sững đầu làng.',
      tn: 'Bằng bộ rễ vững chắc', tnType: 'Trạng ngữ chỉ phương tiện', cn: 'cây đa cổ thụ', vn: 'đứng sừng sững đầu làng',
    },
  },
  {
    no: 53, vol: 2, topicNo: 7, topicTitle: 'Quê hương trong tôi', week: 28, bookLabel: 'Bài 18',
    title: 'Bước mùa xuân', genre: 'Thơ', author: 'Nguyễn Bao',
    ltvcTopic: 'Luyện tập Trạng ngữ chỉ phương tiện', ltvcCategory: 'trang_ngu',
    writingTopic: 'Tìm hiểu cách viết bài văn miêu tả cây cối (tiếp theo)', writingCategory: 'ta_cay_coi',
    speakingOrExtended: 'Nói và nghe: Những miền quê yêu dấu',
    segments: [
      'Mùa xuân bước nhẹ qua khu vườn bằng làn mưa bụi li ti, đánh thức từng chồi non xanh biếc và nụ đào hồng phớt bung nở đón gió ấm.',
    ],
    glossary: [
      { term: 'mưa bụi', meaning: 'Mưa xuân hạt rất nhỏ, bay lất phất trong không khí.' },
    ],
  },
  {
    no: 54, vol: 2, topicNo: 7, topicTitle: 'Quê hương trong tôi', week: 29, bookLabel: 'Bài 19',
    title: 'Đi hội Chùa Hương', genre: 'Thơ', author: 'Chu Mạnh Trinh',
    ltvcTopic: 'Dấu ngoặc kép', ltvcCategory: 'dau_ngoac_kep',
    writingTopic: 'Quan sát cây cối', writingCategory: 'ta_cay_coi',
    speakingOrExtended: 'Thực hành ghi chép quan sát cây cối bằng 5 giác quan',
    segments: [
      'Thuyền trôi êm ả trên dòng suối Yến soi bóng núi non trùng điệp, đưa du khách tới vùng danh thắng được mệnh danh là "Nam thiên đệ nhất động".',
      'Tiếng chuông chùa ngân vang giữa không gian thanh tịnh làm lòng người thêm thư thái, yêu quý vẻ đẹp non sông.',
    ],
    glossary: [
      { term: 'dấu ngoặc kép', meaning: 'Dùng đánh dấu lời dẫn trực tiếp, tên tác phẩm/tờ báo/danh hiệu hoặc từ ngữ mang nghĩa đặc biệt.' },
    ],
  },
  {
    no: 55, vol: 2, topicNo: 7, topicTitle: 'Quê hương trong tôi', week: 29, bookLabel: 'Bài 20',
    title: 'Chiều ngoại ô', genre: 'Truyện', author: 'Theo Nguyễn Thánh Ngã',
    ltvcTopic: 'Luyện tập công dụng của dấu ngoặc kép', ltvcCategory: 'dau_ngoac_kep',
    writingTopic: 'Luyện viết đoạn văn miêu tả cây cối', writingCategory: 'ta_cay_coi',
    speakingOrExtended: 'Đọc mở rộng: Đọc bài văn/bài thơ miêu tả cảnh đẹp quê hương',
    hasExtendedReading: true,
    segments: [
      'Buổi chiều vùng ngoại ô thật thanh bình: bầu trời nhuộm sắc vàng cam dịu nhẹ, cánh diều giấy chao liệng trên cánh đồng lúa đang thì con gái.',
      'Mùi khói bếp quyện cùng hương cỏ mật mang lại cảm giác ấm áp khó quên.',
    ],
    glossary: [
      { term: 'ngoại ô', meaning: 'Vùng đất nằm ở ven ngoài thành phố, gần gũi với đồng ruộng và thiên nhiên.' },
    ],
  },
  {
    no: 56, vol: 2, topicNo: 7, topicTitle: 'Quê hương trong tôi', week: 30, bookLabel: 'Bài 21',
    title: 'Những cánh buồm', genre: 'Thơ', author: 'Hoàng Trung Thông',
    ltvcTopic: 'Dấu ngoặc đơn', ltvcCategory: 'dau_ngoac_don',
    writingTopic: 'Luyện viết mở bài, kết bài cho bài văn miêu tả cây cối', writingCategory: 'ta_cay_coi',
    speakingOrExtended: 'Sử dụng dấu ngoặc đơn để đánh dấu phần chú thích trong câu',
    segments: [
      'Hai cha con dạo bước trên bãi cát mịn ánh hồng buổi sớm mai; bóng cha dài lênh khênh, bóng con tròn chắc nịch.',
      'Cậu bé chỉ về phía chân trời hỏi cha mượn cánh buồm trắng (biểu tượng của khát vọng khám phá) để đi tới những miền đất mới.',
    ],
    glossary: [
      { term: 'dấu ngoặc đơn', meaning: 'Dùng để đánh dấu phần chú thích (giải thích, thuyết minh, bổ sung thông tin) cho từ ngữ đứng trước.' },
    ],
  },
  {
    no: 57, vol: 2, topicNo: 7, topicTitle: 'Quê hương trong tôi', week: 30, bookLabel: 'Bài 22',
    title: 'Cái cầu', genre: 'Thơ', author: 'Phạm Tiến Duật',
    ltvcTopic: 'Luyện tập dùng dấu ngoặc đơn bổ sung chú thích', ltvcCategory: 'dau_ngoac_don',
    writingTopic: 'Lập dàn ý cho bài văn miêu tả cây cối', writingCategory: 'ta_cay_coi',
    speakingOrExtended: 'Nói và nghe: Kể chuyện Về quê ngoại',
    segments: [
      'Cha gửi cho em chiếc ảnh cái cầu Hàm Rồng (bắc qua sông Mã ở Thanh Hóa) mà cha cùng đồng đội vừa xây dựng xong.',
      'Từ chiếc cầu thép kiên cố đến cây cầu tre lắt lẻo bắc qua dòng suối quê ngoại, chiếc cầu nào cũng nối liền bờ vui và tình yêu thương.',
    ],
    glossary: [
      { term: 'lắt lẻo', meaning: 'Gợi dáng cây cầu nhỏ, dài, khẽ rung nhẹ khi bước chân qua.' },
    ],
  },
  {
    no: 58, vol: 2, topicNo: 7, topicTitle: 'Quê hương trong tôi', week: 31, bookLabel: 'Bài 23',
    title: 'Đường đi Sa Pa', genre: 'Truyện', author: 'Nguyễn Phan Hách',
    ltvcTopic: 'Luyện tập viết tên cơ quan, tổ chức', ltvcCategory: 'viet_hoa_co_quan',
    writingTopic: 'Viết bài văn miêu tả cây cối', writingCategory: 'ta_cay_coi',
    speakingOrExtended: 'Ôn tập quy tắc viết hoa tên cơ quan, tổ chức theo Nghị định 30/2020/NĐ-CP',
    segments: [
      'Con đường uốn lượn đưa du khách lên thị xã Sa Pa ẩn hiện giữa biển mây trắng bồng bềnh, thác nước trắng xóa và những thửa ruộng bậc thang vàng óng.',
      'Sa Pa thật xứng đáng là món quà kì diệu mà thiên nhiên ban tặng cho đất nước ta.',
    ],
    glossary: [
      { term: 'ruộng bậc thang', meaning: 'Ruộng làm trên sườn núi, xếp thành từng bậc cao thấp nối tiếp nhau.' },
    ],
  },
  {
    no: 59, vol: 2, topicNo: 7, topicTitle: 'Quê hương trong tôi', week: 31, bookLabel: 'Bài 24',
    title: 'Quê ngoại', genre: 'Thơ', author: 'Đặng Toán',
    ltvcTopic: 'Thực hành viết hoa tên cơ quan, tổ chức địa phương', ltvcCategory: 'viet_hoa_co_quan',
    writingTopic: 'Trả bài văn miêu tả cây cối', writingCategory: 'tra_bai',
    speakingOrExtended: 'Đọc mở rộng: Đọc bài văn/bài thơ về cảnh đẹp quê hương đất nước',
    hasExtendedReading: true,
    segments: [
      'Mỗi kì nghỉ hè về thăm quê ngoại, em thích nhất được ngồi bên hiên nhà nghe tiếng võng kẽo kẹt, ngắm hàng cau thẳng tắp và hít hà hương bưởi dịu thơm.',
    ],
    glossary: [
      { term: 'hàng cau', meaning: 'Những cây cau trồng thẳng hàng trước sân nhà truyền thống.' },
    ],
  },

  // Chủ điểm 8: Vì một thế giới bình yên (Tuần 32-34)
  {
    no: 60, vol: 2, topicNo: 8, topicTitle: 'Vì một thế giới bình yên', week: 32, bookLabel: 'Bài 25',
    title: 'Khu bảo tồn động vật hoang dã Ngô-rông-gô-rô', genre: 'Văn bản thông tin', author: 'SGK Tiếng Việt 4 KNTT',
    ltvcTopic: 'Lựa chọn từ ngữ', ltvcCategory: 'lua_chon_tu',
    writingTopic: 'Viết đoạn văn tưởng tượng', writingCategory: 'tuong_tuong',
    speakingOrExtended: 'Lựa chọn từ ngữ chính xác theo ngữ cảnh',
    segments: [
      'Khu bảo tồn Ngô-rông-gô-rô nằm trên miệng núi lửa cổ rộng lớn ở châu Phi, là mái nhà chung an toàn của hàng chục nghìn loài động vật hoang dã như sư tử, ngựa vằn, voi và tê giác.',
      'Nhờ các quy định bảo vệ nghiêm ngặt, hệ sinh thái nơi đây được giữ gìn nguyên vẹn, góp phần bảo tồn đa dạng sinh học toàn cầu.',
    ],
    glossary: [
      { term: 'khu bảo tồn', meaning: 'Khu vực thiên nhiên được bảo vệ nghiêm ngặt để giữ gìn các loài sinh vật quý hiếm.' },
      { term: 'đa dạng sinh học', meaning: 'Sự phong phú của các loài động vật, thực vật và môi trường sống tự nhiên.' },
    ],
    wordBank: ['bảo tồn', 'bảo vệ', 'giữ gìn', 'hoang dã', 'nguyên vẹn', 'đa dạng', 'hệ sinh thái', 'bình yên'],
  },
  {
    no: 61, vol: 2, topicNo: 8, topicTitle: 'Vì một thế giới bình yên', week: 32, bookLabel: 'Bài 26',
    title: 'Ngôi nhà của yêu thương', genre: 'Truyện', author: 'Theo Bảo Ngọc',
    ltvcTopic: 'Chọn từ ngữ giàu sắc thái biểu cảm', ltvcCategory: 'lua_chon_tu',
    writingTopic: 'Trả bài viết đoạn văn tưởng tượng', writingCategory: 'tra_bai',
    speakingOrExtended: 'Nói và nghe: Chung tay bảo vệ động vật',
    segments: [
      'Tại trung tâm cứu hộ động vật, các tình nguyện viên kiên nhẫn chăm sóc từng chú chim non gãy cánh, từng chú rùa biển bị thương cho đến ngày chúng đủ khỏe mạnh trở về tự nhiên.',
    ],
    glossary: [
      { term: 'cứu hộ', meaning: 'Giải cứu, chăm sóc và chữa trị cho sinh vật gặp nguy hiểm.' },
    ],
  },
  {
    no: 62, vol: 2, topicNo: 8, topicTitle: 'Vì một thế giới bình yên', week: 33, bookLabel: 'Bài 27',
    title: 'Băng tan', genre: 'Văn bản thông tin', author: 'Theo Tư liệu khoa học môi trường',
    ltvcTopic: 'Luyện tập lựa chọn từ ngữ', ltvcCategory: 'lua_chon_tu',
    writingTopic: 'Viết đoạn văn tưởng tượng', writingCategory: 'tuong_tuong',
    speakingOrExtended: 'Phân tích nguyên nhân – hậu quả của hiện tượng băng tan',
    segments: [
      'Do nhiệt độ Trái Đất ngày càng tăng lên, những khối băng khổng lồ ở hai cực đang tan nhanh hơn trước, khiến mực nước biển dâng cao và ảnh hưởng nghiêm trọng đến môi trường sống của gấu Bắc Cực cùng nhiều vùng ven biển.',
      'Mỗi hành động nhỏ như tiết kiệm điện, trồng thêm cây xanh và giảm rác thải nhựa đều góp phần giữ cho hành tinh xanh mát.',
    ],
    glossary: [
      { term: 'biến đổi khí hậu', meaning: 'Sự thay đổi lâu dài về nhiệt độ và thời tiết trên Trái Đất.' },
    ],
    causeEffect: [
      { cause: 'Khí thải làm Trái Đất nóng dần lên và băng ở hai cực tan nhanh.', effect: 'Mực nước biển dâng cao, thu hẹp nơi sinh sống của gấu Bắc Cực và nhiều loài.' },
      { cause: 'Mỗi học sinh tiết kiệm điện, trồng cây xanh và hạn chế rác thải nhựa.', effect: 'Góp phần bảo vệ khí hậu và giữ môi trường sống trong lành.' },
    ],
  },
  {
    no: 63, vol: 2, topicNo: 8, topicTitle: 'Vì một thế giới bình yên', week: 33, bookLabel: 'Bài 28',
    title: 'Chuyến du lịch thú vị', genre: 'Truyện', author: 'Theo Tư liệu báo chí thiếu nhi',
    ltvcTopic: 'Chọn từ ngữ phù hợp khi viết thư điện tử', ltvcCategory: 'lua_chon_tu',
    writingTopic: 'Hướng dẫn cách viết thư (thư điện tử)', writingCategory: 'thu_dien_tu', functionalKind: 'email',
    speakingOrExtended: 'Đọc mở rộng: Đọc bài báo/truyện về bảo vệ Trái Đất xanh',
    hasExtendedReading: true,
    segments: [
      'Sau chuyến tham quan vườn quốc gia, Nam viết một bức thư điện tử gửi cho người bạn ở xa, kể lại niềm vui khi tận mắt ngắm cánh rừng nguyên sinh và gửi kèm bức ảnh đàn bướm rực rỡ.',
    ],
    glossary: [
      { term: 'thư điện tử (Email)', meaning: 'Thư được soạn thảo và gửi đi nhanh chóng qua mạng Internet, gồm địa chỉ người nhận, chủ đề, nội dung và tệp đính kèm.' },
    ],
  },
  {
    no: 64, vol: 2, topicNo: 8, topicTitle: 'Vì một thế giới bình yên', week: 34, bookLabel: 'Bài 29',
    title: 'Lễ hội ở Nhật Bản', genre: 'Văn bản thông tin', author: 'SGK Tiếng Việt 4 KNTT',
    ltvcTopic: 'Luyện tập về dấu câu', ltvcCategory: 'dau_cau_tong_hop',
    writingTopic: 'Viết thư (thư điện tử)', writingCategory: 'thu_dien_tu', functionalKind: 'email',
    speakingOrExtended: 'Ôn tập tổng hợp Dấu gạch ngang, Dấu ngoặc kép, Dấu ngoặc đơn',
    segments: [
      'Nhật Bản có nhiều lễ hội truyền thống giàu bản sắc như Lễ hội Hoa anh đào (Ha-na-mi) vào mùa xuân hay Lễ hội "Cá chép" cầu chúc các em nhỏ mạnh khỏe, dũng cảm.',
      'Tìm hiểu lễ hội của các quốc gia giúp chúng ta thêm trân trọng sự đa dạng văn hóa và tình hữu nghị giữa các dân tộc.',
    ],
    glossary: [
      { term: 'hữu nghị', meaning: 'Tình cảm thân thiện, đoàn kết và tôn trọng lẫn nhau giữa các dân tộc.' },
    ],
  },
  {
    no: 65, vol: 2, topicNo: 8, topicTitle: 'Vì một thế giới bình yên', week: 34, bookLabel: 'Bài 30',
    title: 'Ngày hội', genre: 'Thơ', author: 'Xuân Hoài',
    ltvcTopic: 'Ôn tập dấu câu trong giấy mời và văn bản ngắn', ltvcCategory: 'dau_cau_tong_hop',
    writingTopic: 'Viết giấy mời', writingCategory: 'giay_moi', functionalKind: 'invitation',
    speakingOrExtended: 'Nói và nghe: Cuộc sống xanh',
    segments: [
      'Ngày hội "Sống xanh" của trường tiểu học tưng bừng tiếng hát, sắc cờ và các gian hàng đổi giấy lấy cây xanh, tái chế đồ dùng học tập thân thiện với môi trường.',
    ],
    glossary: [
      { term: 'giấy mời', meaning: 'Văn bản ngắn gọn dùng để trân trọng mời khách tham dự một sự kiện cụ thể (ghi rõ sự kiện, thời gian, địa điểm).' },
    ],
  },

  // Tuần 35: Ôn tập và Đánh giá cuối năm học
  {
    no: 66, vol: 2, topicNo: 94, topicTitle: 'Ôn tập và Đánh giá cuối năm học', week: 35, bookLabel: 'Tuần 35',
    title: 'Ôn tập cuối năm (Giọt sương · Chiều thu quê em · Hơn một nghìn ngày vòng quanh Trái Đất)', genre: 'Ôn tập', author: 'SGK Tiếng Việt 4 KNTT',
    ltvcTopic: 'Ôn tập tổng hợp CN–VN, Trạng ngữ, Dấu câu, Nhân hoá', ltvcCategory: 'dau_cau_tong_hop',
    writingTopic: 'Ôn tập viết bài văn miêu tả cây cối / kể chuyện / thư điện tử', writingCategory: 'ta_cay_coi',
    speakingOrExtended: 'Đề tham khảo: Chiều thu quê em · Hơn một nghìn ngày vòng quanh Trái Đất',
    isReview: true,
    segments: [
      'Giọt sương trong veo đọng trên lá cỏ như chiếc gương bé xíu soi trọn bầu trời bình minh, mang theo niềm háo hức trước hành trình khám phá rộng mở.',
      'Từ khung cảnh chiều thu quê em êm ả đến chuyến hải trình hơn một nghìn ngày vòng quanh Trái Đất, mỗi trang sách lớp 4 đều bồi đắp tri thức và nuôi dưỡng tâm hồn em.',
    ],
    glossary: [
      { term: 'hải trình', meaning: 'Hành trình đi lại bằng tàu thuyền trên biển.' },
    ],
  },
]

export const LESSONS_TV4: LessonTV4[] = RAW_LESSONS.map(buildLesson)

const TOPIC_META: { no: number; vol: VolumeNo; title: string; weeks: string; isReview?: boolean }[] = [
  { no: 1, vol: 1, title: 'Chủ điểm 1: Mỗi người một vẻ', weeks: 'Tuần 1–4' },
  { no: 2, vol: 1, title: 'Chủ điểm 2: Trải nghiệm và khám phá', weeks: 'Tuần 5–8' },
  { no: 91, vol: 1, title: 'Tuần 9: Ôn tập và Đánh giá giữa HKI', weeks: 'Tuần 9', isReview: true },
  { no: 3, vol: 1, title: 'Chủ điểm 3: Niềm vui sáng tạo', weeks: 'Tuần 10–13' },
  { no: 4, vol: 1, title: 'Chủ điểm 4: Chắp cánh ước mơ', weeks: 'Tuần 14–17' },
  { no: 92, vol: 1, title: 'Tuần 18: Ôn tập và Đánh giá cuối HKI', weeks: 'Tuần 18', isReview: true },
  { no: 5, vol: 2, title: 'Chủ điểm 5: Sống để yêu thương', weeks: 'Tuần 19–22' },
  { no: 6, vol: 2, title: 'Chủ điểm 6: Uống nước nhớ nguồn', weeks: 'Tuần 23–26' },
  { no: 93, vol: 2, title: 'Tuần 27: Ôn tập và Đánh giá giữa HKII', weeks: 'Tuần 27', isReview: true },
  { no: 7, vol: 2, title: 'Chủ điểm 7: Quê hương trong tôi', weeks: 'Tuần 28–31' },
  { no: 8, vol: 2, title: 'Chủ điểm 8: Vì một thế giới bình yên', weeks: 'Tuần 32–34' },
  { no: 94, vol: 2, title: 'Tuần 35: Ôn tập và Đánh giá cuối năm học', weeks: 'Tuần 35', isReview: true },
]

export const TOPICS_TV4: TopicTV4[] = TOPIC_META.map((tm) => ({
  ...tm,
  lessons: LESSONS_TV4.filter((l) => l.topicNo === tm.no),
}))

export function lessonByNo(no: number): LessonTV4 {
  return LESSONS_TV4.find((l) => l.no === no) || LESSONS_TV4[0]
}

export function topicByLesson(lesson: LessonTV4): TopicTV4 {
  return TOPICS_TV4.find((t) => t.no === lesson.topicNo) || TOPICS_TV4[0]
}

export interface QuickPresetTV4 {
  id: string
  label: string
  badge: string
  desc: string
  goal: ActivityGoalId
  lessonNo?: number
  lineStyle?: 'lined4' | 'oly4' | 'dotgrid'
  bgPreset?: 'clean' | 'dotgrid' | 'notebook' | 'journal' | 'wallnews' | 'mail' | 'writer' | 'heritage'
}

export const QUICK_PRESETS_TV4: QuickPresetTV4[] = [
  {
    id: 'preset_evidence',
    label: 'Đọc hiểu có bằng chứng',
    badge: 'Đọc hiểu',
    desc: 'Ngữ liệu đánh số + Bảng chi tiết/suy luận + Sơ đồ mạch sự việc',
    goal: 'dochieu',
    lineStyle: 'lined4',
    bgPreset: 'journal',
  },
  {
    id: 'preset_cn_vn_tn',
    label: 'Phân tích câu CN–VN–TN',
    badge: 'LTVC',
    desc: 'Bảng 3 cột Trạng ngữ | Chủ ngữ | Vị ngữ + Phân loại từ',
    goal: 'ltvc',
    lessonNo: 47,
    lineStyle: 'lined4',
    bgPreset: 'clean',
  },
  {
    id: 'preset_write_3part',
    label: 'Quan sát & Lập dàn ý 3 phần',
    badge: 'Viết',
    desc: 'Bảng 5 giác quan + Sơ đồ MB–TB–KB + Tự rà soát lỗi',
    goal: 'viet',
    lessonNo: 54,
    lineStyle: 'dotgrid',
    bgPreset: 'writer',
  },
  {
    id: 'preset_functional',
    label: 'Biểu mẫu (Đơn / Email / Báo cáo)',
    badge: 'Chức năng',
    desc: 'Khung biểu mẫu chuẩn SGK TV4 kèm tự soát lỗi',
    goal: 'viet',
    lessonNo: 64,
    lineStyle: 'lined4',
    bgPreset: 'mail',
  },
  {
    id: 'preset_bookcard',
    label: 'Phiếu Đọc Sách (Đọc mở rộng)',
    badge: 'Đọc MR',
    desc: 'Mẫu phiếu đọc sách SGK TV4 kèm 5 sao đánh giá',
    goal: 'docmr',
    lineStyle: 'lined4',
    bgPreset: 'notebook',
  },
  {
    id: 'preset_review_tt27',
    label: 'Phiếu Ôn tập chuẩn TT27',
    badge: 'Ôn tập',
    desc: 'Đọc hiểu + LTVC + Viết ngắn, nhận xét TT27 không điểm số',
    goal: 'ontap',
    lessonNo: 34,
    lineStyle: 'lined4',
    bgPreset: 'clean',
  },
]

export const PEDAGOGICAL_CRITERIA_TV4 = [
  {
    id: 'c1',
    title: 'Đúng mạch SGK Tiếng Việt 4 KNTT & tâm lí 9–10 tuổi',
    detail: 'Neo câu hỏi vào chi tiết/bằng chứng văn bản cụ thể; tránh câu hỏi trừu tượng hóa quá mức.',
  },
  {
    id: 'c2',
    title: 'Phù hợp tải nhận thức 15–20 phút trên lớp',
    detail: 'Tối đa 3–4 khối bài tập rõ ràng trên 1 trang A4; bố cục thoáng, không trang trí gây nhiễu.',
  },
  {
    id: 'c3',
    title: 'Sẵn sàng phân hóa theo vùng phát triển gần (ZPD)',
    detail: 'Hỗ trợ chuyển 1-click giữa mức Hỗ trợ (có G:, M:, Word Bank), Chuẩn SGK và Thử thách.',
  },
  {
    id: 'c4',
    title: 'Đánh giá thường xuyên đúng Thông tư 27/2020/TT-BGDĐT',
    detail: 'Không có ô chấm điểm số; có Góc tự đánh giá của HS và Nhận xét mức độ nhiệm vụ của GV.',
  },
  {
    id: 'c5',
    title: 'Đảm bảo đạo đức & khoa học giáo dục (chống giả khoa học)',
    detail: 'Không dùng nhãn dán lâm sàng, không nhắc VAK/VARK hay não trái–não phải; độ tương phản in ≥ 4.5:1.',
  },
]
