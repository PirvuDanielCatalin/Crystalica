// src/components/games/QuizGame.tsx
import { useState } from 'react';
import {
  QUIZ_DIFFICULTIES,
  type QuizDifficulty,
  type QuizQuestion,
} from '../../lib/games/quiz-generator';
import DifficultyPicker, { type DifficultyOption } from './DifficultyPicker';
import GameHud from './GameHud';
import { formatTime, useGameTimer } from './useGameTimer';

interface QuizGameProps {
  questions: QuizQuestion[];
}

const DIFFICULTY_OPTIONS: DifficultyOption<QuizDifficulty>[] = [
  { value: 'easy', label: 'Ușor', detail: '10 întrebări' },
  { value: 'medium', label: 'Mediu', detail: '15 întrebări' },
  { value: 'hard', label: 'Greu', detail: '20 întrebări' },
];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function QuizGame({ questions }: QuizGameProps) {
  const [difficulty, setDifficulty] = useState<QuizDifficulty>('easy');
  const [gameQuestions, setGameQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const timer = useGameTimer();

  const currentQuestion = gameQuestions[currentIndex];

  const handleStart = () => {
    const count = QUIZ_DIFFICULTIES[difficulty];
    const selected = shuffle(questions).slice(0, count);
    setGameQuestions(selected);
    setAnswers(new Array(selected.length).fill(null));
    setStarted(true);
    setFinished(false);
    setCurrentIndex(0);
    timer.start();
  };

  const handleAnswer = (index: number) => {
    setAnswers((prev) => {
      const next = [...prev];
      next[currentIndex] = index;
      return next;
    });
  };

  const handleNext = () => {
    if (currentIndex < gameQuestions.length - 1) {
      setCurrentIndex((i) => i + 1);
    } else {
      handleFinish();
    }
  };

  const handleFinish = () => {
    timer.stop();
    setFinished(true);
  };

  const handleRestart = () => {
    timer.stop();
    setStarted(false);
    setFinished(false);
  };

  const score = answers.filter((a, i) => a === gameQuestions[i]?.correctIndex).length;

  if (!started) {
    return (
      <div className="game-shell">
        <div className="game-setup">
          <p className="game-eyebrow">Quiz cristale</p>
          <h2 className="game-setup-title">Alege dificultatea</h2>
          <p className="game-setup-text">
            Răspunde la întrebări despre cristale, proprietățile și originile
            lor. Poți reveni la întrebările anterioare înainte de finalizare.
          </p>

          <DifficultyPicker
            legend="Dificultate quiz"
            options={DIFFICULTY_OPTIONS}
            value={difficulty}
            onChange={setDifficulty}
          />

          <button className="btn btn-primary btn-lg" onClick={handleStart}>
            Începe quiz-ul
          </button>
        </div>
      </div>
    );
  }

  if (finished) {
    const percentage = gameQuestions.length > 0
      ? Math.round((score / gameQuestions.length) * 100)
      : 0;
    return (
      <div className="game-shell">
        <div className="game-result">
          <p className="game-result-eyebrow">Quiz finalizat</p>
          <h2 className="game-result-title">
            {score} / {gameQuestions.length}
          </h2>
          <p className="game-result-text">
            Scor {percentage}% · Timp {formatTime(timer.seconds)}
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
              }}
              type="button"
            >
              Schimbă dificultatea
            </button>
          </div>
        </div>
      </div>
    );
  }

  const progress = gameQuestions.length > 0
    ? ((currentIndex + 1) / gameQuestions.length) * 100
    : 0;

  return (
    <div className="game-shell">
      <GameHud
        stats={[
          { label: 'Timp', value: formatTime(timer.seconds) },
          { label: 'Întrebarea', value: `${currentIndex + 1}/${gameQuestions.length}` },
        ]}
        progress={progress}
        progressLabel="Progres quiz"
      />

      <div className="quiz-card">
        <p className="quiz-counter">
          Întrebarea {currentIndex + 1} din {gameQuestions.length}
        </p>
        <h3 className="quiz-question">{currentQuestion?.question}</h3>

        <div className="quiz-options" role="radiogroup" aria-label="Variante de răspuns">
          {currentQuestion?.options.map((option, i) => {
            const selected = answers[currentIndex] === i;
            return (
              <button
                key={i}
                type="button"
                role="radio"
                aria-checked={selected}
                className={`quiz-option${selected ? ' is-selected' : ''}`}
                onClick={() => handleAnswer(i)}
              >
                <span className="quiz-option-marker" aria-hidden="true">
                  {String.fromCharCode(65 + i)}
                </span>
                <span className="quiz-option-text">{option}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="game-actions">
        <button
          className="btn btn-secondary"
          onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
          disabled={currentIndex === 0}
          type="button"
        >
          Anterioră
        </button>
        <button
          className="btn btn-primary"
          onClick={handleNext}
          disabled={answers[currentIndex] === null || answers[currentIndex] === undefined}
          type="button"
        >
          {currentIndex < gameQuestions.length - 1 ? 'Următoarea' : 'Finalizează'}
        </button>
      </div>
    </div>
  );
}
