// src/lib/games/sources.ts
import type { CrystalData } from './types';
import type { CrosswordSource } from './crossword';
import { normalizeAnswer } from './crossword';
import { buildCrystalClue } from './clue-builder';

/**
 * Builds the crossword word pool from the crystal collection.
 *
 * Only single-word names are used: a crossword answer cannot contain spaces,
 * and keeping answers to one word avoids ambiguous "where does the space go"
 * situations for the player. Duplicate normalized names are removed.
 */
export function buildCrosswordSources(crystals: CrystalData[]): CrosswordSource[] {
  const seen = new Set<string>();
  const sources: CrosswordSource[] = [];

  for (const crystal of crystals) {
    const name = crystal.name?.trim();
    if (!name || /\s/.test(name)) continue;

    const answer = normalizeAnswer(name);
    if (answer.length < 3 || seen.has(answer)) continue;
    seen.add(answer);

    const { clue, shortClue } = buildCrystalClue(crystal);
    sources.push({
      answer: name,
      clue,
      shortClue,
      slug: crystal.slug || answer.toLowerCase(),
    });
  }

  return sources;
}
