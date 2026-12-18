import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  Alert,
  Linking,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  useColorScheme,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useJobs } from '../store/JobsContext';
import StatusFilter from '../components/StatusFilter';
import { getTheme } from '../theme';
import { validateJob, normalizeUrl, todayISO } from '../utils/validation';

const EMPTY = {
  company: '',
  title: '',
  status: 'applied',
  location: '',
  salary: '',
  url: '',
  appliedDate: todayISO(),
  notes: '',
};

export default function JobFormScreen({ navigation, route }) {
  const theme = getTheme(useColorScheme());
  const insets = useSafeAreaInsets();
  const { jobs, addJob, updateJob, deleteJob } = useJobs();
  const jobId = route.params?.jobId;
  const existing = jobId ? jobs.find((j) => j.id === jobId) : null;

  const [values, setValues] = useState(() =>
    existing
      ? {
          company: existing.company,
          title: existing.title,
          status: existing.status,
          location: existing.location || '',
          salary: existing.salary || '',
          url: existing.url || '',
          appliedDate: existing.appliedDate || '',
          notes: existing.notes || '',
        }
      : EMPTY
  );
  const [errors, setErrors] = useState({});

  const set = (key) => (val) => {
    setValues((v) => ({ ...v, [key]: val }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const onSave = () => {
    const errs = validateJob(values);
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }
    const clean = {
      company: values.company.trim(),
      title: values.title.trim(),
      status: values.status,
      location: values.location.trim(),
      salary: values.salary.trim(),
      url: normalizeUrl(values.url),
      appliedDate: values.appliedDate.trim(),
      notes: values.notes.trim(),
    };
    if (existing) updateJob(existing.id, clean);
    else addJob(clean);
    navigation.goBack();
  };

  const onDelete = () => {
    Alert.alert('Delete job?', `${existing.title} at ${existing.company} will be removed.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteJob(existing.id);
          navigation.goBack();
        },
      },
    ]);
  };

  const openLink = async () => {
    try {
      await Linking.openURL(normalizeUrl(values.url));
    } catch {
      Alert.alert('Could not open link');
    }
  };

  const field = (key, label, props = {}) => (
    <View style={styles.field}>
      <Text style={[styles.label, { color: theme.muted }]}>{label}</Text>
      <TextInput
        value={values[key]}
        onChangeText={set(key)}
        placeholderTextColor={theme.muted}
        accessibilityLabel={label}
        style={[
          styles.input,
          {
            backgroundColor: theme.input,
            borderColor: errors[key] ? theme.danger : theme.border,
            color: theme.text,
          },
          props.multiline && styles.multiline,
        ]}
        {...props}
      />
      {!!errors[key] && <Text style={[styles.error, { color: theme.danger }]}>{errors[key]}</Text>}
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: theme.bg }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingLeft: 16 + insets.left, paddingRight: 16 + insets.right },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        {field('company', 'Company *', { placeholder: 'e.g. Acme Inc.' })}
        {field('title', 'Job title *', { placeholder: 'e.g. Frontend Developer' })}

        <View style={styles.field}>
          <Text style={[styles.label, { color: theme.muted }]}>Status</Text>
          <StatusFilter value={values.status} onChange={set('status')} />
        </View>

        {field('location', 'Location', { placeholder: 'Remote / Kathmandu' })}
        {field('salary', 'Salary', { placeholder: 'Optional' })}
        {field('appliedDate', 'Applied date', {
          placeholder: 'YYYY-MM-DD',
          keyboardType: 'numbers-and-punctuation',
          maxLength: 10,
        })}
        {field('url', 'Job link', {
          placeholder: 'https://…',
          autoCapitalize: 'none',
          autoCorrect: false,
          keyboardType: 'url',
        })}
        {!!values.url.trim() && (
          <Pressable onPress={openLink} accessibilityRole="link" style={styles.linkBtn}>
            <Text style={{ color: theme.primary, fontWeight: '600' }}>Open link</Text>
          </Pressable>
        )}
        {field('notes', 'Notes', {
          placeholder: 'Contacts, interview dates, follow-ups…',
          multiline: true,
          textAlignVertical: 'top',
        })}

        <Pressable
          accessibilityRole="button"
          onPress={onSave}
          style={[styles.btn, { backgroundColor: theme.primary }]}
        >
          <Text style={[styles.btnText, { color: theme.onPrimary }]}>
            {existing ? 'Save changes' : 'Add job'}
          </Text>
        </Pressable>

        {existing && (
          <Pressable accessibilityRole="button" onPress={onDelete} style={styles.deleteBtn}>
            <Text style={{ color: theme.danger, fontWeight: '600' }}>Delete job</Text>
          </Pressable>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 16, paddingBottom: 48 },
  field: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 6 },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15 },
  multiline: { minHeight: 100 },
  error: { fontSize: 12, marginTop: 4 },
  linkBtn: { marginTop: -8, marginBottom: 16 },
  btn: { borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 8 },
  btnText: { fontSize: 16, fontWeight: '700' },
  deleteBtn: { alignItems: 'center', paddingVertical: 16, marginTop: 8 },
});
