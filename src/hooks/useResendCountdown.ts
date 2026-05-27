import { useCallback, useEffect, useRef, useState } from 'react';

interface UseResendCountdownResult {
  seconds: number;
  isActive: boolean;
  start: () => void;
}

/**
 * Countdown for "resend code" buttons. Starts at `initialSeconds`,
 * ticks down once per second, stops at 0. `start()` (re)arms the
 * countdown — safe to call mid-countdown (it resets to initial).
 *
 * The interval is cleared on unmount, so leaving the screen while
 * the countdown is running does not leak a timer.
 */
export function useResendCountdown(initialSeconds = 60): UseResendCountdownResult {
  const [seconds, setSeconds] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clear = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const start = useCallback(() => {
    clear();
    setSeconds(initialSeconds);
    intervalRef.current = setInterval(() => {
      setSeconds((prev) => {
        if (prev <= 1) {
          clear();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, [clear, initialSeconds]);

  useEffect(() => clear, [clear]);

  return { seconds, isActive: seconds > 0, start };
}
