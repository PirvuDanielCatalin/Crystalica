// tests/unit/lib/games/integrame.test.ts
import { describe, it, expect } from 'vitest';

import {
  generateIntegrameGrid,
  INTEGRAME_DIFFICULTIES,
  type IntegrameDifficulty,
} from '@/lib/games/integrame-generator';
import {
  cellKey,
  validateCrossword,
  wordCellAt,
} from '@/lib/games/crossword';
import { createTestCrystals } from './fixtures';

const crystals = createTestCrystals();

const DIFFICULTIES: IntegrameDifficulty[] = ['easy', 'medium', 'hard'];

describe('Integrame generator', () => {
  it.each(DIFFICULTIES)(
    'builds a valid %s grid with the exact requested dimensions',
    (difficulty) => {
      const config = INTEGRAME_DIFFICULTIES[difficulty];
      const puzzle = generateIntegrameGrid(crystals, difficulty, 2024);

      expect(puzzle.difficulty).toBe(difficulty);
      expect(puzzle.width).toBe(config.width);
      expect(puzzle.height).toBe(config.height);
      expect(puzzle.cells).toHaveLength(config.width * config.height);
      expect(puzzle.words.length).toBeGreaterThanOrEqual(config.minWords);
      expect(puzzle.words.length).toBeLessThanOrEqual(config.maxWords);
      expect(validateCrossword(puzzle)).toEqual({ valid: true, errors: [] });
    },
  );

  it.each(DIFFICULTIES)('places definitions inside the %s grid', (difficulty) => {
    const puzzle = generateIntegrameGrid(crystals, difficulty, 88);
    const clueCells = puzzle.cells.filter((cell) => cell.type === 'clue');

    expect(clueCells.length).toBeGreaterThan(0);

    for (const cell of clueCells) {
      expect(cell.clueText).toBeTruthy();
      expect(cell.arrow).toMatch(/^(left|right|up|down)$/);
      expect(cell.clueWordId).toBeTruthy();
      expect(cell.clueSpan).toBeGreaterThanOrEqual(1);
      expect(cell.clueSpanDirection).toMatch(/^(across|down)$/);

      const word = puzzle.words.find((entry) => entry.id === cell.clueWordId);
      expect(word).toBeTruthy();

      if (cell.arrow === 'right' || cell.arrow === 'left') {
        expect(cell.clueSpanDirection).toBe('across');
      } else {
        expect(cell.clueSpanDirection).toBe('down');
      }
    }
  });

  it('covers most words with an in-grid definition', () => {
    const puzzle = generateIntegrameGrid(crystals, 'hard', 4);
    const clueCells = puzzle.cells.filter((cell) => cell.type === 'clue');
    const covered = new Set(clueCells.map((cell) => cell.clueWordId));

    expect(covered.size).toBeGreaterThanOrEqual(
      Math.ceil(puzzle.words.length * 0.8),
    );
  });

  it('keeps clue spans inside the grid without overlaps', () => {
    const puzzle = generateIntegrameGrid(crystals, 'medium', 17);
    const clueCells = puzzle.cells.filter((cell) => cell.type === 'clue');
    const used = new Set<string>();

    for (const cell of clueCells) {
      const span = cell.clueSpan ?? 1;
      for (let index = 0; index < span; index += 1) {
        const row = cell.row + (cell.clueSpanDirection === 'down' ? index : 0);
        const col = cell.col + (cell.clueSpanDirection === 'across' ? index : 0);

        expect(row).toBeGreaterThanOrEqual(0);
        expect(row).toBeLessThan(puzzle.height);
        expect(col).toBeGreaterThanOrEqual(0);
        expect(col).toBeLessThan(puzzle.width);

        const key = cellKey(row, col);
        expect(used.has(key)).toBe(false);
        used.add(key);

        const target = puzzle.cells[row * puzzle.width + col];
        expect(target.type).not.toBe('letter');
      }
    }
  });

  it('preserves the letter solution when attaching definitions', () => {
    const puzzle = generateIntegrameGrid(crystals, 'easy', 13);
    const letters = puzzle.cells.filter((cell) => cell.type === 'letter');

    expect(letters.length).toBeGreaterThan(0);
    for (const cell of letters) {
      expect(cell.solution).toMatch(/^[A-Z]$/);
    }

    for (const word of puzzle.words) {
      for (let index = 0; index < word.length; index += 1) {
        const { row, col } = wordCellAt(word, index);
        const cell = puzzle.cells[row * puzzle.width + col];
        expect(cell.type).toBe('letter');
        expect(cell.solution).toBe(word.answer[index]);
      }
    }
  });

  it('uses every word only once and only single-word answers', () => {
    const puzzle = generateIntegrameGrid(crystals, 'hard', 99);
    const answers = puzzle.words.map((word) => word.answer);

    expect(new Set(answers).size).toBe(answers.length);
    expect(puzzle.words.every((word) => !/\s/.test(word.display))).toBe(true);
    expect(puzzle.across.length).toBeGreaterThan(0);
    expect(puzzle.down.length).toBeGreaterThan(0);
  });

  it('is deterministic for a given seed', () => {
    const first = generateIntegrameGrid(crystals, 'medium', 606);
    const second = generateIntegrameGrid(crystals, 'medium', 606);

    expect(first.words.map((word) => word.id)).toEqual(
      second.words.map((word) => word.id),
    );
    expect(
      first.cells.map((cell) => [cell.type, cell.clueText ?? '', cell.solution]),
    ).toEqual(
      second.cells.map((cell) => [cell.type, cell.clueText ?? '', cell.solution]),
    );
  });
});
