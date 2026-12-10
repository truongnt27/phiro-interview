import { describe, expect, it } from 'vitest';
import {
  selectActiveJobCount,
  selectCatalogProjects,
  selectCatalogStatuses,
} from './selectors';
import { createAppStore, type RootState } from './store';

describe('store selectors', () => {
  const initialState = createAppStore().getState();
  const state: RootState = {
    ...initialState,
    catalog: {
      ...initialState.catalog,
      items: [
        { id: 'a', name: 'Chair', project: 'Nordic', status: 'approved' },
        { id: 'b', name: 'Desk', project: 'Studio', status: 'draft' },
        { id: 'c', name: 'Lamp', project: 'Nordic', status: 'approved' },
      ],
      project: 'Selected project',
      status: 'selected status',
    },
    jobs: {
      ...initialState.jobs,
      items: [
        { id: 'j1', status: 'queued', progress: 0 },
        { id: 'j2', status: 'running', progress: 25 },
        { id: 'j3', status: 'completed', progress: 100 },
      ],
    },
  };

  it('returns unique catalog facets plus the selected filter values', () => {
    expect(selectCatalogProjects(state)).toEqual([
      'Nordic',
      'Selected project',
      'Studio',
    ]);
    expect(selectCatalogStatuses(state)).toEqual([
      'approved',
      'draft',
      'selected status',
    ]);
  });

  it('counts only active jobs and memoizes the derived result', () => {
    expect(selectActiveJobCount(state)).toBe(2);
    expect(selectActiveJobCount(state)).toBe(selectActiveJobCount(state));
  });
});
