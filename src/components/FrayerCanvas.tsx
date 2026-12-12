import React from 'react';
import type {
  CardsPerPage,
  HostTier,
  PaperConfig,
  QuadrantTuple,
  StudyMode,
  ThemeId,
  VocabWordEntry,
  WritingGuideStyle,
} from '../types/print';
import { THEME_OPTIONS } from '../data/vocabularyPresets';
import {
  clampSingleLine,
  fitSingleLineFontSize,
  wrapTextLines,
  type PdfFontKind,
} from '../utils/svgTextWrap';

interface ThemeVectorPalette {
  pageFill: string;
  headerAccentBar: string | null;
  headerDoubleRule: boolean;
  stripFill: string | null;
  stripBorder: string;
  gridBorder: string;
  gridAxis: string;
  medallionFill: string;
  medallionStroke: string;
  medallionInnerRule: string | null;
  medallionRadius: number;
  medallionWordFill: string;
  medallionKickerFill: string;
  medallionLineStroke: string;
  titleFill: string;
  subtitleFill: string;
  labelFill: string;
  indexFill: string;
  bodyFill: string;
  mutedFill: string;
  guideStroke: string;
  guideDotFill: string;
  cutLineStroke: string;
  watermarkFill: string;
  titleFont: string;
  titleFontKind: PdfFontKind;
  bodyFont: string;
  bodyFontKind: PdfFontKind;
  monoFont: string;
}

const THEME_PALETTES: Record<ThemeId, ThemeVectorPalette> = {
  'ink-saver': {
    pageFill: '#FFFFFF',
    headerAccentBar: null,
    headerDoubleRule: false,
    stripFill: null,
    stripBorder: '#475569',
    gridBorder: '#111111',
    gridAxis: '#333333',
    medallionFill: '#FFFFFF',
    medallionStroke: '#111111',
    medallionInnerRule: null,
    medallionRadius: 3,
    medallionWordFill: '#111111',
    medallionKickerFill: '#555555',
    medallionLineStroke: '#777777',
    titleFill: '#111111',
    subtitleFill: '#4A4A4A',
    labelFill: '#111111',
    indexFill: '#555555',
    bodyFill: '#1F1F1F',
    mutedFill: '#666666',
    guideStroke: '#CBD5E1',
    guideDotFill: '#94A3B8',
    cutLineStroke: '#94A3B8',
    watermarkFill: '#94A3B8',
    titleFont: '"Helvetica", Arial, sans-serif',
    titleFontKind: 'sans',
    bodyFont: '"Helvetica", Arial, sans-serif',
    bodyFontKind: 'sans',
    monoFont: '"Courier", monospace',
  },
  'oxford-serif': {
    pageFill: '#FFFFFF',
    headerAccentBar: null,
    headerDoubleRule: true,
    stripFill: '#F8FAFC',
    stripBorder: '#CBD5E1',
    gridBorder: '#1B365D',
    gridAxis: '#8CA0BA',
    medallionFill: '#1B365D',
    medallionStroke: '#1B365D',
    medallionInnerRule: '#9A7B4F',
    medallionRadius: 2,
    medallionWordFill: '#FFFFFF',
    medallionKickerFill: '#DFC79F',
    medallionLineStroke: '#A5B8D0',
    titleFill: '#1B365D',
    subtitleFill: '#4A5D78',
    labelFill: '#1B365D',
    indexFill: '#9A7B4F',
    bodyFill: '#1E293B',
    mutedFill: '#64748B',
    guideStroke: '#D6DFEA',
    guideDotFill: '#9AAEC6',
    cutLineStroke: '#9A7B4F',
    watermarkFill: '#94A3B8',
    titleFont: '"Times", Georgia, serif',
    titleFontKind: 'serif',
    bodyFont: '"Times", Georgia, serif',
    bodyFontKind: 'serif',
    monoFont: '"Courier", monospace',
  },
  'scholarly-sage': {
    pageFill: '#F6F8F5',
    headerAccentBar: '#2B4A41',
    headerDoubleRule: false,
    stripFill: '#EBF0EC',
    stripBorder: '#B7C8C0',
    gridBorder: '#2B4A41',
    gridAxis: '#9AB0A6',
    medallionFill: '#2B4A41',
    medallionStroke: '#2B4A41',
    medallionInnerRule: null,
    medallionRadius: 6,
    medallionWordFill: '#F6F8F5',
    medallionKickerFill: '#BDD1C8',
    medallionLineStroke: '#8CA89D',
    titleFill: '#1E3831',
    subtitleFill: '#4B665D',
    labelFill: '#2B4A41',
    indexFill: '#5B7C71',
    bodyFill: '#22302B',
    mutedFill: '#5E726B',
    guideStroke: '#CAD7D1',
    guideDotFill: '#93AAA0',
    cutLineStroke: '#7A968B',
    watermarkFill: '#8CA097',
    titleFont: '"Times", Georgia, serif',
    titleFontKind: 'serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    bodyFontKind: 'sans',
    monoFont: '"Courier", monospace',
  },
  'modern-editorial': {
    pageFill: '#FDFCFB',
    headerAccentBar: '#7E2A33',
    headerDoubleRule: false,
    stripFill: '#F6F2EE',
    stripBorder: '#DDD5CE',
    gridBorder: '#1E232A',
    gridAxis: '#A7AEB8',
    medallionFill: '#FDFCFB',
    medallionStroke: '#1E232A',
    medallionInnerRule: '#7E2A33',
    medallionRadius: 0,
    medallionWordFill: '#1E232A',
    medallionKickerFill: '#7E2A33',
    medallionLineStroke: '#A7AEB8',
    titleFill: '#1E232A',
    subtitleFill: '#565D68',
    labelFill: '#7E2A33',
    indexFill: '#1E232A',
    bodyFill: '#232830',
    mutedFill: '#6B7280',
    guideStroke: '#E2DDD7',
    guideDotFill: '#B0A8A0',
    cutLineStroke: '#7E2A33',
    watermarkFill: '#9CA3AF',
    titleFont: '"Times", Georgia, serif',
    titleFontKind: 'serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    bodyFontKind: 'sans',
    monoFont: '"Courier", monospace',
  },
};

