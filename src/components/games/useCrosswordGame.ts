// src/components/games/useCrosswordGame.ts
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  cellKey,
  getCell,
  getWordAt,
  getWordsAt,
  isLetterCell,
  normalizeAnswer,
  wordCellAt,
  wordCellIndex,
  type CellPosition,
  type CrosswordPuzzle,
  type CrosswordWord,
  type Direction,
} from '../../lib/games/crossword';

interface UseCrosswordGameOptions {
  puzzle: CrosswordPuzzle;
  onSolved?: () => void;
}

function isWordCorrect(
  word: CrosswordWord,
  values: Record<string, string>,
): boolean {
  for (let index = 0; index < word.length; index += 1) {
    const position = wordCellAt(word, index);
    if (values[cellKey(position.row, position.col)] !== word.answer[index]) {
      return false;
    }
  }
  return true;
}

export function useCrosswordGame({ puzzle, onSolved }: UseCrosswordGameOptions) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState<CellPosition | null>(null);
  const [direction, setDirection] = useState<Direction>('across');
  const [checked, setChecked] = useState(false);
  const [solved, setSolved] = useState(false);
  const [status, setStatus] = useState('');

  const letterCells = useMemo(() => puzzle.cells.filter(isLetterCell), [puzzle]);
  const orderedWords = useMemo(
    () => [...puzzle.words].sort((a, b) => a.number - b.number || (a.direction === 'across' ? -1 : 1)),
    [puzzle],
  );

  const currentWord = useMemo(() => {
    if (!selected) return null;
    return (
      getWordAt(puzzle, selected.row, selected.col, direction) ??
      getWordAt(puzzle, selected.row, selected.col, direction === 'across' ? 'down' : 'across')
    );
  }, [direction, puzzle, selected]);

  const filledCount = useMemo(
    () => letterCells.reduce(
      (count, cell) => count + (values[cellKey(cell.row, cell.col)] ? 1 : 0),
      0,
    ),
    [letterCells, values],
  );

  const solvedWords = useMemo(
    () => puzzle.words.filter((word) => isWordCorrect(word, values)).length,
    [puzzle.words, values],
  );

  const progress = letterCells.length > 0
    ? (filledCount / letterCells.length) * 100
    : 0;

  const reset = useCallback(() => {
    setValues({});
    setChecked(false);
    setSolved(false);
    setStatus('');
    const firstWord = puzzle.across[0] ?? puzzle.words[0];
    if (firstWord) {
      setSelected({ row: firstWord.row, col: firstWord.col });
      setDirection(firstWord.direction);
    } else {
      setSelected(null);
      setDirection('across');
    }
  }, [puzzle]);

  useEffect(() => {
    reset();
  }, [reset]);

  const finishIfSolved = useCallback(
    (nextValues: Record<string, string>): boolean => {
      if (letterCells.length === 0) return false;
      const complete = letterCells.every(
        (cell) => nextValues[cellKey(cell.row, cell.col)] === cell.solution,
      );
      if (!complete) return false;
      setSolved(true);
      setChecked(true);
      setStatus('Felicitări! Ai completat careul.');
      onSolved?.();
      return true;
    },
    [letterCells, onSolved],
  );

  const toggleDirection = useCallback(() => {
    if (!selected) return;
    const words = getWordsAt(puzzle, selected.row, selected.col);
    if (words.length < 2) return;
    const next: Direction = direction === 'across' ? 'down' : 'across';
    if (words.some((word) => word.direction === next)) {
      setDirection(next);
    }
  }, [direction, puzzle, selected]);

  const selectCell = useCallback(
    (position: CellPosition, toggle = false) => {
      const words = getWordsAt(puzzle, position.row, position.col);
      if (words.length === 0) return;

      const sameCell =
        selected?.row === position.row && selected?.col === position.col;
      if (toggle && sameCell && words.length > 1) {
        const next: Direction = direction === 'across' ? 'down' : 'across';
        if (words.some((word) => word.direction === next)) {
          setDirection(next);
          return;
        }
      }

      setSelected(position);
      if (!words.some((word) => word.direction === direction)) {
        setDirection(words[0].direction);
      }
    },
    [direction, puzzle, selected],
  );

  const selectWord = useCallback(
    (wordId: string) => {
      const word = puzzle.words.find((entry) => entry.id === wordId);
      if (!word) return;
      setSelected({ row: word.row, col: word.col });
      setDirection(word.direction);
    },
    [puzzle.words],
  );

  const inputLetter = useCallback(
    (position: CellPosition, raw: string) => {
      if (solved) return;

      const normalized = normalizeAnswer(raw);
      if (!normalized && raw !== '') return;

      const key = cellKey(position.row, position.col);
      if (!normalized) {
        setValues((previous) => ({ ...previous, [key]: '' }));
        setChecked(false);
        setStatus('');
        return;
      }

      const letter = normalized.slice(-1);
      const nextValues = { ...values, [key]: letter };
      setValues(nextValues);
      setChecked(false);
      setStatus('');

      if (finishIfSolved(nextValues)) return;

      const word = getWordAt(puzzle, position.row, position.col, direction);
      if (!word) return;
      const index = wordCellIndex(word, position.row, position.col);
      if (index >= 0 && index < word.length - 1) {
        setSelected(wordCellAt(word, index + 1));
      }
    },
    [direction, finishIfSolved, puzzle, solved, values],
  );

  const navigate = useCallback(
    (position: CellPosition, key: string, shiftKey = false) => {
      if (key === 'Tab') {
        if (orderedWords.length === 0) return;
        const active = currentWord
          ?? getWordsAt(puzzle, position.row, position.col)[0]
          ?? orderedWords[0];
        const index = orderedWords.findIndex((word) => word.id === active.id);
        const step = shiftKey ? -1 : 1;
        const next = orderedWords[
          (index + step + orderedWords.length) % orderedWords.length
        ];
        setSelected({ row: next.row, col: next.col });
        setDirection(next.direction);
        return;
      }

      if (key === 'Enter' || key === ' ') {
        toggleDirection();
        return;
      }

      if (key === 'Backspace') {
        const currentKey = cellKey(position.row, position.col);
        if (values[currentKey]) {
          setValues((previous) => ({ ...previous, [currentKey]: '' }));
          setChecked(false);
          setStatus('');
          return;
        }

        const word = getWordAt(puzzle, position.row, position.col, direction);
        if (!word) return;
        const index = wordCellIndex(word, position.row, position.col);
        if (index <= 0) return;
        const previousPosition = wordCellAt(word, index - 1);
        const previousKey = cellKey(previousPosition.row, previousPosition.col);
        setValues((previous) => ({ ...previous, [previousKey]: '' }));
        setSelected(previousPosition);
        setChecked(false);
        setStatus('');
        return;
      }

      if (key === 'Delete') {
        const currentKey = cellKey(position.row, position.col);
        if (!values[currentKey]) return;
        setValues((previous) => ({ ...previous, [currentKey]: '' }));
        setChecked(false);
        setStatus('');
        return;
      }

      if (key === 'Home' || key === 'End') {
        const word = currentWord
          ?? getWordAt(puzzle, position.row, position.col, direction);
        if (!word) return;
        const target = key === 'Home'
          ? wordCellAt(word, 0)
          : wordCellAt(word, word.length - 1);
        setSelected(target);
        return;
      }

      if (
        key === 'ArrowLeft' ||
        key === 'ArrowRight' ||
        key === 'ArrowUp' ||
        key === 'ArrowDown'
      ) {
        const nextDirection: Direction = key === 'ArrowLeft' || key === 'ArrowRight'
          ? 'across'
          : 'down';
        setDirection(nextDirection);

        const word = getWordAt(puzzle, position.row, position.col, nextDirection);
        if (word) {
          const index = wordCellIndex(word, position.row, position.col);
          const step = key === 'ArrowLeft' || key === 'ArrowUp' ? -1 : 1;
          const nextIndex = index + step;
          if (nextIndex >= 0 && nextIndex < word.length) {
            setSelected(wordCellAt(word, nextIndex));
            return;
          }
        }

        const delta: [number, number] = key === 'ArrowLeft'
          ? [0, -1]
          : key === 'ArrowRight'
            ? [0, 1]
            : key === 'ArrowUp'
              ? [-1, 0]
              : [1, 0];
        const cell = getCell(puzzle, position.row + delta[0], position.col + delta[1]);
        if (cell?.type === 'letter') {
          setSelected({ row: position.row + delta[0], col: position.col + delta[1] });
        }
      }
    },
    [currentWord, direction, orderedWords, puzzle, toggleDirection, values],
  );

  const check = useCallback(() => {
    setChecked(true);
    if (finishIfSolved(values)) return;

    const correctWords = puzzle.words.filter((word) => isWordCorrect(word, values)).length;
    const wrongLetters = letterCells.filter((cell) => {
      const value = values[cellKey(cell.row, cell.col)];
      return value && value !== cell.solution;
    }).length;
    const emptyLetters = letterCells.length - filledCount;

    const parts = [
      `Ai completat corect ${correctWords} din ${puzzle.words.length} cuvinte.`,
    ];
    if (wrongLetters > 0) parts.push(`${wrongLetters} litere greșite.`);
    if (emptyLetters > 0) parts.push(`${emptyLetters} litere lipsă.`);
    setStatus(parts.join(' '));
  }, [filledCount, finishIfSolved, letterCells, puzzle.words, values]);

  const revealLetter = useCallback((): CellPosition | null => {
    if (solved) return null;

    const candidates: CellPosition[] = [];
    if (selected) candidates.push(selected);
    if (currentWord) {
      for (let index = 0; index < currentWord.length; index += 1) {
        candidates.push(wordCellAt(currentWord, index));
      }
    }
    for (const cell of letterCells) {
      candidates.push({ row: cell.row, col: cell.col });
    }

    const target = candidates.find((position) => {
      const cell = getCell(puzzle, position.row, position.col);
      if (!cell || cell.type !== 'letter') return false;
      const value = values[cellKey(position.row, position.col)];
      return !value || value !== cell.solution;
    });
    if (!target) return null;

    const cell = getCell(puzzle, target.row, target.col);
    if (!cell) return null;
    const key = cellKey(target.row, target.col);
    const nextValues = { ...values, [key]: cell.solution };
    setValues(nextValues);
    setSelected(target);
    setChecked(false);
    setStatus('Ai dezvăluit o literă.');
    finishIfSolved(nextValues);
    return target;
  }, [currentWord, finishIfSolved, letterCells, puzzle, selected, solved, values]);

  const solve = useCallback(() => {
    const nextValues: Record<string, string> = {};
    for (const cell of letterCells) {
      nextValues[cellKey(cell.row, cell.col)] = cell.solution;
    }
    setValues(nextValues);
    setChecked(true);
    setSolved(true);
    setStatus('Soluție afișată.');
    onSolved?.();
  }, [letterCells, onSolved]);

  return {
    values,
    selected,
    direction,
    checked,
    solved,
    status,
    currentWord,
    letterCells,
    filledCount,
    progress,
    solvedWords,
    reset,
    selectCell,
    selectWord,
    inputLetter,
    navigate,
    toggleDirection,
    check,
    revealLetter,
    solve,
  };
}
