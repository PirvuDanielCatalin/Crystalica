// src/components/games/IntegrameGame.tsx
import { useState, useEffect, useCallback, useRef } from 'react';
import type { IntegrameGrid, Cell, IntegrameDifficulty } from '@/lib/games/integrame-generator';

interface IntegrameGameProps {
  grid: IntegrameGrid;
}

export default function IntegrameGame({ grid: initialGrid }: IntegrameGameProps) {
  const [difficulty, setDifficulty] = useState<IntegrameDifficulty>('easy');
  const [grid, setGrid] = useState<IntegrameGrid>(initialGrid);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [timerId, setTimerId] = useState<number | null>(null);
  const [revealedCount, setRevealedCount] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const cellSize = Math.min(
    Math.floor(800 / grid.width),
    Math.floor(500 / grid.height),
    30
  );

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
    setTimeElapsed(0);
    setRevealedCount(0);
    setHintsUsed(0);
    // Reset all cells to unrevealed
    setGrid(prev => ({
      ...prev,
      cells: prev.cells.map(c => ({ ...c, revealed: false }))
    }));
    startTimer();
  };

  const handleCellClick = (x: number, y: number) => {
    if (finished) return;
    
    setGrid(prev => {
      const cellIndex = prev.cells.findIndex(c => c.x === x && c.y === y);
      if (cellIndex === -1) return prev;
      
      const cell = prev.cells[cellIndex];
      if (cell.revealed) return prev;
      
      const newCells = [...prev.cells];
      newCells[cellIndex] = { ...cell, revealed: true };
      
      setRevealedCount(prevCount => prevCount + 1);
      
      // Check if all cells revealed
      if (prevCount + 1 === prev.cells.length) {
        stopTimer();
        setFinished(true);
      }
      
      return { ...prev, cells: newCells };
    });
  };

  const handleHint = () => {
    if (finished || hintsUsed >= 3) return;
    
    setGrid(prev => {
      const unrevealed = prev.cells.filter(c => !c.revealed);
      if (unrevealed.length === 0) return prev;
      
      // Reveal 3 random cells
      const toReveal = unrevealed
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);
      
      const newCells = prev.cells.map(cell => {
        if (toReveal.some(r => r.x === cell.x && r.y === cell.y)) {
          return { ...cell, revealed: true };
        }
        return cell;
      });
      
      setRevealedCount(prevCount => prevCount + toReveal.length);
      setHintsUsed(prev => prev + 1);
      
      // Check win condition
      if (prevCount + toReveal.length === prev.cells.length) {
        stopTimer();
        setFinished(true);
      }
      
      return { ...prev, cells: newCells };
    });
  };

  const handleRestart = () => {
    stopTimer();
    setStarted(false);
    setFinished(false);
    setTimeElapsed(0);
    setRevealedCount(0);
    setHintsUsed(0);
    // Regenerate grid
    setGrid(prev => ({
      ...prev,
      cells: prev.cells.map(c => ({ ...c, revealed: false }))
    }));
  };

  // Draw canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const dpr = window.devicePixelRatio || 1;
    canvas.width = grid.width * cellSize * dpr;
    canvas.height = grid.height * cellSize * dpr;
    canvas.style.width = `${grid.width * cellSize}px`;
    canvas.style.height = `${grid.height * cellSize}px`;
    ctx.scale(dpr, dpr);
    
    // Draw cells
    grid.cells.forEach(cell => {
      const x = cell.x * cellSize;
      const y = cell.y * cellSize;
      
      if (cell.revealed) {
        // Draw actual color
        ctx.fillStyle = cell.color;
      } else {
        // Draw hidden (gray)
        ctx.fillStyle = '#4a4a4a';
      }
      
      ctx.fillRect(x, y, cellSize, cellSize);
      
      // Grid lines
      ctx.strokeStyle = 'rgba(255,255,255,0.1)';
      ctx.lineWidth = 0.5;
      ctx.strokeRect(x, y, cellSize, cellSize);
    });
    
    // Draw solution overlay if finished
    if (finished) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
      ctx.fillRect(0, 0, grid.width * cellSize, grid.height * cellSize);
    }
  }, [grid, cellSize, finished]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!started || finished) return;
    
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    
    const x = Math.floor((e.clientX - rect.left) / cellSize);
    const y = Math.floor((e.clientY - rect.top) / cellSize);
    
    if (x >= 0 && x < grid.width && y >= 0 && y < grid.height) {
      handleCellClick(x, y);
    }
  };

  const progress = grid.cells.length > 0 ? (revealedCount / grid.cells.length) * 100 : 0;

  if (!started) {
    return (
      <div className="integrame-setup text-center p-8">
        <h2 className="text-2xl font-medium mb-4">Selectează dificultatea</h2>
        <select
          className="select select-bordered w-full max-w-xs mx-auto mb-6"
          value={difficulty}
          onChange={e => setDifficulty(e.target.value as IntegrameDifficulty)}
        >
          <option value="easy">Ușor — 10×10 (100 celule)</option>
          <option value="medium">Mediu — 15×20 (300 celule)</option>
          <option value="hard">Greu — 20×30 (600 celule)</option>
        </select>
        <p className="text-sm text-[var(--color-text-muted)] mb-4">
          Grid: {({ easy: '10×10', medium: '15×20', hard: '20×30' })[difficulty]} — Culori din cristale reale
        </p>
        <button className="btn btn-primary btn-lg" onClick={handleStart}>
          Începe jocul
        </button>
      </div>
    );
  }

  return (
    <div className="integrame-game">
      <div className="integrame-header flex flex-col md:flex-row justify-between items-center gap-4 mb-6 p-4 bg-[var(--color-bg-elevated)] rounded-lg">
        <div className="flex flex-wrap items-center gap-4">
          <div>Grid: {grid.width}×{grid.height}</div>
          <div className="font-mono text-lg">Timp: {Math.floor(timeElapsed / 60)}:{String(timeElapsed % 60).padStart(2, '0')}</div>
          <div>Progres: {revealedCount} / {grid.cells.length}</div>
          <div>Indicii: {hintsUsed}/3</div>
        </div>
        <div className="w-48">
          <progress value={progress} max={100} className="progress progress-primary w-full" />
        </div>
      </div>

      <div className="integrame-canvas-container" style={{ 
        width: `${grid.width * cellSize}px`, 
        height: `${grid.height * cellSize}px`,
        maxWidth: '100%',
        overflow: 'auto'
      }}>
        <canvas
          ref={canvasRef}
          onClick={handleCanvasClick}
          className="border border-[var(--color-border)] rounded-lg"
          style={{ 
            width: `${grid.width * cellSize}px`, 
            height: `${grid.height * cellSize}px`,
            cursor: started && !finished ? 'crosshair' : 'default',
            imageRendering: 'pixelated'
          }}
        />
      </div>

      <div className="integrame-actions flex flex-wrap justify-center gap-4 mt-6">
        <button className="btn btn-secondary" onClick={handleHint} disabled={finished || hintsUsed >= 3}>
          {hintsUsed >= 3 ? 'Indicii epuizate (3/3)' : `Indiciu (${3 - hintsUsed} rămase)`}
        </button>
        {!finished && (
          <button className="btn btn-warning" onClick={handleRestart}>
            Restartează
          </button>
        )}
      </div>

      {finished && (
        <div className="integrame-results text-center mt-6 p-8 bg-[var(--color-bg-elevated)] rounded-lg">
          <h2 className="text-2xl font-medium mb-2 text-green-500">🎉 Felicitări! Ai completat integrama!</h2>
          <div className="text-4xl font-bold text-[var(--color-crystal-teal)] mb-2">
            Timp: {Math.floor(timeElapsed / 60)}:{String(timeElapsed % 60).padStart(2, '0')}
          </div>
          <p className="mb-4">Indicii folosite: {hintsUsed}/3</p>
          <button className="btn btn-primary" onClick={handleRestart}>Joacă din nou</button>
        </div>
      )}
    </div>
  );
}