export interface FrayerCanvasProps {
  sheetTitle: string;
  sheetSubtitle: string;
  paper: PaperConfig;
  themeId: ThemeId;
  cardsPerPage: CardsPerPage;
  studyMode: StudyMode;
  guidedShowHints: boolean;
  writingGuide: WritingGuideStyle;
  showStudentHeader: boolean;
  showPhonicsStrip: boolean;
  showCutGuide: boolean;
  quadrantLabels: QuadrantTuple;
  words: VocabWordEntry[];
  hostTier?: HostTier;
  sheetWidthClass?: string;
  onRegisterSvg: (pageIndex: number, el: SVGSVGElement | null) => void;
}

interface WritingGuideRect {
  x: number;
  y: number;
  width: number;
  height: number;
  lineSpacing: number;
}

function renderWritingGuide(
  rect: WritingGuideRect,
  style: WritingGuideStyle,
  palette: ThemeVectorPalette,
  keyPrefix: string
) {
  if (style === 'blank' || rect.height < 14 || rect.width < 24) {
    return null;
  }

  if (style === 'ruled') {
    const lines: React.ReactNode[] = [];
    let currentY = rect.y + rect.lineSpacing;
    let idx = 0;
    while (currentY <= rect.y + rect.height - 2) {
      lines.push(
        <line
          key={`${keyPrefix}-rule-${idx}`}
          x1={rect.x}
          y1={currentY}
          x2={rect.x + rect.width}
          y2={currentY}
          stroke={palette.guideStroke}
          strokeWidth={0.65}
        />
      );
      currentY += rect.lineSpacing;
      idx += 1;
    }
    return <g>{lines}</g>;
  }

  // Dot grid
  const dotStep = 14;
  const dots: React.ReactNode[] = [];
  let row = 0;
  for (let y = rect.y + 8; y <= rect.y + rect.height - 4; y += dotStep) {
    let col = 0;
    for (let x = rect.x + 2; x <= rect.x + rect.width - 2; x += dotStep) {
      dots.push(
        <circle
          key={`${keyPrefix}-dot-${row}-${col}`}
          cx={x}
          cy={y}
          r={0.85}
          fill={palette.guideDotFill}
        />
      );
      col += 1;
    }
    row += 1;
  }
  return <g>{dots}</g>;
}

interface CardGeometry {
  x: number;
  y: number;
  width: number;
  height: number;
  compact: boolean;
  wordNumber: number;
}

