// src/lib/games/crossword.ts
// Shared crossword engine used by Rebus (classic numbered crossword) and
// Integrame (crossword with the definitions placed inside the grid).

export type Direction = 'across' | 'down';
export type ArrowDirection = 'left' | 'right' | 'up' | 'down';

export interface CrosswordSource {
  /** Original, human readable name, e.g. "Ametist". */
  answer: string;
  /** Full clue shown in the clue list. */
  clue: string;
  /** Compact clue shown inside an integrame cell. */
  shortClue: string;
  /** Crystal slug, used for stable ids and links. */
  slug: string;
}

export interface CrosswordWord {
  id: string;
  number: number;
  direction: Direction;
  /** Normalized answer (A-Z only), used for validation. */
  answer: string;
  /** Original answer, used when revealing the solution. */
  display: string;
  clue: string;
  shortClue: string;
  slug: string;
  row: number;
  col: number;
  length: number;
}

export type CrosswordCellType = 'letter' | 'block' | 'clue';

export interface CrosswordCell {
  row: number;
  col: number;
  type: CrosswordCellType;
  /** Solution letter for letter cells, empty otherwise. */
  solution: string;
  /** Crossword number, present on cells that start a word. */
  number?: number;
  /** Compact definition for integrame clue cells. */
  clueText?: string;
  /** Arrow pointing from a clue cell towards its word. */
  arrow?: ArrowDirection;
  /** Id of the word described by an integrame clue cell. */
  clueWordId?: string;
  /** Number of grid cells the definition spans, starting at this cell. */
  clueSpan?: number;
  /** Axis of the definition span. */
  clueSpanDirection?: Direction;
}

export interface CrosswordPuzzle {
  width: number;
  height: number;
  /** Row-major flat array of width * height cells. */
  cells: CrosswordCell[];
  words: CrosswordWord[];
  across: CrosswordWord[];
  down: CrosswordWord[];
}

export interface CrosswordOptions {
  /** Fixed grid width (integrame). Omit for a dynamically sized rebus grid. */
  width?: number;
  /** Fixed grid height (integrame). Omit for a dynamically sized rebus grid. */
  height?: number;
  minWords: number;
  maxWords: number;
  /** Longest allowed first word. Keeps the grid balanced. */
  firstWordMaxLength?: number;
  /** Stop trying once a puzzle reaches this many words. Defaults to maxWords. */
  targetWords?: number;
  /** Maximum width for a dynamically sized grid (rebus). */
  maxWidth?: number;
  /** Maximum height for a dynamically sized grid (rebus). */
  maxHeight?: number;
  seed?: number;
  attempts?: number;
}

export interface CrosswordValidation {
  valid: boolean;
  errors: string[];
}

export interface CellPosition {
  row: number;
  col: number;
}

interface Bounds {
  minRow: number;
  maxRow: number;
  minCol: number;
  maxCol: number;
}

interface GridCell {
  letter: string;
  across: boolean;
  down: boolean;
}

interface PreparedSource {
  source: CrosswordSource;
  answer: string;
}

interface PlacedWord {
  prepared: PreparedSource;
  row: number;
  col: number;
  direction: Direction;
  intersections: number;
}

interface PlacementCandidate extends CellPosition {
  direction: Direction;
  score: number;
  intersections: number;
}

export function cellKey(row: number, col: number): string {
  return `${row},${col}`;
}

/** Uppercase A-Z answer; Romanian diacritics are folded to their base letter. */
export function normalizeAnswer(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z]/g, '');
}

export function isLetterCell(cell: CrosswordCell): boolean {
  return cell.type === 'letter';
}

export function getWordsAt(
  puzzle: CrosswordPuzzle,
  row: number,
  col: number,
): CrosswordWord[] {
  return puzzle.words.filter((word) => {
    if (word.direction === 'across') {
      return word.row === row && col >= word.col && col < word.col + word.length;
    }
    return word.col === col && row >= word.row && row < word.row + word.length;
  });
}

export function getWordAt(
  puzzle: CrosswordPuzzle,
  row: number,
  col: number,
  direction: Direction,
): CrosswordWord | null {
  return (
    puzzle.words.find((word) => {
      if (word.direction !== direction) return false;
      if (direction === 'across') {
        return word.row === row && col >= word.col && col < word.col + word.length;
      }
      return word.col === col && row >= word.row && row < word.row + word.length;
    }) ?? null
  );
}

