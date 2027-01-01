import { lessonByNo, type LessonTV4 } from '../data/curriculumTV4'
import { uid } from './id'
import type {
  ActivityGoalId,
  BlockType,
  BookCardBlock,
  CapitalDictBlock,
  CauseEffectBlock,
  EditingChecklistBlock,
  EvidenceBlock,
  FooterTT27Block,
  FunctionalDocBlock,
  FunctionalDocKind,
  ReadingBlock,
  RhetoricPunctBlock,
  SensesOutlineBlock,
  SentenceStructureBlock,
  WordClassifyBlock,
  WorksheetBlock,
  WorksheetDocument,
  WorksheetMeta,
  WorksheetPage,
  WritingBlock,
  ZpdLevel,
} from '../types/worksheet'

export function defaultMeta(): WorksheetMeta {
  return {
    title: 'PHIẾU HỌC TẬP TIẾNG VIỆT 4',
    school: 'Tiểu học …………………………………………',
    className: '4……',
    studentName: '',
    date: 'Thứ ……, ngày …… tháng …… năm 202…',
    lessonNo: 1,
    goal: 'tonghop',
    zpd: 'standard',
    theme: 'khampha',
    orientation: 'portrait',
    layoutMode: 'auto',
    fontPt: 11,
    margin: 8,
    lineStyle: 'lined4',
    bw: false,
    photocopy: false,
    hideStickersInBw: true,
    showDeco: true,
    bgPreset: 'clean',
    bgType: 'solid',
    paperBg: '',
    bgGrad1: '#F8FAFC',
    bgGrad2: '#E0F2FE',
    bgGradDir: '180deg',
    bgImage: '',
    bgImageMode: 'cover',
    bgOpacity: 1,
    patternOpacity: 0.55,
    frameBorderStyle: 'auto',
    frameBorderWidth: 2,
    frameBorderColor: '',
    printKeepBg: true,
    printEco: false,
    seed: 7,
    pedagogicalChecks: [true, true, true, true, true],
  }
}

export function createPage(
  label: string,
  blocks: WorksheetBlock[] = [],
  opts: Partial<WorksheetPage> = {},
): WorksheetPage {
  return {
    id: uid('pg'),
    label,
    showHeader: opts.showHeader ?? false,
    hiddenHeaderParts: opts.hiddenHeaderParts ?? [],
    hideBorder: opts.hideBorder ?? false,
    forceAnswer: opts.forceAnswer ?? false,
    isAnswerSheet: opts.isAnswerSheet ?? false,
    resetNumbering: opts.resetNumbering ?? false,
    blocks,
    canvasItems: opts.canvasItems ?? [],
  }
}

function rotateArr<T>(arr: T[], seed: number): T[] {
  if (arr.length <= 1) return [...arr]
  const shift = Math.abs(seed) % arr.length
  return [...arr.slice(shift), ...arr.slice(0, shift)]
}

export function buildReadingBlock(lesson: LessonTV4): ReadingBlock {
  return {
    id: uid('blk'),
    type: 'tv4_reading',
    title: `Ngữ liệu đọc hiểu: ${lesson.title}`,
    prompt: 'Đọc thầm đoạn ngữ liệu và gạch chân các chi tiết quan trọng để làm bằng chứng trả lời câu hỏi.',
    icon: 'sgk_doc',
    unnumbered: true,
    passageTitle: lesson.title,
    author: lesson.author,
    genre: lesson.genre,
    numberingMode: 'sentence',
    segments: [...lesson.readingSegments],
    glossary: lesson.glossary.map((g) => ({ ...g })),
  }
}

export function buildEvidenceBlock(
  lesson: LessonTV4,
  zpd: ZpdLevel,
  seed = 7,
  includeShortQuestion = true,
): EvidenceBlock {
  const rows = lesson.evidencePairs.slice(0, 2).map((p, idx) => ({
    detail: p.detail,
    inference: p.inference,
    detailHint: idx === 0 ? 'Gợi ý: Tìm chi tiết ngay ở câu ① hoặc ②.' : 'Gợi ý: Chú ý lời nói / hình ảnh nổi bật.',
    prefillDetail: zpd === 'support' || idx === 0,
  }))
  return {
    id: uid('blk'),
    type: 'tv4_evidence',
    title: 'Đọc hiểu gắn bằng chứng văn bản',
    prompt: 'Dựa vào chi tiết cụ thể trong bài đọc, hoàn thành bảng suy luận và khoanh tròn đáp án đúng nhất:',
    icon: 'sgk_cauhoi',
    mode: 'both',
    leftHeader: 'Chi tiết trong bài (Bằng chứng)',
    rightHeader: 'Điều em suy luận / Nhận xét',
    rows,
    mcqs: [
      {
        question: lesson.mcqSample.question,
        options: [...lesson.mcqSample.options],
        answerIndex: lesson.mcqSample.answerIndex,
      },
    ],
    shortQuestion: includeShortQuestion
      ? zpd === 'challenge'
        ? `Nếu là nhân vật trong bài "${lesson.title}", em sẽ đặt thêm câu hỏi hoặc hành động khác như thế nào? Vì sao?`
        : `Chi tiết nào trong bài "${lesson.title}" để lại cho em ấn tượng sâu sắc nhất? Nêu lí do ngắn gọn.`
      : undefined,
    shortAnswer: includeShortQuestion
      ? `Học sinh trích được 1 chi tiết chính xác trong bài "${lesson.title}" và giải thích hợp lí gắn với chủ điểm ${lesson.topicTitle}.`
      : undefined,
    shortLines: 2,
    hintText:
      zpd === 'support'
        ? 'G: Đọc lại các câu đánh số ①, ②; gạch chân từ khóa trước khi viết điều em suy luận.'
        : undefined,
    sampleText:
      zpd === 'support'
        ? `M: Chi tiết "${rows[0]?.detail || '…'}" → Cho thấy nhân vật rất đáng quý.`
        : undefined,
    challengeText:
      zpd === 'challenge'
        ? 'Thử thách: Tự đặt thêm 1 câu hỏi "Vì sao…?" gắn với chi tiết trong bài để đố bạn cùng bàn.'
        : undefined,
  }
}

