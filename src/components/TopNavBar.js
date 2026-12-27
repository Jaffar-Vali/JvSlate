import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

export default function TopNavBar({
  screen,
  onNavigate,
  theme,
  onCycleTheme,
  isTeaching,
  onToggleTeach,
}) {
  return (
    <View style={styles.topBar}>
      {screen === 'home' ? (
        <View style={styles.modeGroup}>
          <TouchableOpacity
            style={[styles.btn, { backgroundColor: theme.btnBg }]}
            onPress={() => onNavigate('lines')}
            activeOpacity={0.8}
          >
            <Text style={[styles.btnText, { color: theme.btnText }]}>Lines</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.btn, { backgroundColor: theme.btnBg }]}
            onPress={() => onNavigate('abc')}
            activeOpacity={0.8}
          >
            <Text style={[styles.btnText, { color: theme.btnText }]}>ABC</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.btn, { backgroundColor: theme.btnBg }]}
            onPress={() => onNavigate('123')}
            activeOpacity={0.8}
          >
            <Text style={[styles.btnText, { color: theme.btnText }]}>123</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.modeGroup}>
          <TouchableOpacity
            style={[styles.btn, { backgroundColor: theme.btnBg }]}
            onPress={() => onNavigate('home')}
            activeOpacity={0.8}
          >
            <Text style={[styles.btnText, { color: theme.btnText }]}>Home</Text>
          </TouchableOpacity>

          {screen === 'lines' && (
            <TouchableOpacity
              style={[
                styles.btn,
                { backgroundColor: theme.btnBg },
                isTeaching && styles.activeTeachBtn,
              ]}
              onPress={onToggleTeach}
              activeOpacity={0.8}
            >
              <Text style={[styles.btnText, { color: theme.btnText }]}>
                {isTeaching ? 'Stop Teach' : 'Teach'}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      <TouchableOpacity
        style={[styles.btn, { backgroundColor: theme.btnBg }]}
        onPress={onCycleTheme}
        activeOpacity={0.8}
      >
        <Text style={[styles.btnText, { color: theme.btnText }]}>
          {theme.label}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  modeGroup: {
    flexDirection: 'row',
    gap: 8,
  },
  btn: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  activeTeachBtn: {
    borderWidth: 2,
    borderColor: '#FF9800',
  },
  btnText: {
    fontWeight: '700',
    fontSize: 15,
    letterSpacing: 0.4,
  },
});
