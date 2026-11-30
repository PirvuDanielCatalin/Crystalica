// src/lib/games/quiz-generator.ts
import type { CrystalData } from './types';

export const QUIZ_DIFFICULTIES = { easy: 10, medium: 15, hard: 20 } as const;
export type QuizDifficulty = keyof typeof QUIZ_DIFFICULTIES;

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  crystalSlug: string;
  type: 'formula' | 'hardness' | 'color' | 'chakra' | 'zodiac' | 'property' | 'rarity' | 'origin';
}

/**
 * The content collection is written in Romanian, but older entries and the
 * fallback lists used to add a few English labels. Labels are translated here
 * so a question can never offer both "Creativitate" and "Creativity".
 */
const LABEL_TRANSLATIONS: Record<string, string> = {
  root: 'Rădăcină',
  sacral: 'Sacrală',
  'solar plexus': 'Plex Solar',
  heart: 'Inimă',
  throat: 'Gât',
  'third eye': 'Al Treilea Ochi',
  crown: 'Coroană',
  all: 'Toate',

  aries: 'Berbec',
  taurus: 'Taur',
  gemini: 'Gemeni',
  cancer: 'Rac',
  leo: 'Leu',
  virgo: 'Fecioară',
  libra: 'Balanță',
  scorpio: 'Scorpion',
  sagittarius: 'Săgetător',
  capricorn: 'Capricorn',
  aquarius: 'Vărsător',
  pisces: 'Pești',

  calm: 'Calm',
  energy: 'Energie',
  protection: 'Protecție',
  love: 'Iubire',
  healing: 'Vindecare',
  abundance: 'Abundență',
  clarity: 'Claritate',
  intuition: 'Intuiție',
  strength: 'Putere',
  balance: 'Echilibru',
  harmony: 'Armonie',
  creativity: 'Creativitate',
  passion: 'Pasiune',
  wisdom: 'Înțelepciune',
  joy: 'Bucurie',
  grounding: 'Ancorare',
  vitality: 'Vitalitate',
  focus: 'Concentrare',
  confidence: 'Încredere',
  transformation: 'Transformare',
  prosperity: 'Prosperitate',
  peace: 'Pace',
  courage: 'Curaj',
  patience: 'Răbdare',
  compassion: 'Compasiune',
  communication: 'Comunicare',
  amplify: 'Amplificare',
  'stress relief': 'Eliberare de stres',

  common: 'Comun',
  uncommon: 'Neobișnuit',
  rare: 'Rar',
  'very rare': 'Foarte rar',
  legendary: 'Legendar',
  moderate: 'Moderat',

  brazil: 'Brazilia',
  usa: 'SUA',
  'united states': 'SUA',
  india: 'India',
  madagascar: 'Madagascar',
  russia: 'Rusia',
  china: 'China',
  australia: 'Australia',
  africa: 'Africa',
  'south africa': 'Africa de Sud',
  mexico: 'Mexic',
  peru: 'Peru',
  pakistan: 'Pakistan',
  afghanistan: 'Afganistan',
  germany: 'Germania',
  france: 'Franța',
  italy: 'Italia',
  spain: 'Spania',
  canada: 'Canada',
  norway: 'Norvegia',
  switzerland: 'Elveția',
  austria: 'Austria',
  japan: 'Japonia',
  myanmar: 'Myanmar',
  thailand: 'Thailanda',
  worldwide: 'Întreaga lume',
  colombia: 'Columbia',
  zambia: 'Zambia',
  namibia: 'Namibia',
  tanzania: 'Tanzania',
  'sri lanka': 'Sri Lanka',
  'new zealand': 'Noua Zeelandă',

  purple: 'Violet',
  red: 'Roșu',
  green: 'Verde',
  blue: 'Albastru',
  yellow: 'Galben',
  white: 'Alb',
  black: 'Negru',
  clear: 'Incolor',
  colourless: 'Incolor',
  colorless: 'Incolor',
  pink: 'Roz',
  orange: 'Portocaliu',
  brown: 'Maro',
  gray: 'Gri',
  grey: 'Gri',
  gold: 'Auriu',
  silver: 'Argintiu',
  multicolor: 'Multicolor',
};

