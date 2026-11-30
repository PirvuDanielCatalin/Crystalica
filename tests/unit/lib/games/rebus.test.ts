// tests/unit/lib/games/rebus.test.ts
import { describe, it, expect } from 'vitest';

import {
  generateRebus,
  REBUS_DIFFICULTIES,
  type RebusDifficulty,
} from '@/lib/games/rebus-generator';
import { validateCrossword, wordCellAt } from '@/lib/games/crossword';
import { createTestCrystals } from './fixtures';

const crystals = createTestCrystals();

const DIFFICULTIES: RebusDifficulty[] = ['easy', 'medium', 'hard'];

describe('Rebus generator', () => {
  it.each(DIFFICULTIES)(
    'builds a valid %s crossword within the word range',
    (difficulty) => {
      const config = REBUS_DIFFICULTIES[difficulty];
      const puzzle = generateRebus(crystals, difficulty, 1234);

      expect(puzzle.difficulty).toBe(difficulty);
      expect(puzzle.words.length).toBeGreaterThanOrEqual(config.minWords);
      expect(puzzle.words.length).toBeLessThanOrEqual(config.maxWords);
      expect(puzzle.cells).toHaveLength(puzzle.width * puzzle.height);
      expect(validateCrossword(puzzle)).toEqual({ valid: true, errors: [] });
    },
  );

  it.each(DIFFICULTIES)('numbers every %s word and keeps lists in sync', (difficulty) => {
    const puzzle = generateRebus(crystals, difficulty, 77);

    expect(puzzle.across.length + puzzle.down.length).toBe(puzzle.words.length);
    expect(puzzle.across.length).toBeGreaterThan(0);
    expect(puzzle.down.length).toBeGreaterThan(0);

    for (const word of puzzle.words) {
      expect(word.number).toBeGreaterThan(0);
      expect(word.answer).toMatch(/^[A-Z]+$/);
      expect(word.length).toBe(word.answer.length);
      expect(word.clue.length).toBeGreaterThan(0);
      expect(word.shortClue.length).toBeGreaterThan(0);
      expect(word.slug).toBeTruthy();

      const start = wordCellAt(word, 0);
      const startCell = puzzle.cells[start.row * puzzle.width + start.col];
      expect(startCell.number).toBe(word.number);
    }
  });

  it('uses only single-word crystal answers without duplicates', () => {
    const puzzle = generateRebus(crystals, 'hard', 42);
    const answers = puzzle.words.map((word) => word.answer);
    const displays = puzzle.words.map((word) => word.display);

    expect(new Set(answers).size).toBe(answers.length);
    expect(displays.every((name) => !/\s/.test(name))).toBe(true);
    expect(new Set(displays).size).toBe(displays.length);
  });

  it('keeps every word inside the grid and crossing another word', () => {
    const puzzle = generateRebus(crystals, 'medium', 2026);

    for (const word of puzzle.words) {
      for (let index = 0; index < word.length; index += 1) {
        const { row, col } = wordCellAt(word, index);
        expect(row).toBeGreaterThanOrEqual(0);
        expect(row).toBeLessThan(puzzle.height);
        expect(col).toBeGreaterThanOrEqual(0);
        expect(col).toBeLessThan(puzzle.width);
      }

      const crossings = puzzle.words.filter((other) => {
        if (other.id === word.id || other.direction === word.direction) return false;
        for (let index = 0; index < word.length; index += 1) {
          const { row, col } = wordCellAt(word, index);
          for (let otherIndex = 0; otherIndex < other.length; otherIndex += 1) {
            const position = wordCellAt(other, otherIndex);
            if (position.row === row && position.col === col) return true;
          }
        }
        return false;
      });

      expect(crossings.length).toBeGreaterThan(0);
    }
  });

  it('leaves black squares between unconnected words', () => {
    const puzzle = generateRebus(crystals, 'easy', 9);
    const blocks = puzzle.cells.filter((cell) => cell.type === 'block');
    expect(blocks.length).toBeGreaterThan(0);
  });

  it('is deterministic for a given seed', () => {
    const first = generateRebus(crystals, 'medium', 555);
    const second = generateRebus(crystals, 'medium', 555);

    expect(first.words.map((word) => word.id)).toEqual(
      second.words.map((word) => word.id),
    );
    expect(first.cells.map((cell) => cell.solution)).toEqual(
      second.cells.map((cell) => cell.solution),
    );
  });

  it('derives clues from crystal data instead of using the answer', () => {
    const puzzle = generateRebus(crystals, 'easy', 31);

    for (const word of puzzle.words) {
      const crystal = crystals.find((entry) => entry.slug === word.slug);
      expect(crystal).toBeTruthy();
      expect(word.clue.length).toBeGreaterThan(20);
      expect(word.shortClue.length).toBeGreaterThan(0);
      expect(word.clue).toContain('duritate');
    }
  });
});
