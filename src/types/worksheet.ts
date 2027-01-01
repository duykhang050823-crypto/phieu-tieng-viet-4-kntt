export type VolumeNo = 1 | 2

export type ActivityGoalId =
  | 'tonghop'
  | 'dochieu'
  | 'ltvc'
  | 'viet'
  | 'noinghe'
  | 'docmr'
  | 'ontap'

export type ZpdLevel = 'support' | 'standard' | 'challenge'

export type LineStyle = 'lined4' | 'oly4' | 'dotgrid'

export type Orientation = 'portrait' | 'landscape'

export type LayoutMode = 'auto' | 'freeform'

export type ThemeId = 'khampha' | 'thamhiem' | 'sangtao' | 'toigian'

export type A4BackgroundPresetId =
  | 'clean'
  | 'dotgrid'
  | 'notebook'
  | 'journal'
  | 'wallnews'
  | 'mail'
  | 'writer'
  | 'heritage'

export type BlockType =
  | 'tv4_reading'
  | 'tv4_evidence'
  | 'tv4_cause_effect'
  | 'tv4_word_classify'
  | 'tv4_sentence_structure'
  | 'tv4_rhetoric_punct'
  | 'tv4_capital_dict'
  | 'tv4_senses_outline'
  | 'tv4_functional_doc'
  | 'tv4_writing'
  | 'tv4_bookcard'
  | 'tv4_editing_checklist'
  | 'tv4_footer_tt27'

export interface ElementStyle {
  fontFamily?: string
  fontSize?: number
  color?: string
  bg?: string
  borderColor?: string
  borderStyle?: string
  borderWidth?: number
  radius?: number
  opacity?: number
  bold?: boolean
  italic?: boolean
  underline?: boolean
  align?: 'left' | 'center' | 'right'
  lineHeight?: number
}

export interface FreeformBox {
  x: number
  y: number
  w: number
  h: number
  rotate?: number
  z?: number
  locked?: boolean
}

export interface BaseBlock {
  id: string
  type: BlockType
  title?: string
  prompt?: string
  icon?: string | null
  hidden?: boolean
  unnumbered?: boolean
  hideBadge?: boolean
  hidePrompt?: boolean
  hintText?: string
  sampleText?: string
  challengeText?: string
  style?: ElementStyle
  box?: FreeformBox
  source?: string
  _srcPageId?: string
  _srcBlockId?: string
}

export interface GlossaryItem {
  term: string
  meaning: string
}

export interface ReadingBlock extends BaseBlock {
  type: 'tv4_reading'
  passageTitle: string
  author?: string
  genre?: string
  numberingMode: 'sentence' | 'paragraph' | 'none'
  segments: string[]
  glossary: GlossaryItem[]
}

export interface EvidenceRow {
  detail: string
  inference: string
  detailHint?: string
  prefillDetail?: boolean
}

export interface McqQuestion {
  question: string
  options: string[]
  answerIndex: number
}

export interface EvidenceBlock extends BaseBlock {
  type: 'tv4_evidence'
  mode: 'both' | 'table' | 'mcq'
  leftHeader: string
  rightHeader: string
  rows: EvidenceRow[]
  mcqs: McqQuestion[]
  shortQuestion?: string
  shortAnswer?: string
  shortLines?: number
}

export interface CauseEffectStep {
  label: string
  content: string
  answer: string
  prefilled?: boolean
}

export interface CauseEffectPair {
  cause: string
  effect: string
  causeHint?: string
}

export interface CauseEffectBlock extends BaseBlock {
  type: 'tv4_cause_effect'
  variant: 'timeline' | 'pairs'
  direction: 'horizontal' | 'vertical'
  steps: CauseEffectStep[]
  pairs: CauseEffectPair[]
}

export interface ClassifyCategory {
  id: string
  title: string
  subtitle?: string
  answers: string[]
  sampleWord?: string
}

export interface WordClassifyBlock extends BaseBlock {
  type: 'tv4_word_classify'
  wordBank: string[]
  categories: ClassifyCategory[]
}

export interface SentenceStructureItem {
  sentence: string
  slashed: string
  tn: string
  tnType?: string
  cn: string
  vn: string
}

export interface SentenceStructureBlock extends BaseBlock {
  type: 'tv4_sentence_structure'
  displayMode: 'table' | 'slash'
  showDiagnosticQuestions: boolean
  items: SentenceStructureItem[]
}

export interface RhetoricPunctItem {
  sentence: string
  targetFeature: string
  deviceType: 'nhan_hoa' | 'so_sanh' | 'dau_cau'
  methodOrRole: string
  answerText: string
}

export interface RhetoricPunctBlock extends BaseBlock {
  type: 'tv4_rhetoric_punct'
  subMode: 'rhetoric' | 'punctuation'
  focusLabel: string
  items: RhetoricPunctItem[]
}

export interface CapitalOrgRow {
  rawName: string
  parts: string[]
  correctName: string
}