const FALLBACKS = {
  chakra: [
    'Chakra Rădăcinii',
    'Chakra Sacrală',
    'Chakra Plexului Solar',
    'Chakra Inimii',
    'Chakra Gâtului',
    'Chakra Celului de-al Treilea Ochi',
    'Chakra Coroanei',
    'Toate chakrele',
  ],
  zodiac: [
    'Berbec',
    'Taur',
    'Gemeni',
    'Rac',
    'Leu',
    'Fecioară',
    'Balanță',
    'Scorpion',
    'Săgetător',
    'Capricorn',
    'Vărsător',
    'Pești',
    'Toate zodiile',
  ],
  property: [
    'Calm',
    'Energie',
    'Protecție',
    'Iubire',
    'Vindecare',
    'Abundență',
    'Claritate',
    'Intuiție',
    'Echilibru',
    'Armonie',
    'Creativitate',
    'Înțelepciune',
    'Bucurie',
    'Ancorare',
    'Vitalitate',
    'Concentrare',
    'Curaj',
    'Răbdare',
    'Compasiune',
    'Comunicare',
  ],
  rarity: ['Comun', 'Moderat', 'Rar', 'Foarte rar', 'Legendar'],
  origin: [
    'Brazilia',
    'SUA',
    'India',
    'Madagascar',
    'Rusia',
    'China',
    'Australia',
    'Africa de Sud',
    'Mexic',
    'Peru',
    'Pakistan',
    'Afganistan',
    'Germania',
    'Franța',
    'Italia',
    'Spania',
    'Canada',
    'Norvegia',
    'Elveția',
    'Japonia',
    'Myanmar',
    'Columbia',
    'Namibia',
    'Tanzania',
  ],
  color: [
    'Incolor',
    'Alb',
    'Negru',
    'Gri',
    'Roșu',
    'Portocaliu',
    'Galben',
    'Verde',
    'Albastru',
    'Violet',
    'Roz',
    'Maro',
    'Auriu',
    'Argintiu',
    'Multicolor',
  ],
} as const;

const FORMULA_FALLBACKS = ['SiO2', 'Al2O3', 'CaCO3', 'FeS2', 'CuFeS2', 'ZnS', 'MgCO3'];
const HARDNESS_FALLBACKS = ['3', '4', '5', '5.5', '6', '6.5', '7', '7.5', '8', '9', '10'];

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function cleanLabel(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

function translateLabel(value: string): string {
  const cleaned = cleanLabel(value);
  if (!cleaned) return cleaned;
  return LABEL_TRANSLATIONS[cleaned.toLowerCase()] ?? cleaned;
}

/**
 * Drops descriptive qualifiers such as "Italia (Sicilia)" or
 * "Moderat (natural)" so the quiz never offers two options that name the same
 * base value. Only space-separated parentheses are removed, which keeps
 * chemical subscripts like "K(Al,Cr)₂" intact.
 */
function simplifyLabel(value: string, firstSegment = false): string {
  const original = cleanLabel(value);
  let text = cleanLabel(original.replace(/\s+\([^)]*\)/g, ' '));
  if (!text) text = original;
  if (firstSegment) text = cleanLabel(text.split(/\s*\/\s*/)[0]);
  return text;
}

