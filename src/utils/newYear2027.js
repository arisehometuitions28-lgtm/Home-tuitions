import { useState, useEffect } from 'react';

const JAN_1_2027_START_MS = new Date(2027, 0, 1, 0, 0, 0).getTime();
const JAN_1_2027_END_MS = new Date(2027, 0, 2, 0, 0, 0).getTime(); // Jan 1 2027 24:00:00

/**
 * Returns the New Year 2027 state for a given Date:
 * - Before Jan 1, 2027 00:00:00 -> ADVANCE ("Advance Happy New Year 2027")
 * - Jan 1, 2027 00:00:00 to 24:00:00 -> NEW_YEAR_DAY ("Happy New Year 2027")
 * - After Jan 1, 2027 24:00:00 -> NORMAL (all New Year decorations removed)
 */
export const getNewYear2027Phase = (now = new Date()) => {
  const ts = now.getTime();

  if (ts < JAN_1_2027_START_MS) {
    return {
      phase: 'ADVANCE',
      isDecorActive: true,
      isNewYearDay: false,
      greetingShort: 'Advance Happy New Year',
      greetingUpper: 'ADVANCE HAPPY NEW YEAR',
      fullGreeting: 'Advance Happy New Year 2027',
      fullGreetingUpper: 'ADVANCE HAPPY NEW YEAR 2027'
    };
  }

  if (ts < JAN_1_2027_END_MS) {
    return {
      phase: 'NEW_YEAR_DAY',
      isDecorActive: true,
      isNewYearDay: true,
      greetingShort: 'Happy New Year',
      greetingUpper: 'HAPPY NEW YEAR',
      fullGreeting: 'Happy New Year 2027',
      fullGreetingUpper: 'HAPPY NEW YEAR 2027'
    };
  }

  return {
    phase: 'NORMAL',
    isDecorActive: false,
    isNewYearDay: false,
    greetingShort: '',
    greetingUpper: '',
    fullGreeting: '',
    fullGreetingUpper: ''
  };
};

/**
 * Backward-compatible helper: true through Jan 1, 2027 24:00:00.
 */
export const isNewYear2027Active = (now = new Date()) => getNewYear2027Phase(now).isDecorActive;

/**
 * Reactive React hook that automatically flips from Advance Happy New Year 2027
 * to Happy New Year 2027 at Jan 1, 2027 00:00:00 and demolishes all decorations
 * after Jan 1, 2027 24:00:00 even while the page stays open.
 */
export const useNewYear2027Phase = () => {
  const [nyState, setNyState] = useState(() => getNewYear2027Phase());

  useEffect(() => {
    const nowMs = Date.now();
    const nextTransitionMs =
      nowMs < JAN_1_2027_START_MS
        ? JAN_1_2027_START_MS
        : nowMs < JAN_1_2027_END_MS
          ? JAN_1_2027_END_MS
          : null;

    if (!nextTransitionMs) return undefined;

    // Schedule exact wakeup (capped safely below 32-bit setTimeout overflow; re-evaluates cleanly)
    const maxSafeDelay = 2147483647;
    const delay = Math.min(Math.max(nextTransitionMs - nowMs + 50, 1000), maxSafeDelay);

    const timer = setTimeout(() => {
      setNyState(getNewYear2027Phase());
    }, delay);

    const periodicSync = setInterval(() => {
      const updated = getNewYear2027Phase();
      setNyState(prev => (prev.phase === updated.phase ? prev : updated));
    }, 30000);

    return () => {
      clearTimeout(timer);
      clearInterval(periodicSync);
    };
  }, [nyState.phase]);

  return nyState;
};
