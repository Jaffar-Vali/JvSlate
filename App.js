import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  PanResponder,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import Svg, { Path, G } from 'react-native-svg';
import { Audio } from 'expo-av';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const NUMBERS = '0123456789'.split('');

const TRACE_PATHS = {
  A: 'M 35 175 L 100 25 L 165 175 M 60 120 L 140 120',
  B: 'M 50 25 L 50 175 M 50 25 L 115 25 C 150 25 150 95 115 95 L 50 95 M 50 95 L 125 95 C 160 95 160 175 125 175 L 50 175',
  C: 'M 155 55 C 130 20 50 20 50 100 C 50 180 130 180 155 145',
  D: 'M 50 25 L 50 175 M 50 25 L 105 25 C 165 25 165 175 105 175 L 50 175',
  E: 'M 150 25 L 55 25 L 55 175 L 150 175 M 55 100 L 135 100',
  F: 'M 150 25 L 55 25 L 55 175 M 55 100 L 135 100',
  G: 'M 155 55 C 130 20 45 20 45 100 C 45 180 135 180 155 140 L 155 105 L 105 105',
  H: 'M 50 25 L 50 175 M 150 25 L 150 175 M 50 100 L 150 100',
  I: 'M 65 25 L 135 25 M 100 25 L 100 175 M 65 175 L 135 175',
  J: 'M 135 25 L 135 135 C 135 180 65 180 65 140',
  K: 'M 55 25 L 55 175 M 145 25 L 60 105 M 85 82 L 150 175',
  L: 'M 55 25 L 55 175 L 150 175',
  M: 'M 40 175 L 40 25 L 100 115 L 160 25 L 160 175',
  N: 'M 45 175 L 45 25 L 155 175 L 155 25',
  O: 'M 100 25 C 40 25 40 175 100 175 C 160 175 160 25 100 25',
  P: 'M 55 175 L 55 25 L 120 25 C 160 25 160 105 120 105 L 55 105',
  Q: 'M 100 25 C 40 25 40 175 100 175 C 160 175 160 25 100 25 M 120 135 L 165 180',
  R: 'M 55 175 L 55 25 L 120 25 C 160 25 160 100 120 100 L 55 100 M 110 100 L 155 175',
  S: 'M 145 50 C 125 20 55 20 55 60 C 55 105 150 95 150 140 C 150 180 65 180 50 145',
  T: 'M 40 25 L 160 25 M 100 25 L 100 175',
  U: 'M 50 25 L 50 125 C 50 180 150 180 150 125 L 150 25',
  V: 'M 40 25 L 100 175 L 160 25',
  W: 'M 25 25 L 60 175 L 100 85 L 140 175 L 175 25',
  X: 'M 45 25 L 155 175 M 155 25 L 45 175',
  Y: 'M 45 25 L 100 100 L 155 25 M 100 100 L 100 175',
  Z: 'M 45 25 L 155 25 L 45 175 L 155 175',
  0: 'M 100 25 C 45 25 45 175 100 175 C 155 175 155 25 100 25',
  1: 'M 65 55 L 105 25 L 105 175 M 60 175 L 150 175',
  2: 'M 55 65 C 55 20 145 20 145 65 C 145 105 55 135 55 175 L 150 175',
  3: 'M 55 50 C 70 20 140 20 140 60 C 140 90 105 98 85 98 C 115 98 148 110 148 145 C 148 180 70 185 50 150',
  4: 'M 130 175 L 130 25 L 45 125 L 155 125',
  5: 'M 145 25 L 60 25 L 55 90 C 85 75 150 85 150 135 C 150 180 75 185 50 150',
  6: 'M 140 45 C 115 15 50 30 50 115 C 50 180 150 180 150 130 C 150 85 65 85 52 125',
  7: 'M 50 25 L 150 25 L 80 175',
  8: 'M 100 95 C 55 95 55 25 100 25 C 145 25 145 95 100 95 C 45 95 45 175 100 175 C 155 175 155 95 100 95',
  9: 'M 148 75 C 135 115 50 115 50 70 C 50 20 150 20 150 85 C 150 170 85 185 60 155',
};