/** Returns the position of a cell inside a word, or -1 when it is not part of it. */
export function wordCellIndex(
  word: CrosswordWord,
  row: number,
  col: number,
): number {
  if (word.direction === 'across') {
    if (row !== word.row) return -1;
    const index = col - word.col;
    return index >= 0 && index < word.length ? index : -1;
  }
  if (col !== word.col) return -1;
  const index = row - word.row;
  return index >= 0 && index < word.length ? index : -1;
}

export function wordCellAt(word: CrosswordWord, index: number): CellPosition {
  return {
    row: word.row + (word.direction === 'down' ? index : 0),
    col: word.col + (word.direction === 'across' ? index : 0),
  };
}

export function letterCells(puzzle: CrosswordPuzzle): CrosswordCell[] {
  return puzzle.cells.filter(isLetterCell);
}

export function getCell(
  puzzle: CrosswordPuzzle,
  row: number,
  col: number,
): CrosswordCell | undefined {
  if (row < 0 || row >= puzzle.height || col < 0 || col >= puzzle.width) {
    return undefined;
  }
  return puzzle.cells[row * puzzle.width + col];
}

/**
 * Places a set of words into a crossword grid.
 *
 * The algorithm is a deterministic greedy builder: it starts with a long word,
 * then repeatedly places the best intersecting word, scoring intersections and
 * penalising grid growth. Every attempt is validated (no accidental words, no
 * disconnected islands, no duplicate answers) before it is accepted.
 */
export function generateCrossword(
  sources: CrosswordSource[],
  options: CrosswordOptions,
): CrosswordPuzzle {
  const prepared = prepareSources(sources, options);
  if (prepared.length === 0) {
    throw new Error('Crossword generation needs at least one valid source word.');
  }

  const fixed = options.width !== undefined && options.height !== undefined;
  const width = options.width ?? 0;
  const height = options.height ?? 0;
  const attempts = options.attempts ?? 32;
  const seed = options.seed ?? Math.floor(Math.random() * 0xffffffff);

  let best: CrosswordPuzzle | null = null;
  let bestScore = -Infinity;

  for (let attempt = 0; attempt < attempts; attempt += 1) {
    const puzzle = attemptCrossword(prepared, {
      ...options,
      fixed,
      width,
      height,
      seed: (seed + attempt * 7919) >>> 0,
    });
    if (!puzzle) continue;

    const letters = letterCells(puzzle).length;
    const area = puzzle.width * puzzle.height;
    const density = area > 0 ? letters / area : 0;
    const score = puzzle.words.length * 10000 +
      (fixed ? letters : Math.round(density * 1000));
    if (score > bestScore) {
      best = puzzle;
      bestScore = score;
    }
  }

  if (!best) {
    throw new Error('Could not build a valid crossword from the supplied words.');
  }
  if (best.words.length < options.minWords) {
    throw new Error(
      `Crossword has ${best.words.length} words, below the required minimum of ${options.minWords}.`,
    );
  }
  return best;
}

/**
 * Converts unused block cells into integrame definition cells.
 *
 * A definition occupies a short run of block cells immediately before or after
 * its word, with an arrow on the edge closest to the word. Short clues use one
 * cell, longer clues span up to three cells so the text stays readable. Words
 * whose start and end are both blocked by letters keep their clue in the side
 * list.
 */