export function buildCauseEffectBlock(lesson: LessonTV4, zpd: ZpdLevel, seed = 7): CauseEffectBlock {
  const preferPairs = lesson.causeEffectPairs.length >= 2 && (lesson.no === 46 || lesson.no === 62 || seed % 2 === 1)
  return {
    id: uid('blk'),
    type: 'tv4_cause_effect',
    title: preferPairs ? 'Sơ đồ Nguyên nhân – Kết quả' : 'Tóm tắt mạch sự việc chính',
    prompt: preferPairs
      ? 'Hoàn thành sơ đồ Nguyên nhân → Kết quả dựa trên diễn biến trong bài đọc:'
      : 'Điền tiếp các mốc sự việc theo đúng trình tự diễn biến của văn bản:',
    icon: 'sgk_luyentap',
    variant: preferPairs ? 'pairs' : 'timeline',
    direction: 'horizontal',
    steps: lesson.timelineSteps.slice(0, 4).map((s, idx) => ({
      label: s.label,
      content: idx === 0 || (zpd === 'support' && idx === 1) ? s.content : '',
      answer: s.content,
      prefilled: idx === 0 || (zpd === 'support' && idx === 1),
    })),
    pairs: lesson.causeEffectPairs.map((p) => ({
      cause: p.cause,
      effect: p.effect,
      causeHint: zpd === 'support' ? 'G: Tìm từ chỉ nguyên nhân (vì, do, nhờ…)' : undefined,
    })),
    hintText:
      zpd === 'support'
        ? 'G: Đọc lướt từng đoạn theo thứ tự từ đầu đến cuối để xác định mốc sự việc chính.'
        : undefined,
    challengeText:
      zpd === 'challenge'
        ? 'Thử thách: Dựa vào sơ đồ trên, tóm tắt lại nội dung bài bằng 2 câu ngắn gọn của riêng em.'
        : undefined,
  }
}

export function buildWordClassifyBlock(lesson: LessonTV4, zpd: ZpdLevel, seed = 7): WordClassifyBlock {
  const cat = lesson.ltvcCategory
  if (cat === 'danh_tu_chung_rieng') {
    const bank = rotateArr(['Long', 'anh em', 'Hà Nội', 'sách khoa học', 'Việt Nam', 'người bạn', 'Sông Hồng', 'trường học'], seed)
    return {
      id: uid('blk'),
      type: 'tv4_word_classify',
      title: 'Phân loại Danh từ chung và Danh từ riêng',
      prompt: 'Xếp các danh từ trong ngân hàng từ vào đúng cột (chú ý quy tắc viết hoa danh từ riêng):',
      icon: 'sgk_luyentap',
      wordBank: bank,
      categories: [
        { id: 'c1', title: 'Danh từ chung', subtitle: 'Tên gọi chung một loại sự vật', answers: ['anh em', 'sách khoa học', 'người bạn', 'trường học'], sampleWord: zpd === 'support' ? 'anh em' : undefined },
        { id: 'c2', title: 'Danh từ riêng', subtitle: 'Tên riêng cụ thể (viết hoa)', answers: ['Long', 'Hà Nội', 'Việt Nam', 'Sông Hồng'], sampleWord: zpd === 'support' ? 'Long' : undefined },
      ],
      hintText: zpd === 'support' ? 'G: Danh từ riêng luôn viết hoa chữ cái đầu mỗi tiếng tạo thành tên riêng.' : undefined,
      challengeText: zpd === 'challenge' ? 'Thử thách: Đặt 1 câu có cả danh từ chung và danh từ riêng nói về quê hương em.' : undefined,
    }
  }
  if (cat === 'dong_tu') {
    const bank = rotateArr(['quan sát', 'khám phá', 'vui mừng', 'băng bó', 'ngỡ ngàng', 'chế tạo', 'lo lắng', 'ghi chép'], seed)
    return {
      id: uid('blk'),
      type: 'tv4_word_classify',
      title: 'Phân loại Động từ (Hoạt động & Trạng thái)',
      prompt: 'Đọc ngân hàng từ và xếp đúng vào hai nhóm động từ sau:',
      icon: 'sgk_luyentap',
      wordBank: bank,
      categories: [
        { id: 'c1', title: 'Động từ chỉ hoạt động', subtitle: 'Hành động cụ thể bên ngoài', answers: ['quan sát', 'khám phá', 'băng bó', 'chế tạo', 'ghi chép'], sampleWord: zpd === 'support' ? 'quan sát' : undefined },
        { id: 'c2', title: 'Động từ chỉ trạng thái', subtitle: 'Cảm xúc, tình trạng bên trong', answers: ['vui mừng', 'ngỡ ngàng', 'lo lắng'], sampleWord: zpd === 'support' ? 'vui mừng' : undefined },
      ],
      hintText: zpd === 'support' ? 'G: Thử đặt câu hỏi "Làm gì?" (hoạt động) hay "Cảm thấy thế nào?" (trạng thái).' : undefined,
      challengeText: zpd === 'challenge' ? 'Thử thách: Chọn 2 động từ ở trên để viết 1 câu kể lại trải nghiệm đáng nhớ của em.' : undefined,
    }
  }
  if (cat === 'tinh_tu') {
    const bank = rotateArr(['xinh xắn', 'trong trẻo', 'tỉ mỉ', 'vàng óng', 'nhanh nhẹn', 'thanh tĩnh', 'bền bỉ', 'rực rỡ'], seed)
    return {
      id: uid('blk'),
      type: 'tv4_word_classify',
      title: 'Phân loại Tính từ theo đặc điểm',
      prompt: 'Xếp các tính từ sau vào đúng nhóm miêu tả đặc điểm của sự vật hoặc hoạt động:',
      icon: 'sgk_luyentap',
      wordBank: bank,
      categories: [
        { id: 'c1', title: 'Đặc điểm hình dáng, màu sắc, âm thanh', subtitle: 'Của sự vật, cảnh vật', answers: ['xinh xắn', 'trong trẻo', 'vàng óng', 'thanh tĩnh', 'rực rỡ'], sampleWord: zpd === 'support' ? 'vàng óng' : undefined },
        { id: 'c2', title: 'Đặc điểm của hoạt động, tính nết', subtitle: 'Cách làm, phẩm chất', answers: ['tỉ mỉ', 'nhanh nhẹn', 'bền bỉ'], sampleWord: zpd === 'support' ? 'tỉ mỉ' : undefined },
      ],
      hintText: zpd === 'support' ? 'G: Tính từ trả lời cho câu hỏi "Như thế nào?" về màu sắc, hình dáng, tính chất.' : undefined,
      challengeText: zpd === 'challenge' ? 'Thử thách: Sắp xếp 3 tính từ chỉ sắc vàng theo mức độ tăng dần (VD: vàng nhạt → vàng tươi → vàng rực).' : undefined,
    }
  }

  const bank = rotateArr(['quyển sách', 'khám phá', 'rực rỡ', 'cây đa', 'lắng nghe', 'trong trẻo', 'ước mơ', 'ghi chép', 'bền bỉ'], seed)
  return {
    id: uid('blk'),
    type: 'tv4_word_classify',
    title: 'Phân loại Từ loại (Danh từ · Động từ · Tính từ)',
    prompt: 'Xếp các từ ngữ trong khung vào đúng 3 cột từ loại dưới đây:',
    icon: 'sgk_luyentap',
    wordBank: bank,
    categories: [
      { id: 'dt', title: 'Danh từ', subtitle: 'Chỉ sự vật, hiện tượng, khái niệm', answers: ['quyển sách', 'cây đa', 'ước mơ'], sampleWord: zpd === 'support' ? 'quyển sách' : undefined },
      { id: 'dongt', title: 'Động từ', subtitle: 'Chỉ hoạt động, trạng thái', answers: ['khám phá', 'lắng nghe', 'ghi chép'], sampleWord: zpd === 'support' ? 'khám phá' : undefined },
      { id: 'tt', title: 'Tính từ', subtitle: 'Chỉ đặc điểm, tính chất', answers: ['rực rỡ', 'trong trẻo', 'bền bỉ'], sampleWord: zpd === 'support' ? 'rực rỡ' : undefined },
    ],
    hintText: zpd === 'support' ? 'G: Danh từ gọi tên sự vật; Động từ chỉ hoạt động/trạng thái; Tính từ tả đặc điểm.' : undefined,
    challengeText: zpd === 'challenge' ? 'Thử thách: Viết 1 câu giàu hình ảnh sử dụng đồng thời 1 danh từ, 1 động từ và 1 tính từ ở bảng trên.' : undefined,
  }
}

