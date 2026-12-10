import { configureStore } from '@reduxjs/toolkit';
import catalogReducer from './catalogSlice';
import jobsReducer from './jobsSlice';

export const createAppStore = () =>
  configureStore({
    reducer: { catalog: catalogReducer, jobs: jobsReducer },
  });
export const store = createAppStore();
export type AppStore = ReturnType<typeof createAppStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
