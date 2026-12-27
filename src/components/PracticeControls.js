import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

export default function PracticeControls({
  currentChar,
  currentIndex,
  totalCount,
  onPrev,
  onNext,
  theme,
}) {
  const isFirst = currentIndex === 0;
  const isLast = currentIndex === totalCount - 1;

  return (
    <View style={[styles.bar, { backgroundColor: theme.cardBg }]}>
      <TouchableOpacity
        style={[
          styles.navBtn,
          { backgroundColor: theme.btnBg, opacity: isFirst ? 0.4 : 1 },
        ]}
        onPress={onPrev}
        disabled={isFirst}
        activeOpacity={0.8}
      >
        <Text style={[styles.navBtnText, { color: theme.btnText }]}>Prev</Text>
      </TouchableOpacity>

      <View style={styles.centerBadge}>
        <Text style={[styles.charTitle, { color: theme.textPrimary }]}>
          {currentChar}
        </Text>
        <Text style={[styles.progressText, { color: theme.textSecondary }]}>
          {currentIndex + 1} / {totalCount}
        </Text>
      </View>

      <TouchableOpacity
        style={[
          styles.navBtn,
          { backgroundColor: theme.btnBg, opacity: isLast ? 0.4 : 1 },
        ]}
        onPress={onNext}
        disabled={isLast}
        activeOpacity={0.8}
      >
        <Text style={[styles.navBtnText, { color: theme.btnText }]}>Next</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 12,
  },
  navBtn: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  navBtnText: {
    fontWeight: '700',
    fontSize: 15,
  },
  centerBadge: {
    alignItems: 'center',
  },
  charTitle: {
    fontSize: 20,
    fontWeight: '800',
  },
  progressText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
