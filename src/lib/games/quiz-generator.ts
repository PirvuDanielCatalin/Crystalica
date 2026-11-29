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

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function generateFormulaQuestion(crystal: CrystalData, allCrystals: CrystalData[]): QuizQuestion {
  const correct = crystal.chemicalFormula || 'Necunoscut';
  const wrongOptions = shuffleArray(
    allCrystals
      .filter(c => c.chemicalFormula && c.chemicalFormula !== correct)
      .map(c => c.chemicalFormula!)
  ).slice(0, 3);
  const defaultFormulas = ['SiO2', 'Al2O3', 'CaCO3', 'FeS2', 'CuFeS2', 'ZnS', 'MgCO3'];
  const wrong = [...wrongOptions];
  for (const f of defaultFormulas) {
    if (wrong.length >= 3) break;
    if (!wrong.includes(f) && f !== correct) {
      wrong.push(f);
    }
  }
  const options = shuffleArray([correct, ...wrong.slice(0, 3)]);
  return {
    id: `formula-${crystal.slug}`,
    question: `Care este formula chimică a ${crystal.name}?`,
    options,
    correctIndex: options.indexOf(correct),
    crystalSlug: crystal.slug,
    type: 'formula',
  };
}

function generateHardnessQuestion(crystal: CrystalData, allCrystals: CrystalData[]): QuizQuestion {
  const correct = crystal.hardness?.toString() || 'Necunoscut';
  const wrongOptions = shuffleArray(
    allCrystals
      .filter(c => c.hardness && c.hardness !== crystal.hardness)
      .map(c => c.hardness!.toString())
  ).slice(0, 3);
  // If not enough unique hardness values, add some common ones
  const defaultHardness = ['6', '6.5', '7', '7.5', '8', '9', '10'];
  const wrong = [...wrongOptions];
  for (const h of defaultHardness) {
    if (wrong.length >= 3) break;
    if (!wrong.includes(h) && h !== correct) {
      wrong.push(h);
    }
  }
  const options = shuffleArray([correct, ...wrong.slice(0, 3)]);
  return {
    id: `hardness-${crystal.slug}`,
    question: `Care este duritatea (scara Mohs) a ${crystal.name}?`,
    options,
    correctIndex: options.indexOf(correct),
    crystalSlug: crystal.slug,
    type: 'hardness',
  };
}

function generateColorQuestion(crystal: CrystalData, allCrystals: CrystalData[]): QuizQuestion {
  const correct = crystal.color?.[0] || 'Necunoscut';
  const wrongOptions = shuffleArray(
    allCrystals
      .filter(c => c.color?.[0] && c.color[0] !== correct)
      .map(c => c.color![0])
  ).slice(0, 3);
  const defaultColors = ['Albastru', 'Verde', 'Roșu', 'Galben', 'Roz', 'Violet', 'Portocaliu', 'Maro', 'Negru', 'Alb', 'Transparent'];
  const wrong = [...wrongOptions];
  for (const c of defaultColors) {
    if (wrong.length >= 3) break;
    if (!wrong.includes(c) && c !== correct) {
      wrong.push(c);
    }
  }
  const options = shuffleArray([correct, ...wrong.slice(0, 3)]);
  return {
    id: `color-${crystal.slug}`,
    question: `Care este culoarea principală a ${crystal.name}?`,
    options,
    correctIndex: options.indexOf(correct),
    crystalSlug: crystal.slug,
    type: 'color',
  };
}

function generateChakraQuestion(crystal: CrystalData, allCrystals: CrystalData[]): QuizQuestion {
  const correct = crystal.chakras?.[0] || 'Necunoscut';
  const allChakras = [...new Set(allCrystals.flatMap(c => c.chakras || []))];
  const defaultChakras = ['Root', 'Sacral', 'Solar Plexus', 'Heart', 'Throat', 'Third Eye', 'Crown', 'All'];
  const allChakraOptions = [...new Set([...allChakras, ...defaultChakras])];
  const wrong = shuffleArray(allChakraOptions.filter(c => c !== correct)).slice(0, 3);
  const options = shuffleArray([correct, ...wrong]);
  return {
    id: `chakra-${crystal.slug}`,
    question: `Ce chakră este asociată cu ${crystal.name}?`,
    options,
    correctIndex: options.indexOf(correct),
    crystalSlug: crystal.slug,
    type: 'chakra',
  };
}

