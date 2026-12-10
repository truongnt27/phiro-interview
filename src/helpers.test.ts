// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { API_DELAY_MS, JOBS_STORAGE_KEY } from './constants';
import {
  clampProductPan,
  clampProductZoom,
  cn,
  distanceBetweenPoints,
  formatDate,
  getApiUrl,
  getErrorMessage,
  normalizeAsset,
  normalizeFrames,
  normalizeJob,
  readPersistedJobs,
} from './helpers';

afterEach(() => localStorage.clear());

describe('shared helpers', () => {
  it('measures pinch distance and clamps zoom and pan to safe bounds', () => {
    expect(distanceBetweenPoints({ x: 0, y: 0 }, { x: 3, y: 4 })).toBe(5);
    expect(clampProductZoom(0.5)).toBe(1);
    expect(clampProductZoom(8)).toBe(3);
    expect(clampProductZoom(Number.NaN)).toBe(1);
    expect(clampProductPan({ x: 300, y: -300 }, 100, 80, 2)).toEqual({
      x: 50,
      y: -40,
    });
  });

  it('merges conditional classes and resolves backend URLs', () => {
    expect(cn('p-2', false && 'hidden', 'p-4')).toBe('p-4');
    const url = new URL(getApiUrl('/api/assets'));
    expect(url.origin).toBe('http://localhost:8000');
    expect(url.pathname).toBe('/api/assets');
    expect(url.searchParams.get('delay')).toBe(
      API_DELAY_MS > 0 ? String(API_DELAY_MS) : null,
    );
  });

  it('normalizes asset and frame URLs against the API origin', () => {
    expect(
      normalizeAsset({
        asset_id: 'a1',
        title: 'Arc chair',
        image_url: '/img/a1.png',
      }),
    ).toMatchObject({
      id: 'a1',
      name: 'Arc chair',
      imageUrl: 'http://localhost:8000/img/a1.png',
    });
    expect(
      normalizeFrames({ frames: [{ frame_id: 'f1', url: '/img/f1.png' }] }),
    ).toEqual([{ id: 'f1', url: 'http://localhost:8000/img/f1.png' }]);
  });

  it('normalizes jobs and converts unknown API errors safely', () => {
    expect(
      normalizeJob({ job_id: 'j1', status: 'running', progress: 140 }),
    ).toMatchObject({ id: 'j1', progress: 100 });
    expect(getErrorMessage(new Error('offline'))).toBe('offline');
    expect(getErrorMessage(null)).toContain('unexpected error');
  });

  it('formats valid dates, preserves invalid date text, and reads persisted jobs', () => {
    expect(formatDate(undefined)).toBe('JUST NOW');
    expect(formatDate('not-a-date')).toBe('not-a-date');
    localStorage.setItem(
      JOBS_STORAGE_KEY,
      JSON.stringify([{ id: 'j1', status: 'queued' }]),
    );
    expect(readPersistedJobs()).toEqual([{ id: 'j1', status: 'queued' }]);
  });
});
