import React, { useState, useRef, useEffect } from 'react';
import { View, PanResponder, Platform, StyleSheet } from 'react-native';
import Svg, { Path, G, Circle } from 'react-native-svg';
import { TRACE_PATHS } from '../constants/tracePaths';

// Sample points along each line path for smooth 60fps animation
const LINE_ANIM_POINTS = {
  Standing: Array.from({ length: 61 }, (_, i) => ({
    x: 100,
    y: 25 + (150 * i) / 60,
  })),
  Sleeping: Array.from({ length: 61 }, (_, i) => ({
    x: 25 + (150 * i) / 60,
    y: 100,
  })),
  'Right Slant': Array.from({ length: 61 }, (_, i) => ({
    x: 150 - (100 * i) / 60,
    y: 25 + (150 * i) / 60,
  })),
  'Left Slant': Array.from({ length: 61 }, (_, i) => ({
    x: 50 + (100 * i) / 60,
    y: 25 + (150 * i) / 60,
  })),
  'Right Curve': Array.from({ length: 61 }, (_, i) => {
    const t = i / 60;
    const x =
      Math.pow(1 - t, 3) * 65 +
      3 * Math.pow(1 - t, 2) * t * 155 +
      3 * (1 - t) * Math.pow(t, 2) * 155 +
      Math.pow(t, 3) * 65;
    const y =
      Math.pow(1 - t, 3) * 25 +
      3 * Math.pow(1 - t, 2) * t * 25 +
      3 * (1 - t) * Math.pow(t, 2) * 175 +
      Math.pow(t, 3) * 175;
    return { x, y };
  }),
  'Left Curve': Array.from({ length: 61 }, (_, i) => {
    const t = i / 60;
    const x =
      Math.pow(1 - t, 3) * 135 +
      3 * Math.pow(1 - t, 2) * t * 45 +
      3 * (1 - t) * Math.pow(t, 2) * 45 +
      Math.pow(t, 3) * 135;
    const y =
      Math.pow(1 - t, 3) * 25 +
      3 * Math.pow(1 - t, 2) * t * 25 +
      3 * (1 - t) * Math.pow(t, 2) * 175 +
      Math.pow(t, 3) * 175;
    return { x, y };
  }),
  'Up Curve': Array.from({ length: 61 }, (_, i) => {
    const t = i / 60;
    const x =
      Math.pow(1 - t, 3) * 25 +
      3 * Math.pow(1 - t, 2) * t * 25 +
      3 * (1 - t) * Math.pow(t, 2) * 175 +
      Math.pow(t, 3) * 175;
    const y =
      Math.pow(1 - t, 3) * 65 +
      3 * Math.pow(1 - t, 2) * t * 155 +
      3 * (1 - t) * Math.pow(t, 2) * 155 +
      Math.pow(t, 3) * 65;
    return { x, y };
  }),
  'Down Curve': Array.from({ length: 61 }, (_, i) => {
    const t = i / 60;
    const x =
      Math.pow(1 - t, 3) * 25 +
      3 * Math.pow(1 - t, 2) * t * 25 +
      3 * (1 - t) * Math.pow(t, 2) * 175 +
      Math.pow(t, 3) * 175;
    const y =
      Math.pow(1 - t, 3) * 135 +
      3 * Math.pow(1 - t, 2) * t * 45 +
      3 * (1 - t) * Math.pow(t, 2) * 45 +
      Math.pow(t, 3) * 135;
    return { x, y };
  }),
};

