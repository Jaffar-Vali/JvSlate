import React, { useState, useRef, useEffect } from 'react';
import { StyleSheet, SafeAreaView, StatusBar } from 'react-native';
import { Audio } from 'expo-av';

import { THEMES, THEME_ORDER } from './src/constants/themes';
import { ALPHABET, NUMBERS, LINES } from './src/constants/tracePaths';
import { stopTeacherVoice } from './src/utils/teacherVoice';
import TopNavBar from './src/components/TopNavBar';
import SlateBoard from './src/components/SlateBoard';
import PracticeControls from './src/components/PracticeControls';
import BottomToolbar from './src/components/BottomToolbar';
import BrandFooter from './src/components/BrandFooter';
import ShareStatusModal from './src/components/ShareStatusModal';

export default function App() {
  const [screen, setScreen] = useState('home');
  const [themeKey, setThemeKey] = useState('chalk');
  const theme = THEMES[themeKey];

  const [selectedColor, setSelectedColor] = useState(theme.defaultStroke);
  const [strokeWidth, setStrokeWidth] = useState(6);
  const [paths, setPaths] = useState([]);
  const [itemIndex, setItemIndex] = useState(0);
  const [teachMode, setTeachMode] = useState('off');

  // Bounded in-memory session cache (reset on every mode switch)
  const [sessionProgress, setSessionProgress] = useState({});
  const [childName, setChildName] = useState('');
  const [shareVisible, setShareVisible] = useState(false);
  const [boardSize, setBoardSize] = useState({ width: 320, height: 420 });

  const chalkSound = useRef(null);
  const pencilSound = useRef(null);
  const isPlayingSound = useRef(false);

  useEffect(() => {
    async function loadSounds() {
      try {
        // UNCOMMENT AFTER ADDING MP3 FILES TO assets/sounds/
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
      theme.soundType === 'chalk' ? chalkSound.current : pencilSound.current;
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

  const activeList =
    screen === 'lines' ? LINES : screen === 'abc' ? ALPHABET : NUMBERS;
  const currentChar = activeList[itemIndex];

  const syncSessionStrokes = (nextPaths) => {
    if (screen === 'home') return;
    setSessionProgress((prev) => ({
      ...prev,
      [currentChar]: nextPaths,
    }));
  };

  const clearBoard = (keepCount = 0) => {
    if (typeof keepCount === 'number' && keepCount > 0) {
      setPaths((prev) => {
        const sliced = prev.slice(0, keepCount);
        syncSessionStrokes(sliced);
        return sliced;
      });
    } else {
      setPaths([]);
      syncSessionStrokes([]);
    }
  };

  const handleUndo = () => {
    setPaths((prev) => {
      const sliced = prev.slice(0, -1);
      syncSessionStrokes(sliced);
      return sliced;
    });
  };

  const handleStrokeComplete = (newStroke) => {
    setPaths((prev) => {
      const updated = [...prev, newStroke];
      syncSessionStrokes(updated);
      return updated;
    });
  };

  const navigateTo = (targetScreen) => {
    stopTeacherVoice();
    setTeachMode('off');
    setPaths([]);
    setSessionProgress({}); // Reset session memory on mode switch
    setItemIndex(0);
    setScreen(targetScreen);
  };

  const cycleTheme = () => {
    const nextIdx = (THEME_ORDER.indexOf(themeKey) + 1) % THEME_ORDER.length;
    const nextKey = THEME_ORDER[nextIdx];
    setThemeKey(nextKey);
    setSelectedColor(THEMES[nextKey].defaultStroke);
    clearBoard(0);
  };

  const handleNext = () => {
    if (itemIndex >= activeList.length - 1) return;
    stopTeacherVoice();
    const nextIdx = itemIndex + 1;
    const nextChar = activeList[nextIdx];
    setItemIndex(nextIdx);
    setPaths(sessionProgress[nextChar] || []);
  };

  const handlePrev = () => {
    if (itemIndex <= 0) return;
    stopTeacherVoice();
    const prevIdx = itemIndex - 1;
    const prevChar = activeList[prevIdx];
    setItemIndex(prevIdx);
    setPaths(sessionProgress[prevChar] || []);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.appBg }]}>
      <StatusBar
        barStyle={
          themeKey === 'paper' || themeKey === 'spring'
            ? 'dark-content'
            : 'light-content'
        }
      />

      <TopNavBar
        screen={screen}
        onNavigate={navigateTo}
        theme={theme}
        onCycleTheme={cycleTheme}
        teachMode={teachMode}
        onSelectTeachMode={(mode) => {
          stopTeacherVoice();
          clearBoard(0);
          setTeachMode(mode);
        }}
      />

      <SlateBoard
        theme={theme}
        screen={screen}
        currentChar={currentChar}
        paths={paths}
        selectedColor={selectedColor}
        strokeWidth={strokeWidth}
        onStrokeComplete={handleStrokeComplete}
        onStrokeStart={startSound}
        onStrokeEnd={stopSound}
        teachMode={teachMode}
        onAutoClear={clearBoard}
        onBoardResize={setBoardSize}
      />

      {screen !== 'home' && (
        <PracticeControls
          currentChar={currentChar}
          currentIndex={itemIndex}
          totalCount={activeList.length}
          onPrev={handlePrev}
          onNext={handleNext}
          theme={theme}
        />
      )}

      <BottomToolbar
        selectedColor={selectedColor}
        onSelectColor={setSelectedColor}
        strokeWidth={strokeWidth}
        onToggleSize={() => setStrokeWidth(strokeWidth === 6 ? 12 : 6)}
        onUndo={handleUndo}
        canUndo={paths.length > 0}
        onClear={() => clearBoard(0)}
        onOpenShare={() => setShareVisible(true)}
        theme={theme}
      />

      <BrandFooter theme={theme} />

      <ShareStatusModal
        visible={shareVisible}
        onClose={() => setShareVisible(false)}
        childName={childName}
        onChangeChildName={setChildName}
        screen={screen}
        currentChar={currentChar}
        currentPaths={paths}
        sessionProgress={sessionProgress}
        activeList={activeList}
        boardSize={boardSize}
        theme={theme}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 14,
    paddingTop: 10,
  },
});
