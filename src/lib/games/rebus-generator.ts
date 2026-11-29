// src/lib/games/rebus-generator.ts
import type { CrystalData } from './types';

export const REBUS_DIFFICULTIES = {
  easy: { min: 8, max: 10 },
  medium: { min: 11, max: 13 },
  hard: { min: 14, max: 15 },
} as const;

export type RebusDifficulty = keyof typeof REBUS_DIFFICULTIES;

export interface RebusRow {
  id: string;
  clues: string[];
  answer: string;
  crystalSlug: string;
}

export interface RebusPuzzle {
  rows: RebusRow[];
  solution: string;
  difficulty: RebusDifficulty;
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getClueForCrystal(crystal: CrystalData, type: 'color' | 'chakra' | 'zodiac' | 'property' | 'firstLetter'): string {
  switch (type) {
    case 'color': return `Culoare: ${crystal.color?.[0] || 'necunoscută'}`;
    case 'chakra': return `Chakră: ${crystal.chakras?.[0] || 'necunoscută'}`;
    case 'zodiac': return `Zodiac: ${crystal.zodiac?.[0] || 'necunoscut'}`;
    case 'property': return `Proprietate: ${crystal.properties?.[0] || 'necunoscută'}`;
    case 'firstLetter': return `Începe cu: ${crystal.name[0]}`;
  }
}

export function generateRebus(crystals: CrystalData[], difficulty: RebusDifficulty): RebusPuzzle {
  const { min, max } = REBUS_DIFFICULTIES[difficulty];
  const rowCount = min + Math.floor(Math.random() * (max - min + 1));

  const rows: RebusRow[] = [];
  const usedCrystals = new Set<string>();
  const availableCrystals = shuffleArray([...crystals]);

  // Generate rows by picking random crystals
  for (let i = 0; i < rowCount; i++) {
    // Find an unused crystal
    let crystal = availableCrystals.find(c => !usedCrystals.has(c.slug));
    if (!crystal && availableCrystals.length > 0) {
      // If all used, allow reuse but shuffle
      crystal = shuffleArray(crystals)[0];
    }
    if (!crystal) break;
    
    usedCrystals.add(crystal.slug);

    const clueTypes = ['color', 'chakra', 'zodiac', 'property', 'firstLetter'] as const;
    const clues = shuffleArray(clueTypes).slice(0, 3).map(t => getClueForCrystal(crystal, t));

    rows.push({
      id: `row-${i}`,
      clues,
      answer: crystal.name,
      crystalSlug: crystal.slug,
    });
  }

  // Solution is the acrostic of the row answers
  const solution = rows.map(r => r.answer[0].toUpperCase()).join('');

  return {
    rows,
    solution,
    difficulty,
  };
}