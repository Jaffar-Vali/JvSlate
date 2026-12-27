import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function BrandFooter({ theme }) {
  return (
    <View style={styles.footer}>
      <Text style={[styles.brandText, { color: theme.textSecondary }]}>
        LerO Slate™ • Open Source Kids Learning Slate
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  footer: {
    alignItems: 'center',
    paddingTop: 4,
    paddingBottom: 4,
  },
  brandText: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.6,
    opacity: 0.85,
  },
});