export function buildSentenceStructureBlock(lesson: LessonTV4, zpd: ZpdLevel, seed = 7): SentenceStructureBlock {
  const pool = [
    lesson.focusSentence,
    {
      sentence: 'Trên cành cây đầu ngõ, đàn chim sâu ríu rít chuyền cành bắt sâu.',
      slashed: 'Trên cành cây đầu ngõ, / đàn chim sâu / ríu rít chuyền cành bắt sâu.',
      tn: 'Trên cành cây đầu ngõ',
      tnType: 'Nơi chốn',
      cn: 'đàn chim sâu',
      vn: 'ríu rít chuyền cành bắt sâu',
    },
    {
      sentence: 'Vì chăm chỉ luyện tập, Minh đã hoàn thành xuất sắc bài thuyết trình.',
      slashed: 'Vì chăm chỉ luyện tập, / Minh / đã hoàn thành xuất sắc bài thuyết trình.',
      tn: 'Vì chăm chỉ luyện tập',
      tnType: 'Nguyên nhân',
      cn: 'Minh',
      vn: 'đã hoàn thành xuất sắc bài thuyết trình',
    },
    {
      sentence: 'Bằng đôi bàn tay khéo léo, các bạn lớp 4A trang trí tờ báo tường thật đẹp.',
      slashed: 'Bằng đôi bàn tay khéo léo, / các bạn lớp 4A / trang trí tờ báo tường thật đẹp.',
      tn: 'Bằng đôi bàn tay khéo léo',
      tnType: 'Phương tiện',
      cn: 'các bạn lớp 4A',
      vn: 'trang trí tờ báo tường thật đẹp',
    },
  ]
  const items = rotateArr(pool, seed).slice(0, 3)
  return {
    id: uid('blk'),
    type: 'tv4_sentence_structure',
    title: 'Phân tích cấu trúc câu (Trạng ngữ – Chủ ngữ – Vị ngữ)',
    prompt: 'Xác định các thành phần của từng câu sau (có thể chuyển chế độ Bảng 3 cột hoặc Gạch chéo /):',
    icon: 'sgk_luyentap',
    displayMode: 'table',
    showDiagnosticQuestions: true,
    items,
    hintText: zpd === 'support' ? 'G: Tìm Trạng ngữ đứng trước dấu phẩy (Khi nào? Ở đâu? Vì sao? Bằng gì?), sau đó tách CN – VN.' : undefined,
    sampleText: zpd === 'support' ? 'M: Sáng sớm, / mặt trời / tỏa nắng dịu dàng. → TN: Sáng sớm | CN: mặt trời | VN: tỏa nắng dịu dàng.' : undefined,
    challengeText: zpd === 'challenge' ? 'Thử thách: Thêm 1 trạng ngữ chỉ mục đích ("Để…") hoặc phương tiện ("Bằng…") vào một câu bất kì của em.' : undefined,
  }
}

