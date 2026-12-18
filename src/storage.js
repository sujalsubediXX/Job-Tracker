import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEY, STATUS_KEYS } from './constants';

const isValidJob = (j) =>
  j &&
  typeof j === 'object' &&
  typeof j.id === 'string' &&
  typeof j.company === 'string' &&
  typeof j.title === 'string' &&
  STATUS_KEYS.includes(j.status);

export async function loadJobs() {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isValidJob) : [];
  } catch (e) {
    console.warn('Failed to load jobs', e);
    return [];
  }
}

export async function saveJobs(jobs) {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(jobs));
    return true;
  } catch (e) {
    console.warn('Failed to save jobs', e);
    return false;
  }
}
