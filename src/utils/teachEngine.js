// Reusable Path Sampling & Kid-Friendly Progress Projection Engine

/**
 * Parses an SVG path string (supporting M, L, C commands) into strokes,
 * where each stroke is an array of evenly spaced { x, y } waypoints.
 */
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
 * Given a user's normalized point { x, y } in 200x200 guide space,
 * returns the updated waypoint index along `waypoints` if the user is
 * within `tolerance` units and moving forward smoothly.
 */
export function projectUserProgress(
  point,
  waypoints,
  currentIndex,
  tolerance = 34
) {
  if (!waypoints || waypoints.length === 0) return currentIndex;

  // Search forward within a window so the child can't accidentally jump across intersections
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

/**
 * Converts a slice of { x, y } waypoints into an SVG path string.
 */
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