function optionKey(value: string): string {
  return cleanLabel(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

/**
 * Builds four distinct options, translating known English labels first. The
 * correct answer is always preserved; wrong options are compared without case
 * or diacritics so near-identical values cannot both appear.
 */
function buildOptions(
  correctValue: string,
  candidates: string[],
  fallbacks: readonly string[],
): { options: string[]; correctIndex: number } {
  const correct = translateLabel(correctValue);
  const seen = new Set<string>([optionKey(correct)]);
  const wrong: string[] = [];

  for (const raw of [...shuffleArray(candidates), ...fallbacks]) {
    if (wrong.length >= 3) break;
    const label = translateLabel(raw);
    const key = optionKey(label);
    if (!label || seen.has(key)) continue;
    seen.add(key);
    wrong.push(label);
  }

  while (wrong.length < 3) {
    const filler = `Altă variantă ${wrong.length + 1}`;
    const key = optionKey(filler);
    if (!seen.has(key)) {
      seen.add(key);
      wrong.push(filler);
    }
  }

  const options = shuffleArray([correct, ...wrong.slice(0, 3)]);
  return { options, correctIndex: options.indexOf(correct) };
}

function generateFormulaQuestion(crystal: CrystalData, allCrystals: CrystalData[]): QuizQuestion {
  const correct = crystal.chemicalFormula || 'Necunoscut';
  const candidates = allCrystals
    .filter((entry) => entry.chemicalFormula && entry.chemicalFormula !== correct)
    .map((entry) => entry.chemicalFormula!);
  const { options, correctIndex } = buildOptions(correct, candidates, FORMULA_FALLBACKS);
  return {
    id: `formula-${crystal.slug}`,
    question: `Ce formulă chimică are ${crystal.name}?`,
    options,
    correctIndex,
    crystalSlug: crystal.slug,
    type: 'formula',
  };
}

function generateHardnessQuestion(crystal: CrystalData, allCrystals: CrystalData[]): QuizQuestion {
  const correct = crystal.hardness?.toString() || 'Necunoscut';
  const candidates = allCrystals
    .filter((entry) => entry.hardness && entry.hardness !== crystal.hardness)
    .map((entry) => entry.hardness!.toString());
  const { options, correctIndex } = buildOptions(correct, candidates, HARDNESS_FALLBACKS);
  return {
    id: `hardness-${crystal.slug}`,
    question: `Ce duritate (scara Mohs) are ${crystal.name}?`,
    options,
    correctIndex,
    crystalSlug: crystal.slug,
    type: 'hardness',
  };
}

function generateColorQuestion(crystal: CrystalData, allCrystals: CrystalData[]): QuizQuestion {
  const correct = simplifyLabel(crystal.color?.[0] || 'Necunoscut');
  const candidates = allCrystals
    .filter((entry) => entry.color?.[0])
    .map((entry) => simplifyLabel(entry.color![0]));
  const { options, correctIndex } = buildOptions(correct, candidates, FALLBACKS.color);
  return {
    id: `color-${crystal.slug}`,
    question: `Care este culoarea principală a cristalului ${crystal.name}?`,
    options,
    correctIndex,
    crystalSlug: crystal.slug,
    type: 'color',
  };
}

function generateChakraQuestion(crystal: CrystalData, allCrystals: CrystalData[]): QuizQuestion {
  const correct = simplifyLabel(crystal.chakras?.[0] || 'Necunoscut');
  const candidates = allCrystals
    .flatMap((entry) => entry.chakras ?? [])
    .map((value) => simplifyLabel(value));
  const { options, correctIndex } = buildOptions(correct, candidates, FALLBACKS.chakra);
  return {
    id: `chakra-${crystal.slug}`,
    question: `Ce chakră este asociată cu ${crystal.name}?`,
    options,
    correctIndex,
    crystalSlug: crystal.slug,
    type: 'chakra',
  };
}

function generateZodiacQuestion(crystal: CrystalData, allCrystals: CrystalData[]): QuizQuestion {
  const correct = crystal.zodiac?.[0] || 'Necunoscut';
  const candidates = allCrystals.flatMap((entry) => entry.zodiac ?? []);
  const { options, correctIndex } = buildOptions(correct, candidates, FALLBACKS.zodiac);
  return {
    id: `zodiac-${crystal.slug}`,
    question: `Ce zodie este asociată cu ${crystal.name}?`,
    options,
    correctIndex,
    crystalSlug: crystal.slug,
    type: 'zodiac',
  };
}

function generatePropertyQuestion(crystal: CrystalData, allCrystals: CrystalData[]): QuizQuestion {
  const correct = crystal.properties?.[0] || 'Necunoscut';
  const candidates = allCrystals.flatMap((entry) => entry.properties ?? []);
  const { options, correctIndex } = buildOptions(correct, candidates, FALLBACKS.property);
  return {
    id: `property-${crystal.slug}`,
    question: `Care este o proprietate asociată cu ${crystal.name}?`,
    options,
    correctIndex,
    crystalSlug: crystal.slug,
    type: 'property',
  };
}

function generateRarityQuestion(crystal: CrystalData, allCrystals: CrystalData[]): QuizQuestion {
  const correct = simplifyLabel(crystal.rarity || 'Necunoscut', true);
  const candidates = allCrystals
    .map((entry) => entry.rarity)
    .filter((value): value is string => Boolean(value))
    .map((value) => simplifyLabel(value, true));
  const { options, correctIndex } = buildOptions(correct, candidates, FALLBACKS.rarity);
  return {
    id: `rarity-${crystal.slug}`,
    question: `Cât de rar este ${crystal.name}?`,
    options,
    correctIndex,
    crystalSlug: crystal.slug,
    type: 'rarity',
  };
}

function generateOriginQuestion(crystal: CrystalData, allCrystals: CrystalData[]): QuizQuestion {
  const correct = simplifyLabel(crystal.origin?.[0] || 'Necunoscut');
  const candidates = allCrystals
    .flatMap((entry) => entry.origin ?? [])
    .map((value) => simplifyLabel(value));
  const { options, correctIndex } = buildOptions(correct, candidates, FALLBACKS.origin);
  return {
    id: `origin-${crystal.slug}`,
    question: `Din ce regiune provine ${crystal.name}?`,
    options,
    correctIndex,
    crystalSlug: crystal.slug,
    type: 'origin',
  };
}

const QUESTION_GENERATORS = [
  generateFormulaQuestion,
  generateHardnessQuestion,
  generateColorQuestion,
  generateChakraQuestion,
  generateZodiacQuestion,
  generatePropertyQuestion,
  generateRarityQuestion,
  generateOriginQuestion,
];

export function generateQuizQuestions(crystals: CrystalData[], count: number): QuizQuestion[] {
  const selectedCrystals = shuffleArray(crystals).slice(0, Math.min(count * 2, crystals.length));
  const questions: QuizQuestion[] = [];

  for (let i = 0; i < count; i++) {
    const crystal = selectedCrystals[i % selectedCrystals.length];
    const generator = QUESTION_GENERATORS[i % QUESTION_GENERATORS.length];
    questions.push(generator(crystal, selectedCrystals));
  }

  return shuffleArray(questions).slice(0, count);
}
