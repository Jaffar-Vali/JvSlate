import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { CHALK_COLORS } from '../constants/themes';

export default function BottomToolbar({
  selectedColor,
  onSelectColor,
  strokeWidth,
  onToggleSize,
  onUndo,
  canUndo,
  onClear,
  onOpenShare,
  theme,
}) {
  return (
    <View style={styles.wrapper}>
      <View style={[styles.tray, { backgroundColor: theme.cardBg }]}>
        {CHALK_COLORS.map((color) => {
          const isSelected = selectedColor === color;
          return (
            <TouchableOpacity
              key={color}
              onPress={() => onSelectColor(color)}
              activeOpacity={0.8}
              style={[
                styles.swatch,
                { backgroundColor: color },
                isSelected && styles.selectedSwatch,
              ]}
            />
          );
        })}
      </View>

      <View style={styles.actionRow}>
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: theme.btnBg }]}
          onPress={onToggleSize}
          activeOpacity={0.8}
        >
          <Text style={[styles.actionText, { color: theme.btnText }]}>
            {strokeWidth === 6 ? 'Thin' : 'Thick'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.actionBtn,
            { backgroundColor: theme.btnBg, opacity: canUndo ? 1 : 0.45 },
          ]}
          onPress={onUndo}
          disabled={!canUndo}
          activeOpacity={0.8}
        >
          <Text style={[styles.actionText, { color: theme.btnText }]}>
            Undo
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: theme.btnBg }]}
          onPress={onClear}
          activeOpacity={0.8}
        >
          <Text style={[styles.actionText, { color: theme.btnText }]}>
            Erase
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: theme.btnBg }]}
          onPress={onOpenShare}
          activeOpacity={0.8}
        >
          <Text style={[styles.actionText, { color: theme.btnText }]}>
            Share
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingTop: 10,
    paddingBottom: 4,
  },
  tray: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 12,
    marginBottom: 10,
  },
  swatch: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  selectedSwatch: {
    borderWidth: 3.5,
    borderColor: '#FF9800',
    transform: [{ scale: 1.18 }],
  },
  actionRow: {
    flexDirection: 'row',
    gap: 8,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: {
    fontWeight: '700',
    fontSize: 14,
  },
});
