import { useEffect, useState } from 'react';
import { Alert, FlatList, Image, KeyboardAvoidingView, Linking, Modal, Pressable, ScrollView,
  StatusBar, StyleSheet, Text, TextInput, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from './api';
import Network from './Network';
import { PALETTES } from './theme';

const STATUS = { Applied: '#6366f1', Interview: '#d97706', Offer: '#059669', Rejected: '#e11d48' };
const SOON = 'Opening soon';
const daysUntil = (d) => Math.round((Date.parse(d) - Date.parse(today())) / 86400000);
const opens = (d) => {
  const n = daysUntil(d);
  if (Number.isNaN(n)) return '';
  if (n < 0) return 'Should be open';
  return n === 0 ? 'Opens today' : n === 1 ? 'Opens tomorrow' : `In ${n} days`;
};
const AVATARS = ['#4F46E5', '#0E7490', '#B45309', '#047857', '#9D174D', '#6D28D9'];
const colorFor = (name) => AVATARS[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % AVATARS.length];
const nice = (d) => {
  const t = new Date(`${d}T00:00:00`);
  return Number.isNaN(t.getTime()) ? d : t.toDateString().slice(4);
};
const ago = (d) => {
  const n = daysSince(d);
  return Number.isNaN(n) ? '' : n === 0 ? 'Today' : n === 1 ? 'Yesterday' : `${n} days ago`;
};
const today = () => {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};
const daysSince = (date) => Math.max(0, Math.round((Date.parse(today()) - Date.parse(date)) / 86400000));
const blank = () => ({ company: '', position: '', appliedOn: today(), status: 'Applied',
  location: '', link: '', details: '' });
const FIELDS = [
  ['company', 'Company'], ['position', 'Position'], ['appliedOn', 'Applied on (year-month-day)'],
  ['location', 'Location'], ['link', 'Job link'], ['details', 'Details and notes'],
];

export default function App() {
  const [jobs, setJobs] = useState([]);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const [form, setForm] = useState(null);
  const [tab, setTab] = useState('applied');
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');

  const [theme, setTheme] = useState({ accent: 'amber', mode: 'dark' });
  useEffect(() => {
    AsyncStorage.getItem('theme').then((v) => v && setTheme(JSON.parse(v))).catch(() => {});
  }, []);
  const pick = (change) => {
    const next = { ...theme, ...change };
    setTheme(next);
    AsyncStorage.setItem('theme', JSON.stringify(next)).catch(() => {});
  };
  const c = PALETTES[theme.accent][theme.mode];
  const s = makeStyles(c);
  const barStyle = theme.mode === 'dark' ? 'light-content' : 'dark-content';

  async function run(task) {
    setBusy(true); setError('');
    try { await task(); return true; }
    catch (e) { setError(`Could not reach your data. ${e.message}`); return false; }
    finally { setBusy(false); }
  }
  const load = () => run(async () => setJobs(await api('GET')));
  useEffect(() => { load(); }, []);

  async function save() {
    if (busy) return;
    if (!form.company.trim() || !form.position.trim())
      return Alert.alert('Add the company and position');
    const t = Date.parse(form.appliedOn);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(form.appliedOn) || Number.isNaN(t))
      return Alert.alert('Write the date as YYYY-MM-DD');
    const { _id, ...data } = form;
    const ok = await run(async () => {
      await api(_id ? 'PUT' : 'POST', _id ? `/${_id}` : '', data);
      setJobs(await api('GET'));
    });
    if (ok) { setForm(null); setTab(data.status === SOON ? 'soon' : 'applied'); setFilter('All'); }
    else Alert.alert('Not saved', 'Check your connection and try again.');
  }

  const remove = () => Alert.alert('Delete this entry?', form.company, [
    { text: 'Keep' },
    { text: 'Delete', style: 'destructive', onPress: async () => {
      const ok = await run(async () => {
        await api('DELETE', `/${form._id}`);
        setJobs((list) => list.filter((j) => j._id !== form._id));
      });
      if (ok) setForm(null);
    } },
  ]);

  const soon = tab === 'soon';
  const applied = jobs.filter((j) => j.status !== SOON);
  const upcoming = jobs.filter((j) => j.status === SOON);
  const shown = (soon ? [...upcoming].sort((x, y) => x.appliedOn.localeCompare(y.appliedOn)) : applied)
    .filter((j) => (soon || filter === 'All' || j.status === filter) &&
      `${j.company} ${j.position}`.toLowerCase().includes(query.toLowerCase()));
  const count = (status) => applied.filter((j) => j.status === status).length;

  const pill = (label, on, color, onPress) => (
    <Pressable key={label} onPress={onPress} style={[s.pill, on && { backgroundColor: color, borderColor: color }]}>
      <Text style={[s.pillText, on && s.white]}>{label}</Text>
    </Pressable>
  );

  return (
    <View style={s.screen}>
      <StatusBar barStyle={barStyle} backgroundColor={c.bg} />
      <Network color={c.accent} />
      <View style={s.header}>
        <View style={s.brand}>
          <Image source={require('./assets/icon.png')} style={s.logo} />
          <Text style={s.title}>JobTracker</Text>
        </View>
        <Text style={s.subtitle}>{applied.length} {applied.length === 1 ? 'application' : 'applications'} sent, {upcoming.length} opening soon</Text>
        <View style={s.themes}>
          {Object.keys(PALETTES).map((name) => (
            <Pressable key={name} accessibilityLabel={`${name} colour`} hitSlop={6} onPress={() => pick({ accent: name })}
              style={[s.swatch, { backgroundColor: PALETTES[name].dark.accent }, theme.accent === name && s.swatchOn]} />
          ))}
          <Text style={s.mode} onPress={() => pick({ mode: theme.mode === 'dark' ? 'light' : 'dark' })}>
            {theme.mode === 'dark' ? 'Light' : 'Dark'}
          </Text>
        </View>
        <View style={s.tabs}>
          {[['applied', 'Applied'], ['soon', SOON]].map(([key, label]) => (
            <Pressable key={key} style={[s.tab, tab === key && s.tabOn]} onPress={() => setTab(key)}>
              <Text style={[s.tabText, tab === key && s.tabTextOn]}>{label}</Text>
            </Pressable>
          ))}
        </View>
        {!soon && applied.length > 0 && (
          <View style={s.bar}>
            {Object.keys(STATUS).map((k) => count(k) > 0 &&
              <View key={k} style={{ flex: count(k), backgroundColor: STATUS[k] }} />)}
          </View>
        )}
        {!soon && <View style={s.stats}>
          {Object.keys(STATUS).map((k) => (
            <Pressable key={k} style={[s.stat, filter === k && s.statOn]}
              onPress={() => setFilter(filter === k ? 'All' : k)}>
              <Text style={s.statNumber}>{count(k)}</Text>
              <Text style={s.statLabel}>{k}</Text>
            </Pressable>
          ))}
        </View>}
      </View>

      <TextInput style={[s.input, s.search]} placeholder="Search company or position" placeholderTextColor={c.muted}
        value={query} onChangeText={setQuery} />
      {!!error && <Text style={s.error} onPress={load}>{error} Tap to retry.</Text>}

      <FlatList
        data={shown} keyExtractor={(j) => j._id} onRefresh={load} refreshing={busy}
        contentContainerStyle={s.list} keyboardShouldPersistTaps="handled"
        ListEmptyComponent={!busy && !error && (
          <Text style={s.empty}>
            {query || (!soon && filter !== 'All') ? 'No matches. Clear the search or filter.'
              : soon ? 'No upcoming openings. Tap + to add one.' : 'No applications yet. Tap + to add your first.'}
          </Text>
        )}
        renderItem={({ item }) => (
          <Pressable style={({ pressed }) => [s.card, pressed && s.pressed]}
            onPress={() => setForm({ ...blank(), ...item })}>
            <View style={[s.avatar, { backgroundColor: colorFor(item.company) }]}>
              <Text style={s.letter}>{item.company.trim().charAt(0).toUpperCase()}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.company} numberOfLines={1}>{item.company}</Text>
              <Text style={s.position} numberOfLines={1}>{item.position}</Text>
              <Text style={s.meta} numberOfLines={1}>{nice(item.appliedOn)}{item.location ? `, ${item.location}` : ''}</Text>
            </View>
            <View style={{ alignItems: 'flex-end', gap: 8 }}>
              <Text style={[s.badge, soon ? s.soonBadge : { color: STATUS[item.status], backgroundColor: `${STATUS[item.status]}2b` }]}>
                {soon ? opens(item.appliedOn) : item.status}
              </Text>
              {!soon && <Text style={s.meta}>{ago(item.appliedOn)}</Text>}
            </View>
          </Pressable>
        )}
      />
      <Pressable style={({ pressed }) => [s.fab, pressed && s.pressed]} accessibilityLabel={soon ? 'Add upcoming opening' : 'Add application'}
        onPress={() => setForm({ ...blank(), status: soon ? SOON : 'Applied' })}>
        <Text style={s.plus}>+</Text>
      </Pressable>

      <Modal visible={!!form} animationType="slide" onRequestClose={() => setForm(null)}>
        {form && (
          <KeyboardAvoidingView style={s.screen} behavior="padding">
            <View style={[s.header, s.formHeader]}>
              <Text style={s.formTitle}>{form._id ? 'Edit ' : 'New '}{form.status === SOON ? 'opening' : 'application'}</Text>
              <Text style={s.close} onPress={() => setForm(null)}>Cancel</Text>
            </View>
            <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.formBody}>
              {FIELDS.map(([key, label]) => (
                <View key={key}>
                  <Text style={s.label}>{key === 'appliedOn' && form.status === SOON ? 'Opens on (year-month-day)' : label}</Text>
                  <TextInput style={[s.input, key === 'details' && s.multi]} multiline={key === 'details'}
                    autoCapitalize={key === 'link' ? 'none' : 'sentences'}
                    value={form[key]} onChangeText={(v) => setForm({ ...form, [key]: v })} />
                </View>
              ))}
              {!!form.link && (
                <Text style={s.open} onPress={() => Linking.openURL(
                  /^https?:/i.test(form.link) ? form.link : `https://${form.link}`
                ).catch(() => Alert.alert('Could not open that link'))}>Open job link</Text>
              )}
              {form.status === SOON ? (
                <Text style={s.open} onPress={() => setForm({ ...form, status: 'Applied', appliedOn: today() })}>
                  I have applied to this
                </Text>
              ) : (
                <>
              <Text style={s.label}>Status</Text>
              <View style={s.pills}>
                {Object.keys(STATUS).map((k) =>
                  pill(k, form.status === k, STATUS[k], () => setForm({ ...form, status: k })))}
              </View>
                </>
              )}
              <Pressable style={({ pressed }) => [s.button, pressed && s.pressed]} onPress={save}>
                <Text style={s.buttonText}>{busy ? 'Saving…' : 'Save'}</Text>
              </Pressable>
              {form._id && <Text style={s.delete} onPress={remove}>Delete</Text>}
            </ScrollView>
          </KeyboardAvoidingView>
        )}
      </Modal>
    </View>
  );
}

