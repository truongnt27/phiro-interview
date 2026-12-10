export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'
).replace(/\/$/, '');
export const API_DELAY_MS = Number(import.meta.env.VITE_API_DELAY_MS || 0);
export const CATALOG_PAGE_SIZE = 24;
export const JOBS_STORAGE_KEY = 'form-and-field-jobs';
export const ACTIVE_JOB_STATUSES = ['queued', 'pending', 'running'];
export const MIN_PRODUCT_ZOOM = 1;
export const MAX_PRODUCT_ZOOM = 3;
export const PRODUCT_ZOOM_STEP = 1.25;
export const PRODUCT_FRAME_COUNT = 36;

export const BUTTON_VARIANTS = {
  variant: {
    default: 'ui-button-default',
    outline: 'ui-button-outline',
    ghost: 'ui-button-ghost',
  },
  size: {
    default: 'ui-button-default-size',
    sm: 'ui-button-sm',
    icon: 'ui-button-icon',
  },
};
export const BUTTON_DEFAULT_VARIANTS = {
  variant: 'default' as const,
  size: 'default' as const,
};

export const BADGE_VARIANTS = {
  variant: {
    default: 'ui-badge-default',
    secondary: 'ui-badge-secondary',
    outline: 'ui-badge-outline',
    destructive: 'ui-badge-destructive',
  },
};
export const BADGE_DEFAULT_VARIANTS = { variant: 'default' as const };
