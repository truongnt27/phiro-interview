// @vitest-environment jsdom
import type { PropsWithChildren } from 'react';
import { Provider } from 'react-redux';
import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { setQuery } from './catalogSlice';
import { useAppDispatch, useAppSelector } from './hooks';
import { createAppStore } from './store';

describe('typed Redux hooks', () => {
  it('selects shared state and dispatches typed actions', () => {
    const store = createAppStore();
    const wrapper = ({ children }: PropsWithChildren) => (
      <Provider store={store}>{children}</Provider>
    );
    const { result } = renderHook(
      () => ({
        query: useAppSelector((state) => state.catalog.query),
        dispatch: useAppDispatch(),
      }),
      { wrapper },
    );

    act(() => result.current.dispatch(setQuery('oak')));

    expect(result.current.query).toBe('oak');
  });
});