export function buildRhetoricPunctBlock(lesson: LessonTV4, zpd: ZpdLevel, seed = 7): RhetoricPunctBlock {
  const isPunct = ['dau_gach_ngang', 'dau_ngoac_kep', 'dau_ngoac_don', 'dau_cau_tong_hop'].includes(lesson.ltvcCategory)
  if (isPunct) {
    const items = rotateArr(
      [
        {
          sentence: 'Học sinh lớp 4 thảo luận nhóm về ngày hội xanh: [–] Thu gom giấy vụn; [–] Đổi pin cũ lấy sen đá.',
          targetFeature: 'Dấu gạch ngang (–)',
          deviceType: 'dau_cau' as const,
          methodOrRole: 'Đánh dấu các ý trong một đoạn liệt kê.',
          answerText: '– / – (Đánh dấu các ý liệt kê)',
        },
        {
          sentence: 'Chùa Hương được mệnh danh là ["]Nam thiên đệ nhất động["].',
          targetFeature: 'Dấu ngoặc kép (“ ”)',
          deviceType: 'dau_cau' as const,
          methodOrRole: 'Đánh dấu tên danh hiệu, cụm từ được dẫn lại đặc biệt.',
          answerText: '“ ” (Đánh dấu danh hiệu đặc biệt)',
        },
        {
          sentence: 'Cây cầu Hàm Rồng [(]bắc qua sông Mã ở Thanh Hóa[)] gắn với nhiều kỉ niệm.',
          targetFeature: 'Dấu ngoặc đơn ( )',
          deviceType: 'dau_cau' as const,
          methodOrRole: 'Đánh dấu phần chú thích giải thích thêm thông tin.',
          answerText: '( ) (Đánh dấu phần chú thích)',
        },
      ],
      seed,
    ).slice(0, 2)
    return {
      id: uid('blk'),
      type: 'tv4_rhetoric_punct',
      title: 'Luyện tập Dấu câu (Gạch ngang · Ngoặc kép · Ngoặc đơn)',
      prompt: 'Điền dấu câu thích hợp vào ô trống [ ] và nêu ngắn gọn công dụng của dấu câu đó:',
      icon: 'sgk_luyentap',
      subMode: 'punctuation',
      focusLabel: lesson.ltvcTopic,
      items,
      hintText: zpd === 'support' ? 'G: Dấu gạch ngang liệt kê/thoại; Ngoặc kép dẫn lời/tên riêng; Ngoặc đơn để chú thích.' : undefined,
      challengeText: zpd === 'challenge' ? 'Thử thách: Tự đặt 1 câu có dùng dấu ngoặc đơn để giải thích nghĩa một từ khó trong bài đọc.' : undefined,
    }
  }

  return {
    id: uid('blk'),
    type: 'tv4_rhetoric_punct',
    title: 'Luyện Biện pháp Nhân hoá & So sánh',
    prompt: 'Xác định sự vật được nhân hoá / so sánh và cho biết tác giả đã dùng cách nhân hoá nào:',
    icon: 'sgk_luyentap',
    subMode: 'rhetoric',
    focusLabel: 'Nhân hoá (3 cách) & So sánh',
    items: [
      {
        sentence: 'Chị Gió nhẹ nhàng lướt qua tán lá, thì thầm kể cho bầy hoa nghe câu chuyện mùa thu.',
        targetFeature: 'Gió (gọi là "Chị", tả "thì thầm kể")',
        deviceType: 'nhan_hoa',
        methodOrRole: 'Cách 1 (gọi bằng từ chỉ người) & Cách 2 (tả bằng từ chỉ hoạt động của người).',
        answerText: 'Gió được gọi là "Chị" và tả bằng động từ "thì thầm kể".',
      },
      {
        sentence: 'Giọt sương trong veo đọng trên lá cỏ như chiếc gương bé xíu soi bầu trời bình minh.',
        targetFeature: 'Giọt sương ↔ chiếc gương bé xíu (từ so sánh: "như")',
        deviceType: 'so_sanh',
        methodOrRole: 'So sánh làm nổi bật vẻ trong suốt, long lanh của giọt sương.',
        answerText: 'So sánh giọt sương với chiếc gương bé xíu qua từ "như".',
      },
    ],
    hintText: zpd === 'support' ? 'G: 3 cách nhân hoá: (1) Gọi như người, (2) Tả hành động/đặc điểm như người, (3) Trò chuyện như với người.' : undefined,
    challengeText: zpd === 'challenge' ? 'Thử thách: Viết lại câu "Cây phượng nở hoa đỏ rực giữa sân trường." sao cho có hình ảnh nhân hoá.' : undefined,
  }
}

export function buildCapitalDictBlock(lesson: LessonTV4, zpd: ZpdLevel): CapitalDictBlock {
  const isDict = lesson.ltvcCategory === 'tu_dien'
  const isCap = lesson.ltvcCategory === 'viet_hoa_co_quan'
  return {
    id: uid('blk'),
    type: 'tv4_capital_dict',
    title: isDict ? 'Thực hành Tra từ điển 4 bước' : isCap ? 'Quy tắc viết hoa tên cơ quan, tổ chức' : 'Viết hoa tên cơ quan & Tra từ điển',
    prompt: isDict
      ? 'Sắp xếp các từ theo bảng chữ cái và hoàn thiện phiếu tra từ điển 4 bước:'
      : 'Tách các bộ phận cấu tạo tên cơ quan, tổ chức (theo NĐ 30/2020/NĐ-CP) rồi viết lại cho đúng quy tắc:',
    icon: 'dictionary',
    subMode: isDict ? 'dictionary' : isCap ? 'capital' : 'both',
    orgRows: [
      { rawName: 'tập đoàn điện lực việt nam', parts: ['Tập đoàn', 'Điện lực', 'Việt Nam'], correctName: 'Tập đoàn Điện lực Việt Nam' },
      { rawName: 'nhà xuất bản giáo dục việt nam', parts: ['Nhà xuất bản', 'Giáo dục', 'Việt Nam'], correctName: 'Nhà xuất bản Giáo dục Việt Nam' },
      { rawName: 'bộ giáo dục và đào tạo', parts: ['Bộ', 'Giáo dục và Đào tạo'], correctName: 'Bộ Giáo dục và Đào tạo' },
    ],
    dictWords: ['khám phá', 'tri thức', 'kiên trì', 'sáng tạo'],
    dictEntry: {
      word: lesson.glossary[0]?.term || 'tri thức',
      pos: 'Danh từ',
      definition: lesson.glossary[0]?.meaning || 'Những điều hiểu biết có hệ thống về sự vật, hiện tượng tự nhiên và xã hội.',
      example: 'Đọc sách mỗi ngày giúp em mở rộng kho tàng tri thức.',
    },
    hintText: zpd === 'support' ? 'G: Viết hoa chữ cái đầu của từng bộ phận: loại hình cơ quan + chức năng/lĩnh vực + tên riêng.' : undefined,
    challengeText: zpd === 'challenge' ? 'Thử thách: Viết đúng tên đầy đủ của trường em và 1 cơ quan, tổ chức tại địa phương.' : undefined,
  }
}

