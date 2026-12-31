import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from './api';
import { readImage, writeImage } from './images';

const KEY = 'jobs-cache';
const same = (j, id) => j._id === id || j.clientId === id;
const strip = ({ _id, _pending, _v, clientId, newImage, ...data }) => data;

// Every change is saved on the phone first, then sent when the server is reachable
export function useJobs() {
  const [jobs, setJobs] = useState([]);
  const [busy, setBusy] = useState(true);
  const [offline, setOffline] = useState(false);
  const list = useRef([]);
  const running = useRef(false);
  const ready = useRef(false);

  function commit(next) {
    list.current = next;
    setJobs(next);
    AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => { });
  }

  async function sync(quiet) {
    if (running.current || !ready.current) return;
    running.current = true;
    if (quiet !== true) setBusy(true);
    try {
      let item;
      while ((item = list.current.find((j) => j._pending))) {
        const { _id, _pending, _v } = item;
        const body = strip(item);
        if (item.newImage) body.image = await readImage(item.clientId || _id);
        if (_pending === 'create') await api('POST', '', { ...body, clientId: _id });
        else if (_pending === 'update') await api('PUT', `/${_id}`, body);
        else await api('DELETE', `/${_id}`);
        // If it changed again while sending, leave it in the queue
        commit(list.current.flatMap((j) => {
          if (j._id !== _id || j._v !== _v) return [j];
          return _pending === 'delete' ? [] : [{ ...j, _pending: undefined, newImage: undefined }];
        }));
      }
      const server = await api('GET');
      const waiting = list.current.filter((j) => j._pending);
      commit([...server.filter((s) => !waiting.some((w) => same(s, w._id))), ...waiting]
        .sort((a, b) => b.appliedOn.localeCompare(a.appliedOn)));
      setOffline(false);
    } catch {
      setOffline(true);
    } finally {
      running.current = false;
      setBusy(false);
    }
  }

  async function save({ _id, image, ...data }) {
    if (['Interview', 'Offer', 'Declined'].includes(data.status)) data = { ...data, interviewed: true };
    const old = _id && list.current.find((j) => same(j, _id));
    const _v = Date.now();
    const id = old ? old._id : `local-${_v}-${Math.random().toString(36).slice(2, 8)}`;
    if (image !== undefined) {
      await writeImage(old?.clientId || id, image);
      data = { ...data, newImage: true, hasImage: !!image };
    }
    if (old) {
      const _pending = old._pending === 'create' ? 'create' : 'update';
      commit(list.current.map((j) => (j === old ? { ...j, ...data, _id: old._id, _pending, _v } : j)));
    } else {
      commit([{ ...data, _id: id, clientId: id, _pending: 'create', _v }, ...list.current]);
    }
    sync(true);
  }

  function remove(id) {
    commit(list.current.map((j) => (same(j, id) ? { ...j, _pending: 'delete', _v: Date.now() } : j)));
    sync(true);
  }

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((v) => { if (v) { list.current = JSON.parse(v); setJobs(list.current); } })
      .catch(() => { })
      .finally(() => { ready.current = true; sync(); });
    const timer = setInterval(() => sync(true), 20000);
    const sub = AppState.addEventListener('change', (state) => state === 'active' && sync(true));
    return () => { clearInterval(timer); sub.remove(); };
  }, []);

  return {
    jobs: jobs.filter((j) => j._pending !== 'delete'),
    waiting: jobs.filter((j) => j._pending).length,
    busy, offline, sync, save, remove,
  };
}