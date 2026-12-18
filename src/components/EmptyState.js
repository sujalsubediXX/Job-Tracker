import React from 'react';
import { View, Text, StyleSheet, useColorScheme } from 'react-native';
import { getTheme } from '../theme';

export default function EmptyState({ title, message }) {
  const theme = getTheme(useColorScheme());
  return (
    <View style={styles.wrap}>
      <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
      <Text style={[styles.msg, { color: theme.muted }]}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingTop: 60, paddingHorizontal: 32 },
  title: { fontSize: 18, fontWeight: '700', marginBottom: 6 },
  msg: { fontSize: 14, textAlign: 'center' },
});