export function buildSensesOutlineBlock(lesson: LessonTV4, zpd: ZpdLevel): SensesOutlineBlock {
  const isTree = lesson.writingCategory === 'ta_cay_coi'
  const isAnimal = lesson.writingCategory === 'ta_con_vat'
  const subjectName = isTree ? 'Một loài cây em yêu thích' : isAnimal ? 'Một con vật em từng quan sát' : lesson.title
  return {
    id: uid('blk'),
    type: 'tv4_senses_outline',
    title: 'Quan sát 5 giác quan & Lập dàn ý 3 phần',
    prompt: `Ghi nhanh chi tiết quan sát về "${subjectName}" rồi hoàn thiện sơ đồ dàn ý 3 phần:`,
    icon: 'sgk_ghinho',
    subjectName,
    showSenses: isTree || isAnimal || zpd === 'support',
    showOutline: true,
    senses: [
      { sense: 'Thị giác (Nhìn)', icon: '👁', prompt: 'Hình dáng, màu sắc, kích thước…', sampleAnswer: isTree ? 'Tán lá xanh um, thân nâu sẫm có rễ phụ.' : 'Bộ lông mềm mượt, đôi mắt tròn xoe linh hoạt.' },
      { sense: 'Thính giác (Nghe)', icon: '👂', prompt: 'Âm thanh, tiếng kêu, tiếng gió lá…', sampleAnswer: isTree ? 'Tiếng lá xào xạc trong gió trưa hè.' : 'Tiếng gừ gừ êm ái hoặc tiếng bước chân lon ton.' },
      { sense: 'Khứu giác (Ngửi)', icon: '👃', prompt: 'Hương thơm lá, hoa, đất trời…', sampleAnswer: isTree ? 'Hương hoa thoang thoảng dịu nhẹ.' : 'Mùi nắng ấm trên bộ lông sạch sẽ.' },
      { sense: 'Xúc giác (Chạm)', icon: '✋', prompt: 'Mịn, xù xì, mát lạnh, ấm áp…', sampleAnswer: isTree ? 'Vỏ cây sần sùi, phiến lá dày mát rượi.' : 'Lớp lông mềm mịn và ấm áp dưới bàn tay.' },
      { sense: 'Vị giác (Nếm)', icon: '👅', prompt: 'Vị ngọt, chua dịu (nếu có quả)…', sampleAnswer: isTree ? 'Quả chín mọng có vị ngọt thanh.' : 'Không áp dụng trực tiếp (quan sát thói quen ăn uống).' },
    ],
    outline: [
      { part: 'Mở bài', subStyle: 'Trực tiếp / Gián tiếp', guide: 'Giới thiệu đối tượng miêu tả / câu chuyện và ấn tượng ban đầu.', sample: `Dẫn dắt từ kỉ niệm gắn bó để giới thiệu về ${subjectName.toLowerCase()}.` },
      { part: 'Thân bài', subStyle: 'Theo trình tự hợp lí', guide: 'Tả bao quát → tả từng bộ phận / diễn biến sự việc chi tiết (lồng ghép 1–2 hình ảnh so sánh, nhân hoá).', sample: 'Đoạn 1: Đặc điểm nổi bật; Đoạn 2: Hoạt động / sự thay đổi theo thời gian.' },
      { part: 'Kết bài', subStyle: 'Mở rộng / Không mở rộng', guide: 'Nêu tình cảm gắn bó, bài học hoặc lời nhắn nhủ mở rộng.', sample: 'Bày tỏ lòng yêu quý và lời hứa chăm sóc, trân trọng.' },
    ],
    hintText: zpd === 'support' ? 'G: Chỉ cần ghi cụm từ ngắn (từ khóa) vào dàn ý; chưa cần viết thành câu dài ngay.' : undefined,
    challengeText: zpd === 'challenge' ? 'Thử thách: Chọn Mở bài gián tiếp và Kết bài mở rộng để bài viết giàu cảm xúc hơn.' : undefined,
  }
}