export function attachClueCells(puzzle: CrosswordPuzzle): CrosswordPuzzle {
  const cells = puzzle.cells.map((cell) => ({ ...cell }));
  const letterKeys = new Set(
    cells.filter(isLetterCell).map((cell) => cellKey(cell.row, cell.col)),
  );
  const used = new Set<string>();

  interface Segment {
    cells: CellPosition[];
    arrow: ArrowDirection;
    direction: Direction;
  }

  interface Candidate {
    segment: Segment;
    availableSpan: number;
  }

  const segments = new Map<string, Segment[]>();

  for (const word of puzzle.words) {
    const wordSegments: Segment[] = [];

    if (word.direction === 'across') {
      const left: CellPosition[] = [];
      for (let col = word.col - 1; col >= 0; col -= 1) {
        if (letterKeys.has(cellKey(word.row, col))) break;
        left.push({ row: word.row, col });
      }
      if (left.length > 0) {
        wordSegments.push({ cells: left, arrow: 'right', direction: 'across' });
      }

      const right: CellPosition[] = [];
      for (let col = word.col + word.length; col < puzzle.width; col += 1) {
        if (letterKeys.has(cellKey(word.row, col))) break;
        right.push({ row: word.row, col });
      }
      if (right.length > 0) {
        wordSegments.push({ cells: right, arrow: 'left', direction: 'across' });
      }
    } else {
      const above: CellPosition[] = [];
      for (let row = word.row - 1; row >= 0; row -= 1) {
        if (letterKeys.has(cellKey(row, word.col))) break;
        above.push({ row, col: word.col });
      }
      if (above.length > 0) {
        wordSegments.push({ cells: above, arrow: 'down', direction: 'down' });
      }

      const below: CellPosition[] = [];
      for (let row = word.row + word.length; row < puzzle.height; row += 1) {
        if (letterKeys.has(cellKey(row, word.col))) break;
        below.push({ row, col: word.col });
      }
      if (below.length > 0) {
        wordSegments.push({ cells: below, arrow: 'up', direction: 'down' });
      }
    }

    segments.set(word.id, wordSegments);
  }

  const candidatesFor = (word: CrosswordWord): Candidate[] => {
    const list: Candidate[] = [];
    for (const segment of segments.get(word.id) ?? []) {
      list.push({
        segment,
        availableSpan: Math.min(3, segment.cells.length),
      });
    }
    return list;
  };

  const candidates = new Map<string, Candidate[]>();
  for (const word of puzzle.words) {
    candidates.set(word.id, candidatesFor(word));
  }

  // Words with the fewest options are placed first so coverage is maximised.
  const ordered = [...puzzle.words].sort(
    (a, b) => (candidates.get(a.id)?.length ?? 0) - (candidates.get(b.id)?.length ?? 0),
  );

  for (const word of ordered) {
    const desiredSpan = Math.max(1, Math.ceil((word.shortClue?.length ?? 10) / 12));
    const options = candidates.get(word.id) ?? [];

    let placed = false;

    for (const option of options) {
      const maxSpan = Math.min(desiredSpan, option.availableSpan);

      for (let span = maxSpan; span >= 1; span -= 1) {
        // Definitions read in normal reading order: the span starts at the
        // furthest cell for left/above segments, and at the nearest cell for
        // right/below segments.
        const startIndex = option.segment.arrow === 'right' ||
          option.segment.arrow === 'down'
          ? option.segment.cells.length - span
          : 0;
        const start = option.segment.cells[startIndex];
        if (!start) continue;

        const spanCells: CellPosition[] = [];
        let blocked = false;

        for (let index = 0; index < span; index += 1) {
          const row = start.row + (option.segment.direction === 'down' ? index : 0);
          const col = start.col + (option.segment.direction === 'across' ? index : 0);
          const key = cellKey(row, col);
          const cell = cells[row * puzzle.width + col];
          if (used.has(key) || !cell || cell.type !== 'block') {
            blocked = true;
            break;
          }
          spanCells.push({ row, col });
        }

        if (blocked) continue;

        for (const position of spanCells) {
          used.add(cellKey(position.row, position.col));
        }

        const cell = cells[start.row * puzzle.width + start.col];
        cell.type = 'clue';
        cell.clueText = word.shortClue || word.clue.slice(0, 20).toUpperCase();
        cell.arrow = option.segment.arrow;
        cell.clueWordId = word.id;
        cell.clueSpan = span;
        cell.clueSpanDirection = option.segment.direction;
        placed = true;
        break;
      }

      if (placed) break;
    }
  }

  return { ...puzzle, cells };
}

