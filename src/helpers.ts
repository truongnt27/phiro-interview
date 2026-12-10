import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import {
  API_BASE_URL,
  API_DELAY_MS,
  JOBS_STORAGE_KEY,
  MAX_PRODUCT_ZOOM,
  MIN_PRODUCT_ZOOM,
} from './constants';
import type { Asset, Job, ProductFrame } from './lib/api';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface Point2D {
  x: number;
  y: number;
}

export function distanceBetweenPoints(first: Point2D, second: Point2D) {
  return Math.hypot(second.x - first.x, second.y - first.y);
}

export function clampProductZoom(
  zoom: number,
  minimum = MIN_PRODUCT_ZOOM,
  maximum = MAX_PRODUCT_ZOOM,
) {
  if (!Number.isFinite(zoom)) return minimum;
  return Math.min(maximum, Math.max(minimum, zoom));
}

export function clampProductPan(
  pan: Point2D,
  width: number,
  height: number,
  zoom: number,
): Point2D {
  const scale = Math.max(1, zoom);
  const maxX = (Math.max(0, width) * (scale - 1)) / 2;
  const maxY = (Math.max(0, height) * (scale - 1)) / 2;
  return {
    x: Math.min(maxX, Math.max(-maxX, pan.x)),
    y: Math.min(maxY, Math.max(-maxY, pan.y)),
  };
}

export function getApiUrl(path: string) {
  const url = new URL(path, `${API_BASE_URL}/`);
  if (API_DELAY_MS > 0) url.searchParams.set('delay', String(API_DELAY_MS));
  return url.toString();
}

export function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object'
    ? (value as Record<string, unknown>)
    : {};
}

function stringValue(value: unknown): string | undefined {
  if (typeof value === 'string' || typeof value === 'number')
    return String(value);
  if (value && typeof value === 'object') {
    const nested = asRecord(value);
    const url = nested.url ?? nested.src ?? nested.href;
    return typeof url === 'string' ? url : undefined;
  }
  return undefined;
}

function resolveImageUrl(value: unknown) {
  const imagePath = stringValue(value);
  if (!imagePath) return undefined;
  try {
    return new URL(imagePath, `${API_BASE_URL}/`).toString();
  } catch {
    return imagePath;
  }
}

export function normalizeAsset(value: unknown, index = 0): Asset {
  const item = asRecord(value);
  const id =
    stringValue(item.asset_id ?? item.id ?? item.uuid ?? item.key) ||
    `asset-${index}`;
  return {
    id,
    name:
      stringValue(
        item.name ?? item.title ?? item.product_name ?? item.filename,
      ) || `Untitled object ${index + 1}`,
    project: stringValue(item.project_name ?? item.project),
    status: stringValue(item.status),
    imageUrl: resolveImageUrl(
      item.thumbnail_url ??
        item.thumbnail ??
        item.preview_url ??
        item.image_url ??
        item.image ??
        item.url,
    ),
    createdAt: stringValue(item.created_at ?? item.createdAt),
  };
}

export function normalizeFrames(value: unknown): ProductFrame[] {
  const root = asRecord(value);
  const nested = asRecord(root.data);
  const items = Array.isArray(value)
    ? value
    : Array.isArray(root.frames)
      ? root.frames
      : Array.isArray(root.items)
        ? root.items
        : Array.isArray(nested.frames)
          ? nested.frames
          : Array.isArray(nested.items)
            ? nested.items
            : [];
  return items
    .map((item, index) => {
      const frame = asRecord(item);
      const url = resolveImageUrl(
        typeof item === 'string'
          ? item
          : (frame.url ?? frame.image_url ?? frame.src ?? frame.image),
      );
      return url
        ? { id: stringValue(frame.id ?? frame.frame_id) || String(index), url }
        : null;
    })
    .filter((frame): frame is ProductFrame => frame !== null);
}

export function normalizeJob(value: unknown): Job {
  const root = asRecord(value);
  const job = asRecord(root.job ?? root.data ?? value);
  const id = stringValue(job.job_id ?? job.id ?? job.uuid);
  if (!id)
    throw new Error(
      'The server accepted the request but did not return a job ID.',
    );
  const rawProgress = Number(job.progress ?? job.progress_percent ?? 0);
  return {
    id,
    status: stringValue(job.status ?? job.state) || 'queued',
    progress: Number.isFinite(rawProgress)
      ? Math.max(0, Math.min(100, rawProgress))
      : 0,
    asset_id: stringValue(job.asset_id),
    assetId: stringValue(job.assetId),
    created_at: stringValue(job.created_at ?? job.createdAt),
    updated_at: stringValue(job.updated_at ?? job.updatedAt),
  };
}

export function getErrorMessage(error: unknown) {
  if (error instanceof Error) return error.message;
  return 'An unexpected error occurred. Please try again.';
}

export function formatDate(value: string | undefined) {
  if (!value) return 'JUST NOW';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export function readPersistedJobs(): Job[] {
  if (typeof window === 'undefined') return [];
  try {
    const value: unknown = JSON.parse(
      localStorage.getItem(JOBS_STORAGE_KEY) || '[]',
    );
    return Array.isArray(value) ? (value as Job[]) : [];
  } catch {
    return [];
  }
}
