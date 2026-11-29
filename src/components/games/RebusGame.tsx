// src/components/games/RebusGame.tsx
import { useCallback, useState } from 'react';
import type { RebusDifficulty, RebusPuzzle } from '../../lib/games/rebus-generator';
import CrosswordBoard from './CrosswordBoard';
import DifficultyPicker, { type DifficultyOption } from './DifficultyPicker';
import GameHud from './GameHud';
import { formatTime, useGameTimer } from './useGameTimer';
import { useCrosswordGame } from './useCrosswordGame';

interface RebusGameProps {
  puzzles: Record<RebusDifficulty, RebusPuzzle>;
}

const DIFFICULTY_OPTIONS: DifficultyOption<RebusDifficulty>[] = [
  { value: 'easy', label: 'Ușor', detail: '8–10 cuvinte' },
  { value: 'medium', label: 'Mediu', detail: '11–13 cuvinte' },
  { value: 'hard', label: 'Greu', detail: '14–15 cuvinte' },
];

export default function RebusGame({ puzzles }: RebusGameProps) {
  const [difficulty, setDifficulty] = useState<RebusDifficulty>('easy');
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

  const totalLetters = game.letterCells.length;
  const totalWords = puzzle.words.length;

  if (!started) {
    return (
      <div className="game-shell">
        <div className="game-setup">
          <p className="game-eyebrow">Rebus clasic</p>
          <h2 className="game-setup-title">Alege dificultatea</h2>
          <p className="game-setup-text">
            Completează careul cu nume de cristale, folosind definițiile
            numerotate. Cuvintele se încrucișează, ca într-un rebus adevărat.
          </p>

          <DifficultyPicker
            legend="Dificultate rebus"
            options={DIFFICULTY_OPTIONS}
            value={difficulty}
            onChange={setDifficulty}
          />

          <div className="game-setup-facts">
            <span>{totalWords} cuvinte</span>
            <span>{totalLetters} litere</span>
            <span>
              careu {puzzle.width}×{puzzle.height}
            </span>
          </div>

          <button className="btn btn-primary btn-lg" onClick={handleStart}>
            Începe rebusul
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
          { label: 'Litere', value: `${game.filledCount}/${totalLetters}` },
        ]}
        progress={game.progress}
        progressLabel="Progres rebus"
      />

      <div className="game-layout">
        <div className="game-board-column">
          <CrosswordBoard
            puzzle={puzzle}
            values={game.values}
            selected={game.selected}
            direction={game.direction}
            checked={game.checked}
            solved={game.solved}
            disabled={game.solved}
            variant="rebus"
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
            <button
              className="btn btn-secondary"
              onClick={handleRestart}
              type="button"
            >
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

        <aside className="clue-panel" aria-label="Definiții rebus">
          <div className="clue-group">
            <h3 className="clue-group-title">Orizontal</h3>
            <ol className="clue-list">
              {puzzle.across.map((word) => (
                <li key={word.id}>
                  <button
                    type="button"
                    className={`clue-item${game.currentWord?.id === word.id ? ' is-active' : ''}`}
                    onClick={() => game.selectWord(word.id)}
                  >
                    <span className="clue-number">{word.number}</span>
                    <span className="clue-text">{word.clue}</span>
                    <span className="clue-meta">{word.length}</span>
                  </button>
                </li>
              ))}
            </ol>
          </div>

          <div className="clue-group">
            <h3 className="clue-group-title">Vertical</h3>
            <ol className="clue-list">
              {puzzle.down.map((word) => (
                <li key={word.id}>
                  <button
                    type="button"
                    className={`clue-item${game.currentWord?.id === word.id ? ' is-active' : ''}`}
                    onClick={() => game.selectWord(word.id)}
                  >
                    <span className="clue-number">{word.number}</span>
                    <span className="clue-text">{word.clue}</span>
                    <span className="clue-meta">{word.length}</span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </div>

      {game.solved ? (
        <div className="game-result">
          <p className="game-result-eyebrow">Rebus complet</p>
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
