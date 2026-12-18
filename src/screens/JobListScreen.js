import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  Pressable,
  ActivityIndicator,
  StyleSheet,
  useColorScheme,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useJobs } from '../store/JobsContext';
import JobCard from '../components/JobCard';
import StatusFilter from '../components/StatusFilter';
import EmptyState from '../components/EmptyState';
import { getTheme } from '../theme';

export default function JobListScreen({ navigation }) {
  const theme = getTheme(useColorScheme());
  const insets = useSafeAreaInsets();
  const { jobs, hydrated } = useJobs();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');

  const counts = useMemo(() => {
    const c = { all: jobs.length };
    jobs.forEach((j) => {
      c[j.status] = (c[j.status] || 0) + 1;
    });
    return c;
  }, [jobs]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return jobs
      .filter((j) => filter === 'all' || j.status === filter)
      .filter(
        (j) => !q || j.company.toLowerCase().includes(q) || j.title.toLowerCase().includes(q)
      )
      .sort((a, b) => b.updatedAt - a.updatedAt);
  }, [jobs, query, filter]);

  const openJob = useCallback((jobId) => navigation.navigate('JobForm', { jobId }), [navigation]);
  const renderItem = useCallback(({ item }) => <JobCard job={item} onPress={openJob} />, [openJob]);

  if (!hydrated) {
    return (
      <View style={[styles.center, { backgroundColor: theme.bg }]}>
        <ActivityIndicator color={theme.primary} />
      </View>
    );
  }

  const active = (counts.applied || 0) + (counts.interview || 0);

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <FlatList
        data={visible}
        keyExtractor={(j) => j.id}
        renderItem={renderItem}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.list,
          {
            paddingBottom: insets.bottom + 96,
            paddingLeft: 16 + insets.left,
            paddingRight: 16 + insets.right,
          },
        ]}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.stats}>
              {[
                ['Total', counts.all],
                ['Active', active],
                ['Offers', counts.offer || 0],
              ].map(([label, n]) => (
                <View
                  key={label}
                  style={[styles.stat, { backgroundColor: theme.surface, borderColor: theme.border }]}
                >
                  <Text style={[styles.statNum, { color: theme.text }]}>{n}</Text>
                  <Text style={[styles.statLabel, { color: theme.muted }]}>{label}</Text>
                </View>
              ))}
            </View>
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search company or title"
              placeholderTextColor={theme.muted}
              autoCorrect={false}
              clearButtonMode="while-editing"
              accessibilityLabel="Search jobs"
              style={[
                styles.search,
                { backgroundColor: theme.input, borderColor: theme.border, color: theme.text },
              ]}
            />
            <StatusFilter includeAll value={filter} onChange={setFilter} counts={counts} />
          </View>
        }
        ListEmptyComponent={
          jobs.length === 0 ? (
            <EmptyState
              title="No applications yet"
              message="Tap the + button to add the first job you're tracking."
            />
          ) : (
            <EmptyState title="No matches" message="Try a different search or filter." />
          )
        }
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Add job"
        onPress={() => navigation.navigate('JobForm')}
        style={[
          styles.fab,
          { backgroundColor: theme.primary, bottom: insets.bottom + 20, right: 20 + insets.right },
        ]}
      >
        <Text style={[styles.fabText, { color: theme.onPrimary }]}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  list: {},
  header: { paddingTop: 12, paddingBottom: 12, gap: 12 },
  stats: { flexDirection: 'row', gap: 10 },
  stat: { flex: 1, borderWidth: 1, borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  statNum: { fontSize: 22, fontWeight: '800' },
  statLabel: { fontSize: 12, marginTop: 2 },
  search: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontSize: 15 },
  fab: {
    position: 'absolute',
    right: 20,
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  fabText: { fontSize: 30, lineHeight: 32, fontWeight: '400' },
});
