import React, { useEffect, useState } from 'react';
import { G, Polygon } from 'react-native-svg';

const STAR_COLORS = ['#FFEB3B', '#FF4081', '#40C4FF', '#69F0AE', '#FF9800', '#E040FB'];

// Generate a 5-point star polygon string centered at (cx, cy)
function makeStarPoints(cx, cy, outerR, innerR) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    pts.push(`${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`);
  }
  return pts.join(' ');
}

export default function StarCelebration({ active, origin }) {
  const [burstFrame, setBurstFrame] = useState(0);

  useEffect(() => {
    if (!active) {
      setBurstFrame(0);
      return;
    }

    setBurstFrame(1);
    const interval = setInterval(() => {
      setBurstFrame((prev) => (prev >= 45 ? 1 : prev + 1));
    }, 30);

    return () => clearInterval(interval);
  }, [active]);

  if (!active || !origin || burstFrame === 0) return null;

  const progress = burstFrame / 45; // 0 -> 1
  const starCount = 12;

  return (
    <G>
      {Array.from({ length: starCount }).map((_, idx) => {
        const angle = (2 * Math.PI * idx) / starCount + progress * 0.6;
        const radius = 15 + progress * (65 + (idx % 3) * 20);
        const cx = origin.x + Math.cos(angle) * radius;
        const cy = origin.y + Math.sin(angle) * radius - progress * 15;
        const scale = Math.sin(progress * Math.PI); // grows then shrinks smoothly
        const size = 12 * Math.max(0.1, scale);

        return (
          <Polygon
            key={idx}
            points={makeStarPoints(cx, cy, size, size * 0.45)}
            fill={STAR_COLORS[idx % STAR_COLORS.length]}
            opacity={1 - progress * 0.7}
          />
        );
      })}
    </G>
  );
}
