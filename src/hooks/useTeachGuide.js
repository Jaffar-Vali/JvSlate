import { useState, useRef, useEffect, useMemo } from 'react';
import { TRACE_PATHS } from '../constants/tracePaths';
import {
  sampleSvgPath,
  classifyStrokeType,
  waypointsToSvgPath,
} from '../utils/teachEngine';
import {
  computeGuideViewport,
  normalizeTouchPoint,
  evaluateTouchStep,
} from '../utils/teachEvaluator';
import {
  speakTeachIntro,
  speakNextStrokeCue,
  speakMidwayEncourage,
  speakCelebration,
  stopTeacherVoice,
} from '../utils/teacherVoice';
import { useTeachAnimation } from './useTeachAnimation';
import { useTeachTimers } from './useTeachTimers';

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
  const completedCharsRef = useRef(new Set());
  const prevPathsCountRef = useRef(pathsCount);
  const prevContextKeyRef = useRef(`${screen}:${currentChar}:${teachMode}`);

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
  const viewport = computeGuideViewport(boardSize);

  const { animCursor, setAnimCursor, blinkOn, clearPhaseTimer } =
    useTeachAnimation({
      isTeaching,
      teachPhase,
      setPhase,
      activeStroke,
      progressIdxRef,
      currentChar,
    });

  const { clearAllTimers, scheduleIdleCheck, scheduleStrictReset } =
    useTeachTimers(clearPhaseTimer);

  const stateRef = useRef({});
  stateRef.current = {
    isTeaching,
    isStrict,
    screen,
    currentChar,
    sampledStrokes,
    pathsCount,
    viewport,
    onAutoClear,
  };

  const syncWithPaths = (shouldSpeak = true) => {
    clearAllTimers();
    if (shouldSpeak) stopTeacherVoice();

    const { screen: scr, currentChar: ch, sampledStrokes: strokes, pathsCount: existing = 0 } =
      stateRef.current;
    const charKey = `${scr}:${ch}`;

    // If user cleared the board, remove completed flag
    if (existing === 0) {
      completedCharsRef.current.delete(charKey);
    }

    // Stay silently in DONE if this character was already completed and strokes are still on board
    if (
      strokes.length > 0 &&
      existing > 0 &&
      (completedCharsRef.current.has(charKey) || existing >= strokes.length)
    ) {
      completedCharsRef.current.add(charKey);
      setStrokeIndex(strokes.length - 1);
      progressIdxRef.current = 0;
      strictFailedRef.current = false;
      setAnimCursor(0);
      setPhase('DONE');
      return;
    }

    const resumeIdx =
      strokes.length > 0
        ? Math.min(Math.max(0, existing), strokes.length - 1)
        : 0;

    setStrokeIndex(resumeIdx);
    progressIdxRef.current = 0;
    strictFailedRef.current = false;
    setAnimCursor(0);
    setPhase('DEMO');

    if (shouldSpeak && stateRef.current.isTeaching && strokes[resumeIdx]) {
      const type = classifyStrokeType(strokes[resumeIdx]);
      resumeIdx === 0
        ? speakTeachIntro(scr, ch, type)
        : speakNextStrokeCue(type);
    }
  };

  useEffect(() => {
    prevContextKeyRef.current = `${screen}:${currentChar}:${teachMode}`;
    prevPathsCountRef.current = pathsCount;
    syncWithPaths(isTeaching);
    return clearAllTimers;
  }, [teachMode, currentChar, screen, sampledStrokes]);

  useEffect(() => {
    const key = `${screen}:${currentChar}:${teachMode}`;
    if (prevContextKeyRef.current !== key) {
      prevContextKeyRef.current = key;
      prevPathsCountRef.current = pathsCount;
      return;
    }
    if (prevPathsCountRef.current > 0 && pathsCount === 0) {
      completedCharsRef.current.delete(`${screen}:${currentChar}`);
      syncWithPaths(isTeaching);
    } else if (pathsCount < prevPathsCountRef.current && isTeaching) {
      completedCharsRef.current.delete(`${screen}:${currentChar}`);
      clearAllTimers();
      setStrokeIndex(Math.min(strokeIdxRef.current, pathsCount));
      progressIdxRef.current = 0;
      strictFailedRef.current = false;
      setAnimCursor(0);
      setPhase('DEMO');
    }
    prevPathsCountRef.current = pathsCount;
  }, [pathsCount, screen, currentChar, teachMode, isTeaching]);

  const finishCharacter = () => {
    clearAllTimers();
    stopTeacherVoice();
    completedCharsRef.current.add(
      `${stateRef.current.screen}:${stateRef.current.currentChar}`
    );
    setPhase('DONE');
    speakCelebration();
  };

  const completeStrokeOrFinish = () => {
    clearAllTimers();
    const strokes = stateRef.current.sampledStrokes;
    if (strokeIdxRef.current < strokes.length - 1) {
      const nextIdx = strokeIdxRef.current + 1;
      progressIdxRef.current = 0;
      setAnimCursor(0);
      setStrokeIndex(nextIdx);
      setPhase('DEMO');
      speakNextStrokeCue(classifyStrokeType(strokes[nextIdx]));
    } else {
      finishCharacter();
    }
  };

  const failStrictStroke = () => {
    if (strictFailedRef.current || teachPhaseRef.current === 'DONE') return;
    strictFailedRef.current = true;
    scheduleStrictReset(() => {
      stateRef.current.onAutoClear?.(strokeIdxRef.current);
      progressIdxRef.current = 0;
      strictFailedRef.current = false;
      setAnimCursor(0);
      setPhase('DEMO');
    });
  };

  const armIdleTimer = () => {
    if (
      !stateRef.current.isTeaching ||
      strictFailedRef.current ||
      teachPhaseRef.current === 'DONE'
    ) {
      return;
    }
    scheduleIdleCheck(() => {
      const stroke = stateRef.current.sampledStrokes[strokeIdxRef.current];
      if (!stroke) return;
      const ratio = progressIdxRef.current / Math.max(1, stroke.length - 1);
      if (ratio >= 0.85) completeStrokeOrFinish();
      else if (stateRef.current.isStrict) failStrictStroke();
      else {
        setPhase('DEMO');
        if (progressIdxRef.current > 3) speakMidwayEncourage();
      }
    });
  };

  const processTouch = (x, y, isStart) => {
    if (!stateRef.current.isTeaching || teachPhaseRef.current === 'DONE') return;
    if (!isStart && strictFailedRef.current) return;

    if (isStart) {
      clearAllTimers();
      stopTeacherVoice();
      strictFailedRef.current = false;
      setPhase('USER_ACTIVE');
    }

    const pt = normalizeTouchPoint(x, y, stateRef.current.viewport);
    const result = evaluateTouchStep({
      pt,
      isStart,
      isStrict: stateRef.current.isStrict,
      strokes: stateRef.current.sampledStrokes,
      strokeIdx: strokeIdxRef.current,
      progressIdx: progressIdxRef.current,
    });

    if (result.status === 'WRONG_DIRECTION' || result.status === 'STRICT_FAIL') {
      return failStrictStroke();
    }
    if (result.status === 'DONE') return finishCharacter();

    if (result.strokeAdvanced) {
      setStrokeIndex(result.strokeIdx);
      setAnimCursor(0);
    }
    progressIdxRef.current = result.progressIdx;
    armIdleTimer();
  };

  const onUserDrawEnd = () => {
    if (
      !stateRef.current.isTeaching ||
      strictFailedRef.current ||
      teachPhaseRef.current === 'DONE'
    ) {
      return;
    }
    const stroke = stateRef.current.sampledStrokes[strokeIdxRef.current];
    if (!stroke) return;
    const ratio = progressIdxRef.current / Math.max(1, stroke.length - 1);
    if (ratio >= 0.85) completeStrokeOrFinish();
    else if (stateRef.current.isStrict) failStrictStroke();
    else armIdleTimer();
  };

  const demoPathD =
    isTeaching && teachPhase === 'DEMO'
      ? waypointsToSvgPath(activeStroke, progressIdxRef.current, animCursor)
      : '';

  return {
    guideTransform: `translate(${viewport.offsetX}, ${viewport.offsetY}) scale(${viewport.scale})`,
    teachPhase,
    blinkOn,
    demoPathD,
    startPoint: activeStroke[progressIdxRef.current] || null,
    tipPoint: activeStroke[animCursor] || null,
    endPoint: activeStroke[activeStroke.length - 1] || null,
    onUserDrawStart: (x, y) => processTouch(x, y, true),
    onUserDrawMove: (x, y) => processTouch(x, y, false),
    onUserDrawEnd,
  };
}
