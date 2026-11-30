// src/lib/games/rebus-generator.ts
import type { CrystalData } from './types';
import type { CrosswordPuzzle } from './crossword';
import { generateCrossword } from './crossword';
import { buildCrosswordSources } from './sources';

export const REBUS_DIFFICULTIES = {
  easy: { minWords: 8, maxWords: 10, firstWordMaxLength: 8, maxWidth: 17, maxHeight: 17 },
  medium: { minWords: 11, maxWords: 13, firstWordMaxLength: 9, maxWidth: 19, maxHeight: 19 },
  hard: { minWords: 14, maxWords: 15, firstWordMaxLength: 10, maxWidth: 21, maxHeight: 21 },
} as const;

export type RebusDifficulty = keyof typeof REBUS_DIFFICULTIES;

export interface RebusPuzzle extends CrosswordPuzzle {
  difficulty: RebusDifficulty;
}

/**
 * Generates a classic numbered crossword: words are laid out on a grid with
 * black squares, and the player fills letters using the clue lists.
 */
export function generateRebus(
  crystals: CrystalData[],
  difficulty: RebusDifficulty,
  seed?: number,
): RebusPuzzle {
  const config = REBUS_DIFFICULTIES[difficulty];
  const puzzle = generateCrossword(buildCrosswordSources(crystals), {
    minWords: config.minWords,
    maxWords: config.maxWords,
    firstWordMaxLength: config.firstWordMaxLength,
    targetWords: config.maxWords,
    maxWidth: config.maxWidth,
    maxHeight: config.maxHeight,
    seed,
  });

  return { ...puzzle, difficulty };
}
