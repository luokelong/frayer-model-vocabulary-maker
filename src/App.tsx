import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Download, Lock } from 'lucide-react';
import { WorkspaceLayout } from './components/WorkspaceLayout';
import { FrayerCanvas } from './components/FrayerCanvas';
import { FrayerControls } from './components/FrayerControls';
import type {
  CardsPerPage,
  FrayerFormState,
  HostContext,
  HostTier,
  PaperSize,
  QuadrantPresetId,
  QuadrantTuple,
  StudyMode,
  ThemeId,
  ToastNotice,
  VocabWordEntry,
  WritingGuideStyle,
} from './types/print';
import {
  DEFAULT_FORM_STATE,
  MAX_WORDS,
  QUADRANT_PRESETS,
  THEME_OPTIONS,
  TOOL_SLUG,
  TOOL_SUBTITLE,
  TOOL_TITLE,
  VOCABULARY_PACKS,
  createEmptyWordEntry,
} from './data/vocabularyPresets';
import {
  DEFAULT_HOST_CONTEXT,
  PAPER_CONFIGS,
  exportSvgStream,
  formatBytes,
  isStandaloneWindow,
  subscribeHostInit,
} from './utils/printBridge';
import { buildStorageKey, usePersistedFormState } from './utils/formStorage';

const FORM_STORAGE_KEY = buildStorageKey(TOOL_SLUG, 1);

const VALID_THEME_IDS = new Set<ThemeId>(THEME_OPTIONS.map((option) => option.id));
const VALID_STUDY_MODES = new Set<StudyMode>(['filled', 'guided', 'blank']);
const VALID_WRITING_GUIDES = new Set<WritingGuideStyle>(['ruled', 'dots', 'blank']);
const VALID_QUADRANT_PRESETS = new Set<QuadrantPresetId>([
  'etymology-context',
  'classic-frayer',
  'phonics-structure',
  'exam-recall',
  'custom',
]);

function sanitizeWordEntry(raw: unknown, idx: number): VocabWordEntry | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return null;
  }
  const obj = raw as Record<string, unknown>;
  const id =
    typeof obj.id === 'string' && obj.id.trim()
      ? obj.id.slice(0, 64)
      : `word-restored-${idx}`;
  const word = typeof obj.word === 'string' ? obj.word.slice(0, 36) : '';
  const partOfSpeech =
    typeof obj.partOfSpeech === 'string' ? obj.partOfSpeech.slice(0, 24) : '';
  const phonics = typeof obj.phonics === 'string' ? obj.phonics.slice(0, 90) : '';
  const etymology =
    typeof obj.etymology === 'string' ? obj.etymology.slice(0, 120) : '';

  const rawQuads = Array.isArray(obj.quadrants) ? obj.quadrants : [];
  const quadrants: QuadrantTuple = [
    typeof rawQuads[0] === 'string' ? rawQuads[0].slice(0, 260) : '',
    typeof rawQuads[1] === 'string' ? rawQuads[1].slice(0, 260) : '',
    typeof rawQuads[2] === 'string' ? rawQuads[2].slice(0, 260) : '',
    typeof rawQuads[3] === 'string' ? rawQuads[3].slice(0, 260) : '',
  ];

  return {
    id,
    word,
    partOfSpeech,
    phonics,
    etymology,
    quadrants,
  };
}

