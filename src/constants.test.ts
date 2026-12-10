import { describe, expect, it } from 'vitest';
import {
  ACTIVE_JOB_STATUSES,
  API_BASE_URL,
  CATALOG_PAGE_SIZE,
  JOBS_STORAGE_KEY,
} from './constants';

describe('application constants', () => {
  it('sets the API defaults and a useful first catalog page', () => {
    expect(API_BASE_URL).toBe('http://localhost:8000');
    expect(CATALOG_PAGE_SIZE).toBeGreaterThanOrEqual(10);
    expect(JOBS_STORAGE_KEY).toBe('form-and-field-jobs');
  });

  it('recognizes all active job states', () => {
    expect(ACTIVE_JOB_STATUSES).toEqual(['queued', 'pending', 'running']);
  });
});
