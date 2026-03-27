import { useState, useCallback, useRef, useEffect } from 'react';
import type { Speed } from '../types';
import { SPEED_MS } from '../types';

interface UseSyllableTimerProps {
  totalSyllables: number;
  speed: Speed;
  onComplete: () => void;
}

export function useSyllableTimer({ totalSyllables, speed, onComplete }: UseSyllableTimerProps) {
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef<number | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const cleanup = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const start = useCallback(() => {
    cleanup();
    setCurrentIndex(0);
    setIsRunning(true);

    let idx = 0;
    intervalRef.current = window.setInterval(() => {
      idx++;
      if (idx >= totalSyllables) {
        cleanup();
        setCurrentIndex(totalSyllables - 1);
        setIsRunning(false);
        // Small delay before triggering completion so user sees the last highlight
        setTimeout(() => onCompleteRef.current(), 600);
      } else {
        setCurrentIndex(idx);
      }
    }, SPEED_MS[speed]);
  }, [totalSyllables, speed, cleanup]);

  const reset = useCallback(() => {
    cleanup();
    setCurrentIndex(-1);
    setIsRunning(false);
  }, [cleanup]);

  useEffect(() => {
    return cleanup;
  }, [cleanup]);

  return { currentIndex, isRunning, start, reset };
}
