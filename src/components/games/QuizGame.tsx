// src/components/games/QuizGame.tsx
import { useState, useEffect, useCallback } from 'react';
import type { QuizQuestion, QuizDifficulty } from '@/lib/games/quiz-generator';

interface QuizGameProps {
  questions: QuizQuestion[];
}

export default function QuizGame({ questions }: QuizGameProps) {
  const [difficulty, setDifficulty] = useState<QuizDifficulty>('easy');
  const [gameQuestions, setGameQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [timerId, setTimerId] = useState<number | null>(null);

  const questionCount = { easy: 10, medium: 15, hard: 20 }[difficulty];
  const currentQuestion = gameQuestions[currentIndex];

  useEffect(() => {
    const shuffled = [...questions].sort(() => Math.random() - 0.5);
    setGameQuestions(shuffled.slice(0, questionCount));
    setAnswers(new Array(questionCount).fill(null));
  }, [difficulty, questions]);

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
    setCurrentIndex(0);
    setAnswers(new Array(questionCount).fill(null));
    setTimeElapsed(0);
    startTimer();
  };

  const handleAnswer = (index: number) => {
    setAnswers(prev => {
      const next = [...prev];
      next[currentIndex] = index;
      return next;
    });
  };

  const handleNext = () => {
    if (currentIndex < gameQuestions.length - 1) {
      setCurrentIndex(i => i + 1);
    } else {
      handleFinish();
    }
  };

  const handleFinish = () => {
    stopTimer();
    setFinished(true);
  };

  const handleRestart = () => {
    stopTimer();
    setStarted(false);
    setFinished(false);
    setTimeElapsed(0);
  };

  const score = answers.filter((a, i) => a === gameQuestions[i]?.correctIndex).length;

  if (!started) {
    return (
      <div className="quiz-setup text-center p-8">
        <h2 className="text-2xl font-medium mb-4">Selectează dificultatea</h2>
        <select
          className="select select-bordered w-full max-w-xs mx-auto mb-6"
          value={difficulty}
          onChange={e => setDifficulty(e.target.value as QuizDifficulty)}
        >
          <option value="easy">Ușor — 10 întrebări</option>
          <option value="medium">Mediu — 15 întrebări</option>
          <option value="hard">Greu — 20 întrebări</option>
        </select>
        <button className="btn btn-primary btn-lg" onClick={handleStart}>
          Începe jocul
        </button>
      </div>
    );
  }

  if (finished) {
    const percentage = Math.round((score / gameQuestions.length) * 100);
    return (
      <div className="quiz-results text-center p-8">
        <h2 className="text-2xl font-medium mb-2">Joc terminat!</h2>
        <div className="text-4xl font-bold text-[var(--color-crystal-teal)] mb-2">
          {score} / {gameQuestions.length} ({percentage}%)
        </div>
        <p className="mb-4">Timp: {Math.floor(timeElapsed / 60)}:{String(timeElapsed % 60).padStart(2, '0')}</p>
        <button className="btn btn-primary" onClick={handleRestart}>Joacă din nou</button>
      </div>
    );
  }

  const progress = ((currentIndex + 1) / gameQuestions.length) * 100;

  return (
    <div className="quiz-game">
      <div className="quiz-header flex justify-between items-center mb-6 p-4 bg-[var(--color-bg-elevated)] rounded-lg">
        <div>Întrebarea {currentIndex + 1} din {gameQuestions.length}</div>
        <div className="font-mono text-lg">Timp: {Math.floor(timeElapsed / 60)}:{String(timeElapsed % 60).padStart(2, '0')}</div>
        <div className="w-48">
          <progress value={progress} max={100} className="progress progress-primary w-full" />
        </div>
      </div>

      <div className="quiz-question bg-[var(--color-bg-elevated)] p-6 rounded-lg mb-4">
        <h3 className="text-xl font-medium mb-4">{currentQuestion?.question}</h3>
        <div className="space-y-2">
          {currentQuestion?.options.map((option, i) => (
            <label key={i} className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-[var(--color-bg)]">
              <input
                type="radio"
                name="answer"
                value={i}
                checked={answers[currentIndex] === i}
                onChange={() => handleAnswer(i)}
                className="radio radio-primary"
              />
              <span>{option}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="quiz-actions flex justify-between">
        <button
          className="btn btn-secondary"
          onClick={() => setCurrentIndex(i => Math.max(0, i - 1))}
          disabled={currentIndex === 0}
        >
          Anterioră
        </button>
        <button
          className="btn btn-primary"
          onClick={currentIndex < gameQuestions.length - 1 ? handleNext : handleFinish}
          disabled={answers[currentIndex] === null}
        >
          {currentIndex < gameQuestions.length - 1 ? 'Următoarea' : 'Finalizează'}
        </button>
      </div>
    </div>
  );
}