const COLORS = [
  '#FFFFFF',
  '#FFEB3B',
  '#FF5252',
  '#40C4FF',
  '#69F0AE',
  '#FF4081',
  '#212121',
];

export default function App() {
  const [screen, setScreen] = useState('home');
  const [surface, setSurface] = useState('chalk');
  const [selectedColor, setSelectedColor] = useState('#FFFFFF');
  const [strokeWidth, setStrokeWidth] = useState(6);

  const [paths, setPaths] = useState([]);
  const [currentPath, setCurrentPath] = useState('');

  const [itemIndex, setItemIndex] = useState(0);
  const [boardSize, setBoardSize] = useState({ width: 320, height: 420 });

  const chalkSound = useRef(null);
  const pencilSound = useRef(null);
  const isPlayingSound = useRef(false);

  useEffect(() => {
    async function loadSounds() {
      try {
        // UNCOMMENT THESE LINES AFTER ADDING YOUR MP3 FILES TO assets/sounds/
        /*
        const chalk = await Audio.Sound.createAsync(
          require('./assets/sounds/chalk.mp3'),
          { isLooping: true }
        );
        const pencil = await Audio.Sound.createAsync(
          require('./assets/sounds/pencil.mp3'),
          { isLooping: true }
        );
        chalkSound.current = chalk.sound;
        pencilSound.current = pencil.sound;
        */
      } catch (e) {
        console.log('Sound load skipped:', e);
      }
    }
    loadSounds();

    return () => {
      if (chalkSound.current) chalkSound.current.unloadAsync();
      if (pencilSound.current) pencilSound.current.unloadAsync();
    };
  }, []);

  const startSound = async () => {
    if (isPlayingSound.current) return;
    const activeSound =
      surface === 'chalk' ? chalkSound.current : pencilSound.current;
    if (activeSound) {
      isPlayingSound.current = true;
      await activeSound.playAsync();
    }
  };

  const stopSound = async () => {
    if (!isPlayingSound.current) return;
    isPlayingSound.current = false;
    if (chalkSound.current) await chalkSound.current.pauseAsync();
    if (pencilSound.current) await pencilSound.current.pauseAsync();
  };

  const clearBoard = () => {
    setPaths([]);
    setCurrentPath('');
  };

  const navigateTo = (targetScreen) => {
    clearBoard();
    setItemIndex(0);
    setScreen(targetScreen);
  };

  const toggleSurface = () => {
    const nextSurface = surface === 'chalk' ? 'paper' : 'chalk';
    setSurface(nextSurface);
    setSelectedColor(nextSurface === 'chalk' ? '#FFFFFF' : '#212121');
    clearBoard();
  };

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,

    onPanResponderGrant: (evt) => {
      const { locationX, locationY } = evt.nativeEvent;
      setCurrentPath(`M ${locationX.toFixed(1)} ${locationY.toFixed(1)}`);
      startSound();
    },

    onPanResponderMove: (evt) => {
      const { locationX, locationY } = evt.nativeEvent;
      setCurrentPath(
        (prev) => `${prev} L ${locationX.toFixed(1)} ${locationY.toFixed(1)}`
      );
    },

    onPanResponderRelease: () => {
      if (currentPath) {
        setPaths((prev) => [
          ...prev,
          { d: currentPath, color: selectedColor, width: strokeWidth },
        ]);
        setCurrentPath('');
      }
      stopSound();
    },
  });

  const activeList = screen === 'abc' ? ALPHABET : NUMBERS;
  const currentChar = activeList[itemIndex];

  const handleNext = () => {
    clearBoard();
    setItemIndex((prev) => (prev + 1) % activeList.length);
  };

  const handlePrev = () => {
    clearBoard();
    setItemIndex((prev) => (prev - 1 + activeList.length) % activeList.length);
  };

  const guideScale = Math.min(boardSize.width, boardSize.height) / 240;
  const guideOffsetX = (boardSize.width - 200 * guideScale) / 2;
  const guideOffsetY = (boardSize.height - 200 * guideScale) / 2;

  const isChalk = surface === 'chalk';
  const boardBg = isChalk ? '#1E352F' : '#FAF8F5';
  const guideStrokeColor = isChalk
    ? 'rgba(255,255,255,0.4)'
    : 'rgba(0,0,0,0.28)';

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={styles.topBar}>
        {screen === 'home' ? (
          <View style={styles.modeGroup}>
            <TouchableOpacity
              style={[styles.practiceLaunchBtn, { backgroundColor: '#FF9800' }]}
              onPress={() => navigateTo('abc')}
            >
              <Text style={styles.modeText}>ABC</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.practiceLaunchBtn, { backgroundColor: '#29B6F6' }]}
              onPress={() => navigateTo('123')}
            >
              <Text style={styles.modeText}>123</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigateTo('home')}
          >
            <Text style={styles.modeText}>Back to Home</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity style={styles.surfaceBtn} onPress={toggleSurface}>
          <Text style={styles.surfaceText}>
            {isChalk ? 'Chalk' : 'Pencil'}
          </Text>
        </TouchableOpacity>
      </View>

      <View
        onLayout={(e) => {
          const { width, height } = e.nativeEvent.layout;
          setBoardSize({ width, height });
        }}
        style={[
          styles.board,
          {
            backgroundColor: boardBg,
            borderColor: isChalk ? '#8D6E63' : '#CFD8DC',
          },
        ]}
        {...panResponder.panHandlers}
      >
        <Svg height="100%" width="100%">
          {screen !== 'home' && (
            <G
              transform={`translate(${guideOffsetX}, ${guideOffsetY}) scale(${guideScale})`}
            >
              <Path
                d={TRACE_PATHS[currentChar]}
                fill="none"
                stroke={guideStrokeColor}
                strokeWidth="5"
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

      {screen !== 'home' && (
        <View style={styles.practiceBar}>
          <TouchableOpacity style={styles.navBtn} onPress={handlePrev}>
            <Text style={styles.navBtnText}>Prev</Text>
          </TouchableOpacity>

          <Text style={styles.letterLabel}>Trace: {currentChar}</Text>

          <TouchableOpacity style={styles.navBtn} onPress={handleNext}>
            <Text style={styles.navBtnText}>Next</Text>
          </TouchableOpacity>
        </View>
      )}
      <View style={styles.bottomBar}>
        <View style={styles.colorRow}>
          {COLORS.map((color) => (
            <TouchableOpacity
              key={color}
              onPress={() => setSelectedColor(color)}
              style={[
                styles.colorCircle,
                { backgroundColor: color },
                selectedColor === color && styles.selectedColorCircle,
              ]}
            />
          ))}
        </View>

        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.toolBtn}
            onPress={() => setStrokeWidth(strokeWidth === 6 ? 12 : 6)}
          >
            <Text style={styles.toolText}>
              Size: {strokeWidth === 6 ? 'Thin' : 'Thick'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.toolBtn, styles.clearBtn]}
            onPress={clearBoard}
          >
            <Text style={styles.toolText}>Erase All</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#263238',
    paddingHorizontal: 12,
    paddingTop: 10,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  modeGroup: {
    flexDirection: 'row',
    gap: 10,
  },
  practiceLaunchBtn: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 12,
    elevation: 2,
  },
  backBtn: {
    backgroundColor: '#546E7A',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  modeText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  surfaceBtn: {
    backgroundColor: '#455A64',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  surfaceText: {
    color: '#FFF',
    fontWeight: '600',
    fontSize: 14,
  },
  board: {
    flex: 1,
    borderRadius: 18,
    borderWidth: 8,
    overflow: 'hidden',
  },
  practiceBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    backgroundColor: '#37474F',
    padding: 8,
    borderRadius: 12,
  },
  navBtn: {
    backgroundColor: '#00ACC1',
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderRadius: 10,
  },
  navBtnText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  letterLabel: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  bottomBar: {
    paddingVertical: 12,
  },
  colorRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 12,
  },
  colorCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: '#90A4AE',
  },
  selectedColorCircle: {
    borderWidth: 4,
    borderColor: '#FF9800',
    transform: [{ scale: 1.15 }],
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  toolBtn: {
    flex: 1,
    backgroundColor: '#455A64',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  clearBtn: {
    backgroundColor: '#E53935',
  },
  toolText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
