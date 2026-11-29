// tests/unit/lib/games/crossword.test.ts
import { describe, it, expect } from 'vitest';

import {
  attachClueCells,
  generateCrossword,
  getWordAt,
  getWordsAt,
  normalizeAnswer,
  validateCrossword,
  wordCellAt,
  type CrosswordSource,
} from '@/lib/games/crossword';

const NAMES = [
  'Actinolit', 'Acvamarin', 'Adamit', 'Aerinit', 'Afghanit', 'Agat', 'Albit',
  'Alexandrit', 'Amazonit', 'Ametist', 'Ametrin', 'Anapait', 'Anatase',
  'Ancestralit', 'Angelit', 'Apatit', 'Apofilit', 'Aragonit', 'Argint',
  'Astrofilit', 'Atacamit', 'Atlantisit', 'Aur', 'Auricalcit', 'Auripigment',
  'Aventurin', 'Axinit', 'Azeztulit', 'Azurit', 'Baritină', 'Bastnäsit',
  'Bazalt', 'Beril', 'Berillonit', 'Bismut', 'Boracit', 'Brazilianit',
  'Brochantit', 'Bronzit', 'Brookit', 'Brucit', 'Calcedonie', 'Calcit',
  'Calcopirită', 'Carneol', 'Carolit', 'Cavansit', 'Celestit', 'Ceruzit',
  'Charoit', 'Chiastolit', 'Chihlimbar', 'Cinabru', 'Cintamani', 'Citrin',
  'Clinozoisit', 'Cobaltit', 'Cobaltocalcit', 'Conicalcit', 'Copal', 'Coral',
  'Creedit', 'Crisocolă', 'Crisopraz', 'Crocoit', 'Cromdiopsid', 'Cuarț',
  'Cuprit', 'Cupru', 'Danburit', 'Datolit', 'Diamant', 'Diaspor', 'Dioptaz',
  'Dolomit', 'Dravit', 'Dumortierit', 'Egirin', 'Enstatit', 'Epidot',
];

const sources: CrosswordSource[] = NAMES.map((name, index) => ({
  answer: name,
  clue: `Definiție pentru ${name} (${index + 1})`,
  shortClue: `INDICIU ${index + 1}`,
  slug: `crystal-${index + 1}`,
}));

