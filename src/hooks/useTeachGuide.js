import { useState, useRef, useEffect, useMemo } from 'react';
import { TRACE_PATHS } from '../constants/tracePaths';
import {
  sampleSvgPath,
  projectUserProgress,
  waypointsToSvgPath,
} from '../utils/teachEngine';
import {
  speakTeachIntro,
  speakMidwayEncourage,
  speakCelebration,
  stopTeacherVoice,
  loadClapSound,
} from '../utils/teacherVoice';

export function useTeachGuide({
  isTeaching,
  screen,
  currentChar,
  boardSize,
  pathsCount,
}) {
  const [teachPhase, setTeachPhase] = useState('DEMO');
  const [animCursor, setAnimCursor] = useState(0);
  const [blinkOn, setBlinkOn] = useState(true);

  const strokeIdxRef = useRef(0);
  const progressIdxRef = useRef(0);
  const idleTimerRef = useRef(null);
  const phaseTimerRef = useRef(null);
  const prevPathsCountRef = useRef(pathsCount);
  const clapSoundRef = useRef(null);

  useEffect(() => {
    loadClapSound().then((snd) => {
      clapSoundRef.current = snd;
    });
    return () => {
      stopTeacherVoice();
      if (clapSoundRef.current) clapSoundRef.current.unloadAsync();
    };
  }, []);

  const sampledStrokes = useMemo(() => {
    if (screen === 'home' || !TRACE_PATHS[currentChar]) return [];
    return sampleSvgPath(TRACE_PATHS[currentChar], 30);
  }, [screen, currentChar]);

  const guideScale = Math.min(boardSize.width, boardSize.height) / 240;
  const guideOffsetX = (boardSize.width - 200 * guideScale) / 2;
  const guideOffsetY = (boardSize.height - 200 * guideScale) / 2;

  const latestRef = useRef({
    isTeaching,
    screen,
    currentChar,
    sampledStrokes,
    guideScale,
    guideOffsetX,
    guideOffsetY,
  });
  latestRef.current = {
    isTeaching,
    screen,
    currentChar,
    sampledStrokes,
    guideScale,
    guideOffsetX,
    guideOffsetY,
  };

  const clearTimers = () => {
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    if (phaseTimerRef.current) clearTimeout(phaseTimerRef.current);
  };

  const resetProgress = (shouldSpeakIntro = true) => {
    clearTimers();
    stopTeacherVoice();
    strokeIdxRef.current = 0;
    progressIdxRef.current = 0;
    setAnimCursor(0);
    setTeachPhase('DEMO');

    if (shouldSpeakIntro && latestRef.current.isTeaching) {
      speakTeachIntro(latestRef.current.screen, latestRef.current.currentChar);
    }
  };

  useEffect(() => {
    resetProgress(isTeaching);
    return clearTimers;
  }, [isTeaching, currentChar, screen, sampledStrokes]);

  useEffect(() => {
    if (prevPathsCountRef.current > 0 && pathsCount === 0) {
      resetProgress(isTeaching);
    }
    prevPathsCountRef.current = pathsCount;
  }, [pathsCount]);

  useEffect(() => {
    if (!isTeaching || sampledStrokes.length === 0) return;
    const currentStroke = sampledStrokes[strokeIdxRef.current] || [];
    const startIdx = progressIdxRef.current;

    if (teachPhase === 'DEMO') {
      setAnimCursor(startIdx);
      const interval = setInterval(() => {
        setAnimCursor((prev) => {
          if (prev >= currentStroke.length - 1) {
            clearInterval(interval);
            phaseTimerRef.current = setTimeout(() => {
              setTeachPhase('BLINK');
            }, 500);
            return currentStroke.length - 1;
          }
          return prev + 1;
        });
      }, 36);

      return () => {
        clearInterval(interval);
        if (phaseTimerRef.current) clearTimeout(phaseTimerRef.current);
      };
    }

    if (teachPhase === 'BLINK') {
      setBlinkOn(true);
      const blinkInterval = setInterval(() => setBlinkOn((b) => !b), 380);
      phaseTimerRef.current = setTimeout(() => {
        setTeachPhase('DEMO');
      }, 3800);

      return () => {
        clearInterval(blinkInterval);
        if (phaseTimerRef.current) clearTimeout(phaseTimerRef.current);
      };
    }
  }, [isTeaching, teachPhase, sampledStrokes, currentChar]);

  const scheduleResume = () => {
    if (!latestRef.current.isTeaching) return;
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);

    idleTimerRef.current = setTimeout(() => {
      const strokes = latestRef.current.sampledStrokes;
      const activeStroke = strokes[strokeIdxRef.current];
      if (!activeStroke) return;

      const ratio =
        progressIdxRef.current / Math.max(1, activeStroke.length - 1);

      if (ratio >= 0.88) {
        if (strokeIdxRef.current < strokes.length - 1) {
          strokeIdxRef.current += 1;
          progressIdxRef.current = 0;
          setTeachPhase('DEMO');
          speakMidwayEncourage();
        } else {
          setTeachPhase('DONE');
          speakCelebration(clapSoundRef);
        }
      } else if (progressIdxRef.current > 3) {
        // Child drew partway and paused -> encourage & resume from stop point!
        setTeachPhase('DEMO');
        speakMidwayEncourage();
      } else {
        setTeachPhase('DEMO');
      }
    }, 2500);
  };

  const trackPoint = (boardX, boardY) => {
    const {
      isTeaching: active,
      sampledStrokes: strokes,
      guideScale: s,
      guideOffsetX: ox,
      guideOffsetY: oy,
    } = latestRef.current;
    if (!active || strokes.length === 0) return;

    const activeStroke = strokes[strokeIdxRef.current];
    if (!activeStroke) return;

    const normPt = { x: (boardX - ox) / s, y: (boardY - oy) / s };
    progressIdxRef.current = projectUserProgress(
      normPt,
      activeStroke,
      progressIdxRef.current,
      34
    );
    scheduleResume();
  };

  const onUserDrawStart = (x, y) => {
    if (!latestRef.current.isTeaching) return;
    clearTimers();
    stopTeacherVoice();
    setTeachPhase('USER_ACTIVE');
    trackPoint(x, y);
  };

  const onUserDrawMove = (x, y) => {
    if (latestRef.current.isTeaching) trackPoint(x, y);
  };

  const onUserDrawEnd = () => {
    if (latestRef.current.isTeaching) scheduleResume();
  };

  const activeStroke = sampledStrokes[strokeIdxRef.current] || [];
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
