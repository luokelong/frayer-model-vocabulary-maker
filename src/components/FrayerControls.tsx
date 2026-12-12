import {
  ChevronLeft,
  ChevronRight,
  Copy,
  Plus,
  Trash2,
} from 'lucide-react';
import type {
  CardsPerPage,
  FrayerFormState,
  QuadrantPresetId,
  StudyMode,
  VocabWordEntry,
  WritingGuideStyle,
} from '../types/print';
import {
  MAX_WORDS,
  QUADRANT_PRESETS,
  THEME_OPTIONS,
  VOCABULARY_PACKS,
} from '../data/vocabularyPresets';

interface FrayerControlsProps {
  formState: FrayerFormState;
  activeWordIndex: number;
  pageCount: number;
  onSelectWord: (index: number) => void;
  onUpdateField: <K extends keyof FrayerFormState>(
    field: K,
    value: FrayerFormState[K]
  ) => void;
  onSelectQuadrantPreset: (presetId: Exclude<QuadrantPresetId, 'custom'>) => void;
  onUpdateQuadrantLabel: (index: 0 | 1 | 2 | 3, value: string) => void;
  onUpdateWordField: (
    wordIndex: number,
    field: 'word' | 'partOfSpeech' | 'phonics' | 'etymology',
    value: string
  ) => void;
  onUpdateWordQuadrant: (
    wordIndex: number,
    quadIndex: 0 | 1 | 2 | 3,
    value: string
  ) => void;
  onAddWord: () => void;
  onDuplicateWord: (index: number) => void;
  onDeleteWord: (index: number) => void;
  onMoveWord: (index: number, direction: -1 | 1) => void;
  onLoadPack: (packId: string) => void;
  onReset: () => void;
}

const INPUT_CLASS =
  'w-full min-w-0 min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors';

const TEXTAREA_CLASS =
  'w-full min-w-0 px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors resize-y leading-relaxed';

