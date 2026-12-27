import { useState, useRef, useEffect, useMemo } from 'react';
import { TRACE_PATHS } from '../constants/tracePaths';
import {
  sampleSvgPath,
  classifyStrokeType,
  projectUserProgress,
  evaluateStrictPoint,
  waypointsToSvgPath,
} from '../utils/teachEngine';
import {
  speakTeachIntro,
  speakNextStrokeCue,
  speakMidwayEncourage,
  speakCelebration,
  speakCorrection,
  stopTeacherVoice,
} from '../utils/teacherVoice';
import { useTeachAnimation } from './useTeachAnimation';

export function useTeachGuide({
  teachMode,
  screen,
  currentChar,
  boardSize,
  pathsCount,
  onAutoClear,
}) {
  const isTeaching = teachMode !== 'off';
  const isStrict = teachMode === 'strict';

  const [teachPhase, setTeachPhase] = useState('DEMO');
  const [activeStrokeIdx, setActiveStrokeIdx] = useState(0);

  const teachPhaseRef = useRef('DEMO');
  const strokeIdxRef = useRef(0);
  const progressIdxRef = useRef(0);
  const strictFailedRef = useRef(false);
  const lastOopsTimeRef = useRef(0);
  const idleTimerRef = useRef(null);
  const strictTimerRef = useRef(null);
  const prevPathsCountRef = useRef(pathsCount);

  const setPhase = (next) => {
    teachPhaseRef.current = next;
    setTeachPhase(next);
  };

  const setStrokeIndex = (idx) => {
    strokeIdxRef.current = idx;
    setActiveStrokeIdx(idx);
  };

  const sampledStrokes = useMemo(() => {
    if (screen === 'home' || !TRACE_PATHS[currentChar]) return [];
    return sampleSvgPath(TRACE_PATHS[currentChar], 30);
  }, [screen, currentChar]);

  const activeStroke = sampledStrokes[activeStrokeIdx] || [];

  const { animCursor, setAnimCursor, blinkOn, clearPhaseTimer } =
    useTeachAnimation({
      isTeaching,
      teachPhase,
      setPhase,
      activeStroke,
      progressIdxRef,
      currentChar,
    });

  const guideScale = Math.min(boardSize.width, boardSize.height) / 240;
  const guideOffsetX = (boardSize.width - 200 * guideScale) / 2;
  const guideOffsetY = (boardSize.height - 200 * guideScale) / 2;

  const latestRef = useRef({});
  latestRef.current = {
    isTeaching,
    isStrict,
    screen,
    currentChar,
    sampledStrokes,
    guideScale,
    guideOffsetX,
    guideOffsetY,
    onAutoClear,
  };

  const clearAllTimers = () => {
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    if (strictTimerRef.current) clearTimeout(strictTimerRef.current);
    clearPhaseTimer();
  };

  useEffect(() => {
    return () => {
      stopTeacherVoice();
      clearAllTimers();
    };
  }, []);

  const resetProgress = (shouldSpeak = true) => {
    clearAllTimers();
    if (shouldSpeak) stopTeacherVoice();
    setStrokeIndex(0);
    progressIdxRef.current = 0;
    strictFailedRef.current = false;
    setAnimCursor(0);
    setPhase('DEMO');

    if (shouldSpeak && latestRef.current.isTeaching) {
      const firstType = classifyStrokeType(latestRef.current.sampledStrokes[0]);
      speakTeachIntro(
        latestRef.current.screen,
        latestRef.current.currentChar,
        firstType
      );
    }
  };

  useEffect(() => {
    resetProgress(isTeaching);
    return clearAllTimers;
  }, [teachMode, currentChar, screen, sampledStrokes]);

  // Sync teacher when user taps Erase (pathsCount === 0) or Undo (pathsCount decreases)
  useEffect(() => {
    if (prevPathsCountRef.current > 0 && pathsCount === 0) {
      resetProgress(isTeaching);
    } else if (pathsCount < prevPathsCountRef.current && isTeaching) {
      clearAllTimers();
      const targetIdx = Math.min(strokeIdxRef.current, pathsCount);
      setStrokeIndex(targetIdx);
      progressIdxRef.current = 0;
      strictFailedRef.current = false;
      setAnimCursor(0);
      setPhase('DEMO');
    }
    prevPathsCountRef.current = pathsCount;
  }, [pathsCount]);

  const completeStrokeOrFinish = () => {
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);

    const strokes = latestRef.current.sampledStrokes;
    if (strokeIdxRef.current < strokes.length - 1) {
      const nextIdx = strokeIdxRef.current + 1;
      progressIdxRef.current = 0;
      setAnimCursor(0);
      setStrokeIndex(nextIdx);
      setPhase('DEMO');
      speakNextStrokeCue(classifyStrokeType(strokes[nextIdx]));
    } else {
      clearAllTimers();
      setPhase('DONE');
      speakCelebration();
    }
  };

  const triggerStrictCorrection = () => {
    if (strictFailedRef.current || teachPhaseRef.current === 'DONE') return;
    strictFailedRef.current = true;
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    clearPhaseTimer();

    const now = Date.now();
    if (now - lastOopsTimeRef.current > 3500) {
      lastOopsTimeRef.current = now;
      speakCorrection();
    }

    if (strictTimerRef.current) clearTimeout(strictTimerRef.current);
    strictTimerRef.current = setTimeout(() => {
      const keepStrokesCount = strokeIdxRef.current;
      if (latestRef.current.onAutoClear) {
        latestRef.current.onAutoClear(keepStrokesCount);
      }
      progressIdxRef.current = 0;
      strictFailedRef.current = false;
      setAnimCursor(0);
      setPhase('DEMO');
    }, 550);
  };

  const scheduleResume = () => {
    if (
      !latestRef.current.isTeaching ||
      strictFailedRef.current ||
      teachPhaseRef.current === 'DONE'
    ) {
      return;
    }
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);

    idleTimerRef.current = setTimeout(() => {
      const stroke = latestRef.current.sampledStrokes[strokeIdxRef.current];
      if (!stroke) return;
      const ratio = progressIdxRef.current / Math.max(1, stroke.length - 1);

      if (ratio >= 0.85) {
        completeStrokeOrFinish();
      } else if (latestRef.current.isStrict) {
        triggerStrictCorrection();
      } else if (progressIdxRef.current > 3) {
        setPhase('DEMO');
        speakMidwayEncourage();
      } else {
        setPhase('DEMO');
      }
    }, 2500);
  };

  const toNormPoint = (bx, by) => {
    const { guideScale: s, guideOffsetX: ox, guideOffsetY: oy } = latestRef.current;
    return { x: (bx - ox) / s, y: (by - oy) / s };
  };

  const onUserDrawStart = (x, y) => {
    if (!latestRef.current.isTeaching || teachPhaseRef.current === 'DONE') return;
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    clearPhaseTimer();
    stopTeacherVoice();
    setPhase('USER_ACTIVE');

    const stroke = latestRef.current.sampledStrokes[strokeIdxRef.current];
    if (!stroke) return;
    const pt = toNormPoint(x, y);

    if (latestRef.current.isStrict) {
      strictFailedRef.current = false;
      const dist = Math.hypot(pt.x - stroke[0].x, pt.y - stroke[0].y);
      const res = evaluateStrictPoint(pt, stroke, 0, 32);
      if (dist > 36 || !res.onTrack) {
        triggerStrictCorrection();
        return;
      }
      progressIdxRef.current = res.nextIndex;
    } else {
      progressIdxRef.current = projectUserProgress(pt, stroke, progressIdxRef.current, 70);
    }
    scheduleResume();
  };

  const onUserDrawMove = (x, y) => {
    if (
      !latestRef.current.isTeaching ||
      strictFailedRef.current ||
      teachPhaseRef.current === 'DONE'
    ) {
      return;
    }
    const stroke = latestRef.current.sampledStrokes[strokeIdxRef.current];
    if (!stroke) return;
    const pt = toNormPoint(x, y);

    if (latestRef.current.isStrict) {
      const res = evaluateStrictPoint(pt, stroke, progressIdxRef.current, 32);
      if (!res.onTrack) {
        triggerStrictCorrection();
        return;
      }
      progressIdxRef.current = res.nextIndex;
    } else {
      progressIdxRef.current = projectUserProgress(pt, stroke, progressIdxRef.current, 70);
    }
    scheduleResume();
  };

  const onUserDrawEnd = () => {
    if (
      !latestRef.current.isTeaching ||
      strictFailedRef.current ||
      teachPhaseRef.current === 'DONE'
    ) {
      return;
    }
    const stroke = latestRef.current.sampledStrokes[strokeIdxRef.current];
    if (!stroke) return;
    const ratio = progressIdxRef.current / Math.max(1, stroke.length - 1);

    if (ratio >= 0.85) {
      completeStrokeOrFinish();
      return;
    }
    if (latestRef.current.isStrict) {
      triggerStrictCorrection();
      return;
    }
    scheduleResume();
  };

  const demoPathD =
    isTeaching && teachPhase === 'DEMO'
      ? waypointsToSvgPath(activeStroke, progressIdxRef.current, animCursor)
      : '';

  return {
    guideTransform: `translate(${guideOffsetX}, ${guideOffsetY}) scale(${guideScale})`,
    teachPhase,
    blinkOn,
    demoPathD,
    startPoint: activeStroke[progressIdxRef.current] || null,
    tipPoint: activeStroke[animCursor] || null,
    endPoint: activeStroke[activeStroke.length - 1] || null,
    onUserDrawStart,
    onUserDrawMove,
    onUserDrawEnd,
  };
}
