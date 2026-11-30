// src/components/games/CrosswordBoard.tsx
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  cellKey,
  getWordAt,
  wordCellAt,
  type ArrowDirection,
  type CellPosition,
  type CrosswordCell,
  type CrosswordPuzzle,
  type Direction,
} from '../../lib/games/crossword';

interface CrosswordBoardProps {
  puzzle: CrosswordPuzzle;
  values: Record<string, string>;
  selected: CellPosition | null;
  direction: Direction;
  checked: boolean;
  solved: boolean;
  disabled: boolean;
  variant: 'rebus' | 'integrame';
  onSelect: (position: CellPosition, toggle?: boolean) => void;
  onClueSelect: (wordId: string) => void;
  onInput: (position: CellPosition, value: string) => void;
  onNavigate: (position: CellPosition, key: string, shiftKey?: boolean) => void;
  onToggleDirection: () => void;
}

function arrowGlyph(arrow: ArrowDirection | undefined): string {
  switch (arrow) {
    case 'left': return '←';
    case 'right': return '→';
    case 'up': return '↑';
    case 'down': return '↓';
    default: return '';
  }
}

function cellLabel(cell: CrosswordCell): string {
  const base = `Rândul ${cell.row + 1}, coloana ${cell.col + 1}`;
  return cell.number ? `${base}, începutul cuvântului ${cell.number}` : base;
}

