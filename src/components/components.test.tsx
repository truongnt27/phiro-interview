// @vitest-environment jsdom
import { configureStore } from '@reduxjs/toolkit';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { Badge as BadgeComponent } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import type { Job } from '../lib/api';
import catalogReducer from '../store/catalogSlice';
import jobsReducer, { addJob } from '../store/jobsSlice';
import CatalogPage from './catalog/CatalogPage';
import ProductCard from './catalog/ProductCard';
import ProductSkeleton from './catalog/ProductSkeleton';
import JobStatusIcon from './jobs/JobStatusIcon';
import JobsPage from './jobs/JobsPage';
import ObjectViewer from './products/ObjectViewer';
import ProductPage from './products/ProductPage';
import ErrorState from './shared/ErrorState';
import Header from './shared/Header';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function renderWithStore(ui: ReactNode, route = '/', jobs: Job[] = []) {
  const store = configureStore({
    reducer: { catalog: catalogReducer, jobs: jobsReducer },
  });
  jobs.forEach((job) => store.dispatch(addJob(job)));
  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
    </Provider>,
  );
}

function mockFetch(body: unknown) {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers(),
      json: async () => body,
    }),
  );
}

describe('one-component-per-file UI modules', () => {
  it('renders the App route shell and Header links', () => {
    mockFetch({ assets: [], next_cursor: null, total: 0 });
    renderWithStore(<App />);
    expect(
      screen.getByRole('link', { name: 'Form and Field catalog' }),
    ).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Catalog' })).toBeTruthy();
  });

  it('renders Header as an isolated component', () => {
    renderWithStore(<Header />);
    expect(
      screen.getByRole('navigation', { name: 'Primary navigation' }),
    ).toBeTruthy();
    expect(screen.getByRole('link', { name: /Jobs/ })).toBeTruthy();
  });

  it('renders catalog data and its product card link', async () => {
    mockFetch({
      assets: [
        {
          asset_id: 'asset-1',
          name: 'Arc chair',
          image_url: 'https://example.test/chair.webp',
        },
      ],
      next_cursor: null,
      total: 1,
    });
    renderWithStore(<CatalogPage />);
    expect(await screen.findByText('Arc chair')).toBeTruthy();
    expect(
      screen.getByRole('link', { name: /Arc chair/ }).getAttribute('href'),
    ).toBe('/products/asset-1');
  });

  it('renders ProductCard and ProductSkeleton independently', () => {
    renderWithStore(
      <>
        <ProductCard
          asset={{ id: 'desk-1', name: 'Oak desk', imageUrl: '/desk.webp' }}
          index={0}
        />
        <ProductSkeleton />
      </>,
    );
    expect(
      screen.getByRole('img', { name: 'Oak desk' }).getAttribute('loading'),
    ).toBe('lazy');
    expect(document.querySelector('.product-skeleton')).toBeTruthy();
  });

  it('renders ErrorState and invokes its retry action', () => {
    const onRetry = vi.fn();
    renderWithStore(<ErrorState message="Offline" onRetry={onRetry} />);
    fireEvent.click(screen.getByRole('button', { name: /Try again/ }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it('renders ObjectViewer and rotates and zooms its frames', async () => {
    mockFetch({
      frames: [
        { frame_id: 'frame-1', url: '/img/frame-1.webp' },
        { frame_id: 'frame-2', url: '/img/frame-2.webp' },
      ],
    });
    renderWithStore(<ObjectViewer assetId="asset-1" assetName="Arc chair" />);
    expect(await screen.findByAltText('Arc chair view 1 of 2')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Rotate right' }));
    expect(
      document.querySelector('.viewer-controls span')?.textContent,
    ).toContain('02 / 02');
    fireEvent.click(screen.getByRole('button', { name: 'Zoom in' }));
    expect(screen.getByText('125%')).toBeTruthy();
    expect(
      screen.getByAltText('Arc chair view 2 of 2').getAttribute('style'),
    ).toContain('scale(1.25)');
    fireEvent.click(screen.getByRole('button', { name: 'Reset zoom' }));
    expect(screen.getByText('100%')).toBeTruthy();
  });

  it('renders ProductPage product details and job action independently', async () => {
    mockFetch({ frames: [] });
    renderWithStore(<ProductPage />, '/products/asset-1');
    expect(
      screen.getByRole('heading', { name: 'A study in form' }),
    ).toBeTruthy();
    expect(
      screen.getByRole('button', { name: /Create processing job/ }),
    ).toBeTruthy();
    expect(await screen.findByText('No frame images available')).toBeTruthy();
  });

  it('renders JobsPage, JobStatusIcon, Button, and Badge', async () => {
    const job = {
      id: 'job-1',
      status: 'running',
      progress: 25,
      assetName: 'Oak desk',
    };
    mockFetch({ job: { job_id: 'job-1', status: 'running', progress: 25 } });
    vi.stubGlobal(
      'EventSource',
      class {
        onmessage = null;
        onerror = null;
        close() {}
      },
    );
    renderWithStore(<JobsPage />, '/jobs?job=job-1', [job]);
    expect(await screen.findByText('JOB DETAILS')).toBeTruthy();
    expect(screen.getByText('25%')).toBeTruthy();
    expect(screen.getByRole('button', { name: /Cancel job/ })).toBeTruthy();
    expect(screen.getAllByText('Oak desk')).toHaveLength(2);
  });

  it('renders standalone status icons and shadcn primitives', () => {
    const { container } = renderWithStore(
      <>
        <JobStatusIcon status="done" />
        <BadgeComponent variant="secondary">Ready</BadgeComponent>
        <Button>Continue</Button>
      </>,
    );
    expect(screen.getByText('Ready')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Continue' })).toBeTruthy();
    expect(container.querySelector('.lucide-check')).toBeTruthy();
  });
});