export function validateCrossword(puzzle: CrosswordPuzzle): CrosswordValidation {
  const errors: string[] = [];
  const letters = new Map<string, string>();
  const wordKeys = new Set<string>();

  for (const cell of puzzle.cells) {
    if (cell.type === 'letter') {
      if (!/^[A-Z]$/.test(cell.solution)) {
        errors.push(`Invalid solution letter at ${cellKey(cell.row, cell.col)}.`);
      }
      letters.set(cellKey(cell.row, cell.col), cell.solution);
    }
  }

  const answers = new Set<string>();
  for (const word of puzzle.words) {
    if (answers.has(word.answer)) {
      errors.push(`Duplicate answer ${word.answer}.`);
    }
    answers.add(word.answer);

    if (word.length !== word.answer.length) {
      errors.push(`Word ${word.id} has an inconsistent length.`);
    }
    if (!word.number || word.number < 1) {
      errors.push(`Word ${word.id} has no crossword number.`);
    }

    for (let index = 0; index < word.length; index += 1) {
      const { row, col } = wordCellAt(word, index);
      const key = cellKey(row, col);
      const letter = letters.get(key);
      if (!letter) {
        errors.push(`Word ${word.id} is missing a letter cell at ${key}.`);
        continue;
      }
      if (letter !== word.answer[index]) {
        errors.push(`Word ${word.id} does not match the grid at ${key}.`);
      }
    }

    wordKeys.add(`${word.direction}:${word.row}:${word.col}:${word.length}`);
  }

  // Every maximal run of two or more letters must be a declared word.
  for (let row = 0; row < puzzle.height; row += 1) {
    let col = 0;
    while (col < puzzle.width) {
      if (!letters.has(cellKey(row, col))) {
        col += 1;
        continue;
      }
      const start = col;
      while (col < puzzle.width && letters.has(cellKey(row, col))) col += 1;
      const length = col - start;
      if (length >= 2 && !wordKeys.has(`across:${row}:${start}:${length}`)) {
        errors.push(`Unexpected across run at row ${row}, column ${start}, length ${length}.`);
      }
    }
  }

  for (let col = 0; col < puzzle.width; col += 1) {
    let row = 0;
    while (row < puzzle.height) {
      if (!letters.has(cellKey(row, col))) {
        row += 1;
        continue;
      }
      const start = row;
      while (row < puzzle.height && letters.has(cellKey(row, col))) row += 1;
      const length = row - start;
      if (length >= 2 && !wordKeys.has(`down:${start}:${col}:${length}`)) {
        errors.push(`Unexpected down run at row ${start}, column ${col}, length ${length}.`);
      }
    }
  }

  if (letters.size > 0) {
    const first = letters.keys().next().value as string;
    const visited = new Set<string>([first]);
    const queue = [first];
    while (queue.length > 0) {
      const key = queue.shift() as string;
      const [row, col] = key.split(',').map(Number);
      const neighbours = [
        [row - 1, col],
        [row + 1, col],
        [row, col - 1],
        [row, col + 1],
      ];
      for (const [nextRow, nextCol] of neighbours) {
        const nextKey = cellKey(nextRow, nextCol);
        if (letters.has(nextKey) && !visited.has(nextKey)) {
          visited.add(nextKey);
          queue.push(nextKey);
        }
      }
    }
    if (visited.size !== letters.size) {
      errors.push('Crossword contains disconnected letter islands.');
    }
  }

  return { valid: errors.length === 0, errors };
}

function prepareSources(
  sources: CrosswordSource[],
  options: CrosswordOptions,
): PreparedSource[] {
  const maxLength = options.width !== undefined
    ? Math.max(options.width, options.height ?? options.width) - 2
    : 30;
  const seen = new Set<string>();
  const prepared: PreparedSource[] = [];

  for (const source of sources) {
    if (/\s/.test(source.answer.trim())) continue;
    const answer = normalizeAnswer(source.answer);
    if (answer.length < 3 || answer.length > maxLength) continue;
    if (seen.has(answer)) continue;
    seen.add(answer);
    prepared.push({ source, answer });
  }

  return prepared;
}

