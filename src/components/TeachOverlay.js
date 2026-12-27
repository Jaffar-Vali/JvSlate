import React from 'react';
import { Path, G, Circle } from 'react-native-svg';
import { TRACE_PATHS } from '../constants/tracePaths';

export default function TeachOverlay({
  screen,
  currentChar,
  theme,
  isTeaching,
  guide,
}) {
  if (screen === 'home' || !TRACE_PATHS[currentChar]) {
    return null;
  }

  const {
    guideTransform,
    teachPhase,
    blinkOn,
    demoPathD,
    startPoint,
    tipPoint,
    endPoint,
  } = guide;

  return (
    <G transform={guideTransform}>
      <Path
        d={TRACE_PATHS[currentChar]}
        fill="none"
        stroke={theme.guideColor}
        strokeWidth="6"
        strokeDasharray="8, 12"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {isTeaching && teachPhase === 'DEMO' && demoPathD !== '' && (
        <>
          <Path
            d={demoPathD}
            fill="none"
            stroke="#FF9800"
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {tipPoint && (
            <Circle
              cx={tipPoint.x}
              cy={tipPoint.y}
              r="9"
              fill="#FFEB3B"
              stroke="#FF9800"
              strokeWidth="3"
            />
          )}
        </>
      )}

      {isTeaching && teachPhase === 'BLINK' && startPoint && (
        <>
          <Circle
            cx={startPoint.x}
            cy={startPoint.y}
            r={blinkOn ? '15' : '9'}
            fill="rgba(255, 152, 0, 0.35)"
            stroke="#FF9800"
            strokeWidth="3"
          />
          <Circle cx={startPoint.x} cy={startPoint.y} r="5" fill="#FF9800" />
        </>
      )}

      {isTeaching && teachPhase === 'DONE' && endPoint && (
        <Circle
          cx={endPoint.x}
          cy={endPoint.y}
          r="11"
          fill="#69F0AE"
          stroke="#2E7D32"
          strokeWidth="3"
        />
      )}
    </G>
  );
}