export function FrayerCanvas({
  sheetTitle,
  sheetSubtitle,
  paper,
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
  hostTier = 'free',
  sheetWidthClass = 'sheet-fit-letter',
  onRegisterSvg,
}: FrayerCanvasProps) {
  const palette = THEME_PALETTES[themeId];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const showFreeWatermark = hostTier !== 'pro' && !activeTheme.isPro;

  const { widthPt, heightPt, marginPt } = paper;
  const innerX = marginPt;
  const innerY = marginPt;
  const innerW = widthPt - marginPt * 2;
  const innerH = heightPt - marginPt * 2;
  const centerX = widthPt / 2;

  const safeWords: VocabWordEntry[] =
    words.length > 0
      ? words
      : [
          {
            id: 'fallback-empty',
            word: '',
            partOfSpeech: '',
            phonics: '',
            etymology: '',
            quadrants: ['', '', '', ''],
          },
        ];

  const paddedWords: VocabWordEntry[] =
    studyMode === 'blank' && cardsPerPage === 2 && safeWords.length % 2 === 1
      ? [
          ...safeWords,
          {
            id: 'blank-pad-slot',
            word: '',
            partOfSpeech: '',
            phonics: '',
            etymology: '',
            quadrants: ['', '', '', ''],
          },
        ]
      : safeWords;

  const pageChunks: VocabWordEntry[][] = [];
  for (let i = 0; i < paddedWords.length; i += cardsPerPage) {
    pageChunks.push(paddedWords.slice(i, i + cardsPerPage));
  }
  const pageCount = pageChunks.length;

  const aspectClass =
    paper.id === 'a4' ? 'aspect-[595.28/841.89]' : 'aspect-[612/792]';

  const modeBadgeLabel =
    studyMode === 'filled'
      ? 'Reference Sheet'
      : studyMode === 'guided'
        ? 'Guided Self-Test'
        : 'Blank Worksheet';

  const renderFrayerCard = (
    entry: VocabWordEntry,
    geom: CardGeometry,
    cardKey: string
  ) => {
    const { x, y, width, height, compact } = geom;

    const showTargetWord = studyMode !== 'blank' && entry.word.trim().length > 0;
    const showPos = studyMode !== 'blank' && entry.partOfSpeech.trim().length > 0;
    const showStripText =
      studyMode === 'filled' || (studyMode === 'guided' && guidedShowHints);
    const showQuadrantText = studyMode === 'filled';

    const stripH = showPhonicsStrip ? (compact ? 42 : 62) : 0;
    const stripGap = showPhonicsStrip ? (compact ? 8 : 12) : 0;
    const gridY = y + stripH + stripGap;
    const gridH = height - stripH - stripGap;
    const gridMidX = x + width / 2;
    const gridMidY = gridY + gridH / 2;
    const quadW = width / 2;
    const quadH = gridH / 2;

    // Medallion geometry (cleanly centered on the 2x2 intersection)
    const medW = compact ? Math.min(168, width * 0.34) : Math.min(204, width * 0.38);
    const medH = compact ? 46 : 66;
    const medX = gridMidX - medW / 2;
    const medY = gridMidY - medH / 2;
    const medClearY = medH / 2 + (compact ? 6 : 10);

    // Phonics & Etymology Strip Layout
    const stripSplitX = x + width * 0.45;
    const stripPadX = compact ? 8 : 12;
    const leftStripW = stripSplitX - x - stripPadX * 2;
    const rightStripW = x + width - stripSplitX - stripPadX * 2;

    const phonicsLines =
      showStripText && entry.phonics.trim()
        ? wrapTextLines(
            entry.phonics,
            leftStripW,
            compact ? 7.8 : 9,
            compact ? 2 : 2,
            'mono',
            false
          )
        : [];

    const etymologyLines =
      showStripText && entry.etymology.trim()
        ? wrapTextLines(
            entry.etymology,
            rightStripW,
            compact ? 8 : 9.5,
            compact ? 2 : 2,
            palette.bodyFontKind,
            false
          )
        : [];

    // Medallion word sizing
    const rawWord = entry.word.trim();
    const wordFontSize = fitSingleLineFontSize(
      rawWord,
      medW - 20,
      compact ? 14 : 18.5,
      compact ? 9.5 : 11.5,
      palette.titleFontKind,
      true
    );
    const displayWord = clampSingleLine(
      rawWord,
      medW - 18,
      wordFontSize,
      palette.titleFontKind,
      true
    );

    const posText = clampSingleLine(
      entry.partOfSpeech.trim(),
      medW - 22,
      compact ? 7.2 : 8.2,
      palette.bodyFontKind,
      false
    );

    // Quadrant geometry (4 symmetrical, full-width non-colliding writing/reading zones)
    const padX = compact ? 10 : 14;
    const labelFontSize = compact ? 8.2 : 9.5;
    const bodyFontSize = compact ? 8.3 : 9.6;
    const lineHeight = compact ? 11.4 : 14;
    const guideLineSpacing = compact ? 15.5 : 21;

    const quadrantSpecs = [
      {
        indexLabel: '01',
        qx: x,
        zoneTop: gridY + (compact ? 7 : 10),
        zoneBottom: gridMidY - medClearY,
      },
      {
        indexLabel: '02',
        qx: gridMidX,
        zoneTop: gridY + (compact ? 7 : 10),
        zoneBottom: gridMidY - medClearY,
      },
      {
        indexLabel: '03',
        qx: x,
        zoneTop: gridMidY + medClearY,
        zoneBottom: gridY + gridH - (compact ? 7 : 10),
      },
      {
        indexLabel: '04',
        qx: gridMidX,
        zoneTop: gridMidY + medClearY,
        zoneBottom: gridY + gridH - (compact ? 7 : 10),
      },
    ] as const;

    return (
      <g key={cardKey}>
        {/* Dedicated Phonics & Etymology Strip */}
        {showPhonicsStrip ? (
          <g>
            {palette.stripFill ? (
              <rect
                x={x}
                y={y}
                width={width}
                height={stripH}
                rx={palette.medallionRadius > 0 ? 2 : 0}
                fill={palette.stripFill}
              />
            ) : null}
            <line
              x1={x}
              y1={y}
              x2={x + width}
              y2={y}
              stroke={palette.stripBorder}
              strokeWidth={0.75}
            />
            <line
              x1={x}
              y1={y + stripH}
              x2={x + width}
              y2={y + stripH}
              stroke={palette.stripBorder}
              strokeWidth={0.75}
            />
            <line
              x1={stripSplitX}
              y1={y + 6}
              x2={stripSplitX}
              y2={y + stripH - 6}
              stroke={palette.stripBorder}
              strokeWidth={0.6}
            />

            {/* Left Column: Syllables & Phonics */}
            <text
              x={x + stripPadX}
              y={y + (compact ? 12 : 15)}
              fill={palette.indexFill}
              fontFamily={palette.bodyFont}
              fontSize={compact ? 6.8 : 7.5}
              fontWeight={700}
              letterSpacing={0.6}
              dominantBaseline="alphabetic"
            >
              SYLLABLES &amp; PHONICS
            </text>
            {phonicsLines.length > 0 ? (
              phonicsLines.map((line, lineIdx) => (
                <text
                  key={`${cardKey}-ph-${lineIdx}`}
                  x={x + stripPadX}
                  y={y + (compact ? 24 : 31) + lineIdx * (compact ? 10.5 : 13)}
                  fill={palette.bodyFill}
                  fontFamily={palette.monoFont}
                  fontSize={compact ? 7.8 : 9}
                  fontWeight={400}
                  dominantBaseline="alphabetic"
                >
                  {line}
                </text>
              ))
            ) : (
              <line
                x1={x + stripPadX}
                y1={y + stripH - (compact ? 11 : 16)}
                x2={stripSplitX - stripPadX}
                y2={y + stripH - (compact ? 11 : 16)}
                stroke={palette.guideStroke}
                strokeWidth={0.75}
              />
            )}

            {/* Right Column: Etymology & Root Logic */}
            <text
              x={stripSplitX + stripPadX}
              y={y + (compact ? 12 : 15)}
              fill={palette.indexFill}
              fontFamily={palette.bodyFont}
              fontSize={compact ? 6.8 : 7.5}
              fontWeight={700}
              letterSpacing={0.6}
              dominantBaseline="alphabetic"
            >
              ETYMOLOGY &amp; ROOT LOGIC
            </text>
            {etymologyLines.length > 0 ? (
              etymologyLines.map((line, lineIdx) => (
                <text
                  key={`${cardKey}-et-${lineIdx}`}
                  x={stripSplitX + stripPadX}
                  y={y + (compact ? 24 : 31) + lineIdx * (compact ? 10.5 : 13)}
                  fill={palette.bodyFill}
                  fontFamily={palette.bodyFont}
                  fontSize={compact ? 8 : 9.5}
                  fontWeight={400}
                  dominantBaseline="alphabetic"
                >
                  {line}
                </text>
              ))
            ) : (
              <line
                x1={stripSplitX + stripPadX}
                y1={y + stripH - (compact ? 11 : 16)}
                x2={x + width - stripPadX}
                y2={y + stripH - (compact ? 11 : 16)}
                stroke={palette.guideStroke}
                strokeWidth={0.75}
              />
            )}
          </g>
        ) : null}

        {/* Outer Frayer 2x2 Frame */}
        <rect
          x={x}
          y={gridY}
          width={width}
          height={gridH}
          rx={palette.medallionRadius > 2 ? 3 : 0}
          fill="none"
          stroke={palette.gridBorder}
          strokeWidth={1}
        />

        {/* Center Cross Axes */}
        <line
          x1={gridMidX}
          y1={gridY}
          x2={gridMidX}
          y2={gridY + gridH}
          stroke={palette.gridAxis}
          strokeWidth={0.8}
        />
        <line
          x1={x}
          y1={gridMidY}
          x2={x + width}
          y2={gridMidY}
          stroke={palette.gridAxis}
          strokeWidth={0.8}
        />

        {/* Four Symmetrical Quadrants */}
        {quadrantSpecs.map((spec, qIdx) => {
          const contentX = spec.qx + padX;
          const contentW = quadW - padX * 2;
          const labelY = spec.zoneTop + (compact ? 9 : 12);
          const rawLabel = (quadrantLabels[qIdx] || `Section ${qIdx + 1}`).trim();
          const fittedLabel = clampSingleLine(
            rawLabel,
            contentW - 22,
            labelFontSize,
            palette.titleFontKind,
            true
          );

          const bodyStartY = labelY + (compact ? 6 : 8);
          const bodyAvailH = Math.max(0, spec.zoneBottom - bodyStartY);
          const maxBodyLines = Math.max(0, Math.floor(bodyAvailH / lineHeight));

          const rawQuadContent = entry.quadrants[qIdx] ?? '';
          const wrappedLines =
            showQuadrantText && rawQuadContent.trim()
              ? wrapTextLines(
                  rawQuadContent,
                  contentW,
                  bodyFontSize,
                  maxBodyLines,
                  palette.bodyFontKind,
                  false
                )
              : [];

          return (
            <g key={`${cardKey}-q-${qIdx}`}>
              {/* Quadrant Number & Custom Title */}
              <text
                x={contentX}
                y={labelY}
                fill={palette.indexFill}
                fontFamily={palette.monoFont}
                fontSize={compact ? 7.2 : 8}
                fontWeight={700}
                dominantBaseline="alphabetic"
              >
                {spec.indexLabel}
              </text>
              <text
                x={contentX + 16}
                y={labelY}
                fill={palette.labelFill}
                fontFamily={palette.titleFont}
                fontSize={labelFontSize}
                fontWeight={700}
                dominantBaseline="alphabetic"
              >
                {fittedLabel}
              </text>

              {/* Subtle short rule under quadrant heading */}
              <line
                x1={contentX}
                y1={labelY + (compact ? 4 : 5)}
                x2={contentX + Math.min(contentW, 44)}
                y2={labelY + (compact ? 4 : 5)}
                stroke={palette.indexFill}
                strokeWidth={0.65}
              />

              {/* Quadrant Body or Writable Lines / Dot Grid */}
              {wrappedLines.length > 0
                ? wrappedLines.map((line, lIdx) => (
                    <text
                      key={`${cardKey}-q-${qIdx}-l-${lIdx}`}
                      x={contentX}
                      y={bodyStartY + (compact ? 9 : 11) + lIdx * lineHeight}
                      fill={palette.bodyFill}
                      fontFamily={palette.bodyFont}
                      fontSize={bodyFontSize}
                      fontWeight={400}
                      dominantBaseline="alphabetic"
                    >
                      {line}
                    </text>
                  ))
                : renderWritingGuide(
                    {
                      x: contentX,
                      y: bodyStartY + (compact ? 1 : 3),
                      width: contentW,
                      height: Math.max(0, spec.zoneBottom - (bodyStartY + 3)),
                      lineSpacing: guideLineSpacing,
                    },
                    writingGuide,
                    palette,
                    `${cardKey}-q-${qIdx}`
                  )}
            </g>
          );
        })}

        {/* Centered Frayer Target Word Medallion */}
        <g>
          <rect
            x={medX}
            y={medY}
            width={medW}
            height={medH}
            rx={palette.medallionRadius}
            fill={palette.medallionFill}
            stroke={palette.medallionStroke}
            strokeWidth={1.25}
          />

          {palette.medallionInnerRule ? (
            <rect
              x={medX + 3.5}
              y={medY + 3.5}
              width={medW - 7}
              height={medH - 7}
              rx={Math.max(0, palette.medallionRadius - 1)}
              fill="none"
              stroke={palette.medallionInnerRule}
              strokeWidth={0.6}
            />
          ) : null}

          {showTargetWord ? (
            <>
              <text
                x={gridMidX}
                y={medY + (compact ? 14 : 19)}
                fill={palette.medallionKickerFill}
                fontFamily={palette.bodyFont}
                fontSize={compact ? 6.5 : 7.5}
                fontWeight={700}
                letterSpacing={0.9}
                textAnchor="middle"
                dominantBaseline="alphabetic"
              >
                {showPos ? posText.toUpperCase() : 'TARGET WORD'}
              </text>
              <text
                x={gridMidX}
                y={medY + (compact ? 33 : 45)}
                fill={palette.medallionWordFill}
                fontFamily={palette.titleFont}
                fontSize={wordFontSize}
                fontWeight={700}
                textAnchor="middle"
                dominantBaseline="alphabetic"
              >
                {displayWord}
              </text>
            </>
          ) : (
            <>
              <text
                x={gridMidX}
                y={medY + (compact ? 14 : 19)}
                fill={palette.medallionKickerFill}
                fontFamily={palette.bodyFont}
                fontSize={compact ? 6.5 : 7.5}
                fontWeight={700}
                letterSpacing={0.9}
                textAnchor="middle"
                dominantBaseline="alphabetic"
              >
                TARGET WORD
              </text>
              <line
                x1={medX + 18}
                y1={medY + medH - (compact ? 12 : 18)}
                x2={medX + medW - 18}
                y2={medY + medH - (compact ? 12 : 18)}
                stroke={palette.medallionLineStroke}
                strokeWidth={0.85}
              />
            </>
          )}
        </g>

        {/* Subtle Word Index Tag when multiple words exist */}
        {studyMode !== 'blank' && safeWords.length > 1 ? (
          <text
            x={x + width}
            y={y - (compact ? 3.5 : 5)}
            fill={palette.mutedFill}
            fontFamily={palette.monoFont}
            fontSize={7.2}
            textAnchor="end"
            dominantBaseline="alphabetic"
          >
            {`Word ${geom.wordNumber} of ${safeWords.length}`}
          </text>
        ) : null}
      </g>
    );
  };

  return (
    <>
      {pageChunks.map((pageWords, pageIndex) => {
        const pageNumber = pageIndex + 1;
        const isFirstPage = pageNumber === 1;
        const headerH = isFirstPage ? (showStudentHeader ? 62 : 48) : 30;
        const footerH = 22;
        const bodyTop = innerY + headerH + 14;
        const bodyBottom = innerY + innerH - footerH;
        const bodyH = bodyBottom - bodyTop;
        const footerY = innerY + innerH - 4;

        const titleMaxW = isFirstPage && showStudentHeader ? innerW * 0.56 : innerW;
        const displayTitle = clampSingleLine(
          sheetTitle.trim() || 'Academic Vocabulary Frayer Worksheet',
          titleMaxW,
          isFirstPage ? 15 : 11,
          palette.titleFontKind,
          true
        );
        const displaySubtitle = clampSingleLine(
          sheetSubtitle.trim(),
          titleMaxW,
          8.8,
          palette.bodyFontKind,
          false
        );

        const cardGap = 24;
        const cardH = cardsPerPage === 1 ? bodyH : (bodyH - cardGap) / 2;

        return (
          <div
            key={`${paper.id}-${pageNumber}-${cardsPerPage}`}
            className={`print-sheet-frame mx-auto shrink-0 overflow-hidden ${aspectClass} ${sheetWidthClass} bg-white shadow-[0_12px_32px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/8`}
          >
            <svg
              ref={(el) => onRegisterSvg(pageIndex, el)}
              xmlns="http://www.w3.org/2000/svg"
              width={widthPt}
              height={heightPt}
              viewBox={`0 0 ${widthPt} ${heightPt}`}
              preserveAspectRatio="xMidYMid meet"
              className="w-full h-auto block"
              role="img"
              aria-label={`${displayTitle} - Page ${pageNumber} of ${pageCount}`}
            >
              {/* Full-bleed flat sheet background */}
              <rect x={0} y={0} width={widthPt} height={heightPt} fill={palette.pageFill} />

              {/* Optional top editorial accent stripe */}
              {palette.headerAccentBar ? (
                <rect
                  x={innerX}
                  y={innerY}
                  width={innerW}
                  height={2.5}
                  fill={palette.headerAccentBar}
                />
              ) : null}

              {/* Page Header */}
              {isFirstPage ? (
                <g>
                  <text
                    x={innerX}
                    y={innerY + (palette.headerAccentBar ? 21 : 17)}
                    fill={palette.titleFill}
                    fontFamily={palette.titleFont}
                    fontSize={15}
                    fontWeight={700}
                    dominantBaseline="alphabetic"
                  >
                    {displayTitle}
                  </text>

                  {displaySubtitle ? (
                    <text
                      x={innerX}
                      y={innerY + (palette.headerAccentBar ? 36 : 32)}
                      fill={palette.subtitleFill}
                      fontFamily={palette.bodyFont}
                      fontSize={8.8}
                      fontWeight={400}
                      dominantBaseline="alphabetic"
                    >
                      {displaySubtitle}
                    </text>
                  ) : null}

                  {/* Optional Student Name / Date Lines */}
                  {showStudentHeader ? (
                    <g>
                      <text
                        x={innerX + innerW - 210}
                        y={innerY + (palette.headerAccentBar ? 20 : 16)}
                        fill={palette.mutedFill}
                        fontFamily={palette.bodyFont}
                        fontSize={8.2}
                        fontWeight={600}
                        dominantBaseline="alphabetic"
                      >
                        Name:
                      </text>
                      <line
                        x1={innerX + innerW - 180}
                        y1={innerY + (palette.headerAccentBar ? 21 : 17)}
                        x2={innerX + innerW}
                        y2={innerY + (palette.headerAccentBar ? 21 : 17)}
                        stroke={palette.stripBorder}
                        strokeWidth={0.7}
                      />

                      <text
                        x={innerX + innerW - 210}
                        y={innerY + (palette.headerAccentBar ? 38 : 34)}
                        fill={palette.mutedFill}
                        fontFamily={palette.bodyFont}
                        fontSize={8.2}
                        fontWeight={600}
                        dominantBaseline="alphabetic"
                      >
                        Date:
                      </text>
                      <line
                        x1={innerX + innerW - 180}
                        y1={innerY + (palette.headerAccentBar ? 39 : 35)}
                        x2={innerX + innerW - 92}
                        y2={innerY + (palette.headerAccentBar ? 39 : 35)}
                        stroke={palette.stripBorder}
                        strokeWidth={0.7}
                      />

                      <text
                        x={innerX + innerW}
                        y={innerY + (palette.headerAccentBar ? 38 : 34)}
                        fill={palette.indexFill}
                        fontFamily={palette.monoFont}
                        fontSize={7.5}
                        textAnchor="end"
                        dominantBaseline="alphabetic"
                      >
                        {modeBadgeLabel}
                      </text>
                    </g>
                  ) : (
                    <text
                      x={innerX + innerW}
                      y={innerY + (palette.headerAccentBar ? 20 : 16)}
                      fill={palette.indexFill}
                      fontFamily={palette.monoFont}
                      fontSize={7.8}
                      textAnchor="end"
                      dominantBaseline="alphabetic"
                    >
                      {modeBadgeLabel}
                    </text>
                  )}

                  {/* Header Bottom Rule */}
                  <line
                    x1={innerX}
                    y1={innerY + headerH - 4}
                    x2={innerX + innerW}
                    y2={innerY + headerH - 4}
                    stroke={palette.gridBorder}
                    strokeWidth={palette.headerDoubleRule ? 1.1 : 0.85}
                  />
                  {palette.headerDoubleRule ? (
                    <line
                      x1={innerX}
                      y1={innerY + headerH - 1}
                      x2={innerX + innerW}
                      y2={innerY + headerH - 1}
                      stroke={palette.indexFill}
                      strokeWidth={0.65}
                    />
                  ) : null}
                </g>
              ) : (
                <g>
                  <text
                    x={innerX}
                    y={innerY + (palette.headerAccentBar ? 17 : 14)}
                    fill={palette.titleFill}
                    fontFamily={palette.titleFont}
                    fontSize={11}
                    fontWeight={700}
                    dominantBaseline="alphabetic"
                  >
                    {displayTitle}
                  </text>
                  <text
                    x={innerX + innerW}
                    y={innerY + (palette.headerAccentBar ? 17 : 14)}
                    fill={palette.mutedFill}
                    fontFamily={palette.monoFont}
                    fontSize={7.6}
                    textAnchor="end"
                    dominantBaseline="alphabetic"
                  >
                    {modeBadgeLabel}
                  </text>
                  <line
                    x1={innerX}
                    y1={innerY + headerH - 4}
                    x2={innerX + innerW}
                    y2={innerY + headerH - 4}
                    stroke={palette.gridAxis}
                    strokeWidth={0.75}
                  />
                </g>
              )}

              {/* Frayer Vocabulary Cards (1 per page or 2 per page) */}
              {pageWords.map((wordEntry, slotIndex) => {
                const cardY = bodyTop + slotIndex * (cardH + cardGap);
                const globalWordNumber = pageIndex * cardsPerPage + slotIndex + 1;
                return renderFrayerCard(
                  wordEntry,
                  {
                    x: innerX,
                    y: cardY,
                    width: innerW,
                    height: cardH,
                    compact: cardsPerPage === 2,
                    wordNumber: globalWordNumber,
                  },
                  `${paper.id}-p${pageNumber}-c${slotIndex}-${wordEntry.id}`
                );
              })}

              {/* Subtle Dashed Cut/Fold Guide between 2-up cards (strictly inside 36pt safe margin) */}
              {cardsPerPage === 2 && showCutGuide ? (
                <g>
                  <line
                    x1={innerX}
                    y1={bodyTop + cardH + cardGap / 2}
                    x2={innerX + 6}
                    y2={bodyTop + cardH + cardGap / 2}
                    stroke={palette.cutLineStroke}
                    strokeWidth={0.85}
                  />
                  <line
                    x1={innerX + 10}
                    y1={bodyTop + cardH + cardGap / 2}
                    x2={innerX + innerW - 10}
                    y2={bodyTop + cardH + cardGap / 2}
                    stroke={palette.cutLineStroke}
                    strokeWidth={0.7}
                    strokeDasharray="4 4"
                  />
                  <line
                    x1={innerX + innerW - 6}
                    y1={bodyTop + cardH + cardGap / 2}
                    x2={innerX + innerW}
                    y2={bodyTop + cardH + cardGap / 2}
                    stroke={palette.cutLineStroke}
                    strokeWidth={0.85}
                  />
                </g>
              ) : null}

              {/* Footer Metadata & Conditional Free Watermark */}
              <text
                x={innerX}
                y={footerY}
                fill={palette.mutedFill}
                fontFamily={palette.monoFont}
                fontSize={7.6}
                dominantBaseline="alphabetic"
              >
                {`${paper.shortLabel} · ${cardsPerPage === 1 ? '1 Word/Page' : '2 Words/Page'}`}
              </text>

              {showFreeWatermark ? (
                <text
                  x={centerX}
                  y={footerY}
                  fill={palette.watermarkFill}
                  fontFamily={palette.bodyFont}
                  fontSize={7.6}
                  fontWeight={400}
                  letterSpacing={0.4}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  PrintReadyTool.com
                </text>
              ) : null}

              <text
                x={innerX + innerW}
                y={footerY}
                fill={palette.titleFill}
                fontFamily={palette.monoFont}
                fontSize={7.6}
                fontWeight={700}
                textAnchor="end"
                dominantBaseline="alphabetic"
              >
                {`Page ${pageNumber} of ${pageCount}`}
              </text>
            </svg>
          </div>
        );
      })}
    </>
  );
}
