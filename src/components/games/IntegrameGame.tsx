// src/components/games/IntegrameGame.tsx
import { useCallback, useState } from 'react';
import type {
  IntegrameDifficulty,
  IntegramePuzzle,
} from '../../lib/games/integrame-generator';
import CrosswordBoard from './CrosswordBoard';
import DifficultyPicker, { type DifficultyOption } from './DifficultyPicker';
import GameHud from './GameHud';
import { formatTime, useGameTimer } from './useGameTimer';
import { useCrosswordGame } from './useCrosswordGame';

interface IntegrameGameProps {
  puzzles: Record<IntegrameDifficulty, IntegramePuzzle>;
}

const DIFFICULTY_OPTIONS: DifficultyOption<IntegrameDifficulty>[] = [
  { value: 'easy', label: 'Ușor', detail: '10×10' },
  { value: 'medium', label: 'Mediu', detail: '15×20' },
  { value: 'hard', label: 'Greu', detail: '20×30' },
];

export default function IntegrameGame({ puzzles }: IntegrameGameProps) {
  const [difficulty, setDifficulty] = useState<IntegrameDifficulty>('easy');
  const [started, setStarted] = useState(false);
  const timer = useGameTimer();
  const puzzle = puzzles[difficulty];

  const handleSolved = useCallback(() => {
    timer.stop();
  }, [timer.stop]);

  const game = useCrosswordGame({ puzzle, onSolved: handleSolved });

  const handleStart = () => {
    game.reset();
    timer.start();
    setStarted(true);
  };

  const handleRestart = () => {
    game.reset();
    timer.start();
  };

  const handleShowSolution = () => {
    timer.stop();
    game.solve();
  };

  const clueCellCount = puzzle.cells.filter((cell) => cell.type === 'clue').length;
  const totalWords = puzzle.words.length;

  if (!started) {
    return (
      <div className="game-shell">
        <div className="game-setup">
          <p className="game-eyebrow">Integramă</p>
          <h2 className="game-setup-title">Alege dificultatea</h2>
          <p className="game-setup-text">
            Fiecare definiție stă chiar în careu, lângă cuvântul pe care îl
            descrie. Urmează săgeata și completează numele cristalului.
          </p>

          <DifficultyPicker
            legend="Dificultate integramă"
            options={DIFFICULTY_OPTIONS}
            value={difficulty}
            onChange={setDifficulty}
          />

          <div className="game-setup-facts">
            <span>
              careu {puzzle.width}×{puzzle.height}
            </span>
            <span>{totalWords} cuvinte</span>
            <span>{clueCellCount} definiții în careu</span>
          </div>

          <button className="btn btn-primary btn-lg" onClick={handleStart}>
            Începe integrama
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="game-shell">
      <GameHud
        stats={[
          { label: 'Timp', value: formatTime(timer.seconds) },
          { label: 'Cuvinte', value: `${game.solvedWords}/${totalWords}` },
          { label: 'Litere', value: `${game.filledCount}/${game.letterCells.length}` },
        ]}
        progress={game.progress}
        progressLabel="Progres integramă"
      />

      <div className="game-layout game-layout--integrame">
        <div className="game-board-column">
          <CrosswordBoard
            puzzle={puzzle}
            values={game.values}
            selected={game.selected}
            direction={game.direction}
            checked={game.checked}
            solved={game.solved}
            disabled={game.solved}
            variant="integrame"
            onSelect={game.selectCell}
            onClueSelect={game.selectWord}
            onInput={game.inputLetter}
            onNavigate={game.navigate}
            onToggleDirection={game.toggleDirection}
          />

          <p className="game-status" role="status" aria-live="polite">
            {game.status}
          </p>

          <div className="game-actions">
            <button className="btn btn-secondary" onClick={handleRestart} type="button">
              Reîncepe
            </button>
            <button
              className="btn btn-secondary"
              onClick={game.revealLetter}
              disabled={game.solved}
              type="button"
            >
              Dezvăluie o literă
            </button>
            <button
              className="btn btn-secondary"
              onClick={handleShowSolution}
              disabled={game.solved}
              type="button"
            >
              Arată soluția
            </button>
            <button
              className="btn btn-primary"
              onClick={game.check}
              disabled={game.solved || game.filledCount === 0}
              type="button"
            >
              Verifică
            </button>
          </div>
        </div>

        <aside className="clue-panel clue-panel--compact" aria-label="Definiții integramă">
          <h3 className="clue-group-title">Definiții</h3>
          <p className="clue-panel-hint">
            Definițiile sunt plasate direct în careu. Lista de mai jos este un
            ajutor pentru cuvintele fără celulă de definiție.
          </p>
          <ol className="clue-list clue-list--compact">
            {[...puzzle.words]
              .sort((a, b) => a.number - b.number)
              .map((word) => (
                <li key={word.id}>
                  <button
                    type="button"
                    className={`clue-item${game.currentWord?.id === word.id ? ' is-active' : ''}`}
                    onClick={() => game.selectWord(word.id)}
                  >
                    <span className="clue-number">{word.number}</span>
                    <span className="clue-text">{word.clue}</span>
                    <span className="clue-meta">
                      {word.direction === 'across' ? '→' : '↓'}
                    </span>
                  </button>
                </li>
              ))}
          </ol>
        </aside>
      </div>

      {game.solved ? (
        <div className="game-result">
          <p className="game-result-eyebrow">Integramă completă</p>
          <h2 className="game-result-title">Felicitări!</h2>
          <p className="game-result-text">
            Ai rezolvat {totalWords} cuvinte în {formatTime(timer.seconds)}.
          </p>
          <div className="game-actions game-actions--center">
            <button className="btn btn-primary" onClick={handleRestart} type="button">
              Joacă din nou
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => {
                setStarted(false);
                timer.stop();
                game.reset();
              }}
              type="button"
            >
              Schimbă dificultatea
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