function sanitizeFormState(
  raw: Record<string, unknown>,
  defaults: FrayerFormState
): FrayerFormState {
  const sheetTitle =
    typeof raw.sheetTitle === 'string'
      ? raw.sheetTitle.slice(0, 80)
      : defaults.sheetTitle;
  const sheetSubtitle =
    typeof raw.sheetSubtitle === 'string'
      ? raw.sheetSubtitle.slice(0, 110)
      : defaults.sheetSubtitle;
  const paperSize: PaperSize =
    raw.paperSize === 'letter' || raw.paperSize === 'a4'
      ? raw.paperSize
      : defaults.paperSize;
  const themeId: ThemeId =
    typeof raw.themeId === 'string' && VALID_THEME_IDS.has(raw.themeId as ThemeId)
      ? (raw.themeId as ThemeId)
      : defaults.themeId;
  const cardsPerPage: CardsPerPage =
    raw.cardsPerPage === 1 || raw.cardsPerPage === 2
      ? raw.cardsPerPage
      : defaults.cardsPerPage;
  const studyMode: StudyMode =
    typeof raw.studyMode === 'string' &&
    VALID_STUDY_MODES.has(raw.studyMode as StudyMode)
      ? (raw.studyMode as StudyMode)
      : defaults.studyMode;
  const guidedShowHints =
    typeof raw.guidedShowHints === 'boolean'
      ? raw.guidedShowHints
      : defaults.guidedShowHints;
  const writingGuide: WritingGuideStyle =
    typeof raw.writingGuide === 'string' &&
    VALID_WRITING_GUIDES.has(raw.writingGuide as WritingGuideStyle)
      ? (raw.writingGuide as WritingGuideStyle)
      : defaults.writingGuide;
  const showStudentHeader =
    typeof raw.showStudentHeader === 'boolean'
      ? raw.showStudentHeader
      : defaults.showStudentHeader;
  const showPhonicsStrip =
    typeof raw.showPhonicsStrip === 'boolean'
      ? raw.showPhonicsStrip
      : defaults.showPhonicsStrip;
  const showCutGuide =
    typeof raw.showCutGuide === 'boolean'
      ? raw.showCutGuide
      : defaults.showCutGuide;
  const quadrantPreset: QuadrantPresetId =
    typeof raw.quadrantPreset === 'string' &&
    VALID_QUADRANT_PRESETS.has(raw.quadrantPreset as QuadrantPresetId)
      ? (raw.quadrantPreset as QuadrantPresetId)
      : defaults.quadrantPreset;

  const rawLabels = Array.isArray(raw.quadrantLabels) ? raw.quadrantLabels : [];
  const quadrantLabels: QuadrantTuple = [
    typeof rawLabels[0] === 'string'
      ? rawLabels[0].slice(0, 42)
      : defaults.quadrantLabels[0],
    typeof rawLabels[1] === 'string'
      ? rawLabels[1].slice(0, 42)
      : defaults.quadrantLabels[1],
    typeof rawLabels[2] === 'string'
      ? rawLabels[2].slice(0, 42)
      : defaults.quadrantLabels[2],
    typeof rawLabels[3] === 'string'
      ? rawLabels[3].slice(0, 42)
      : defaults.quadrantLabels[3],
  ];

  let words: VocabWordEntry[] = defaults.words.map((entry) => ({
    ...entry,
    quadrants: [...entry.quadrants] as QuadrantTuple,
  }));
  if (Array.isArray(raw.words)) {
    const cleaned = raw.words
      .slice(0, MAX_WORDS)
      .map((item, idx) => sanitizeWordEntry(item, idx))
      .filter((item): item is VocabWordEntry => item !== null);
    if (cleaned.length > 0) {
      words = cleaned;
    }
  }

  return {
    sheetTitle,
    sheetSubtitle,
    paperSize,
    themeId,
    cardsPerPage,
    studyMode,
    guidedShowHints,
    writingGuide,
    showStudentHeader,
    showPhonicsStrip,
    showCutGuide,
    quadrantPreset,
    quadrantLabels,
    words,
  };
}

function toSafeFilename(rawTitle: string): string {
  const slug = rawTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return `${slug || TOOL_SLUG}.pdf`;
}

