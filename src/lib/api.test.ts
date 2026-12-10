import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchAssets, getBackendJob } from './api';
import { normalizeFrames, normalizeJob } from '../helpers';

afterEach(() => vi.unstubAllGlobals());

describe('catalog API contract', () => {
  it('passes an opaque cursor and active filters through unchanged', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          assets: [
            { asset_id: 'asset-1', name: 'Arc chair', project: 'Residence' },
          ],
          next_cursor: 'cursor+/==',
          total: 10_000,
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );
    vi.stubGlobal('fetch', fetchMock);

    const page = await fetchAssets({
      q: 'arc chair',
      project: 'Residence',
      status: 'ready',
      cursor: 'cursor+/==',
    });
    const requestedUrl = new URL(String(fetchMock.mock.calls[0]?.[0]));

    expect(requestedUrl.searchParams.get('cursor')).toBe('cursor+/==');
    expect(requestedUrl.searchParams.get('q')).toBe('arc chair');
    expect(requestedUrl.searchParams.get('project')).toBe('Residence');
    expect(requestedUrl.searchParams.get('status')).toBe('ready');
    expect(page.nextCursor).toBe('cursor+/==');
    expect(page.total).toBe(10_000);
    expect(page.items[0]?.name).toBe('Arc chair');
  });

  it('omits the cursor when starting from the first page', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        new Response(
          JSON.stringify({ assets: [], next_cursor: null, total: 0 }),
          { status: 200 },
        ),
      );
    vi.stubGlobal('fetch', fetchMock);

    await fetchAssets({ q: '', project: '', status: '', cursor: null });

    expect(
      new URL(String(fetchMock.mock.calls[0]?.[0])).searchParams.has('cursor'),
    ).toBe(false);
  });
});

describe('asset and job response normalization', () => {
  it('keeps all 36 frame URLs in response order', () => {
    const source = Array.from({ length: 36 }, (_, index) => ({
      frame_id: `frame-${index}`,
      url: `/img/frame-${index}.webp`,
    }));

    const frames = normalizeFrames({ frames: source });

    expect(frames).toHaveLength(36);
    expect(frames[0]).toEqual({
      id: 'frame-0',
      url: 'http://localhost:8000/img/frame-0.webp',
    });
    expect(frames[35]?.url).toBe('http://localhost:8000/img/frame-35.webp');
  });

  it('normalizes the accepted job identifier and progress', () => {
    expect(
      normalizeJob({
        job: { job_id: 'job-42', status: 'running', progress: 42 },
      }),
    ).toMatchObject({
      id: 'job-42',
      status: 'running',
      progress: 42,
    });
  });

  it('surfaces the API error and Retry-After value on rate limiting', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            error: { code: 'rate_limited', message: 'Slow down.' },
          }),
          {
            status: 429,
            headers: {
              'Content-Type': 'application/json',
              'Retry-After': '17',
            },
          },
        ),
      ),
    );

    await expect(getBackendJob('job-42')).rejects.toMatchObject({
      status: 429,
      retryAfter: 17,
      code: 'rate_limited',
      message: 'Slow down. Please retry in 17 seconds.',
    });
  });
});
