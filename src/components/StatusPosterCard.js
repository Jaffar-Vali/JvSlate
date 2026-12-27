import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Path, G } from 'react-native-svg';
import { TRACE_PATHS } from '../constants/tracePaths';

export default function StatusPosterCard({
  childName,
  cardType, // 'single' | 'grid'
  screen,
  currentChar,
  currentPaths,
  sessionProgress,
  activeList,
  boardSize,
  theme,
}) {
  const displayName = childName.trim() || 'Little Star';
  const completedCount = activeList.filter(
    (item) => sessionProgress[item] && sessionProgress[item].length > 0
  ).length;

  const modeTitle =
    screen === 'abc'
      ? 'Alphabet Mastery (A–Z)'
      : screen === '123'
      ? 'Number Mastery (0–9)'
      : screen === 'lines'
      ? 'Pre-Writing Lines'
      : 'Creative Slate Art';

  return (
    <View style={[styles.poster, { backgroundColor: theme.appBg }]}>
      {/* Header Banner */}
      <View style={styles.header}>
        <Text style={[styles.kicker, { color: theme.textSecondary }]}>
          {modeTitle}
        </Text>
        <Text style={[styles.headline, { color: theme.textPrimary }]}>
          {cardType === 'grid' && screen !== 'home'
            ? `${displayName} completed ${completedCount} / ${activeList.length}!`
            : screen === 'home'
            ? `Artwork by ${displayName}`
            : `${displayName} practiced "${currentChar}"!`}
        </Text>
        <Text style={styles.starsRow}>
          {cardType === 'grid' && screen !== 'home'
            ? `★ ${completedCount} Stars Earned`
            : '★ ★ ★'}
        </Text>
      </View>

      {/* Main Showcase Area */}
      {cardType === 'grid' && screen !== 'home' ? (
        <View style={styles.gridWrap}>
          {activeList.map((item) => {
            const itemPaths = sessionProgress[item] || [];
            const isDone = itemPaths.length > 0;
            return (
              <View
                key={item}
                style={[
                  styles.miniTile,
                  {
                    backgroundColor: theme.boardBg,
                    borderColor: isDone ? '#FF9800' : theme.frameInnerBorder,
                  },
                ]}
              >
                <Svg
                  width="100%"
                  height="100%"
                  viewBox={`0 0 ${boardSize.width || 320} ${boardSize.height || 420}`}
                >
                  {TRACE_PATHS[item] && (
                    <G
                      transform={`translate(${
                        ((boardSize.width || 320) -
                          200 * (Math.min(boardSize.width || 320, boardSize.height || 420) / 240)) /
                        2
                      }, ${
                        ((boardSize.height || 420) -
                          200 * (Math.min(boardSize.width || 320, boardSize.height || 420) / 240)) /
                        2
                      }) scale(${
                        Math.min(boardSize.width || 320, boardSize.height || 420) / 240
                      })`}
                    >
                      <Path
                        d={TRACE_PATHS[item]}
                        fill="none"
                        stroke={theme.guideColor}
                        strokeWidth="8"
                        strokeDasharray="10, 12"
                        strokeLinecap="round"
                      />
                    </G>
                  )}

                  {itemPaths.map((stroke, idx) => (
                    <Path
                      key={idx}
                      d={stroke.d}
                      stroke={stroke.color}
                      strokeWidth={stroke.width * 1.6}
                      fill="none"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  ))}
                </Svg>
                <Text style={[styles.tileLabel, { color: theme.textPrimary }]}>
                  {item} {isDone ? '★' : ''}
                </Text>
              </View>
            );
          })}
        </View>
      ) : (
        <View
          style={[
            styles.singleFrame,
            {
              backgroundColor: theme.boardBg,
              borderColor: theme.frameColor,
            },
          ]}
        >
          <Svg
            width="100%"
            height="100%"
            viewBox={`0 0 ${boardSize.width || 320} ${boardSize.height || 420}`}
          >
            {screen !== 'home' && TRACE_PATHS[currentChar] && (
              <G
                transform={`translate(${
                  ((boardSize.width || 320) -
                    200 * (Math.min(boardSize.width || 320, boardSize.height || 420) / 240)) /
                  2
                }, ${
                  ((boardSize.height || 420) -
                    200 * (Math.min(boardSize.width || 320, boardSize.height || 420) / 240)) /
                  2
                }) scale(${
                  Math.min(boardSize.width || 320, boardSize.height || 420) / 240
                })`}
              >
                <Path
                  d={TRACE_PATHS[currentChar]}
                  fill="none"
                  stroke={theme.guideColor}
                  strokeWidth="6"
                  strokeDasharray="8, 12"
                  strokeLinecap="round"
                />
              </G>
            )}

            {currentPaths.map((stroke, idx) => (
              <Path
                key={idx}
                d={stroke.d}
                stroke={stroke.color}
                strokeWidth={stroke.width}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
          </Svg>
        </View>
      )}

      {/* Brand Watermark Footer */}
      <Text style={[styles.watermark, { color: theme.textSecondary }]}>
        JvSlate™ • Learn & Trace
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  poster: {
    width: '100%',
    aspectRatio: 9 / 15,
    borderRadius: 16,
    padding: 14,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 6,
  },
  kicker: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  headline: {
    fontSize: 17,
    fontWeight: '800',
    textAlign: 'center',
    marginTop: 2,
  },
  starsRow: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFB300',
    marginTop: 2,
  },
  singleFrame: {
    flex: 1,
    width: '100%',
    borderRadius: 14,
    borderWidth: 6,
    overflow: 'hidden',
    marginVertical: 6,
  },
  gridWrap: {
    flex: 1,
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignContent: 'center',
    gap: 5,
    marginVertical: 4,
  },
  miniTile: {
    width: '17.5%',
    aspectRatio: 0.82,
    borderRadius: 6,
    borderWidth: 1.5,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  tileLabel: {
    fontSize: 9,
    fontWeight: '800',
    paddingBottom: 1,
  },
  watermark: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});
