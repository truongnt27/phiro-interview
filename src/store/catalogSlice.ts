import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit';
import type { Asset, CatalogParams } from '../lib/api';
import { fetchAssets } from '../lib/api';
import { getErrorMessage } from '../helpers';

interface CatalogState {
  items: Asset[];
  nextCursor: string | null;
  total: number | null;
  query: string;
  project: string;
  status: string;
  requestStatus: 'idle' | 'loading' | 'loadingMore' | 'failed';
  error: string | null;
}

const initialState: CatalogState = {
  items: [],
  nextCursor: null,
  total: null,
  query: '',
  project: '',
  status: '',
  requestStatus: 'idle',
  error: null,
};

export const loadCatalogPage = createAsyncThunk(
  'catalog/loadPage',
  async (params: CatalogParams, { rejectWithValue }) => {
    try {
      return { ...(await fetchAssets(params)), cursor: params.cursor, params };
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

const catalogSlice = createSlice({
  name: 'catalog',
  initialState,
  reducers: {
    setQuery(state, action: PayloadAction<string>) {
      if (state.query === action.payload) return;
      state.query = action.payload;
      state.items = [];
      state.nextCursor = null;
      state.total = null;
      state.requestStatus = 'idle';
      state.error = null;
    },
    setProject(state, action: PayloadAction<string>) {
      state.project = action.payload;
      state.items = [];
      state.nextCursor = null;
      state.total = null;
      state.requestStatus = 'idle';
      state.error = null;
    },
    setStatus(state, action: PayloadAction<string>) {
      state.status = action.payload;
      state.items = [];
      state.nextCursor = null;
      state.total = null;
      state.requestStatus = 'idle';
      state.error = null;
    },
  },
  extraReducers(builder) {
    builder.addCase(loadCatalogPage.pending, (state, action) => {
      state.requestStatus =
        action.meta.arg.cursor === null ? 'loading' : 'loadingMore';
      state.error = null;
    });
    builder.addCase(loadCatalogPage.fulfilled, (state, action) => {
      const { items, nextCursor, total, cursor, params } = action.payload;
      if (
        params.q !== state.query ||
        params.project !== state.project ||
        params.status !== state.status
      )
        return;
      state.items = cursor === null ? items : [...state.items, ...items];
      state.nextCursor = nextCursor;
      state.total = total;
      state.requestStatus = 'idle';
    });
    builder.addCase(loadCatalogPage.rejected, (state, action) => {
      if (
        action.meta.arg.q !== state.query ||
        action.meta.arg.project !== state.project ||
        action.meta.arg.status !== state.status
      )
        return;
      state.requestStatus = 'failed';
      state.error =
        (action.payload as string | undefined) ||
        action.error.message ||
        'Unable to load catalog.';
    });
  },
});

export const { setQuery, setProject, setStatus } = catalogSlice.actions;
export default catalogSlice.reducer;
