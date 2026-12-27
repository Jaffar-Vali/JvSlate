// Reusable Path Sampling, Stroke Classification & Progress Projection Engine

export function sampleSvgPath(d, samplesPerSegment = 25) {
  if (!d) return [];

  const tokens = d.match(/[MLC]|-?\d*\.?\d+/g);
  if (!tokens) return [];

  const strokes = [];
  let currentStroke = [];
  let curX = 0;
  let curY = 0;
  let i = 0;

  while (i < tokens.length) {
    const cmd = tokens[i];

    if (cmd === 'M') {
      if (currentStroke.length > 0) {
        strokes.push(currentStroke);
      }
      curX = parseFloat(tokens[i + 1]);
      curY = parseFloat(tokens[i + 2]);
      currentStroke = [{ x: curX, y: curY }];
      i += 3;
    } else if (cmd === 'L') {
      const targetX = parseFloat(tokens[i + 1]);
      const targetY = parseFloat(tokens[i + 2]);
      for (let s = 1; s <= samplesPerSegment; s++) {
        const t = s / samplesPerSegment;
        currentStroke.push({
          x: curX + (targetX - curX) * t,
          y: curY + (targetY - curY) * t,
        });
      }
      curX = targetX;
      curY = targetY;
      i += 3;
    } else if (cmd === 'C') {
      const x1 = parseFloat(tokens[i + 1]);
      const y1 = parseFloat(tokens[i + 2]);
      const x2 = parseFloat(tokens[i + 3]);
      const y2 = parseFloat(tokens[i + 4]);
      const x3 = parseFloat(tokens[i + 5]);
      const y3 = parseFloat(tokens[i + 6]);

      for (let s = 1; s <= samplesPerSegment; s++) {
        const t = s / samplesPerSegment;
        const mt = 1 - t;
        const x =
          mt * mt * mt * curX +
          3 * mt * mt * t * x1 +
          3 * mt * t * t * x2 +
          t * t * t * x3;
        const y =
          mt * mt * mt * curY +
          3 * mt * mt * t * y1 +
          3 * mt * t * t * y2 +
          t * t * t * y3;
        currentStroke.push({ x, y });
      }
      curX = x3;
      curY = y3;
      i += 7;
    } else {
      i += 1;
    }
  }

  if (currentStroke.length > 0) {
    strokes.push(currentStroke);
  }

  return strokes;
}

/**
 * Automatically classifies any stroke's waypoints into pre-writing vocabulary:
 * 'draw_standing' | 'draw_sleeping' | 'draw_right_slant' | 'draw_left_slant' | 'draw_curve'
 */
export function classifyStrokeType(waypoints) {
  if (!waypoints || waypoints.length < 2) return 'draw_standing';

  const start = waypoints[0];
  const end = waypoints[waypoints.length - 1];
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const chordLen = Math.hypot(dx, dy);

  // If start and end are identical (closed loop like 'O' or '0'), it's a curve
  if (chordLen < 15) return 'draw_curve';

  // Measure maximum perpendicular deviation from the straight chord
  let maxDeviation = 0;
  for (let i = 1; i < waypoints.length - 1; i++) {
    const pt = waypoints[i];
    const cross = Math.abs((pt.x - start.x) * dy - (pt.y - start.y) * dx);
    const dist = cross / chordLen;
    if (dist > maxDeviation) maxDeviation = dist;
  }

  // Significant bend away from straight line -> Curved line
  if (maxDeviation > 16) {
    return 'draw_curve';
  }

  // Straight line classification by angle
  const absDx = Math.abs(dx);
  const absDy = Math.abs(dy);

  if (absDx < 18 && absDy >= absDx) {
    return 'draw_standing';
  }
  if (absDy < 18 && absDx > absDy) {
    return 'draw_sleeping';
  }

  // Diagonal slant (matching Lines mode: top-right to bottom-left = Right Slant)
  return dx < 0 ? 'draw_right_slant' : 'draw_left_slant';
}

export function projectUserProgress(
  point,
  waypoints,
  currentIndex,
  tolerance = 70
) {
  if (!waypoints || waypoints.length === 0) return currentIndex;

  const maxLookahead = Math.min(waypoints.length - 1, currentIndex + 18);
  let bestIndex = currentIndex;
  let minDistSq = tolerance * tolerance;

  for (let idx = currentIndex; idx <= maxLookahead; idx++) {
    const dx = point.x - waypoints[idx].x;
    const dy = point.y - waypoints[idx].y;
    const distSq = dx * dx + dy * dy;

    if (distSq <= minDistSq) {
      minDistSq = distSq;
      bestIndex = idx;
    }
  }

  return bestIndex;
}

export function evaluateStrictPoint(
  point,
  waypoints,
  currentIndex,
  driftTolerance = 28
) {
  if (!waypoints || waypoints.length === 0) {
    return { onTrack: false, nextIndex: currentIndex };
  }

  const startSearch = Math.max(0, currentIndex - 6);
  const endSearch = Math.min(waypoints.length - 1, currentIndex + 16);
  let minDistSq = Infinity;
  let bestForwardIdx = currentIndex;

  for (let idx = startSearch; idx <= endSearch; idx++) {
    const dx = point.x - waypoints[idx].x;
    const dy = point.y - waypoints[idx].y;
    const distSq = dx * dx + dy * dy;

    if (distSq < minDistSq) {
      minDistSq = distSq;
    }
    if (idx >= currentIndex && distSq <= driftTolerance * driftTolerance) {
      bestForwardIdx = Math.max(bestForwardIdx, idx);
    }
  }

  return {
    onTrack: minDistSq <= driftTolerance * driftTolerance,
    nextIndex: bestForwardIdx,
  };
}

export function waypointsToSvgPath(waypoints, startIndex, endIndex) {
  if (!waypoints || waypoints.length === 0) return '';
  const safeStart = Math.max(0, Math.min(startIndex, waypoints.length - 1));
  const safeEnd = Math.max(safeStart, Math.min(endIndex, waypoints.length - 1));

  return waypoints
    .slice(safeStart, safeEnd + 1)
    .map(
      (pt, idx) =>
        `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`
    )
    .join(' ');
}