export function FrayerControls({
  formState,
  activeWordIndex,
  pageCount,
  onSelectWord,
  onUpdateField,
  onSelectQuadrantPreset,
  onUpdateQuadrantLabel,
  onUpdateWordField,
  onUpdateWordQuadrant,
  onAddWord,
  onDuplicateWord,
  onDeleteWord,
  onMoveWord,
  onLoadPack,
  onReset,
}: FrayerControlsProps) {
  const {
    sheetTitle,
    sheetSubtitle,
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
  } = formState;

  const safeIndex = Math.min(Math.max(0, activeWordIndex), Math.max(0, words.length - 1));
  const activeWord: VocabWordEntry | undefined = words[safeIndex];

  const studyModeHelper =
    studyMode === 'filled'
      ? 'Prints complete target words, phonics/etymology notes, and all four quadrants.'
      : studyMode === 'guided'
        ? 'Prints target words and optional hints while turning quadrants into writable recall zones.'
        : 'Prints an open Frayer worksheet ready for handwriting from scratch (your saved words stay intact).';

  return (
    <>
      {/* 1. Study Mode & Layout */}
      <section aria-labelledby="section-mode" className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-mode" className="text-xs font-semibold text-slate-900">
            1. Study Mode &amp; Layout
          </h2>
          <button
            type="button"
            onClick={onReset}
            className="text-xs font-medium text-slate-400 hover:text-slate-900 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded px-1 py-0.5"
          >
            Reset
          </button>
        </div>

        {/* Quick-Start Vocabulary Packs */}
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-slate-700 block">
            Quick-Start Packs
          </span>
          <div className="grid grid-cols-2 gap-1.5">
            {VOCABULARY_PACKS.map((pack) => (
              <button
                key={pack.id}
                type="button"
                onClick={() => onLoadPack(pack.id)}
                className="min-w-0 px-2.5 py-2 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white hover:border-slate-400 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900"
              >
                <span className="text-xs font-semibold text-slate-900 block truncate">
                  {pack.name}
                </span>
                <span className="text-[11px] text-slate-500 block truncate mt-0.5">
                  {pack.description}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Study Mode Selector */}
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-slate-700 block">Study Mode</span>
          <div
            role="group"
            aria-label="Study mode"
            className="grid grid-cols-3 gap-1 p-1 bg-slate-100 border border-slate-200/80 rounded-xl"
          >
            {(
              [
                { id: 'filled', label: 'Reference' },
                { id: 'guided', label: 'Guided' },
                { id: 'blank', label: 'Blank' },
              ] as { id: StudyMode; label: string }[]
            ).map((opt) => {
              const active = studyMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onUpdateField('studyMode', opt.id)}
                  className={`min-w-0 min-h-[34px] px-2 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap truncate transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    active
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-slate-500 leading-snug">{studyModeHelper}</p>
        </div>

        {/* Cards Per Page & Writing Guide */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="min-w-0 space-y-1.5">
            <span className="text-xs font-medium text-slate-700 block">
              Layout Density
            </span>
            <div
              role="group"
              aria-label="Cards per page"
              className="grid grid-cols-2 gap-1 p-1 bg-slate-100 border border-slate-200/80 rounded-xl"
            >
              {([1, 2] as CardsPerPage[]).map((count) => {
                const active = cardsPerPage === count;
                return (
                  <button
                    key={count}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onUpdateField('cardsPerPage', count)}
                    className={`min-w-0 min-h-[34px] px-2 py-1 rounded-lg text-xs font-medium whitespace-nowrap font-tabular transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                      active
                        ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {count === 1 ? '1 / Page' : '2 / Page'}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="min-w-0 space-y-1.5">
            <span className="text-xs font-medium text-slate-700 block">
              Writing Guide
            </span>
            <div
              role="group"
              aria-label="Writing guide style"
              className="grid grid-cols-3 gap-0.5 p-1 bg-slate-100 border border-slate-200/80 rounded-xl"
            >
              {(
                [
                  { id: 'ruled', label: 'Lines' },
                  { id: 'dots', label: 'Dots' },
                  { id: 'blank', label: 'None' },
                ] as { id: WritingGuideStyle; label: string }[]
              ).map((opt) => {
                const active = writingGuide === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onUpdateField('writingGuide', opt.id)}
                    className={`min-w-0 min-h-[34px] px-1.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                      active
                        ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sheet Element Toggles */}
        <div className="space-y-2 pt-0.5">
          <label className="flex items-center justify-between gap-3 text-xs text-slate-700 cursor-pointer select-none">
            <span>Show Syllables &amp; Etymology strip</span>
            <input
              type="checkbox"
              checked={showPhonicsStrip}
              onChange={(e) => onUpdateField('showPhonicsStrip', e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 accent-slate-900 cursor-pointer shrink-0"
            />
          </label>

          <label className="flex items-center justify-between gap-3 text-xs text-slate-700 cursor-pointer select-none">
            <span>Show Name &amp; Date header lines</span>
            <input
              type="checkbox"
              checked={showStudentHeader}
              onChange={(e) => onUpdateField('showStudentHeader', e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 accent-slate-900 cursor-pointer shrink-0"
            />
          </label>

          {studyMode === 'guided' ? (
            <label className="flex items-center justify-between gap-3 text-xs text-slate-700 cursor-pointer select-none">
              <span>Keep phonics &amp; root hints in Guided mode</span>
              <input
                type="checkbox"
                checked={guidedShowHints}
                onChange={(e) => onUpdateField('guidedShowHints', e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 accent-slate-900 cursor-pointer shrink-0"
              />
            </label>
          ) : null}

          {cardsPerPage === 2 ? (
            <label className="flex items-center justify-between gap-3 text-xs text-slate-700 cursor-pointer select-none">
              <span>Show dashed cut / fold centerline</span>
              <input
                type="checkbox"
                checked={showCutGuide}
                onChange={(e) => onUpdateField('showCutGuide', e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 accent-slate-900 cursor-pointer shrink-0"
              />
            </label>
          ) : null}
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 2. Sheet Header & Custom Quadrants */}
      <section aria-labelledby="section-quadrants" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-quadrants" className="text-xs font-semibold text-slate-900">
            2. Sheet Header &amp; Quadrants
          </h2>
          <span className="text-[11px] text-slate-500 whitespace-nowrap">
            {quadrantPreset === 'custom' ? 'Custom labels' : 'Preset active'}
          </span>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="sheet-title" className="text-xs font-medium text-slate-700">
              Worksheet Title
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {sheetTitle.length}/80
            </span>
          </div>
          <input
            id="sheet-title"
            type="text"
            value={sheetTitle}
            maxLength={80}
            onChange={(e) => onUpdateField('sheetTitle', e.target.value)}
            placeholder="GRE Academic Vocabulary Study"
            className={INPUT_CLASS}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="sheet-subtitle" className="text-xs font-medium text-slate-700">
              Unit / Subtitle
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {sheetSubtitle.length}/110
            </span>
          </div>
          <input
            id="sheet-subtitle"
            type="text"
            value={sheetSubtitle}
            maxLength={110}
            onChange={(e) => onUpdateField('sheetSubtitle', e.target.value)}
            placeholder="Unit 01 · Greek & Latin Roots, Phonics & Contextual Nuance"
            className={INPUT_CLASS}
          />
        </div>

        {/* Quadrant Preset Selector */}
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-slate-700 block">
            Quadrant Template
          </span>
          <div
            role="group"
            aria-label="Frayer quadrant preset"
            className="grid grid-cols-2 gap-1.5"
          >
            {QUADRANT_PRESETS.map((preset) => {
              const active = quadrantPreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelectQuadrantPreset(preset.id)}
                  className={`min-w-0 min-h-[34px] px-2.5 py-1.5 rounded-xl border text-xs font-medium text-left transition-colors whitespace-nowrap truncate cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    active
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {preset.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Custom Quadrant Heading Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {([0, 1, 2, 3] as const).map((qIdx) => (
            <div key={qIdx} className="min-w-0 space-y-1">
              <label
                htmlFor={`quad-label-${qIdx}`}
                className="text-[11px] font-medium text-slate-600 flex items-center justify-between gap-1"
              >
                <span>Quadrant 0{qIdx + 1}</span>
                <span className="text-slate-400 font-mono font-tabular">
                  {quadrantLabels[qIdx].length}/42
                </span>
              </label>
              <input
                id={`quad-label-${qIdx}`}
                type="text"
                value={quadrantLabels[qIdx]}
                maxLength={42}
                onChange={(e) => onUpdateQuadrantLabel(qIdx, e.target.value)}
                placeholder={`Section ${qIdx + 1}`}
                className={INPUT_CLASS}
              />
            </div>
          ))}
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 3. Vocabulary Deck Editor */}
      <section aria-labelledby="section-deck" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-deck" className="text-xs font-semibold text-slate-900">
            3. Vocabulary Deck
          </h2>
          <span className="text-[11px] text-slate-500 font-tabular whitespace-nowrap">
            {words.length} / {MAX_WORDS} words · {pageCount}{' '}
            {pageCount === 1 ? 'page' : 'pages'}
          </span>
        </div>

        {/* Word Switcher Strip */}
        <div className="flex flex-wrap items-center gap-1.5">
          {words.map((item, idx) => {
            const isSelected = idx === safeIndex;
            const displayLabel = item.word.trim() || `Word ${idx + 1}`;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectWord(idx)}
                className={`min-h-[32px] max-w-[140px] px-2.5 py-1 rounded-lg border text-xs font-medium truncate transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <span className="font-mono opacity-70 mr-1">{idx + 1}.</span>
                {displayLabel}
              </button>
            );
          })}

          {words.length < MAX_WORDS ? (
            <button
              type="button"
              onClick={onAddWord}
              className="min-h-[32px] px-2.5 py-1 rounded-lg border border-dashed border-slate-300 bg-slate-50/70 text-xs font-medium text-slate-700 hover:border-slate-900 hover:text-slate-900 hover:bg-white inline-flex items-center gap-1 whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Add Word</span>
            </button>
          ) : null}
        </div>

        {activeWord ? (
          <div className="space-y-3 pt-1">
            {/* Active Word Action Bar */}
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
              <span className="text-xs font-semibold text-slate-800 truncate min-w-0">
                Editing #{safeIndex + 1}
                {activeWord.word.trim() ? ` · ${activeWord.word.trim()}` : ''}
              </span>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => onMoveWord(safeIndex, -1)}
                  disabled={safeIndex === 0}
                  aria-label="Move word earlier"
                  className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900"
                >
                  <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onMoveWord(safeIndex, 1)}
                  disabled={safeIndex >= words.length - 1}
                  aria-label="Move word later"
                  className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900"
                >
                  <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onDuplicateWord(safeIndex)}
                  disabled={words.length >= MAX_WORDS}
                  aria-label="Duplicate word"
                  className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900"
                >
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteWord(safeIndex)}
                  disabled={words.length <= 1}
                  aria-label="Delete word"
                  className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-red-700 hover:border-red-200 hover:bg-red-50 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {studyMode === 'blank' ? (
              <p className="text-[11px] text-slate-600 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 leading-relaxed">
                Blank mode hides word text on the printable sheet so learners write by hand.
                Switch to <strong className="font-semibold text-slate-900">Reference</strong>{' '}
                or <strong className="font-semibold text-slate-900">Guided</strong> anytime to
                print the entries below.
              </p>
            ) : null}

            {/* Target Word + Part of Speech */}
            <div className="grid grid-cols-5 gap-2.5">
              <div className="col-span-3 min-w-0 space-y-1">
                <div className="flex items-center justify-between gap-1">
                  <label
                    htmlFor="active-word-input"
                    className="text-xs font-medium text-slate-700"
                  >
                    Target Word
                  </label>
                  <span className="text-[11px] text-slate-400 font-mono font-tabular">
                    {activeWord.word.length}/36
                  </span>
                </div>
                <input
                  id="active-word-input"
                  type="text"
                  value={activeWord.word}
                  maxLength={36}
                  onChange={(e) => onUpdateWordField(safeIndex, 'word', e.target.value)}
                  placeholder="ephemeral"
                  className={INPUT_CLASS}
                />
              </div>

              <div className="col-span-2 min-w-0 space-y-1">
                <div className="flex items-center justify-between gap-1">
                  <label
                    htmlFor="active-pos-input"
                    className="text-xs font-medium text-slate-700 truncate"
                  >
                    Part of Speech
                  </label>
                </div>
                <input
                  id="active-pos-input"
                  type="text"
                  value={activeWord.partOfSpeech}
                  maxLength={24}
                  onChange={(e) =>
                    onUpdateWordField(safeIndex, 'partOfSpeech', e.target.value)
                  }
                  placeholder="adjective"
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            {/* Syllables & Phonics */}
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="active-phonics-input"
                  className="text-xs font-medium text-slate-700"
                >
                  Syllables, Stress &amp; IPA
                </label>
                <span className="text-[11px] text-slate-400 font-mono font-tabular">
                  {activeWord.phonics.length}/90
                </span>
              </div>
              <input
                id="active-phonics-input"
                type="text"
                value={activeWord.phonics}
                maxLength={90}
                onChange={(e) => onUpdateWordField(safeIndex, 'phonics', e.target.value)}
                placeholder="e·PHEM·er·al  /ɪˈfem.ər.əl/  (2nd stress)"
                className={INPUT_CLASS}
              />
            </div>

            {/* Etymology & Root Logic */}
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="active-etymology-input"
                  className="text-xs font-medium text-slate-700"
                >
                  Etymology &amp; Root Breakdown
                </label>
                <span className="text-[11px] text-slate-400 font-mono font-tabular">
                  {activeWord.etymology.length}/120
                </span>
              </div>
              <input
                id="active-etymology-input"
                type="text"
                value={activeWord.etymology}
                maxLength={120}
                onChange={(e) =>
                  onUpdateWordField(safeIndex, 'etymology', e.target.value)
                }
                placeholder="Greek epi- (upon) + hēmera (day) → lasting only a day"
                className={INPUT_CLASS}
              />
            </div>

            {/* Four Quadrant Content Fields */}
            <div className="space-y-2.5 pt-1">
              {([0, 1, 2, 3] as const).map((qIdx) => {
                const heading = quadrantLabels[qIdx].trim() || `Quadrant ${qIdx + 1}`;
                const val = activeWord.quadrants[qIdx] ?? '';
                return (
                  <div key={qIdx} className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor={`active-quad-${qIdx}`}
                        className="text-xs font-medium text-slate-700 truncate"
                      >
                        <span className="font-mono text-slate-400 mr-1">0{qIdx + 1}</span>
                        {heading}
                      </label>
                      <span className="text-[11px] text-slate-400 font-mono font-tabular shrink-0">
                        {val.length}/260
                      </span>
                    </div>
                    <textarea
                      id={`active-quad-${qIdx}`}
                      rows={2}
                      value={val}
                      maxLength={260}
                      onChange={(e) =>
                        onUpdateWordQuadrant(safeIndex, qIdx, e.target.value)
                      }
                      placeholder={`Enter notes for ${heading} (use new lines for bullet points)`}
                      className={TEXTAREA_CLASS}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}
      </section>

      <div className="border-t border-slate-100" />

      {/* 4. Print Themes */}
      <section aria-labelledby="section-theme" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-theme" className="text-xs font-semibold text-slate-900">
            4. Print Themes
          </h2>
          <span className="text-[11px] text-slate-500 whitespace-nowrap">
            Live preview
          </span>
        </div>

        <div role="radiogroup" aria-label="Print theme" className="space-y-2.5">
          {THEME_OPTIONS.map((option) => {
            const isSelected = themeId === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => onUpdateField('themeId', option.id)}
                className={`w-full p-3 rounded-xl border-2 text-left transition-colors flex items-center gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'border-slate-900 bg-slate-50/90 shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                }`}
              >
                {/* Left Swatch Preview Tile */}
                <div
                  className="w-10 h-10 rounded-lg border border-slate-200 bg-white flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <div className="flex items-center gap-1">
                    {option.swatchClasses.map((bgClass, idx) => (
                      <span
                        key={idx}
                        className={`w-2 h-5 rounded-xs border border-slate-900/10 block ${bgClass}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-900 whitespace-nowrap">
                      {option.name}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span
                      className={`text-[11px] font-medium whitespace-nowrap ${
                        option.isPro ? 'text-slate-700' : 'text-slate-500'
                      }`}
                    >
                      {option.isPro ? 'Pro' : 'Free'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500 leading-snug">
                    {option.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );
}
