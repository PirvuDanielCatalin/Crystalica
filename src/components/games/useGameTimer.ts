// src/components/games/useGameTimer.ts
import { useCallback, useEffect, useRef, useState } from 'react';

export function formatTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, '0')}`;
}

export function useGameTimer() {
  const [seconds, setSeconds] = useState(0);
  const intervalRef = useRef<number | null>(null);

  const stop = useCallback(() => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const start = useCallback(() => {
    stop();
    setSeconds(0);
    intervalRef.current = window.setInterval(() => {
      setSeconds((value) => value + 1);
    }, 1000);
  }, [stop]);

  useEffect(() => stop, [stop]);

  return { seconds, start, stop };
}
