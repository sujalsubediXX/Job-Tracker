import { jobsReducer, initialState } from '../src/store/jobsReducer';

const job = (over = {}) => ({
  id: 'a',
  company: 'Acme',
  title: 'Dev',
  status: 'applied',
  createdAt: 1,
  updatedAt: 1,
  ...over,
});

describe('jobsReducer', () => {
  it('hydrates', () => {
    const s = jobsReducer(initialState, { type: 'HYDRATE', jobs: [job()] });
    expect(s.hydrated).toBe(true);
    expect(s.jobs).toHaveLength(1);
  });

  it('adds newest first', () => {
    let s = jobsReducer(initialState, { type: 'ADD', job: job({ id: '1' }) });
    s = jobsReducer(s, { type: 'ADD', job: job({ id: '2' }) });
    expect(s.jobs.map((j) => j.id)).toEqual(['2', '1']);
  });

  it('updates and bumps updatedAt', () => {
    const s0 = { jobs: [job()], hydrated: true };
    const s = jobsReducer(s0, { type: 'UPDATE', id: 'a', changes: { status: 'offer' }, now: 99 });
    expect(s.jobs[0].status).toBe('offer');
    expect(s.jobs[0].updatedAt).toBe(99);
  });

  it('deletes', () => {
    const s0 = { jobs: [job()], hydrated: true };
    expect(jobsReducer(s0, { type: 'DELETE', id: 'a' }).jobs).toHaveLength(0);
  });
});
