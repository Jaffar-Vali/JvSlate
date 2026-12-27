import React, { useState, useRef } from 'react';
import { View, PanResponder, Platform, StyleSheet } from 'react-native';
import Svg, { Path, G } from 'react-native-svg';
import { TRACE_PATHS } from '../constants/tracePaths';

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
}) {
  const [boardSize, setBoardSize] = useState({ width: 320, height: 420 });
  const [currentPath, setCurrentPath] = useState('');

  const activePathRef = useRef('');
  const isDrawingRef = useRef(false);

  const latestProps = useRef({
    selectedColor,
    strokeWidth,
    onStrokeComplete,
    onStrokeStart,
    onStrokeEnd,
  });
  latestProps.current = {
    selectedColor,
    strokeWidth,
    onStrokeComplete,
    onStrokeStart,
    onStrokeEnd,
  };

  const beginStroke = (x, y) => {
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

  // Native mobile touch responder (iOS & Android)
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

  // Web pointer handlers (eliminates React Native Web PanResponder offset jumps)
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
              </G>
            )}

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
