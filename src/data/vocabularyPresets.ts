import type {
  FrayerFormState,
  QuadrantPresetId,
  QuadrantTuple,
  ThemeOption,
  VocabWordEntry,
} from '../types/print';

export const TOOL_TITLE = 'Frayer Model Vocabulary Maker';
export const TOOL_SUBTITLE = 'Etymology, phonics & academic study sheets';
export const TOOL_SLUG = 'frayer-model-vocabulary-maker';
export const MAX_WORDS = 12;

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'ink-saver',
    name: 'Ink Saver',
    description: 'Crisp black & white academic layout for low-ink printing',
    isPro: false,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#111111]', 'bg-[#64748B]'],
  },
  {
    id: 'oxford-serif',
    name: 'Oxford Serif',
    description: 'Deep navy monograph rules with antique brass & classic serif',
    isPro: true,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#1B365D]', 'bg-[#9A7B4F]'],
  },
  {
    id: 'scholarly-sage',
    name: 'Scholarly Sage',
    description: 'Soft library parchment with botanical sage & serif headings',
    isPro: true,
    swatchClasses: ['bg-[#F6F8F5]', 'bg-[#2B4A41]', 'bg-[#8FA79E]'],
  },
  {
    id: 'modern-editorial',
    name: 'Modern Editorial',
    description: 'Warm alabaster journal style with charcoal & oxblood accents',
    isPro: true,
    swatchClasses: ['bg-[#FDFCFB]', 'bg-[#1E232A]', 'bg-[#7E2A33]'],
  },
];

export interface QuadrantPresetDefinition {
  id: Exclude<QuadrantPresetId, 'custom'>;
  name: string;
  shortLabel: string;
  labels: QuadrantTuple;
}

export const QUADRANT_PRESETS: QuadrantPresetDefinition[] = [
  {
    id: 'etymology-context',
    name: 'Etymology & Context',
    shortLabel: 'Etymology',
    labels: [
      'Core Definition & Nuance',
      'Word Roots & Morphology',
      'Academic Context & Collocations',
      'Antonyms & Near-Synonyms',
    ],
  },
  {
    id: 'classic-frayer',
    name: 'Classic Frayer Model',
    shortLabel: 'Classic',
    labels: [
      'Definition',
      'Essential Characteristics',
      'Examples',
      'Non-Examples',
    ],
  },
  {
    id: 'phonics-structure',
    name: 'Phonics & Word Structure',
    shortLabel: 'Phonics',
    labels: [
      'Syllable & Sound Patterns',
      'Morphemes & Cognates',
      'Contextual Usage',
      'Common Confusions',
    ],
  },
  {
    id: 'exam-recall',
    name: 'Exam Prep & Recall',
    shortLabel: 'Exam Prep',
    labels: [
      'Precise Meaning',
      'Root Logic & Memory Hook',
      'Sentence Application',
      'Trap Meanings & Contrasts',
    ],
  },
];

export interface VocabularyPackPreset {
  id: string;
  name: string;
  description: string;
  sheetTitle: string;
  sheetSubtitle: string;
  quadrantPreset: Exclude<QuadrantPresetId, 'custom'>;
  studyMode: 'filled' | 'guided' | 'blank';
  words: VocabWordEntry[];
}