function attemptCrossword(
  sources: PreparedSource[],
  options: CrosswordOptions & { fixed: boolean; width: number; height: number; seed: number },
): CrosswordPuzzle | null {
  const { fixed, width, height, seed } = options;
  const rng = mulberry32(seed);
  const bounds: Bounds | null = fixed
    ? { minRow: 0, maxRow: height - 1, minCol: 0, maxCol: width - 1 }
    : null;

  const candidates = shuffle(sources, rng);
  const firstMax = fixed
    ? Math.min(options.firstWordMaxLength ?? 9, width - 2)
    : options.firstWordMaxLength ?? 9;

  let firstPool = candidates.filter((source) => source.answer.length <= firstMax);
  if (firstPool.length === 0) firstPool = candidates;
  const longest = [...firstPool]
    .sort((a, b) => b.answer.length - a.answer.length)
    .slice(0, 12);
  const first = longest[Math.floor(rng() * longest.length)];
  if (!first) return null;

  const centerRow = fixed ? Math.floor(height / 2) : 0;
  const centerCol = fixed ? Math.floor(width / 2) : 0;
  const firstCol = fixed
    ? Math.floor((width - first.answer.length) / 2)
    : -Math.floor(first.answer.length / 2);

  if (!canPlace(new Map(), first.answer, centerRow, firstCol, 'across', bounds)) {
    return null;
  }

  const grid = new Map<string, GridCell>();
  const placed: PlacedWord[] = [];
  placeWord(grid, placed, first, centerRow, firstCol, 'across', 0);

  const used = new Set([first.answer]);
  let added = true;
  let pass = 0;

  while (added && placed.length < options.maxWords && pass < 4) {
    added = false;
    pass += 1;

    for (const candidate of candidates) {
      if (placed.length >= options.maxWords) break;
      if (used.has(candidate.answer)) continue;

      const best = findBestPlacement(grid, placed, candidate, {
        centerRow,
        centerCol,
        fixed,
        bounds,
        rng,
      });
      if (!best) continue;

      placeWord(
        grid,
        placed,
        candidate,
        best.row,
        best.col,
        best.direction,
        best.intersections,
      );
      used.add(candidate.answer);
      added = true;
    }
  }

  return finalizePuzzle(grid, placed, {
    fixed,
    width,
    height,
    maxWidth: options.maxWidth,
    maxHeight: options.maxHeight,
  });
}

function findBestPlacement(
  grid: Map<string, GridCell>,
  placed: PlacedWord[],
  candidate: PreparedSource,
  context: {
    centerRow: number;
    centerCol: number;
    fixed: boolean;
    bounds: Bounds | null;
    rng: () => number;
  },
): PlacementCandidate | null {
  let best: PlacementCandidate | null = null;

  for (const placedWord of placed) {
    for (let placedIndex = 0; placedIndex < placedWord.prepared.answer.length; placedIndex += 1) {
      const placedRow = placedWord.row + (placedWord.direction === 'down' ? placedIndex : 0);
      const placedCol = placedWord.col + (placedWord.direction === 'across' ? placedIndex : 0);
      const letter = placedWord.prepared.answer[placedIndex];

      for (let index = 0; index < candidate.answer.length; index += 1) {
        if (candidate.answer[index] !== letter) continue;

        const direction: Direction = placedWord.direction === 'across' ? 'down' : 'across';
        const row = direction === 'down' ? placedRow - index : placedRow;
        const col = direction === 'across' ? placedCol - index : placedCol;
        const placement = canPlace(grid, candidate.answer, row, col, direction, context.bounds);
        if (!placement) continue;

        let score =
          placement.intersections * 140 +
          candidate.answer.length * 3 -
          (Math.abs(row - context.centerRow) + Math.abs(col - context.centerCol)) * 0.6 +
          context.rng() * 6;

        if (!context.fixed) {
          const dimensions = boundingDimensionsAfter(placed, {
            row,
            col,
            direction,
            length: candidate.answer.length,
          });
          score -= dimensions.width * dimensions.height * 1.2;
          score -= Math.abs(dimensions.width - dimensions.height) * 2.5;
        }

        const beforeRow = direction === 'down' ? row - 1 : row;
        const beforeCol = direction === 'across' ? col - 1 : col;
        if (isEmptyInBounds(grid, beforeRow, beforeCol, context.bounds)) {
          score += 12;
        }

        if (!best || score > best.score) {
          best = {
            row,
            col,
            direction,
            score,
            intersections: placement.intersections,
          };
        }
      }
    }
  }

  return best;
}