export function buildFunctionalDocBlock(lesson: LessonTV4, kind?: FunctionalDocKind): FunctionalDocBlock {
  const docKind: FunctionalDocKind = kind || lesson.functionalKind || 'report'
  const templates: Record<FunctionalDocKind, { title: string; fields: Record<string, string>; answers: Record<string, string> }> = {
    report: {
      title: 'BÁO CÁO THẢO LUẬN NHÓM',
      fields: {
        recipient: 'Cô giáo chủ nhiệm lớp 4…',
        timePlace: 'Thời gian: …… giờ ……, ngày …/…/202… | Địa điểm: Phòng học lớp 4…',
        topic: `Chủ đề thảo luận: Kế hoạch thực hiện hoạt động "${lesson.topicTitle}"`,
        members: 'Thành phần: Tổ trưởng ………………… và …… thành viên.',
        results: '– Nội dung 1:\n– Nội dung 2:\n– Phân công nhiệm vụ:',
        writer: 'Người viết báo cáo (Thư kí)',
      },
      answers: {
        results: '– Chuẩn bị tranh ảnh minh họa: bạn Minh, bạn Hà.\n– Viết bài cảm nhận cho báo tường: bạn An, bạn Vy.\n– Thời hạn hoàn thành: Thứ Sáu tuần này.',
      },
    },
    application: {
      title: 'ĐƠN XIN THAM GIA CÂU LẠC BỘ',
      fields: {
        motto1: 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM',
        motto2: 'Độc lập – Tự do – Hạnh phúc',
        recipient: 'Ban Chủ nhiệm Câu lạc bộ Đọc sách & Sáng tạo Trường Tiểu học ………',
        applicant: 'Em tên là: …………………………………… Học sinh lớp: 4……',
        reason: 'Lí do viết đơn và lời hứa:',
        placeDate: '…………, ngày …… tháng …… năm 202…',
        parentOpinion: 'Ý kiến của phụ huynh',
        signer: 'Người viết đơn',
      },
      answers: {
        reason: 'Em rất yêu thích đọc sách và viết truyện ngắn. Em xin gia nhập Câu lạc bộ để rèn kĩ năng viết và hứa tham gia sinh hoạt đầy đủ, đúng giờ.',
      },
    },
    guide: {
      title: 'HƯỚNG DẪN THỰC HIỆN CÔNG VIỆC / SỬ DỤNG SẢN PHẨM',
      fields: {
        prepare: 'Chuẩn bị vật liệu / dụng cụ:',
        step1: 'Bước 1:',
        step2: 'Bước 2:',
        step3: 'Bước 3:',
        note: 'Lưu ý an toàn / Mẹo thực hiện đẹp:',
      },
      answers: {
        prepare: 'Giấy màu hình vuông, bút màu, kéo thủ công đầu tròn.',
        step1: 'Gấp chéo tờ giấy thành hình tam giác cân và miết thẳng nếp.',
        step2: 'Gấp hai góc lên trên tạo hình đôi tai cân đối.',
        step3: 'Vẽ mắt, mũi, ria ngộ nghĩnh để hoàn thiện sản phẩm.',
        note: 'Miết kĩ các nếp gấp và thu dọn giấy vụn gọn gàng sau khi làm.',
      },
    },
    email: {
      title: 'SOẠN THƯ ĐIỆN TỬ (EMAIL)',
      fields: {
        to: 'banthan.lop4@truongtieuhoc.edu.vn',
        subject: `Chia sẻ kỉ niệm thú vị từ bài "${lesson.title}"`,
        greeting: 'Chào bạn thân mến,',
        body: 'Nội dung thư (hỏi thăm, kể lại trải nghiệm và lời chúc):',
        attachment: 'anh-chuyen-di-lop4.jpg',
        closing: 'Thân ái, Bạn của cậu – …………………',
      },
      answers: {
        body: 'Cuối tuần vừa qua lớp mình đã có chuyến tham quan vườn cây sinh thái rất vui. Mình gửi kèm bức ảnh đàn bướm tuyệt đẹp cho cậu xem nhé! Chúc cậu học thật tốt.',
      },
    },
    invitation: {
      title: 'GIẤY MỜI THAM DỰ NGÀY HỘI',
      fields: {
        invitee: 'Trân trọng kính mời:',
        event: 'Đến dự chương trình: Ngày hội "Sống xanh – Đọc sách cùng em" lớp 4',
        time: 'Thời gian: 08 giờ 00, thứ Bảy ngày …… tháng …… năm 202…',
        location: 'Địa điểm: Sân trường Tiểu học ……………………………………',
        host: 'Ban Tổ chức Lớp 4…… trân trọng đón tiếp!',
      },
      answers: {
        invitee: 'Quý thầy cô giáo và các bạn học sinh khối 4',
      },
    },
  }

  const picked = templates[docKind]
  return {
    id: uid('blk'),
    type: 'tv4_functional_doc',
    title: `Viết văn bản chức năng: ${picked.title}`,
    prompt: 'Điền đầy đủ, ngắn gọn và chính xác thông tin theo đúng cấu trúc biểu mẫu SGK Tiếng Việt 4:',
    icon: docKind === 'email' ? 'email_inbox' : 'badge_secretary',
    docKind,
    docTitle: picked.title,
    fields: { ...picked.fields },
    answers: { ...picked.answers },
  }
}

export function buildWritingBlock(lesson: LessonTV4, zpd: ZpdLevel, lines = 6): WritingBlock {
  return {
    id: uid('blk'),
    type: 'tv4_writing',
    title: `Thực hành viết: ${lesson.writingTopic}`,
    prompt: lesson.writingTaskPrompt,
    icon: 'fountain_pen',
    lines,
    lineStyleOverride: 'inherit',
    wordBank: [...lesson.wordBankSample],
    topicPrompt: `Viết đoạn văn / bài ngắn (5–7 câu) thực hiện yêu cầu: ${lesson.writingTopic}.`,
    sampleParagraph: `Đoạn văn mẫu gợi ý: Sau khi đọc bài "${lesson.title}", em rất ấn tượng trước những chi tiết giàu cảm xúc mà tác giả miêu tả. Em học được cách quan sát tinh tế, sử dụng từ ngữ chọn lọc và thể hiện tình cảm chân thành trong bài viết của mình.`,
    hintText: zpd === 'support' ? 'G: Dùng 2–3 từ trong Ngân hàng từ gợi ý bên trên; nhớ viết hoa đầu câu và dùng dấu câu rõ ràng.' : undefined,
    challengeText: zpd === 'challenge' ? 'Thử thách: Lồng ghép ít nhất 1 biện pháp nhân hoá hoặc so sánh và 1 trạng ngữ mở đầu câu.' : undefined,
  }
}