export default function CrosswordBoard({
  puzzle,
  values,
  selected,
  direction,
  checked,
  solved,
  disabled,
  variant,
  onSelect,
  onClueSelect,
  onInput,
  onNavigate,
  onToggleDirection,
}: CrosswordBoardProps) {
  const [zoom, setZoom] = useState(1);
  const gridRef = useRef<HTMLDivElement>(null);

  const currentWord = useMemo(() => {
    if (!selected) return null;
    return (
      getWordAt(puzzle, selected.row, selected.col, direction) ??
      getWordAt(puzzle, selected.row, selected.col, direction === 'across' ? 'down' : 'across')
    );
  }, [direction, puzzle, selected]);

  const currentWordCells = useMemo(() => {
    const keys = new Set<string>();
    if (!currentWord) return keys;
    for (let index = 0; index < currentWord.length; index += 1) {
      const position = wordCellAt(currentWord, index);
      keys.add(cellKey(position.row, position.col));
    }
    return keys;
  }, [currentWord]);

  const selectedKey = selected ? cellKey(selected.row, selected.col) : null;

  const coveredKeys = useMemo(() => {
    const keys = new Set<string>();
    for (const cell of puzzle.cells) {
      if (cell.type !== 'clue' || !cell.clueSpan || cell.clueSpan < 2) continue;
      const direction = cell.clueSpanDirection ?? 'across';
      for (let index = 1; index < cell.clueSpan; index += 1) {
        keys.add(
          cellKey(
            cell.row + (direction === 'down' ? index : 0),
            cell.col + (direction === 'across' ? index : 0),
          ),
        );
      }
    }
    return keys;
  }, [puzzle.cells]);

  const baseCellSize = variant === 'integrame'
    ? puzzle.width <= 10
      ? 52
      : puzzle.width <= 15
        ? 42
        : 34
    : Math.max(
        26,
        Math.min(
          44,
          Math.floor(760 / puzzle.width),
          Math.floor(620 / puzzle.height),
        ),
      );
  const cellSize = Math.max(20, Math.round(baseCellSize * zoom));

  useEffect(() => {
    if (!selected) return;
    const grid = gridRef.current;
    if (!grid) return;
    const input = grid.querySelector<HTMLInputElement>(
      '.crossword-cell.is-selected input',
    );
    if (!input) return;
    if (document.activeElement !== input) {
      input.focus({ preventScroll: true });
    }
    input.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [selected]);

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>,
    position: CellPosition,
  ) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;

    const key = event.key;
    if (
      key === 'Enter' ||
      key === ' ' ||
      key === 'Tab' ||
      key === 'Backspace' ||
      key === 'Delete' ||
      key === 'Home' ||
      key === 'End' ||
      key.startsWith('Arrow')
    ) {
      event.preventDefault();
      onNavigate(position, key, event.shiftKey);
      return;
    }

    if (key.length === 1) {
      event.preventDefault();
      onInput(position, key);
    }
  };

  const gridStyle = {
    gridTemplateColumns: `repeat(${puzzle.width}, ${cellSize}px)`,
    '--cell-size': `${cellSize}px`,
  } as React.CSSProperties;

  return (
    <div
      className={`crossword-board crossword-board--${variant}`}
      data-width={puzzle.width}
      data-height={puzzle.height}
      data-variant={variant}
    >
      <div className="crossword-board-toolbar">
        <span className="crossword-board-hint">
          {variant === 'rebus'
            ? 'Click pe o literă și tastează. Enter schimbă direcția.'
            : 'Click pe o definiție sau pe o literă. Săgețile arată direcția.'}
        </span>
        <div className="crossword-board-tools">
          <button
            type="button"
            className="crossword-direction"
            onClick={onToggleDirection}
            aria-label={`Schimbă direcția (acum ${direction === 'across' ? 'orizontal' : 'vertical'})`}
          >
            {direction === 'across' ? '↔ Orizontal' : '↕ Vertical'}
          </button>
          <div className="crossword-zoom" aria-label="Zoom careu">
            <button
              type="button"
              onClick={() => setZoom((value) => Math.max(0.7, Math.round((value - 0.1) * 10) / 10))}
              aria-label="Micșorează careul"
            >
              −
            </button>
            <span aria-live="polite">{Math.round(zoom * 100)}%</span>
            <button
              type="button"
              onClick={() => setZoom((value) => Math.min(1.6, Math.round((value + 0.1) * 10) / 10))}
              aria-label="Mărește careul"
            >
              +
            </button>
          </div>
        </div>
      </div>

      <div className="crossword-scroll">
        <div
          ref={gridRef}
          className="crossword-grid"
          style={gridStyle}
          role="grid"
          aria-label={variant === 'rebus' ? 'Careu rebus' : 'Careu integrame'}
        >
          {puzzle.cells.map((cell) => {
            const key = cellKey(cell.row, cell.col);
            if (coveredKeys.has(key)) return null;
            const isSelected = key === selectedKey;
            const isInWord = currentWordCells.has(key) ||
              (cell.type === 'clue' && cell.clueWordId === currentWord?.id);
            const value = values[key] ?? '';
            const isCorrect = cell.type === 'letter' && (solved || (checked && value !== '' && value === cell.solution));
            const isWrong = cell.type === 'letter' && checked && !solved && value !== '' && value !== cell.solution;

            const classes = [
              'crossword-cell',
              `crossword-cell--${cell.type}`,
              isSelected ? 'is-selected' : '',
              isInWord ? 'is-in-word' : '',
              isCorrect ? 'is-correct' : '',
              isWrong ? 'is-wrong' : '',
            ].filter(Boolean).join(' ');

            const span = cell.type === 'clue' ? Math.max(1, cell.clueSpan ?? 1) : 1;
            const spanDirection = cell.clueSpanDirection ?? 'across';
            const positionStyle: React.CSSProperties = {
              gridRow: spanDirection === 'down' ? `${cell.row + 1} / span ${span}` : cell.row + 1,
              gridColumn: spanDirection === 'across' ? `${cell.col + 1} / span ${span}` : cell.col + 1,
            };

            if (cell.type === 'block') {
              return (
                <div
                  key={key}
                  className={classes}
                  style={positionStyle}
                  role="gridcell"
                  aria-label="Celulă blocată"
                />
              );
            }

            if (cell.type === 'clue') {
              const clueWord = cell.clueWordId
                ? puzzle.words.find((word) => word.id === cell.clueWordId)
                : undefined;
              return (
                <div key={key} className={classes} style={positionStyle} role="gridcell">
                  <button
                    type="button"
                    className="crossword-clue-button"
                    onClick={() => {
                      if (cell.clueWordId) onClueSelect(cell.clueWordId);
                    }}
                    title={clueWord?.clue}
                    aria-label={`Definiție: ${clueWord?.clue ?? cell.clueText ?? ''}`}
                  >
                    <span className="crossword-clue-text">{cell.clueText}</span>
                    <span
                      className={`crossword-clue-arrow crossword-clue-arrow--${cell.arrow ?? 'right'}`}
                      aria-hidden="true"
                    >
                      {arrowGlyph(cell.arrow)}
                    </span>
                  </button>
                </div>
              );
            }

            return (
              <div
                key={key}
                className={classes}
                style={positionStyle}
                role="gridcell"
                data-status={isCorrect ? 'correct' : isWrong ? 'wrong' : undefined}
                onMouseDown={() => onSelect({ row: cell.row, col: cell.col }, true)}
              >
                {cell.number ? (
                  <span className="crossword-number" aria-hidden="true">
                    {cell.number}
                  </span>
                ) : null}
                <input
                  type="text"
                  value={value}
                  onChange={(event) => onInput({ row: cell.row, col: cell.col }, event.target.value)}
                  onKeyDown={(event) => handleKeyDown(event, { row: cell.row, col: cell.col })}
                  onFocus={(event) => {
                    onSelect({ row: cell.row, col: cell.col }, false);
                    event.currentTarget.select();
                  }}
                  maxLength={1}
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  inputMode="text"
                  disabled={disabled}
                  aria-label={cellLabel(cell)}
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
