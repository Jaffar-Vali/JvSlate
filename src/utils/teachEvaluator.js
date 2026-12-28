import {
  projectUserProgress,
  evaluateStrictPoint,
} from './teachEngine';

export function computeGuideViewport(boardSize) {
  const scale = Math.min(boardSize.width, boardSize.height) / 240;
  return {
    scale,
    offsetX: (boardSize.width - 200 * scale) / 2,
    offsetY: (boardSize.height - 200 * scale) / 2,
  };
}

export function normalizeTouchPoint(bx, by, viewport) {
  return {
    x: (bx - viewport.offsetX) / viewport.scale,
    y: (by - viewport.offsetY) / viewport.scale,
  };
}

export function evaluateTouchStep({
  pt,
  isStart,
  isStrict,
  strokes,
  strokeIdx,
  progressIdx,
}) {
  const stroke = strokes[strokeIdx];
  if (!stroke || stroke.length === 0) {
    return { status: 'IN_PROGRESS', strokeIdx, progressIdx, strokeAdvanced: false };
  }

  // Easy uses wider corridors (45px start, 70px path); Hard uses tight corridors (36px start, 32px path)
  const startTolerance = isStrict ? 36 : 45;
  const pathTolerance = isStrict ? 32 : 70;

  // 1) Enforce starting near the stroke's start point in BOTH Easy and Hard modes
  if (isStart) {
    const startDist = Math.hypot(pt.x - stroke[0].x, pt.y - stroke[0].y);
    const res = evaluateStrictPoint(pt, stroke, 0, pathTolerance);
    if (startDist > startTolerance || !res.onTrack) {
      return { status: 'WRONG_DIRECTION', strokeIdx, progressIdx, strokeAdvanced: false };
    }
    return {
      status: 'IN_PROGRESS',
      strokeIdx,
      progressIdx: res.nextIndex,
      strokeAdvanced: false,
    };
  }

  // 2) Enforce moving forward along the stroke in the proper direction (no backward/wrong-leg tracing)
  const res = evaluateStrictPoint(pt, stroke, progressIdx, pathTolerance);
  if (!res.onTrack) {
    return { status: 'WRONG_DIRECTION', strokeIdx, progressIdx, strokeAdvanced: false };
  }

  const nextProgress = isStrict
    ? res.nextIndex
    : Math.max(progressIdx, projectUserProgress(pt, stroke, progressIdx, pathTolerance));

  return {
    status: 'IN_PROGRESS',
    strokeIdx,
    progressIdx: nextProgress,
    strokeAdvanced: false,
  };
}