function canPlace(
  grid: Map<string, GridCell>,
  answer: string,
  row: number,
  col: number,
  direction: Direction,
  bounds: Bounds | null,
): { intersections: number } | null {
  const length = answer.length;
  const endRow = row + (direction === 'down' ? length - 1 : 0);
  const endCol = col + (direction === 'across' ? length - 1 : 0);

  if (!inBounds(row, col, bounds) || !inBounds(endRow, endCol, bounds)) {
    return null;
  }

  const beforeRow = direction === 'down' ? row - 1 : row;
  const beforeCol = direction === 'across' ? col - 1 : col;
  const afterRow = direction === 'down' ? endRow + 1 : endRow;
  const afterCol = direction === 'across' ? endCol + 1 : endCol;

  if (inBounds(beforeRow, beforeCol, bounds) && grid.has(cellKey(beforeRow, beforeCol))) {
    return null;
  }
  if (inBounds(afterRow, afterCol, bounds) && grid.has(cellKey(afterRow, afterCol))) {
    return null;
  }

  let intersections = 0;

  for (let index = 0; index < length; index += 1) {
    const cellRow = row + (direction === 'down' ? index : 0);
    const cellCol = col + (direction === 'across' ? index : 0);
    const existing = grid.get(cellKey(cellRow, cellCol));

    if (existing) {
      if (existing.letter !== answer[index]) return null;
      if (direction === 'across' ? existing.across : existing.down) return null;
      intersections += 1;
      continue;
    }

    const neighbours: Array<[number, number]> = direction === 'across'
      ? [[cellRow - 1, cellCol], [cellRow + 1, cellCol]]
      : [[cellRow, cellCol - 1], [cellRow, cellCol + 1]];

    for (const [neighbourRow, neighbourCol] of neighbours) {
      if (
        inBounds(neighbourRow, neighbourCol, bounds) &&
        grid.has(cellKey(neighbourRow, neighbourCol))
      ) {
        return null;
      }
    }
  }

  if (grid.size > 0 && intersections === 0) return null;
  return { intersections };
}

function placeWord(
  grid: Map<string, GridCell>,
  placed: PlacedWord[],
  prepared: PreparedSource,
  row: number,
  col: number,
  direction: Direction,
  intersections: number,
): void {
  for (let index = 0; index < prepared.answer.length; index += 1) {
    const cellRow = row + (direction === 'down' ? index : 0);
    const cellCol = col + (direction === 'across' ? index : 0);
    const key = cellKey(cellRow, cellCol);
    const existing = grid.get(key);

    if (existing) {
      if (direction === 'across') existing.across = true;
      else existing.down = true;
    } else {
      grid.set(key, {
        letter: prepared.answer[index],
        across: direction === 'across',
        down: direction === 'down',
      });
    }
  }

  placed.push({ prepared, row, col, direction, intersections });
}

