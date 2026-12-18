import React from 'react';
import { ScrollView, Pressable, Text, StyleSheet, useColorScheme } from 'react-native';
import { getTheme } from '../theme';
import { STATUSES } from '../constants';

export default function StatusFilter({ value, onChange, counts, includeAll = false }) {
  const theme = getTheme(useColorScheme());
  const items = includeAll ? [{ key: 'all', label: 'All' }, ...STATUSES] : STATUSES;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {items.map((s) => {
        const selected = value === s.key;
        const count = counts ? counts[s.key] : undefined;
        return (
          <Pressable
            key={s.key}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => onChange(s.key)}
            style={[
              styles.chip,
              {
                backgroundColor: selected ? theme.primary : theme.surface,
                borderColor: selected ? theme.primary : theme.border,
              },
            ]}
          >
            <Text style={{ color: selected ? theme.onPrimary : theme.text, fontWeight: '600' }}>
              {s.label}
              {count !== undefined ? ` ${count}` : ''}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: 8, paddingVertical: 4 },
  chip: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
});
