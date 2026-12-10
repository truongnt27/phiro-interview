import { describe, expect, it } from 'vitest';
import { createAppStore } from './store';

describe('app store', () => {
  it('registers catalog and jobs reducers', () => {
    expect(Object.keys(createAppStore().getState())).toEqual([
      'catalog',
      'jobs',
    ]);
  });
});