export interface DictEntry {
  word: string
  pos: string
  definition: string
  example: string
}

export interface CapitalDictBlock extends BaseBlock {
  type: 'tv4_capital_dict'
  subMode: 'capital' | 'dictionary' | 'both'
  orgRows: CapitalOrgRow[]
  dictWords: string[]
  dictEntry: DictEntry
}

export interface SenseObservation {
  sense: string
  icon: string
  prompt: string
  sampleAnswer: string
}

export interface OutlinePart {
  part: 'Mở bài' | 'Thân bài' | 'Kết bài'
  subStyle: string
  guide: string
  sample: string
}

export interface SensesOutlineBlock extends BaseBlock {
  type: 'tv4_senses_outline'
  subjectName: string
  showSenses: boolean
  showOutline: boolean
  senses: SenseObservation[]
  outline: OutlinePart[]
}

export type FunctionalDocKind = 'report' | 'application' | 'guide' | 'email' | 'invitation'

export interface FunctionalDocBlock extends BaseBlock {
  type: 'tv4_functional_doc'
  docKind: FunctionalDocKind
  docTitle: string
  fields: Record<string, string>
  answers?: Record<string, string>
}

export interface WritingBlock extends BaseBlock {
  type: 'tv4_writing'
  lines: number
  lineStyleOverride?: LineStyle | 'inherit'
  wordBank?: string[]
  topicPrompt: string
  sampleParagraph?: string
}

export interface BookCardBlock extends BaseBlock {
  type: 'tv4_bookcard'
  suggestedTopic: string
  sampleTitle: string
  sampleAuthor: string
  sampleMainIdea: string
  sampleFavorite: string
  sampleLesson: string
}

export interface EditingCriterion {
  label: string
  detail: string
}

export interface EditingChecklistBlock extends BaseBlock {
  type: 'tv4_editing_checklist'
  criteria: EditingCriterion[]
  rewritePrompt: string
  rewriteLines: number
  rewriteSample?: string
}

export interface FooterTT27Block extends BaseBlock {
  type: 'tv4_footer_tt27'
  showSelfEval: boolean
  showTeacherComment: boolean
  selfCheckText: string
  teacherPrompt: string
  teacherNoteLines: number
}

export type WorksheetBlock =
  | ReadingBlock
  | EvidenceBlock
  | CauseEffectBlock
  | WordClassifyBlock
  | SentenceStructureBlock
  | RhetoricPunctBlock
  | CapitalDictBlock
  | SensesOutlineBlock
  | FunctionalDocBlock
  | WritingBlock
  | BookCardBlock
  | EditingChecklistBlock
  | FooterTT27Block

export type CanvasItemKind = 'text' | 'sticker' | 'shape' | 'image'

export interface CanvasItem {
  id: string
  kind: CanvasItemKind
  x: number
  y: number
  w: number
  h: number
  rotate?: number
  z?: number
  locked?: boolean
  hidden?: boolean
  text?: string
  stickerId?: string
  shape?: 'rect' | 'circle' | 'ribbon' | 'callout' | 'noteCard'
  src?: string
  name?: string
  style?: ElementStyle
}

export interface WorksheetPage {
  id: string
  label: string
  showHeader: boolean
  hiddenHeaderParts: string[]
  hideBorder: boolean
  forceAnswer: boolean
  isAnswerSheet: boolean
  resetNumbering: boolean
  blocks: WorksheetBlock[]
  canvasItems: CanvasItem[]
}

export interface WorksheetMeta {
  title: string
  subtitle?: string
  school: string
  className: string
  studentName: string
  date: string
  lessonNo: number
  goal: ActivityGoalId
  zpd: ZpdLevel
  theme: ThemeId
  orientation: Orientation
  layoutMode: LayoutMode
  fontPt: number
  margin: number
  lineStyle: LineStyle
  bw: boolean
  photocopy: boolean
  hideStickersInBw: boolean
  showDeco: boolean
  bgPreset: A4BackgroundPresetId
  bgType: 'solid' | 'gradient'
  paperBg: string
  bgGrad1: string
  bgGrad2: string
  bgGradDir: string
  bgImage: string
  bgImageMode: 'cover' | 'contain' | 'tile'
  bgOpacity: number
  patternOpacity: number
  frameBorderStyle: string
  frameBorderWidth: number
  frameBorderColor: string
  printKeepBg: boolean
  printEco: boolean
  seed: number
  headerFontPt?: number
  headerStyle?: ElementStyle
  headerPos?: Record<string, { x: number; y: number }>
  pedagogicalChecks: boolean[]
}

export interface WorksheetDocument {
  meta: WorksheetMeta
  pages: WorksheetPage[]
}

export interface SavedTemplate {
  id: string
  name: string
  sheet: WorksheetDocument
  createdAt: number
  updatedAt: number
}

export interface SelectionTarget {
  id: string
  kind: 'block' | 'canvas' | 'header' | 'headerPart' | 'frame' | 'deco'
  pageId: string
  subId?: string
  index?: number
}