export default function App() {
  const [formState, setFormState] = usePersistedFormState(
    FORM_STORAGE_KEY,
    DEFAULT_FORM_STATE,
    sanitizeFormState
  );
  const [activeWordIndex, setActiveWordIndex] = useState<number>(0);

  const {
    sheetTitle,
    sheetSubtitle,
    paperSize,
    themeId,
    cardsPerPage,
    studyMode,
    guidedShowHints,
    writingGuide,
    showStudentHeader,
    showPhonicsStrip,
    showCutGuide,
    quadrantLabels,
    words,
  } = formState;

  const effectiveWordCount = Math.max(1, words.length);
  const pageCount = Math.ceil(effectiveWordCount / cardsPerPage);

  const updateFormField = useCallback(
    <K extends keyof FrayerFormState>(field: K, value: FrayerFormState[K]) => {
      setFormState((prev) =>
        prev[field] === value ? prev : { ...prev, [field]: value }
      );
    },
    [setFormState]
  );

  const [hostContext, setHostContext] = useState<HostContext>(DEFAULT_HOST_CONTEXT);
  const showDevTierToggle = useMemo(
    () => import.meta.env.DEV && isStandaloneWindow(),
    []
  );
  const [devTierOverride, setDevTierOverride] = useState<HostTier | null>(null);
  const [toast, setToast] = useState<ToastNotice | null>(null);

  const svgRefs = useRef<(SVGSVGElement | null)[]>([]);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return subscribeHostInit((incoming) => {
      setHostContext(incoming);
    });
  }, []);

  useEffect(() => {
    svgRefs.current.length = pageCount;
  }, [pageCount]);

  useEffect(() => {
    if (activeWordIndex >= words.length) {
      setActiveWordIndex(Math.max(0, words.length - 1));
    }
  }, [activeWordIndex, words.length]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((notice: Omit<ToastNotice, 'id'>) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), ...notice });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 5500);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const handleRegisterSvg = useCallback((pageIndex: number, el: SVGSVGElement | null) => {
    svgRefs.current[pageIndex] = el;
  }, []);

  const handleSelectQuadrantPreset = useCallback(
    (presetId: Exclude<QuadrantPresetId, 'custom'>) => {
      const match = QUADRANT_PRESETS.find((p) => p.id === presetId);
      if (!match) return;
      setFormState((prev) => ({
        ...prev,
        quadrantPreset: presetId,
        quadrantLabels: [...match.labels] as QuadrantTuple,
      }));
    },
    [setFormState]
  );

  const handleUpdateQuadrantLabel = useCallback(
    (index: 0 | 1 | 2 | 3, value: string) => {
      setFormState((prev) => {
        const nextLabels = [...prev.quadrantLabels] as QuadrantTuple;
        nextLabels[index] = value.slice(0, 42);
        return {
          ...prev,
          quadrantPreset: 'custom',
          quadrantLabels: nextLabels,
        };
      });
    },
    [setFormState]
  );

  const handleUpdateWordField = useCallback(
    (
      wordIndex: number,
      field: 'word' | 'partOfSpeech' | 'phonics' | 'etymology',
      value: string
    ) => {
      setFormState((prev) => {
        const nextWords = prev.words.map((item, idx) =>
          idx === wordIndex ? { ...item, [field]: value } : item
        );
        return { ...prev, words: nextWords };
      });
    },
    [setFormState]
  );

  const handleUpdateWordQuadrant = useCallback(
    (wordIndex: number, quadIndex: 0 | 1 | 2 | 3, value: string) => {
      setFormState((prev) => {
        const nextWords = prev.words.map((item, idx) => {
          if (idx !== wordIndex) return item;
          const nextQuads = [...item.quadrants] as QuadrantTuple;
          nextQuads[quadIndex] = value;
          return { ...item, quadrants: nextQuads };
        });
        return { ...prev, words: nextWords };
      });
    },
    [setFormState]
  );

  const handleAddWord = useCallback(() => {
    if (words.length >= MAX_WORDS) return;
    const nextIdx = words.length;
    setFormState((prev) => {
      if (prev.words.length >= MAX_WORDS) return prev;
      return {
        ...prev,
        words: [...prev.words, createEmptyWordEntry(prev.words.length + 1)],
      };
    });
    setActiveWordIndex(nextIdx);
  }, [setFormState, words.length]);

  const handleDuplicateWord = useCallback(
    (index: number) => {
      if (words.length >= MAX_WORDS) return;
      const source = words[index];
      if (!source) return;
      const clone: VocabWordEntry = {
        ...source,
        id: `word-${Date.now()}-${words.length + 1}`,
        quadrants: [...source.quadrants] as QuadrantTuple,
      };
      setFormState((prev) => {
        if (prev.words.length >= MAX_WORDS) return prev;
        const nextWords = [...prev.words];
        nextWords.splice(index + 1, 0, clone);
        return { ...prev, words: nextWords };
      });
      setActiveWordIndex(index + 1);
    },
    [setFormState, words]
  );

  const handleDeleteWord = useCallback(
    (index: number) => {
      if (words.length <= 1) return;
      setFormState((prev) => {
        if (prev.words.length <= 1) return prev;
        return {
          ...prev,
          words: prev.words.filter((_, idx) => idx !== index),
        };
      });
      setActiveWordIndex((prevIdx) => Math.max(0, Math.min(prevIdx, words.length - 2)));
    },
    [setFormState, words.length]
  );

  const handleMoveWord = useCallback(
    (index: number, direction: -1 | 1) => {
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= words.length) return;
      setFormState((prev) => {
        const nextWords = [...prev.words];
        const [moved] = nextWords.splice(index, 1);
        nextWords.splice(targetIndex, 0, moved);
        return { ...prev, words: nextWords };
      });
      setActiveWordIndex(targetIndex);
    },
    [setFormState, words.length]
  );

  const handleLoadPack = useCallback(
    (packId: string) => {
      const pack = VOCABULARY_PACKS.find((p) => p.id === packId);
      if (!pack) return;
      const presetDef =
        QUADRANT_PRESETS.find((q) => q.id === pack.quadrantPreset) ??
        QUADRANT_PRESETS[0];

      setFormState((prev) => ({
        ...prev,
        sheetTitle: pack.sheetTitle,
        sheetSubtitle: pack.sheetSubtitle,
        quadrantPreset: pack.quadrantPreset,
        quadrantLabels: [...presetDef.labels] as QuadrantTuple,
        studyMode: pack.studyMode,
        cardsPerPage: pack.words.length >= 4 ? 2 : prev.cardsPerPage,
        words: pack.words.map((entry, idx) => ({
          ...entry,
          id: `${entry.id}-${Date.now()}-${idx}`,
          quadrants: [...entry.quadrants] as QuadrantTuple,
        })),
      }));
      setActiveWordIndex(0);
      showToast({
        tone: 'info',
        title: `Loaded ${pack.name}`,
        detail: `${pack.words.length} ${pack.words.length === 1 ? 'word' : 'words'} ready in ${presetDef.name} layout.`,
      });
    },
    [setFormState, showToast]
  );

  const handleReset = useCallback(() => {
    setFormState({
      ...DEFAULT_FORM_STATE,
      quadrantLabels: [...DEFAULT_FORM_STATE.quadrantLabels] as QuadrantTuple,
      words: DEFAULT_FORM_STATE.words.map((entry) => ({
        ...entry,
        quadrants: [...entry.quadrants] as QuadrantTuple,
      })),
    });
    setActiveWordIndex(0);
    showToast({
      tone: 'info',
      title: 'Workspace reset',
      detail: 'Restored default GRE Academic Pack, US Letter size, and Ink Saver theme.',
    });
  }, [setFormState, showToast]);

  const paper = PAPER_CONFIGS[paperSize];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const effectiveTier: HostTier =
    showDevTierToggle && devTierOverride !== null ? devTierOverride : hostContext.tier;
  const showProLock = activeTheme.isPro && effectiveTier === 'free';

  const handleExport = () => {
    const activeRefs = svgRefs.current.slice(0, pageCount);
    const result = exportSvgStream(activeRefs, {
      pageSize: paper.id,
      widthPt: paper.widthPt,
      heightPt: paper.heightPt,
      filename: toSafeFilename(sheetTitle),
      isProTheme: activeTheme.isPro,
    });

    if (result.pageCount === 0) {
      showToast({
        tone: 'error',
        title: 'No printable vector sheets found',
        detail: 'Unable to serialize SVG stream from the preview stage.',
      });
      return;
    }

    const sizeLabel = formatBytes(result.totalBytes);
    const proFlag = activeTheme.isPro ? 'Pro theme' : 'Free theme';

    if (result.mode === 'standalone') {
      showToast({
        tone: 'success',
        title: 'Vector SVG stream generated',
        detail: `${result.pageCount} ${result.pageCount === 1 ? 'page' : 'pages'} · ${paper.shortLabel} · ${proFlag} · ${sizeLabel}`,
      });
    } else if (result.mode === 'iframe') {
      showToast({
        tone: 'info',
        title: 'Sent to PrintReady host',
        detail: `${result.pageCount} ${result.pageCount === 1 ? 'page' : 'pages'} · ${paper.shortLabel} · ${sizeLabel}`,
      });
    } else if (result.mode === 'android') {
      showToast({
        tone: 'info',
        title: 'Sent to Android print bridge',
        detail: `${result.pageCount} ${result.pageCount === 1 ? 'page' : 'pages'} · ${paper.shortLabel} · ${sizeLabel}`,
      });
    } else {
      showToast({
        tone: 'info',
        title: 'Sent to iOS print bridge',
        detail: `${result.pageCount} ${result.pageCount === 1 ? 'page' : 'pages'} · ${paper.shortLabel} · ${sizeLabel}`,
      });
    }
  };

  const headerActions = (
    <>
      <span className="text-xs font-medium text-slate-500 sm:hidden">Paper Size</span>

      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {showDevTierToggle ? (
          <div
            role="group"
            aria-label="Simulate host tier"
            className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
          >
            {(['free', 'pro'] as const).map((tierValue) => {
              const active = effectiveTier === tierValue;
              return (
                <button
                  key={tierValue}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setDevTierOverride(tierValue)}
                  className={`min-h-[28px] sm:min-h-[30px] px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    active
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tierValue}
                </button>
              );
            })}
          </div>
        ) : null}

        {/* Paper Size Selector (top bar across desktop & mobile) */}
        <div
          role="group"
          aria-label="Paper size"
          className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
        >
          {(['letter', 'a4'] as PaperSize[]).map((sizeKey) => {
            const cfg = PAPER_CONFIGS[sizeKey];
            const isSelected = paperSize === sizeKey;
            return (
              <button
                key={sizeKey}
                type="button"
                aria-pressed={isSelected}
                onClick={() => updateFormField('paperSize', sizeKey)}
                className={`min-h-[28px] sm:min-h-[30px] px-2.5 sm:px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cfg.shortLabel}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );

  const primaryAction = (
    <button
      type="button"
      onClick={handleExport}
      className="w-full lg:w-auto min-h-[42px] lg:min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 active:bg-slate-950 shadow-xs transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap touch-manipulation cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
    >
      {showProLock ? (
        <Lock className="w-4 h-4 text-slate-300 shrink-0" aria-hidden="true" />
      ) : (
        <Download className="w-4 h-4 text-slate-200 shrink-0" aria-hidden="true" />
      )}
      <span className="truncate">Download Vector PDF</span>
    </button>
  );

  const controls = (
    <FrayerControls
      formState={formState}
      activeWordIndex={activeWordIndex}
      pageCount={pageCount}
      onSelectWord={setActiveWordIndex}
      onUpdateField={updateFormField}
      onSelectQuadrantPreset={handleSelectQuadrantPreset}
      onUpdateQuadrantLabel={handleUpdateQuadrantLabel}
      onUpdateWordField={handleUpdateWordField}
      onUpdateWordQuadrant={handleUpdateWordQuadrant}
      onAddWord={handleAddWord}
      onDuplicateWord={handleDuplicateWord}
      onDeleteWord={handleDeleteWord}
      onMoveWord={handleMoveWord}
      onLoadPack={handleLoadPack}
      onReset={handleReset}
    />
  );

  const proNotice = showProLock ? (
    <div className="bg-amber-50/90 border-b border-amber-200/90 px-4 sm:px-6 py-2 flex items-center gap-2 text-xs text-amber-950">
      <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0" aria-hidden="true" />
      <p className="leading-snug min-w-0">
        <span className="font-semibold">Pro Theme</span>
        <span aria-hidden="true" className="mx-1.5 text-amber-400">
          ·
        </span>
        <span>Free to preview, Pro required to download.</span>
      </p>
    </div>
  ) : undefined;

  const printGuide = (
    <section
      aria-labelledby="print-guide-heading"
      className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 text-xs text-slate-600"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
        <h2 id="print-guide-heading" className="text-sm font-semibold text-slate-900">
          Print &amp; Study Sheet Guide
        </h2>
        <span className="text-[11px] text-slate-500 font-tabular">
          Recommended · 24–32 lb (90–120 gsm) matte study paper
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 leading-relaxed">
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            1. Print at 100% Scale
          </strong>
          Select &ldquo;Actual Size&rdquo; in your PDF viewer so the 36 pt margins,
          writing line spacing, and 2-up cut guides align accurately for binder holes.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            2. Active Recall Printing
          </strong>
          Print one <strong className="font-medium text-slate-800">Reference</strong> copy
          and one <strong className="font-medium text-slate-800">Guided</strong> self-test
          sheet duplex (double-sided) for instant spaced-repetition review.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            3. Half-Page Study Cards
          </strong>
          Use <strong className="font-medium text-slate-800">2 / Page</strong> mode on
          65 lb (176 gsm) cardstock and trim along the dashed center guide to build a
          portable GRE or AP exam deck.
        </div>
      </div>
    </section>
  );

  return (
    <WorkspaceLayout
      toolTitle={TOOL_TITLE}
      toolSubtitle={TOOL_SUBTITLE}
      paper={paper}
      pageCount={pageCount}
      controls={controls}
      headerActions={headerActions}
      primaryAction={primaryAction}
      proNotice={proNotice}
      printGuide={printGuide}
      toast={toast}
      onDismissToast={dismissToast}
      renderPreview={(sheetWidthClass) => (
        <FrayerCanvas
          sheetTitle={sheetTitle}
          sheetSubtitle={sheetSubtitle}
          paper={paper}
          themeId={themeId}
          cardsPerPage={cardsPerPage}
          studyMode={studyMode}
          guidedShowHints={guidedShowHints}
          writingGuide={writingGuide}
          showStudentHeader={showStudentHeader}
          showPhonicsStrip={showPhonicsStrip}
          showCutGuide={showCutGuide}
          quadrantLabels={quadrantLabels}
          words={words}
          hostTier={effectiveTier}
          sheetWidthClass={sheetWidthClass}
          onRegisterSvg={handleRegisterSvg}
        />
      )}
    />
  );
}
