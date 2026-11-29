// src/components/games/RebusGame.tsx
import { useState, useEffect, useCallback } from 'react';
import type { RebusPuzzle, RebusRow, RebusDifficulty } from '@/lib/games/rebus-generator';

interface RebusGameProps {
  puzzle: RebusPuzzle;
}

export default function RebusGame({ puzzle: initialPuzzle }: RebusGameProps) {
  const [difficulty, setDifficulty] = useState<RebusDifficulty>('easy');
  const [puzzle, setPuzzle] = useState<RebusPuzzle>(initialPuzzle);
  const [answers, setAnswers] = useState<string[]>([]);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [timerId, setTimerId] = useState<number | null>(null);
  const [showSolution, setShowSolution] = useState(false);

  const rowCount = { easy: 10, medium: 12, hard: 15 }[difficulty];

  // Generate new puzzle when difficulty changes
  useEffect(() => {
    if (!started) {
      setAnswers(new Array(rowCount).fill(''));
    }
  }, [difficulty, rowCount, started]);

  const startTimer = useCallback(() => {
    const id = window.setInterval(() => setTimeElapsed(t => t + 1), 1000);
    setTimerId(id);
  }, []);

  const stopTimer = useCallback(() => {
    if (timerId) window.clearInterval(timerId);
  }, [timerId]);

  const handleStart = () => {
    setStarted(true);
    setFinished(false);
    setShowSolution(false);
    setAnswers(new Array(rowCount).fill(''));
    setTimeElapsed(0);
    startTimer();
  };

  const handleAnswerChange = (index: number, value: string) => {
    setAnswers(prev => {
      const next = [...prev];
      next[index] = value.toUpperCase();
      return next;
    });
  };

  const handleCheck = () => {
    stopTimer();
    setFinished(true);
  };

  const handleRestart = () => {
    stopTimer();
    setStarted(false);
    setFinished(false);
    setShowSolution(false);
    setTimeElapsed(0);
  };

  const handleShowSolution = () => {
    stopTimer();
    setShowSolution(true);
    setFinished(true);
  };

  // Calculate score
  let correctCount = 0;
  if (finished) {
    correctCount = puzzle.rows.filter((row, i) => 
      answers[i]?.toUpperCase() === row.answer.toUpperCase()
    ).length;
  }

  const percentage = finished ? Math.round((correctCount / puzzle.rows.length) * 100) : 0;

  if (!started) {
    return (
      <div className="rebus-setup text-center p-8">
        <h2 className="text-2xl font-medium mb-4">Selectează dificultatea</h2>
        <select
          className="select select-bordered w-full max-w-xs mx-auto mb-6"
          value={difficulty}
          onChange={e => setDifficulty(e.target.value as RebusDifficulty)}
        >
          <option value="easy">Ușor — 8-10 rânduri</option>
          <option value="medium">Mediu — 11-13 rânduri</option>
          <option value="hard">Greu — 14-15 rânduri</option>
        </select>
        <button className="btn btn-primary btn-lg" onClick={handleStart}>
          Începe jocul
        </button>
      </div>
    );
  }

  return (
    <div className="rebus-game">
      <div className="rebus-header flex flex-col md:flex-row justify-between items-center gap-4 mb-6 p-4 bg-[var(--color-bg-elevated)] rounded-lg">
        <div className="flex items-center gap-4">
          <div>Rânduri: {puzzle.rows.length}</div>
          <div className="font-mono text-lg">Timp: {Math.floor(timeElapsed / 60)}:{String(timeElapsed % 60).padStart(2, '0')}</div>
        </div>
        <div className="w-48">
          <progress value={(answers.filter(a => a).length / puzzle.rows.length) * 100} max={100} className="progress progress-primary w-full" />
        </div>
      </div>

      <div className="rebus-puzzle space-y-4">
        {puzzle.rows.map((row, index) => (
          <div key={row.id} className="rebus-row bg-[var(--color-bg-elevated)] p-4 rounded-lg">
            <div className="flex items-center gap-4 mb-2">
              <span className="font-mono text-lg w-8 text-center">{index + 1}.</span>
              <div className="flex-1 space-y-1">
                {row.clues.map((clue, ci) => (
                  <span key={ci} className="text-sm text-[var(--color-text-muted)] block">{clue}</span>
                ))}
              </div>
            </div>
            <input
              type="text"
              className="input input-bordered w-full max-w-md"
              value={answers[index] || ''}
              onChange={e => handleAnswerChange(index, e.target.value)}
              placeholder="Răspuns..."
              disabled={finished}
              maxLength={50}
              autoComplete="off"
              style={{ textTransform: 'uppercase' }}
            />
            {finished && (
              <div className={`mt-2 text-sm ${answers[index]?.toUpperCase() === row.answer.toUpperCase() ? 'text-green-500' : 'text-red-500'}`}>
                {answers[index]?.toUpperCase() === row.answer.toUpperCase() ? '✓ Corect' : `✗ Greșit — Corect: ${row.answer}`}
              </div>
            )}
          </div>
        ))}
      </div>

      {showSolution && (
        <div className="rebus-solution mt-6 p-4 bg-[var(--color-bg-elevated)] rounded-lg">
          <h3 className="font-medium mb-2">Soluția acrostic: <span className="font-mono text-[var(--color-crystal-teal)]">{puzzle.solution}</span></h3>
          <p className="text-sm text-[var(--color-text-muted)]">
            {puzzle.rows.map((r, i) => `${i + 1}. ${r.answer}`).join(' | ')}
          </p>
        </div>
      )}

      {!finished ? (
        <div className="rebus-actions flex justify-between mt-6">
          <button className="btn btn-secondary" onClick={handleShowSolution}>
            Arată soluția
          </button>
          <button className="btn btn-primary" onClick={handleCheck} disabled={answers.every(a => !a)}>
            Verifică
          </button>
        </div>
      ) : (
        <div className="rebus-results text-center mt-6 p-8">
          <h2 className="text-2xl font-medium mb-2">Joc terminat!</h2>
          <div className="text-4xl font-bold text-[var(--color-crystal-teal)] mb-2">
            {correctCount} / {puzzle.rows.length} ({percentage}%)
          </div>
          <p className="mb-4">Timp: {Math.floor(timeElapsed / 60)}:{String(timeElapsed % 60).padStart(2, '0')}</p>
          <div className="flex justify-center gap-4">
            <button className="btn btn-primary" onClick={handleRestart}>Joacă din nou</button>
            <button className="btn btn-secondary" onClick={() => setShowSolution(true)}>Vezi soluția</button>
          </div>
        </div>
      )}
    </div>
  );
}