export const VOCABULARY_PACKS: VocabularyPackPreset[] = [
  {
    id: 'gre-academic',
    name: 'GRE Academic Pack',
    description: '2 high-frequency GRE words with roots & nuance',
    sheetTitle: 'GRE Academic Vocabulary Study',
    sheetSubtitle: 'Unit 01 · Greek & Latin Roots, Phonics & Contextual Nuance',
    quadrantPreset: 'etymology-context',
    studyMode: 'filled',
    words: [
      {
        id: 'word-ephemeral',
        word: 'ephemeral',
        partOfSpeech: 'adjective',
        phonics: 'e·PHEM·er·al  /ɪˈfem.ər.əl/  (ph = /f/, 2nd stress)',
        etymology: 'Greek epi- (upon) + hēmera (day) + -al → lasting only a day',
        quadrants: [
          'Lasting for a very short time; fleeting or transitory.\nOften used for trends, moods, artistic moments, or seasonal phenomena.',
          '• epi- = on, upon, over\n• hēmera = day (compare: ephemeris, daily almanac)\n• -al = adjective suffix ("pertaining to")',
          '• "Online outrage often proves ephemeral once headlines shift."\n• Collocations: ephemeral beauty, ephemeral popularity, ephemeral nature',
          '• Antonyms: enduring, perennial, permanent, immutable\n• Near-synonym contrast: transient (brief stay) vs. ephemeral (fragile, fading quickly)',
        ],
      },
      {
        id: 'word-ubiquitous',
        word: 'ubiquitous',
        partOfSpeech: 'adjective',
        phonics: 'u·BIQ·ui·tous  /juːˈbɪk.wɪ.təs/  (qu = /kw/, 2nd stress)',
        etymology: 'Latin ubīque (everywhere) + -ous (full of) → seeming to be everywhere',
        quadrants: [
          'Present, appearing, or found everywhere at the same time.\nFrequently describes widespread technology, cultural norms, or urban features.',
          '• ubi = where (Latin interrogative/relative)\n• -que = generalizing suffix ("-ever")\n• -ous = characterized by (noun form: ubiquity)',
          '• "Contactless payment terminals have become ubiquitous across transit hubs."\n• Collocations: ubiquitous presence, ubiquitous smartphones, become ubiquitous',
          '• Antonyms: rare, scarce, sporadic, localized\n• Near-synonym contrast: omnipresent (often literary/divine) vs. ubiquitous (everyday prevalence)',
        ],
      },
    ],
  },
  {
    id: 'sat-rhetoric',
    name: 'SAT & AP Rhetoric',
    description: '4 analytical verbs & adjectives (ideal for 2/page)',
    sheetTitle: 'SAT & AP Rhetorical Analysis',
    sheetSubtitle: 'Precision Verbs & Tone Words · Word Structure & Contrast',
    quadrantPreset: 'exam-recall',
    studyMode: 'filled',
    words: [
      {
        id: 'word-obfuscate',
        word: 'obfuscate',
        partOfSpeech: 'verb',
        phonics: 'OB·fus·cate  /ˈɑːb.fʌs.keɪt/  (1st stress, long a)',
        etymology: 'Latin ob- (over) + fuscus (dark) + -ate → to darken or make unclear',
        quadrants: [
          'To render obscure, unclear, or unintelligible—especially deliberately to hide a flaw or evade scrutiny.',
          '• ob- = completely, over\n• fuscus = dark, dusky (cognate: dusk, fuscous)\n• Hook: throwing a dark blanket over simple facts',
          '• "Dense legal jargon served only to obfuscate the policy\'s hidden fees."\n• Commonly paired with: issues, facts, intent, the debate',
          '• Antonyms: clarify, elucidate, illuminate\n• Trap contrast: not merely "confuse by accident"; implies clouding clarity',
        ],
      },
      {
        id: 'word-laconic',
        word: 'laconic',
        partOfSpeech: 'adjective',
        phonics: 'la·CON·ic  /ləˈkɑː.nɪk/  (2nd stress, hard c)',
        etymology: 'Greek Lakōnikos (of Laconia / Sparta) → brief, blunt Spartan speech',
        quadrants: [
          'Using very few words; concise to the point of seeming terse, dry, or enigmatic.',
          '• Named after Laconia, the region of ancient Sparta famed for brief replies.\n• Hook: "If." — Sparta\'s one-word answer to Philip of Macedon',
          '• "Her laconic marginal note—\'Evidence?\'—prompted a full chapter revision."\n• Paired with: reply, style, wit, demeanor',
          '• Antonyms: verbose, loquacious, garrulous, prolix\n• Trap contrast: succinct is purely efficient; laconic feels cool or clipped',
        ],
      },
      {
        id: 'word-corroborate',
        word: 'corroborate',
        partOfSpeech: 'verb',
        phonics: 'cor·ROB·o·rate  /kəˈrɑː.bə.reɪt/  (2nd stress)',
        etymology: 'Latin com- (together) + robur (oak, strength) + -ate → strengthen with proof',
        quadrants: [
          'To confirm or give independent support to a statement, theory, or finding.',
          '• cor- (from com-) = thoroughly, together\n• robur = strength, oak (cognate: robust)\n• Hook: adding oak beams to reinforce a claim',
          '• "Ice-core samples corroborate the archival accounts of a sudden freeze."\n• Paired with: testimony, hypothesis, independent evidence',
          '• Antonyms: refute, contradict, undermine, debunk\n• Trap contrast: do not confuse with collaborate (work together)',
        ],
      },
      {
        id: 'word-ambivalent',
        word: 'ambivalent',
        partOfSpeech: 'adjective',
        phonics: 'am·BIV·a·lent  /æmˈbɪv.ə.lənt/  (2nd stress)',
        etymology: 'Latin ambi- (both) + valēre (be strong) → pulled strongly both ways',
        quadrants: [
          'Having mixed feelings or contradictory ideas about someone or something at the same time.',
          '• ambi- = both sides (cognate: ambidextrous, ambiguous)\n• val- = strength, worth (cognate: valid, valor)\n• Hook: two equally strong forces pulling opposite ways',
          '• "Residents remained ambivalent about the rail line—welcoming jobs yet fearing noise."\n• Paired with: attitude, response, feelings toward',
          '• Antonyms: resolute, decisive, unequivocal\n• Trap contrast: NOT indifferent or apathetic—ambivalent means caring both ways',
        ],
      },
    ],
  },
  {
    id: 'roots-phonics',
    name: 'Latin & Greek Roots',
    description: '2 root-family deep dives focusing on decoding patterns',
    sheetTitle: 'Morpheme & Phonics Decoder',
    sheetSubtitle: 'Decoding Multisyllabic Academic Words Through Sound & Root Families',
    quadrantPreset: 'phonics-structure',
    studyMode: 'filled',
    words: [
      {
        id: 'word-perspicacious',
        word: 'perspicacious',
        partOfSpeech: 'adjective',
        phonics: 'per·spi·CA·cious  /ˌpɜːr.spɪˈkeɪ.ʃəs/  (-cious = /ʃəs/)',
        etymology: 'Latin per- (through) + specere (to look) + -acious (inclined to)',
        quadrants: [
          '• 4 syllables; primary stress falls directly before -cious (-CA-).\n• Suffix -cious / -tious always signals /ʃəs/ (like voracious, sagacious).\n• Vowel reduction: per- and -spi- stay short and unstressed.',
          '• per- = thoroughly, through\n• spec / spic = look, see (inspect, perspective, conspicuous)\n• Cognate family: perspicacity (noun), perspicuous (clear)',
          '• "A perspicacious editor spotted the logical gap in the third paragraph."\n• Refers to people, remarks, or insights showing keen perception.',
          '• Common confusion: perspicacious (sharp-minded observer) vs. perspicuous (clearly expressed text).\n• Antonyms: obtuse, shortsighted, unobservant',
        ],
      },
      {
        id: 'word-benevolent',
        word: 'benevolent',
        partOfSpeech: 'adjective',
        phonics: 'be·NEV·o·lent  /bəˈnev.ə.lənt/  (2nd stress, schwa in 1st & 3rd)',
        etymology: 'Latin bene (well) + volēns (wishing) → wishing others well',
        quadrants: [
          '• 4 syllables; stress shifts to the second syllable (-NEV-).\n• Unstressed vowels reduce to schwa /ə/: be- and -o-.\n• Suffix -ent signals an adjective (noun counterpart: benevolence).',
          '• bene- = good, well (benefit, benign, benediction)\n• vol- = wish, will (voluntary, volition, malevolent)\n• Contrast prefix: mal- (bad) → malevolent (wishing harm)',
          '• "The foundation\'s benevolent endowment funded rural libraries for decades."\n• Collocations: benevolent leadership, benevolent intent, benevolent mentor',
          '• Common confusion: benevolent (kindly motivated) vs. beneficial (producing a good result).\n• Antonyms: malevolent, malicious, callous',
        ],
      },
    ],
  },
  {
    id: 'blank-practice',
    name: 'Blank Practice Sheet',
    description: 'Clean writable Frayer worksheet for classroom or self-study',
    sheetTitle: 'Academic Vocabulary Frayer Worksheet',
    sheetSubtitle: 'Decode syllables, trace root logic, and map contextual contrasts',
    quadrantPreset: 'etymology-context',
    studyMode: 'blank',
    words: [
      {
        id: 'word-blank-1',
        word: '',
        partOfSpeech: '',
        phonics: '',
        etymology: '',
        quadrants: ['', '', '', ''],
      },
    ],
  },
];

export function createEmptyWordEntry(index: number): VocabWordEntry {
  return {
    id: `word-${Date.now()}-${index}`,
    word: '',
    partOfSpeech: '',
    phonics: '',
    etymology: '',
    quadrants: ['', '', '', ''],
  };
}

export const DEFAULT_FORM_STATE: FrayerFormState = {
  sheetTitle: VOCABULARY_PACKS[0].sheetTitle,
  sheetSubtitle: VOCABULARY_PACKS[0].sheetSubtitle,
  paperSize: 'letter',
  themeId: 'ink-saver',
  cardsPerPage: 1,
  studyMode: 'filled',
  guidedShowHints: true,
  writingGuide: 'ruled',
  showStudentHeader: true,
  showPhonicsStrip: true,
  showCutGuide: true,
  quadrantPreset: 'etymology-context',
  quadrantLabels: [...QUADRANT_PRESETS[0].labels] as QuadrantTuple,
  words: VOCABULARY_PACKS[0].words.map((entry) => ({
    ...entry,
    quadrants: [...entry.quadrants] as QuadrantTuple,
  })),
};