function generateZodiacQuestion(crystal: CrystalData, allCrystals: CrystalData[]): QuizQuestion {
  const correct = crystal.zodiac?.[0] || 'Necunoscut';
  const allZodiac = [...new Set(allCrystals.flatMap(c => c.zodiac || []))];
  const defaultZodiac = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces', 'All'];
  const allZodiacOptions = [...new Set([...allZodiac, ...defaultZodiac])];
  const wrong = shuffleArray(allZodiacOptions.filter(c => c !== correct)).slice(0, 3);
  const options = shuffleArray([correct, ...wrong]);
  return {
    id: `zodiac-${crystal.slug}`,
    question: `Ce zodiac este asociat cu ${crystal.name}?`,
    options,
    correctIndex: options.indexOf(correct),
    crystalSlug: crystal.slug,
    type: 'zodiac',
  };
}

function generatePropertyQuestion(crystal: CrystalData, allCrystals: CrystalData[]): QuizQuestion {
  const correct = crystal.properties?.[0] || 'Necunoscut';
  const allProps = [...new Set(allCrystals.flatMap(c => c.properties || []))];
  const defaultProps = ['Calm', 'Energy', 'Protection', 'Love', 'Healing', 'Abundance', 'Clarity', 'Intuition', 'Strength', 'Balance', 'Harmony', 'Creativity'];
  const allPropOptions = [...new Set([...allProps, ...defaultProps])];
  const wrong = shuffleArray(allPropOptions.filter(c => c !== correct)).slice(0, 3);
  const options = shuffleArray([correct, ...wrong]);
  return {
    id: `property-${crystal.slug}`,
    question: `Care este o proprietate energetică a ${crystal.name}?`,
    options,
    correctIndex: options.indexOf(correct),
    crystalSlug: crystal.slug,
    type: 'property',
  };
}

function generateRarityQuestion(crystal: CrystalData, allCrystals: CrystalData[]): QuizQuestion {
  const correct = crystal.rarity || 'Necunoscut';
  const allRarity = [...new Set(allCrystals.map(c => c.rarity).filter(Boolean))];
  const defaultRarity = ['Common', 'Uncommon', 'Rare', 'Very Rare', 'Legendary'];
  const allRarityOptions = [...new Set([...allRarity, ...defaultRarity])];
  const wrong = shuffleArray(allRarityOptions.filter(c => c !== correct)).slice(0, 3);
  const options = shuffleArray([correct, ...wrong]);
  return {
    id: `rarity-${crystal.slug}`,
    question: `Care este raritatea ${crystal.name}?`,
    options,
    correctIndex: options.indexOf(correct),
    crystalSlug: crystal.slug,
    type: 'rarity',
  };
}

function generateOriginQuestion(crystal: CrystalData, allCrystals: CrystalData[]): QuizQuestion {
  const correct = crystal.origin?.[0] || 'Necunoscut';
  const allOrigins = [...new Set(allCrystals.flatMap(c => c.origin || []))];
  const defaultOrigins = ['Brazil', 'USA', 'India', 'Madagascar', 'Russia', 'China', 'Australia', 'Africa', 'Mexico', 'Peru', 'Pakistan', 'Afghanistan'];
  const allOriginOptions = [...new Set([...allOrigins, ...defaultOrigins])];
  const wrong = shuffleArray(allOriginOptions.filter(c => c !== correct)).slice(0, 3);
  const options = shuffleArray([correct, ...wrong]);
  return {
    id: `origin-${crystal.slug}`,
    question: `Care este o origine a ${crystal.name}?`,
    options,
    correctIndex: options.indexOf(correct),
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