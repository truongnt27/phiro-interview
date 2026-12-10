import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { readPersistedJobs } from '../helpers';
import type { Job } from '../lib/api';

interface JobsState {
  items: Job[];
}
const initialState: JobsState = {
  items: readPersistedJobs(),
};

const jobsSlice = createSlice({
  name: 'jobs',
  initialState,
  reducers: {
    addJob(state, action: PayloadAction<Job>) {
      state.items = [
        action.payload,
        ...state.items.filter((job) => job.id !== action.payload.id),
      ];
    },
    updateJob(state, action: PayloadAction<Job>) {
      const index = state.items.findIndex(
        (job) => job.id === action.payload.id,
      );
      if (index >= 0)
        state.items[index] = { ...state.items[index], ...action.payload };
      else state.items.unshift(action.payload);
    },
  },
});

export const { addJob, updateJob } = jobsSlice.actions;
export default jobsSlice.reducer;
