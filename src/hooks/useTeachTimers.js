import { useRef, useEffect } from 'react';
import { speakCorrection, stopTeacherVoice } from '../utils/teacherVoice';

export function useTeachTimers(clearPhaseTimer) {
  const idleTimerRef = useRef(null);
  const strictTimerRef = useRef(null);
  const lastOopsTimeRef = useRef(0);

  const clearAllTimers = () => {
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    if (strictTimerRef.current) clearTimeout(strictTimerRef.current);
    idleTimerRef.current = null;
    strictTimerRef.current = null;
    clearPhaseTimer();
  };

  useEffect(() => {
    return () => {
      stopTeacherVoice();
      clearAllTimers();
    };
  }, []);

  const scheduleIdleCheck = (callback, delayMs = 2500) => {
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    idleTimerRef.current = setTimeout(callback, delayMs);
  };

  const scheduleStrictReset = (onReset, delayMs = 550) => {
    clearAllTimers();
    const now = Date.now();
    if (now - lastOopsTimeRef.current > 3500) {
      lastOopsTimeRef.current = now;
      speakCorrection();
    }
    strictTimerRef.current = setTimeout(onReset, delayMs);
  };

  return {
    clearAllTimers,
    scheduleIdleCheck,
    scheduleStrictReset,
  };
}