export default function SlateBoard({
  theme,
  screen,
  currentChar,
  paths,
  selectedColor,
  strokeWidth,
  onStrokeComplete,
  onStrokeStart,
  onStrokeEnd,
  isTeaching,
  onStopTeach,
}) {
  const [boardSize, setBoardSize] = useState({ width: 320, height: 420 });
  const [currentPath, setCurrentPath] = useState('');
  const [teachStep, setTeachStep] = useState(0);

  const activePathRef = useRef('');
  const isDrawingRef = useRef(false);

  const latestProps = useRef({
    selectedColor,
    strokeWidth,
    onStrokeComplete,
    onStrokeStart,
    onStrokeEnd,
    isTeaching,
    onStopTeach,
  });
  latestProps.current = {
    selectedColor,
    strokeWidth,
    onStrokeComplete,
    onStrokeStart,
    onStrokeEnd,
    isTeaching,
    onStopTeach,
  };

  // Run smooth looping animation when Teach mode is active
  useEffect(() => {
    if (!isTeaching || screen !== 'lines') {
      setTeachStep(0);
      return;
    }

    setTeachStep(0);
    const interval = setInterval(() => {
      setTeachStep((prev) => (prev >= 80 ? 0 : prev + 1));
    }, 25);

    return () => clearInterval(interval);
  }, [isTeaching, currentChar, screen]);

  const beginStroke = (x, y) => {
    if (latestProps.current.isTeaching && latestProps.current.onStopTeach) {
      latestProps.current.onStopTeach();
    }
    isDrawingRef.current = true;
    const cmd = `M ${x.toFixed(1)} ${y.toFixed(1)}`;
    activePathRef.current = cmd;
    setCurrentPath(cmd);
    latestProps.current.onStrokeStart();
  };

  const extendStroke = (x, y) => {
    if (!isDrawingRef.current || !activePathRef.current) return;
    const nextPath = `${activePathRef.current} L ${x.toFixed(1)} ${y.toFixed(1)}`;
    activePathRef.current = nextPath;
    setCurrentPath(nextPath);
  };

  const finishStroke = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    if (activePathRef.current) {
      latestProps.current.onStrokeComplete({
        d: activePathRef.current,
        color: latestProps.current.selectedColor,
        width: latestProps.current.strokeWidth,
      });
      activePathRef.current = '';
      setCurrentPath('');
    }
    latestProps.current.onStrokeEnd();
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        const { locationX, locationY } = evt.nativeEvent;
        beginStroke(locationX, locationY);
      },
      onPanResponderMove: (evt) => {
        const { locationX, locationY } = evt.nativeEvent;
        extendStroke(locationX, locationY);
      },
      onPanResponderRelease: finishStroke,
      onPanResponderTerminate: finishStroke,
    })
  ).current;

  const webHandlers =
    Platform.OS === 'web'
      ? {
          onPointerDown: (e) => {
            e.currentTarget.setPointerCapture?.(e.pointerId);
            beginStroke(e.nativeEvent.offsetX, e.nativeEvent.offsetY);
          },
          onPointerMove: (e) => {
            extendStroke(e.nativeEvent.offsetX, e.nativeEvent.offsetY);
          },
          onPointerUp: (e) => {
            e.currentTarget.releasePointerCapture?.(e.pointerId);
            finishStroke();
          },
          onPointerCancel: finishStroke,
        }
      : panResponder.panHandlers;

  const guideScale = Math.min(boardSize.width, boardSize.height) / 240;
  const guideOffsetX = (boardSize.width - 200 * guideScale) / 2;
  const guideOffsetY = (boardSize.height - 200 * guideScale) / 2;

  // Build animated demo path up to current step (0..60, with 61..80 as brief pause)
  const animPoints = LINE_ANIM_POINTS[currentChar];
  const clampedStep = Math.min(teachStep, animPoints ? animPoints.length - 1 : 0);
  const demoPathD =
    isTeaching && animPoints
      ? animPoints
          .slice(0, clampedStep + 1)
          .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
          .join(' ')
      : '';
  const demoTip = isTeaching && animPoints ? animPoints[clampedStep] : null;

  return (
    <View
      style={[
        styles.outerFrame,
        {
          backgroundColor: theme.frameColor,
          borderColor: theme.frameInnerBorder,
        },
      ]}
    >
      <View
        onLayout={(e) => {
          const { width, height } = e.nativeEvent.layout;
          setBoardSize({ width, height });
        }}
        style={[
          styles.innerBoard,
          { backgroundColor: theme.boardBg },
          Platform.OS === 'web' && { touchAction: 'none', userSelect: 'none' },
        ]}
        {...webHandlers}
      >
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          <Svg height="100%" width="100%">
            {/* Dotted Guide */}
            {screen !== 'home' && TRACE_PATHS[currentChar] && (
              <G
                transform={`translate(${guideOffsetX}, ${guideOffsetY}) scale(${guideScale})`}
              >
                <Path
                  d={TRACE_PATHS[currentChar]}
                  fill="none"
                  stroke={theme.guideColor}
                  strokeWidth="6"
                  strokeDasharray="8, 12"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Animated Teach Stroke & Pointer Dot */}
                {isTeaching && demoPathD !== '' && (
                  <>
                    <Path
                      d={demoPathD}
                      fill="none"
                      stroke="#FF9800"
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {demoTip && (
                      <Circle
                        cx={demoTip.x}
                        cy={demoTip.y}
                        r="9"
                        fill="#FFEB3B"
                        stroke="#FF9800"
                        strokeWidth="3"
                      />
                    )}
                  </>
                )}
              </G>
            )}

            {/* User Completed Strokes */}
            {paths.map((item, index) => (
              <Path
                key={index}
                d={item.d}
                stroke={item.color}
                strokeWidth={item.width}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}

            {/* User Active Stroke */}
            {currentPath !== '' && (
              <Path
                d={currentPath}
                stroke={selectedColor}
                strokeWidth={strokeWidth}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
          </Svg>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outerFrame: {
    flex: 1,
    padding: 8,
    borderRadius: 18,
    borderWidth: 2,
  },
  innerBoard: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
});
