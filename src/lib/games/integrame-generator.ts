// src/lib/games/integrame-generator.ts
import type { CrystalData } from './types';
import type { CrosswordPuzzle } from './crossword';
import { attachClueCells, generateCrossword } from './crossword';
import { buildCrosswordSources } from './sources';

export const INTEGRAME_DIFFICULTIES = {
  easy: {
    width: 10,
    height: 10,
    minWords: 8,
    maxWords: 16,
    firstWordMaxLength: 8,
    targetWords: 12,
  },
  medium: {
    width: 15,
    height: 20,
    minWords: 14,
    maxWords: 28,
    firstWordMaxLength: 11,
    targetWords: 22,
  },
  hard: {
    width: 20,
    height: 30,
    minWords: 22,
    maxWords: 48,
    firstWordMaxLength: 13,
    targetWords: 38,
  },
} as const;

export type IntegrameDifficulty = keyof typeof INTEGRAME_DIFFICULTIES;

export interface IntegramePuzzle extends CrosswordPuzzle {
  difficulty: IntegrameDifficulty;
}

/**
 * Generates an integrame: a crossword whose black squares are replaced by
 * definition cells with arrows pointing towards the word they describe.
 */
export function generateIntegrameGrid(
  crystals: CrystalData[],
  difficulty: IntegrameDifficulty,
  seed?: number,
): IntegramePuzzle {
  const config = INTEGRAME_DIFFICULTIES[difficulty];
  const puzzle = generateCrossword(buildCrosswordSources(crystals), {
    width: config.width,
    height: config.height,
    minWords: config.minWords,
    maxWords: config.maxWords,
    firstWordMaxLength: config.firstWordMaxLength,
    targetWords: config.targetWords,
    seed,
  });

  return { ...attachClueCells(puzzle), difficulty };
}