export function buildBookCardBlock(lesson: LessonTV4): BookCardBlock {
  return {
    id: uid('blk'),
    type: 'tv4_bookcard',
    title: 'Phiếu Đọc Sách (Đọc mở rộng chuẩn SGK TV4)',
    prompt: 'Ghi chép lại những điều thú vị sau khi đọc cuốn sách/truyện phù hợp chủ điểm và tô màu số sao yêu thích:',
    icon: 'bookmark',
    suggestedTopic: lesson.speakingOrExtended,
    sampleTitle: `Tuyển tập truyện hay về "${lesson.topicTitle}"`,
    sampleAuthor: 'Nhiều tác giả (NXB Kim Đồng)',
    sampleMainIdea: 'Kể về những bạn nhỏ giàu trí tưởng tượng, biết yêu thương, sẻ chia và khám phá điều mới mẻ trong cuộc sống.',
    sampleFavorite: 'Chi tiết nhân vật vượt qua nỗi rụt rè để giúp đỡ bạn bè và tìm thấy thế mạnh của bản thân.',
    sampleLesson: 'Mỗi chúng ta đều có giá trị riêng; hãy kiên trì rèn luyện và sống nhân ái mỗi ngày.',
  }
}

export function buildEditingChecklistBlock(): EditingChecklistBlock {
  return {
    id: uid('blk'),
    type: 'tv4_editing_checklist',
    title: 'Tự rà soát & Chỉnh sửa bài viết (Biên tập viên nhí)',
    prompt: 'Đọc lại bài viết của em, tích ✓ vào các mục đã đạt và nâng cấp 1–2 câu văn cho hay hơn:',
    icon: 'badge_writer',
    criteria: [
      { label: 'Bố cục rõ ràng', detail: 'Đủ Mở bài – Thân bài – Kết bài (hoặc có câu chủ đề rõ ràng).' },
      { label: 'Trình tự ý mạch lạc', detail: 'Các sự việc/đặc điểm sắp xếp hợp lí, có từ ngữ liên kết.' },
      { label: 'Dùng từ & đặt câu', detail: 'Câu đủ Chủ ngữ – Vị ngữ; từ ngữ miêu tả sinh động, đúng ngữ cảnh.' },
      { label: 'Biện pháp tu từ', detail: 'Có sử dụng ít nhất 1 hình ảnh so sánh hoặc nhân hoá phù hợp.' },
      { label: 'Chính tả & viết hoa', detail: 'Viết hoa đúng tên riêng/tên cơ quan; dấu chấm, phẩy, ngoặc chính xác.' },
    ],
    rewritePrompt: 'Em chọn 1–2 câu trong bài và viết lại cho giàu hình ảnh, cảm xúc hơn:',
    rewriteLines: 2,
    rewriteSample: 'VD nâng cấp: "Gió thổi qua hàng cây" → "Chị Gió mát rượi khẽ lướt qua hàng cây, thì thầm hát khúc ca chiều thu."',
  }
}

export function buildFooterTT27Block(): FooterTT27Block {
  return {
    id: uid('blk'),
    type: 'tv4_footer_tt27',
    title: 'Đánh giá thường xuyên (Thông tư 27)',
    unnumbered: true,
    hideBadge: true,
    showSelfEval: true,
    showTeacherComment: true,
    selfCheckText: 'Em đã tự soát lỗi chính tả, viết hoa và dấu câu trước khi nộp.',
    teacherPrompt: 'Nhận xét mức độ hoàn thành của thầy/cô',
    teacherNoteLines: 2,
  }
}

export function newBlockOfType(type: BlockType, meta: WorksheetMeta): WorksheetBlock {
  const lesson = lessonByNo(meta.lessonNo)
  switch (type) {
    case 'tv4_reading': return buildReadingBlock(lesson)
    case 'tv4_evidence': return buildEvidenceBlock(lesson, meta.zpd, meta.seed)
    case 'tv4_cause_effect': return buildCauseEffectBlock(lesson, meta.zpd, meta.seed)
    case 'tv4_word_classify': return buildWordClassifyBlock(lesson, meta.zpd, meta.seed)
    case 'tv4_sentence_structure': return buildSentenceStructureBlock(lesson, meta.zpd, meta.seed)
    case 'tv4_rhetoric_punct': return buildRhetoricPunctBlock(lesson, meta.zpd, meta.seed)
    case 'tv4_capital_dict': return buildCapitalDictBlock(lesson, meta.zpd)
    case 'tv4_senses_outline': return buildSensesOutlineBlock(lesson, meta.zpd)
    case 'tv4_functional_doc': return buildFunctionalDocBlock(lesson)
    case 'tv4_writing': return buildWritingBlock(lesson, meta.zpd, 6)
    case 'tv4_bookcard': return buildBookCardBlock(lesson)
    case 'tv4_editing_checklist': return buildEditingChecklistBlock()
    case 'tv4_footer_tt27': return buildFooterTT27Block()
  }
}

function buildLtvcBlockForLesson(lesson: LessonTV4, zpd: ZpdLevel, seed: number): WorksheetBlock {
  switch (lesson.ltvcCategory) {
    case 'viet_hoa_co_quan':
    case 'tu_dien':
      return buildCapitalDictBlock(lesson, zpd)
    case 'cau_cn_vn':
    case 'trang_ngu':
      return buildSentenceStructureBlock(lesson, zpd, seed)
    case 'nhan_hoa':
    case 'dau_gach_ngang':
    case 'dau_ngoac_kep':
    case 'dau_ngoac_don':
    case 'dau_cau_tong_hop':
      return buildRhetoricPunctBlock(lesson, zpd, seed)
    default:
      return buildWordClassifyBlock(lesson, zpd, seed)
  }
}

