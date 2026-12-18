import React, { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from 'react';
import { jobsReducer, initialState } from './jobsReducer';
import { loadJobs, saveJobs } from '../storage';
import { makeId } from '../utils/validation';

const JobsContext = createContext(null);

export function JobsProvider({ children }) {
  const [state, dispatch] = useReducer(jobsReducer, initialState);

  useEffect(() => {
    let active = true;
    loadJobs().then((jobs) => {
      if (active) dispatch({ type: 'HYDRATE', jobs });
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (state.hydrated) saveJobs(state.jobs);
  }, [state.jobs, state.hydrated]);

  const addJob = useCallback((fields) => {
    const now = Date.now();
    dispatch({ type: 'ADD', job: { ...fields, id: makeId(), createdAt: now, updatedAt: now } });
  }, []);

  const updateJob = useCallback((id, changes) => {
    dispatch({ type: 'UPDATE', id, changes, now: Date.now() });
  }, []);

  const deleteJob = useCallback((id) => {
    dispatch({ type: 'DELETE', id });
  }, []);

  const value = useMemo(
    () => ({ jobs: state.jobs, hydrated: state.hydrated, addJob, updateJob, deleteJob }),
    [state.jobs, state.hydrated, addJob, updateJob, deleteJob]
  );

  return <JobsContext.Provider value={value}>{children}</JobsContext.Provider>;
}

export function useJobs() {
  const ctx = useContext(JobsContext);
  if (!ctx) throw new Error('useJobs must be used inside JobsProvider');
  return ctx;
}
