import React from 'react';
import { Pressable, View, Text, StyleSheet, useColorScheme } from 'react-native';
import StatusBadge from './StatusBadge';
import { getTheme } from '../theme';

function JobCard({ job, onPress }) {
  const theme = getTheme(useColorScheme());
  const meta = [job.location, job.appliedDate && `Applied ${job.appliedDate}`]
    .filter(Boolean)
    .join(' · ');

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${job.title} at ${job.company}, ${job.status}`}
      onPress={() => onPress(job.id)}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: theme.surface, borderColor: theme.border, opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <View style={styles.row}>
        <View style={styles.flex}>
          <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>
            {job.title}
          </Text>
          <Text style={[styles.company, { color: theme.muted }]} numberOfLines={1}>
            {job.company}
          </Text>
        </View>
        <StatusBadge status={job.status} />
      </View>
      {!!meta && (
        <Text style={[styles.meta, { color: theme.muted }]} numberOfLines={1}>
          {meta}
        </Text>
      )}
    </Pressable>
  );
}

export default React.memo(JobCard);

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: 14, padding: 14, marginBottom: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  flex: { flex: 1 },
  title: { fontSize: 16, fontWeight: '700' },
  company: { fontSize: 14, marginTop: 2 },
  meta: { fontSize: 12, marginTop: 8 },
});