export function generateSheetTV4(
  lessonNo: number,
  goal: ActivityGoalId = 'tonghop',
  metaOverrides: Partial<WorksheetMeta> = {},
  seed = 7,
): WorksheetDocument {
  const lesson = lessonByNo(lessonNo)
  const base = defaultMeta()
  const meta: WorksheetMeta = {
    ...base,
    ...metaOverrides,
    lessonNo: lesson.no,
    goal,
    seed,
  }
  const zpd = meta.zpd
  let blocks: WorksheetBlock[] = []

  switch (goal) {
    case 'dochieu':
      blocks = [
        buildReadingBlock(lesson),
        buildEvidenceBlock(lesson, zpd, seed),
        buildCauseEffectBlock(lesson, zpd, seed),
        buildFooterTT27Block(),
      ]
      break
    case 'ltvc':
      blocks = [
        buildLtvcBlockForLesson(lesson, zpd, seed),
        lesson.vol === 2
          ? buildSentenceStructureBlock(lesson, zpd, seed + 3)
          : buildWordClassifyBlock(lesson, zpd, seed + 3),
        buildWritingBlock(lesson, zpd, 4),
        buildFooterTT27Block(),
      ]
      break
    case 'viet':
      if (lesson.functionalKind) {
        blocks = [
          buildFunctionalDocBlock(lesson, lesson.functionalKind),
          buildEditingChecklistBlock(),
          buildFooterTT27Block(),
        ]
      } else if (lesson.writingCategory === 'tra_bai') {
        blocks = [
          buildEditingChecklistBlock(),
          buildWritingBlock(lesson, zpd, 7),
          buildFooterTT27Block(),
        ]
      } else {
        blocks = [
          buildSensesOutlineBlock(lesson, zpd),
          buildWritingBlock(lesson, zpd, 6),
          buildEditingChecklistBlock(),
          buildFooterTT27Block(),
        ]
      }
      break
    case 'noinghe':
      blocks = [
        {
          ...buildCauseEffectBlock(lesson, zpd, seed),
          title: `Chuẩn bị Nói và nghe: ${lesson.speakingOrExtended}`,
          prompt: 'Lập dàn ý 3–4 ý chính cho phần trình bày trước nhóm / lớp:',
          variant: 'timeline',
        },
        {
          ...buildWritingBlock(lesson, zpd, 5),
          title: 'Ghi chép ý kiến lắng nghe & phản hồi tích cực',
          prompt: 'Ghi lại 1–2 điều hay từ phần trình bày của bạn và 1 câu hỏi trao đổi lịch sự:',
        },
        buildFooterTT27Block(),
      ]
      break
    case 'docmr':
      blocks = [
        buildBookCardBlock(lesson),
        {
          ...buildEvidenceBlock(lesson, zpd, seed),
          mode: 'table',
          title: 'Chia sẻ chi tiết ấn tượng sau khi đọc sách',
          prompt: 'Trích dẫn 2 chi tiết thú vị trong cuốn sách em vừa đọc và nêu suy nghĩ của em:',
          mcqs: [],
        },
        buildFooterTT27Block(),
      ]
      break
    case 'ontap':
      blocks = [
        buildReadingBlock(lesson),
        buildEvidenceBlock(lesson, zpd, seed, false),
        buildLtvcBlockForLesson(lesson, zpd, seed),
        buildFooterTT27Block(),
      ]
      break
    case 'tonghop':
    default:
      blocks = [
        buildReadingBlock(lesson),
        buildEvidenceBlock(lesson, zpd, seed, false),
        buildLtvcBlockForLesson(lesson, zpd, seed),
        buildFooterTT27Block(),
      ]
      break
  }

  // Giữ tải nhận thức hợp lí cho 15-20 phút (tối đa 3 khối bài tập + ngữ liệu + footer trên Trang 1)
  return {
    meta,
    pages: [
      createPage('Trang 1 – Phiếu học tập', blocks, {
        showHeader: true,
      }),
    ],
  }
}

/**
 * Chuyển đổi chế độ ZPD 1-click trực tiếp trên phiếu hiện tại mà không làm mất bố cục trang.
 */
export function applyZpdToDocument(doc: WorksheetDocument, nextZpd: ZpdLevel): WorksheetDocument {
  if (doc.meta.zpd === nextZpd) return doc
  const lesson = lessonByNo(doc.meta.lessonNo)
  const fresh = generateSheetTV4(lesson.no, doc.meta.goal, { ...doc.meta, zpd: nextZpd }, doc.meta.seed)

  // Giữ nguyên các trang mở rộng / Trang Đáp án GV nếu có, chỉ nâng cấp metadata ZPD + gợi ý/thử thách trên Trang 1
  const extraPages = doc.pages.slice(1).map((pg) => {
    if (pg.isAnswerSheet || pg.forceAnswer) return pg
    return {
      ...pg,
      blocks: pg.blocks.map((b) => {
        if (b.type === 'tv4_footer_tt27' || b.type === 'tv4_reading') return b
        return {
          ...b,
          hintText:
            nextZpd === 'support'
              ? b.hintText || 'G: Đọc kĩ yêu cầu, gạch chân từ khóa và dựa vào bằng chứng cụ thể trong văn bản.'
              : undefined,
          sampleText:
            nextZpd === 'support'
              ? b.sampleText || 'M: Viết câu ngắn gọn, đủ Chủ ngữ – Vị ngữ, trình bày rõ ràng.'
              : undefined,
          challengeText:
            nextZpd === 'challenge'
              ? b.challengeText || 'Thử thách: Mở rộng câu trả lời bằng 1 biện pháp nhân hoá hoặc so sánh của riêng em.'
              : undefined,
        }
      }),
    }
  })

  return {
    meta: { ...doc.meta, zpd: nextZpd },
    pages: [
      {
        ...fresh.pages[0],
        id: doc.pages[0]?.id || fresh.pages[0].id,
        label: doc.pages[0]?.label || fresh.pages[0].label,
        canvasItems: doc.pages[0]?.canvasItems || [],
      },
      ...extraPages,
    ],
  }
}

export function blocksFingerprint(pages: WorksheetPage[]): string {
  return pages
    .map((p) => (p.blocks || []).map((b) => `${b.type}:${b.title || ''}`).join('|'))
    .join('||')
}
