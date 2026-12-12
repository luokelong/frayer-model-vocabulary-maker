export type PaperSize = 'letter' | 'a4';

export interface PaperConfig {
  id: PaperSize;
  shortLabel: string;
  label: string;
  widthPt: number;
  heightPt: number;
  marginPt: number;
}

export type ThemeId =
  | 'ink-saver'
  | 'oxford-serif'
  | 'scholarly-sage'
  | 'modern-editorial';

export interface ThemeOption {
  id: ThemeId;
  name: string;
  description: string;
  isPro: boolean;
  swatchClasses: [string, string, string];
}

export type HostTier = 'free' | 'pro';

export interface HostContext {
  tier: HostTier;
  remainingQuota: number;
}

export interface ExportMeta {
  pageSize: PaperSize;
  widthPt: number;
  heightPt: number;
  filename: string;
  isProTheme: boolean;
}

export interface ExportPayload extends ExportMeta {
  svgs: string[];
}

export type ExportMode = 'ios' | 'android' | 'iframe' | 'standalone';

export interface ExportResult {
  mode: ExportMode;
  pageCount: number;
  totalBytes: number;
  payload: ExportPayload;
}

export interface ToastNotice {
  id: number;
  title: string;
  detail: string;
  tone: 'success' | 'info' | 'error';
}

export type CardsPerPage = 1 | 2;

export type StudyMode = 'filled' | 'guided' | 'blank';

export type WritingGuideStyle = 'ruled' | 'dots' | 'blank';

export type QuadrantPresetId =
  | 'etymology-context'
  | 'classic-frayer'
  | 'phonics-structure'
  | 'exam-recall'
  | 'custom';

export type QuadrantTuple = [string, string, string, string];

export interface VocabWordEntry {
  id: string;
  word: string;
  partOfSpeech: string;
  phonics: string;
  etymology: string;
  quadrants: QuadrantTuple;
}

export interface FrayerFormState extends Record<string, unknown> {
  sheetTitle: string;
  sheetSubtitle: string;
  paperSize: PaperSize;
  themeId: ThemeId;
  cardsPerPage: CardsPerPage;
  studyMode: StudyMode;
  guidedShowHints: boolean;
  writingGuide: WritingGuideStyle;
  showStudentHeader: boolean;
  showPhonicsStrip: boolean;
  showCutGuide: boolean;
  quadrantPreset: QuadrantPresetId;
  quadrantLabels: QuadrantTuple;
  words: VocabWordEntry[];
}
