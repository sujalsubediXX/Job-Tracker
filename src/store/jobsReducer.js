export const initialState = { jobs: [], hydrated: false };

export function jobsReducer(state, action) {
  switch (action.type) {
    case 'HYDRATE':
      return { jobs: action.jobs, hydrated: true };
    case 'ADD':
      return { ...state, jobs: [action.job, ...state.jobs] };
    case 'UPDATE':
      return {
        ...state,
        jobs: state.jobs.map((j) =>
          j.id === action.id ? { ...j, ...action.changes, updatedAt: action.now } : j
        ),
      };
    case 'DELETE':
      return { ...state, jobs: state.jobs.filter((j) => j.id !== action.id) };
    default:
      return state;
  }
}