const TOP = (StatusBar.currentHeight || 40) + 14;
const makeStyles = (c) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: c.bg },
  header: { paddingTop: TOP, paddingHorizontal: 20, paddingBottom: 4 },
  title: { color: c.ink, fontSize: 30, fontWeight: '800' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  logo: { width: 42, height: 42, borderRadius: 12 },
  subtitle: { color: c.muted, marginTop: 2 },
  bar: { flexDirection: 'row', height: 8, borderRadius: 4, overflow: 'hidden', marginTop: 16, gap: 2 },
  stats: { flexDirection: 'row', gap: 8, marginTop: 14 },
  stat: { flex: 1, backgroundColor: c.card, borderRadius: 14, paddingVertical: 10, alignItems: 'center',
    borderWidth: 2, borderColor: c.card },
  statOn: { borderColor: c.accent },
  statNumber: { color: c.ink, fontSize: 22, fontWeight: '800' },
  statLabel: { color: c.muted, fontSize: 12 },
  input: { backgroundColor: c.card, color: c.ink, borderRadius: 14, borderWidth: 1, borderColor: c.line,
    paddingHorizontal: 14, paddingVertical: 12, fontSize: 16 },
  search: { margin: 16, marginBottom: 4 },
  list: { padding: 16, paddingBottom: 110 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: c.card, borderRadius: 18,
    padding: 14, marginBottom: 12, elevation: 2 },
  pressed: { opacity: 0.8, transform: [{ scale: 0.98 }] },
  avatar: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  letter: { color: c.ink, fontSize: 22, fontWeight: '800' },
  company: { color: c.ink, fontSize: 17, fontWeight: '700' },
  position: { color: c.muted, marginTop: 1 },
  meta: { color: c.muted, fontSize: 12, marginTop: 3 },
  badge: { fontSize: 12, fontWeight: '700', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, overflow: 'hidden' },
  empty: { textAlign: 'center', color: c.muted, marginTop: 48, fontSize: 16 },
  fab: { position: 'absolute', right: 22, bottom: 40, width: 62, height: 62, borderRadius: 22,
    backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center', elevation: 8 },
  plus: { color: c.on, fontSize: 34, lineHeight: 38 },
  formHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  formTitle: { color: c.ink, fontSize: 22, fontWeight: '800' },
  close: { color: c.muted, fontSize: 16, padding: 6 },
  formBody: { padding: 20, paddingBottom: 48 },
  label: { color: c.muted, fontWeight: '600', marginTop: 14, marginBottom: 6 },
  multi: { minHeight: 120, textAlignVertical: 'top' },
  open: { color: c.accent, fontWeight: '700', marginTop: 12 },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pill: { borderWidth: 1, borderColor: c.line, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8 },
  pillText: { color: c.ink, fontWeight: '600' },
  white: { color: c.ink },
  button: { backgroundColor: c.accent, borderRadius: 16, padding: 16, alignItems: 'center', marginTop: 24 },
  buttonText: { color: c.on, fontWeight: '800', fontSize: 16 },
  delete: { textAlign: 'center', color: '#e11d48', padding: 16 },
  tabs: { flexDirection: 'row', backgroundColor: c.card, borderRadius: 14, padding: 4, marginTop: 14 },
  tab: { flex: 1, paddingVertical: 9, borderRadius: 11, alignItems: 'center' },
  tabOn: { backgroundColor: c.accent },
  tabText: { color: c.muted, fontWeight: '700' },
  tabTextOn: { color: c.on },
  soonBadge: { color: '#0891b2', backgroundColor: '#0891b22b' },
  themes: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 14 },
  swatch: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: 'transparent' },
  swatchOn: { borderColor: c.ink },
  mode: { marginLeft: 'auto', color: c.ink, fontWeight: '700', padding: 6 },
  error: { color: '#e11d48', marginHorizontal: 16, marginTop: 8 },
});
