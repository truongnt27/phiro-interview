import { describe, expect, it } from 'vitest';
import catalogReducer, {
  setProject,
  setQuery,
  setStatus,
} from './catalogSlice';
import jobsReducer, { addJob, updateJob } from './jobsSlice';

describe('catalog slice', () => {
  it('resets cursor results when a search or filter changes', () => {
    const populated = {
      ...catalogReducer(undefined, { type: 'init' }),
      items: [{ id: 'a', name: 'Chair' }],
      nextCursor: 'next',
      total: 40,
    };
    expect(catalogReducer(populated, setQuery('desk'))).toMatchObject({
      query: 'desk',
      items: [],
      nextCursor: null,
      total: null,
    });
    expect(catalogReducer(populated, setProject('Studio'))).toMatchObject({
      project: 'Studio',
      items: [],
      nextCursor: null,
    });
    expect(catalogReducer(populated, setStatus('approved'))).toMatchObject({
      status: 'approved',
      items: [],
      nextCursor: null,
    });
  });
});

describe('jobs slice', () => {
  it('adds and updates shared job records', () => {
    const job = { id: 'j1', status: 'queued', progress: 0 };
    let state = jobsReducer(undefined, addJob(job));
    expect(state).toMatchObject({ items: [job] });
    state = jobsReducer(
      state,
      updateJob({ ...job, status: 'running', progress: 25 }),
    );
    expect(state.items[0]).toMatchObject({ status: 'running', progress: 25 });
  });
});
