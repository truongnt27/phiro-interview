import { CATALOG_PAGE_SIZE } from '../constants';
import {
  asRecord,
  getApiUrl,
  normalizeAsset,
  normalizeFrames,
  normalizeJob,
} from '../helpers';

export interface Asset {
  id: string;
  name: string;
  project?: string;
  status?: string;
  imageUrl?: string;
  createdAt?: string;
}

export interface ProductFrame {
  id: string;
  url: string;
}

export interface Job {
  id: string;
  status: string;
  progress: number;
  asset_id?: string;
  assetId?: string;
  assetName?: string;
  created_at?: string;
  createdAt?: string;
  updated_at?: string;
}

export class ApiError extends Error {
  status: number;
  retryAfter: number | null;
  code: string;

  constructor(
    message: string,
    status: number,
    retryAfter: number | null,
    code: string,
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.retryAfter = retryAfter;
    this.code = code;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(getApiUrl(path), {
    ...init,
    headers: {
      Accept: 'application/json',
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...init?.headers,
    },
  });
  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    let code = 'request_failed';
    try {
      const body = (await response.json()) as {
        error?: { code?: string; message?: string };
      };
      message = body.error?.message || message;
      code = body.error?.code || code;
    } catch {
      // Preserve an actionable HTTP error if the response isn't JSON.
    }
    const retryHeader = response.headers.get('Retry-After');
    const retryAfter = retryHeader ? Number(retryHeader) : null;
    if (response.status === 429 && retryAfter !== null)
      message = `${message} Please retry in ${retryAfter} seconds.`;
    throw new ApiError(message, response.status, retryAfter, code);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export interface CatalogParams {
  q: string;
  project: string;
  status: string;
  cursor: string | null;
}
export interface CatalogPage {
  items: Asset[];
  nextCursor: string | null;
  total: number | null;
}

export async function fetchAssets(params: CatalogParams): Promise<CatalogPage> {
  const query = new URLSearchParams({ limit: String(CATALOG_PAGE_SIZE) });
  if (params.cursor !== null) query.set('cursor', params.cursor);
  if (params.project) query.set('project', params.project);
  if (params.status) query.set('status', params.status);
  if (params.q) query.set('q', params.q);
  const payload = await request<unknown>(`/api/assets?${query.toString()}`);
  const root = asRecord(payload);
  const nested = asRecord(root.data);
  const rawItems: unknown[] = Array.isArray(payload)
    ? payload
    : Array.isArray(root.assets)
      ? root.assets
      : Array.isArray(root.items)
        ? root.items
        : Array.isArray(root.results)
          ? root.results
          : Array.isArray(nested.assets)
            ? nested.assets
            : Array.isArray(nested.items)
              ? nested.items
              : [];
  const cursor = root.next_cursor ?? nested.next_cursor;
  const total = Number(root.total ?? nested.total);
  return {
    items: rawItems.map((item, index) => normalizeAsset(item, index)),
    nextCursor: typeof cursor === 'string' && cursor.length > 0 ? cursor : null,
    total: Number.isFinite(total) ? total : null,
  };
}

export async function fetchAssetFrames(assetId: string) {
  return normalizeFrames(
    await request<unknown>(
      `/api/products/${encodeURIComponent(assetId)}/frames`,
    ),
  );
}

export async function createBackendJob(assetId: string) {
  return normalizeJob(
    await request<unknown>('/api/jobs', {
      method: 'POST',
      body: JSON.stringify({ asset_id: assetId }),
    }),
  );
}

export async function getBackendJob(jobId: string) {
  return normalizeJob(
    await request<unknown>(`/api/jobs/${encodeURIComponent(jobId)}`),
  );
}

export async function cancelBackendJob(jobId: string) {
  const payload = await request<unknown>(
    `/api/jobs/${encodeURIComponent(jobId)}/cancel`,
    { method: 'POST' },
  );
  return payload
    ? normalizeJob(payload)
    : { id: jobId, status: 'cancelled', progress: 0 };
}
