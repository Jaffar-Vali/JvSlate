import React, { useState, useRef } from 'react';
import { View, PanResponder, Platform, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useTeachGuide } from '../hooks/useTeachGuide';
import TeachOverlay from './TeachOverlay';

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
  teachMode,
  onAutoClear,
  onBoardResize,
}) {
  const [boardSize, setBoardSize] = useState({ width: 320, height: 420 });
  const [currentPath, setCurrentPath] = useState('');

  const activePathRef = useRef('');
  const isDrawingRef = useRef(false);

  const handleAutoClearWithAbort = (keepCount = 0) => {
    isDrawingRef.current = false;
    activePathRef.current = '';
    setCurrentPath('');
    onStrokeEnd();
    if (onAutoClear) {
      onAutoClear(keepCount);
    }
  };

  const guide = useTeachGuide({
    teachMode,
    screen,
    currentChar,
    boardSize,
    pathsCount: paths.length,
    onAutoClear: handleAutoClearWithAbort,
  });

  const latestRef = useRef({
    selectedColor,
    strokeWidth,
    onStrokeComplete,
    onStrokeStart,
    onStrokeEnd,
    guide,
  });
  latestRef.current = {
    selectedColor,
    strokeWidth,
    onStrokeComplete,
    onStrokeStart,
    onStrokeEnd,
    guide,
  };

  const beginStroke = (x, y) => {
    latestRef.current.guide.onUserDrawStart(x, y);
    isDrawingRef.current = true;
    const cmd = `M ${x.toFixed(1)} ${y.toFixed(1)}`;
    activePathRef.current = cmd;
    setCurrentPath(cmd);
    latestRef.current.onStrokeStart();
  };

  const extendStroke = (x, y) => {
    if (!isDrawingRef.current || !activePathRef.current) return;
    latestRef.current.guide.onUserDrawMove(x, y);
    if (!isDrawingRef.current) return;
    const nextPath = `${activePathRef.current} L ${x.toFixed(1)} ${y.toFixed(1)}`;
    activePathRef.current = nextPath;
    setCurrentPath(nextPath);
  };

  const finishStroke = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    if (activePathRef.current) {
      latestRef.current.onStrokeComplete({
        d: activePathRef.current,
        color: latestRef.current.selectedColor,
        width: latestRef.current.strokeWidth,
      });
      activePathRef.current = '';
      setCurrentPath('');
    }
    latestRef.current.onStrokeEnd();
    latestRef.current.guide.onUserDrawEnd();
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (e) =>
        beginStroke(e.nativeEvent.locationX, e.nativeEvent.locationY),
      onPanResponderMove: (e) =>
        extendStroke(e.nativeEvent.locationX, e.nativeEvent.locationY),
      onPanResponderRelease: finishStroke,
      onPanResponderTerminate: finishStroke,
    })
  ).current;

  const handlers =
    Platform.OS === 'web'
      ? {
          onPointerDown: (e) => {
            e.currentTarget.setPointerCapture?.(e.pointerId);
            beginStroke(e.nativeEvent.offsetX, e.nativeEvent.offsetY);
          },
          onPointerMove: (e) =>
            extendStroke(e.nativeEvent.offsetX, e.nativeEvent.offsetY),
          onPointerUp: (e) => {
            e.currentTarget.releasePointerCapture?.(e.pointerId);
            finishStroke();
          },
          onPointerCancel: finishStroke,
        }
      : panResponder.panHandlers;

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
          if (onBoardResize) onBoardResize({ width, height });
        }}
        style={[
          styles.innerBoard,
          { backgroundColor: theme.boardBg },
          Platform.OS === 'web' && { touchAction: 'none', userSelect: 'none' },
        ]}
        {...handlers}
      >
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          <Svg height="100%" width="100%">
            <TeachOverlay
              screen={screen}
              currentChar={currentChar}
              theme={theme}
              isTeaching={teachMode !== 'off'}
              guide={guide}
            />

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