function finalizePuzzle(
  grid: Map<string, GridCell>,
  placed: PlacedWord[],
  options: {
    fixed: boolean;
    width: number;
    height: number;
    maxWidth?: number;
    maxHeight?: number;
  },
): CrosswordPuzzle | null {
  if (placed.length === 0 || grid.size === 0) return null;

  let minRow = Infinity;
  let maxRow = -Infinity;
  let minCol = Infinity;
  let maxCol = -Infinity;

  for (const key of grid.keys()) {
    const [row, col] = key.split(',').map(Number);
    minRow = Math.min(minRow, row);
    maxRow = Math.max(maxRow, row);
    minCol = Math.min(minCol, col);
    maxCol = Math.max(maxCol, col);
  }

  const boundingWidth = maxCol - minCol + 1;
  const boundingHeight = maxRow - minRow + 1;

  if (options.fixed && (boundingWidth > options.width || boundingHeight > options.height)) {
    return null;
  }

  const outWidth = options.fixed ? options.width : boundingWidth;
  const outHeight = options.fixed ? options.height : boundingHeight;

  if (!options.fixed) {
    if (options.maxWidth !== undefined && outWidth > options.maxWidth) return null;
    if (options.maxHeight !== undefined && outHeight > options.maxHeight) return null;
  }
  const outputMinRow = options.fixed
    ? Math.floor((options.height - boundingHeight) / 2)
    : 0;
  const outputMinCol = options.fixed
    ? Math.floor((options.width - boundingWidth) / 2)
    : 0;
  const offsetRow = minRow - outputMinRow;
  const offsetCol = minCol - outputMinCol;

  const translated = placed.map((word) => ({
    ...word,
    row: word.row - offsetRow,
    col: word.col - offsetCol,
  }));

  const letters = new Map<string, string>();
  for (const word of translated) {
    for (let index = 0; index < word.prepared.answer.length; index += 1) {
      const row = word.row + (word.direction === 'down' ? index : 0);
      const col = word.col + (word.direction === 'across' ? index : 0);
      letters.set(cellKey(row, col), word.prepared.answer[index]);
    }
  }

  const numbers = assignNumbers(letters, outWidth, outHeight);
  const words: CrosswordWord[] = translated.map((word) => {
    const number = numbers.get(cellKey(word.row, word.col)) ?? 0;
    return {
      id: `${word.direction}-${number}-${word.prepared.answer}`,
      number,
      direction: word.direction,
      answer: word.prepared.answer,
      display: word.prepared.source.answer,
      clue: word.prepared.source.clue,
      shortClue: word.prepared.source.shortClue,
      slug: word.prepared.source.slug,
      row: word.row,
      col: word.col,
      length: word.prepared.answer.length,
    };
  });

  const cells: CrosswordCell[] = [];
  for (let row = 0; row < outHeight; row += 1) {
    for (let col = 0; col < outWidth; col += 1) {
      const key = cellKey(row, col);
      const letter = letters.get(key);
      cells.push({
        row,
        col,
        type: letter ? 'letter' : 'block',
        solution: letter ?? '',
        number: numbers.get(key),
      });
    }
  }

  const puzzle: CrosswordPuzzle = {
    width: outWidth,
    height: outHeight,
    cells,
    words,
    across: words
      .filter((word) => word.direction === 'across')
      .sort((a, b) => a.number - b.number || a.col - b.col),
    down: words
      .filter((word) => word.direction === 'down')
      .sort((a, b) => a.number - b.number || a.row - b.row),
  };

  const validation = validateCrossword(puzzle);
  return validation.valid ? puzzle : null;
}

function assignNumbers(
  letters: Map<string, string>,
  width: number,
  height: number,
): Map<string, number> {
  const numbers = new Map<string, number>();
  let number = 0;

  for (let row = 0; row < height; row += 1) {
    for (let col = 0; col < width; col += 1) {
      if (!letters.has(cellKey(row, col))) continue;
      const startsAcross =
        letters.has(cellKey(row, col + 1)) && !letters.has(cellKey(row, col - 1));
      const startsDown =
        letters.has(cellKey(row + 1, col)) && !letters.has(cellKey(row - 1, col));
      if (startsAcross || startsDown) {
        number += 1;
        numbers.set(cellKey(row, col), number);
      }
    }
  }

  return numbers;
}

function boundingDimensionsAfter(
  placed: PlacedWord[],
  candidate: { row: number; col: number; direction: Direction; length: number },
): { width: number; height: number } {
  let minRow = candidate.row;
  let maxRow = candidate.row + (candidate.direction === 'down' ? candidate.length - 1 : 0);
  let minCol = candidate.col;
  let maxCol = candidate.col + (candidate.direction === 'across' ? candidate.length - 1 : 0);

  for (const word of placed) {
    minRow = Math.min(minRow, word.row);
    maxRow = Math.max(maxRow, word.row + (word.direction === 'down' ? word.prepared.answer.length - 1 : 0));
    minCol = Math.min(minCol, word.col);
    maxCol = Math.max(maxCol, word.col + (word.direction === 'across' ? word.prepared.answer.length - 1 : 0));
  }

  return {
    width: maxCol - minCol + 1,
    height: maxRow - minRow + 1,
  };
}

function inBounds(row: number, col: number, bounds: Bounds | null): boolean {
  if (!bounds) return true;
  return (
    row >= bounds.minRow &&
    row <= bounds.maxRow &&
    col >= bounds.minCol &&
    col <= bounds.maxCol
  );
}

function isEmptyInBounds(
  grid: Map<string, GridCell>,
  row: number,
  col: number,
  bounds: Bounds | null,
): boolean {
  return inBounds(row, col, bounds) && !grid.has(cellKey(row, col));
}

function shuffle<T>(items: T[], rng: () => number): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(rng() * (index + 1));
    [copy[index], copy[swap]] = [copy[swap], copy[index]];
  }
  return copy;
}

function mulberry32(seed: number): () => number {
  let state = seed;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}
