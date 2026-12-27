import { useState, useRef, useEffect } from 'react';

export function useTeachAnimation({
  isTeaching,
  teachPhase,
  setPhase,
  activeStroke,
  progressIdxRef,
  currentChar,
}) {
  const [animCursor, setAnimCursor] = useState(0);
  const [blinkOn, setBlinkOn] = useState(true);
  const phaseTimerRef = useRef(null);

  const clearPhaseTimer = () => {
    if (phaseTimerRef.current) clearTimeout(phaseTimerRef.current);
  };

  useEffect(() => {
    if (!isTeaching || !activeStroke || activeStroke.length === 0) return;
    const startIdx = progressIdxRef.current;

    if (teachPhase === 'DEMO') {
      setAnimCursor(startIdx);
      const interval = setInterval(() => {
        setAnimCursor((prev) => {
          if (prev >= activeStroke.length - 1) {
            clearInterval(interval);
            phaseTimerRef.current = setTimeout(() => {
              setPhase('BLINK');
            }, 450);
            return activeStroke.length - 1;
          }
          return prev + 1;
        });
      }, 34);

      return () => {
        clearInterval(interval);
        clearPhaseTimer();
      };
    }

    if (teachPhase === 'BLINK') {
      setBlinkOn(true);
      const blinkInterval = setInterval(() => setBlinkOn((b) => !b), 380);
      phaseTimerRef.current = setTimeout(() => {
        setPhase('DEMO');
      }, 3800);

      return () => {
        clearInterval(blinkInterval);
        clearPhaseTimer();
      };
    }
  }, [isTeaching, teachPhase, activeStroke, currentChar]);

  return {
    animCursor,
    setAnimCursor,
    blinkOn,
    clearPhaseTimer,
  };
}