describe('Crossword engine', () => {
  it('normalizes Romanian diacritics and strips non-letters', () => {
    expect(normalizeAnswer('Cuarț')).toBe('CUART');
    expect(normalizeAnswer('Țintă')).toBe('TINTA');
    expect(normalizeAnswer('  Agat  ')).toBe('AGAT');
    expect(normalizeAnswer('Calcopirită')).toBe('CALCOPIRITA');
    expect(normalizeAnswer('Ametist 7')).toBe('AMETIST');
  });

  it('builds a valid dynamic crossword within the requested word range', () => {
    const puzzle = generateCrossword(sources, {
      minWords: 14,
      maxWords: 15,
      firstWordMaxLength: 10,
      seed: 42,
    });

    expect(puzzle.words.length).toBeGreaterThanOrEqual(14);
    expect(puzzle.words.length).toBeLessThanOrEqual(15);
    expect(puzzle.width).toBeGreaterThan(0);
    expect(puzzle.height).toBeGreaterThan(0);
    expect(puzzle.cells).toHaveLength(puzzle.width * puzzle.height);
    expect(validateCrossword(puzzle)).toEqual({ valid: true, errors: [] });
  });

  it('is deterministic for a given seed', () => {
    const options = {
      minWords: 11,
      maxWords: 13,
      firstWordMaxLength: 9,
      seed: 12345,
    };
    const first = generateCrossword(sources, options);
    const second = generateCrossword(sources, options);

    expect(first.words.map((word) => word.id)).toEqual(
      second.words.map((word) => word.id),
    );
    expect(first.cells.map((cell) => cell.solution)).toEqual(
      second.cells.map((cell) => cell.solution),
    );
  });

  it('assigns unique numbered starts and keeps across/down lists in sync', () => {
    const puzzle = generateCrossword(sources, {
      minWords: 8,
      maxWords: 10,
      seed: 7,
    });

    expect(puzzle.across.length + puzzle.down.length).toBe(puzzle.words.length);
    expect(puzzle.across.every((word) => word.direction === 'across')).toBe(true);
    expect(puzzle.down.every((word) => word.direction === 'down')).toBe(true);

    const answers = puzzle.words.map((word) => word.answer);
    expect(new Set(answers).size).toBe(answers.length);
    expect(puzzle.words.every((word) => word.number > 0)).toBe(true);

    for (const word of puzzle.words) {
      const start = wordCellAt(word, 0);
      const cell = puzzle.cells[start.row * puzzle.width + start.col];
      expect(cell.type).toBe('letter');
      expect(cell.number).toBe(word.number);
    }
  });

  it('places every word inside the grid and makes words intersect', () => {
    const puzzle = generateCrossword(sources, {
      minWords: 10,
      maxWords: 12,
      seed: 99,
    });

    for (const word of puzzle.words) {
      for (let index = 0; index < word.length; index += 1) {
        const { row, col } = wordCellAt(word, index);
        expect(row).toBeGreaterThanOrEqual(0);
        expect(row).toBeLessThan(puzzle.height);
        expect(col).toBeGreaterThanOrEqual(0);
        expect(col).toBeLessThan(puzzle.width);
      }
    }

    // Every word after the first must cross at least one other word.
    for (const word of puzzle.words) {
      let intersections = 0;
      for (let index = 0; index < word.length; index += 1) {
        const { row, col } = wordCellAt(word, index);
        if (getWordsAt(puzzle, row, col).length > 1) intersections += 1;
      }
      expect(intersections).toBeGreaterThan(0);
    }
  });

  it('supports fixed integrame dimensions and attaches clue cells', () => {
    const cases = [
      { width: 10, height: 10, minWords: 8, maxWords: 16, firstWordMaxLength: 8 },
      { width: 15, height: 20, minWords: 14, maxWords: 28, firstWordMaxLength: 11 },
      { width: 20, height: 30, minWords: 22, maxWords: 48, firstWordMaxLength: 13 },
    ];

    for (const options of cases) {
      const puzzle = generateCrossword(sources, {
        ...options,
        targetWords: options.maxWords,
        seed: 2024,
      });

      expect(puzzle.width).toBe(options.width);
      expect(puzzle.height).toBe(options.height);
      expect(puzzle.words.length).toBeGreaterThanOrEqual(options.minWords);
      expect(puzzle.words.length).toBeLessThanOrEqual(options.maxWords);
      expect(validateCrossword(puzzle).valid).toBe(true);

      const withClues = attachClueCells(puzzle);
      const clueCells = withClues.cells.filter((cell) => cell.type === 'clue');
      expect(clueCells.length).toBeGreaterThan(0);
      expect(validateCrossword(withClues).valid).toBe(true);

      for (const cell of clueCells) {
        expect(cell.clueText).toBeTruthy();
        expect(cell.arrow).toMatch(/^(left|right|up|down)$/);
        expect(cell.clueWordId).toBeTruthy();
      }

      const coveredWords = new Set(clueCells.map((cell) => cell.clueWordId));
      expect(coveredWords.size).toBeGreaterThanOrEqual(
        Math.ceil(puzzle.words.length * 0.8),
      );
    }
  });

  it('resolves words and cells through the public helpers', () => {
    const puzzle = generateCrossword(sources, {
      minWords: 8,
      maxWords: 10,
      seed: 5,
    });
    const word = puzzle.words[0];
    const start = wordCellAt(word, 0);

    expect(getWordAt(puzzle, start.row, start.col, word.direction)?.id).toBe(word.id);
    expect(getWordsAt(puzzle, start.row, start.col).map((entry) => entry.id)).toContain(
      word.id,
    );
    expect(wordCellAt(word, word.length - 1)).toEqual({
      row: word.row + (word.direction === 'down' ? word.length - 1 : 0),
      col: word.col + (word.direction === 'across' ? word.length - 1 : 0),
    });
  });
});
