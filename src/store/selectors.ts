import { createSelector } from '@reduxjs/toolkit';
import { ACTIVE_JOB_STATUSES } from '../constants';
import type { RootState } from './store';

const selectCatalogItems = (state: RootState) => state.catalog.items;
const selectCatalogProjectFilter = (state: RootState) => state.catalog.project;
const selectCatalogStatusFilter = (state: RootState) => state.catalog.status;
const selectJobs = (state: RootState) => state.jobs.items;

export const selectCatalogProjects = createSelector(
  [selectCatalogItems, selectCatalogProjectFilter],
  (items, selectedProject) =>
    [...new Set([...items.map((asset) => asset.project), selectedProject])]
      .filter((value): value is string => Boolean(value))
      .sort((left, right) => left.localeCompare(right)),
);

export const selectCatalogStatuses = createSelector(
  [selectCatalogItems, selectCatalogStatusFilter],
  (items, selectedStatus) =>
    [...new Set([...items.map((asset) => asset.status), selectedStatus])]
      .filter((value): value is string => Boolean(value))
      .sort((left, right) => left.localeCompare(right)),
);

export const selectActiveJobCount = createSelector(
  [selectJobs],
  (jobs) =>
    jobs.filter((job) => ACTIVE_JOB_STATUSES.includes(job.status.toLowerCase()))
      .length,
);
