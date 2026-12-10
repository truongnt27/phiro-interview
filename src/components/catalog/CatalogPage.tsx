import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ChevronDown,
  CircleAlert,
  LoaderCircle,
  PackageSearch,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { CATALOG_PAGE_SIZE } from '../../constants';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  loadCatalogPage,
  setProject,
  setQuery,
  setStatus,
} from '../../store/catalogSlice';
import {
  selectCatalogProjects,
  selectCatalogStatuses,
} from '../../store/selectors';
import ErrorState from '../shared/ErrorState';
import ProductCard from './ProductCard';
import ProductSkeleton from './ProductSkeleton';

export default function CatalogPage() {
  const dispatch = useAppDispatch();
  const {
    items,
    nextCursor,
    total,
    query,
    project,
    status: filterStatus,
    requestStatus,
    error,
  } = useAppSelector((state) => state.catalog);
  const [searchText, setSearchText] = useState(query);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const projects = useAppSelector(selectCatalogProjects);
  const statuses = useAppSelector(selectCatalogStatuses);

  useEffect(() => {
    const timer = window.setTimeout(
      () => dispatch(setQuery(searchText.trim())),
      280,
    );
    return () => window.clearTimeout(timer);
  }, [dispatch, searchText]);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  useEffect(() => {
    dispatch(
      loadCatalogPage({
        q: query,
        project,
        status: filterStatus,
        cursor: null,
      }),
    );
  }, [dispatch, query, project, filterStatus]);

  useEffect(() => {
    const node = sentinelRef.current;
    if (
      !node ||
      !nextCursor ||
      ['loading', 'loadingMore', 'failed'].includes(requestStatus)
    )
      return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting))
          dispatch(
            loadCatalogPage({
              q: query,
              project,
              status: filterStatus,
              cursor: nextCursor,
            }),
          );
      },
      { rootMargin: '500px 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [dispatch, nextCursor, project, query, requestStatus, filterStatus]);

  const retry = (cursor: string | null = null) =>
    dispatch(
      loadCatalogPage({ q: query, project, status: filterStatus, cursor }),
    );
  const loading = requestStatus === 'loading';

  return (
    <main className="page catalog-page">
      <section className="catalog-intro">
        <div>
          <p className="eyebrow">A considered collection</p>
          <h1>
            The living
            <br className="mobile-break" /> archive
            <span className="title-period">.</span>
          </h1>
          <p className="intro-copy">
            Furniture, objects, and spaces — rendered from every angle.
          </p>
        </div>
        <div className="catalog-stats">
          <span className="stat-label">IN THE ARCHIVE</span>
          <span className="stat-value">
            {total === null ? '—' : total.toLocaleString('en-US')}
          </span>
          <span className="stat-foot">DIGITAL OBJECTS</span>
        </div>
      </section>
      <section className="catalog-workspace" aria-label="Product catalog">
        <aside className="filter-rail">
          <div className="filter-heading">
            <span>REFINE</span>
            <span className="filter-heading-line" />
          </div>
          <label className="filter-label" htmlFor="project-filter">
            PROJECT
          </label>
          <div className="select-wrap">
            <select
              id="project-filter"
              value={project}
              onChange={(event) => dispatch(setProject(event.target.value))}
            >
              <option value="">All projects</option>
              {projects.map((name) => (
                <option value={name} key={name}>
                  {name}
                </option>
              ))}
            </select>
            <ChevronDown size={14} />
          </div>
          <label className="filter-label status-label" htmlFor="status-filter">
            STATUS
          </label>
          <div className="select-wrap">
            <select
              id="status-filter"
              value={filterStatus}
              onChange={(event) => dispatch(setStatus(event.target.value))}
            >
              <option value="">Any status</option>
              {statuses.map((status) => (
                <option value={status} key={status}>
                  {status}
                </option>
              ))}
            </select>
            <ChevronDown size={14} />
          </div>
          <div className="rail-note">
            <Sparkles size={14} />
            <span>Every object is captured in 36 frames.</span>
          </div>
        </aside>
        <div className="catalog-results">
          <div className="catalog-toolbar">
            <div className="search-box">
              <Search size={17} />
              <input
                ref={searchInputRef}
                aria-label="Search by product name"
                placeholder="Search the collection"
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
              />
              {searchText && (
                <button
                  className="clear-search"
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearchText('')}
                >
                  <X size={15} />
                </button>
              )}
              <kbd>⌘ K</kbd>
            </div>
            <div className="results-count">
              <span>{items.length.toString().padStart(2, '0')}</span> OBJECTS
              SHOWN
            </div>
          </div>
          {error && items.length === 0 && !loading && (
            <ErrorState message={error} onRetry={() => retry()} />
          )}
          {!error && items.length === 0 && !loading && (
            <div className="empty-state">
              <PackageSearch size={28} />
              <h2>No objects found</h2>
              <p>Try a different search or clear your filters.</p>
            </div>
          )}
          <div className="product-grid">
            {items.map((asset, index) => (
              <ProductCard key={asset.id} asset={asset} index={index} />
            ))}
            {loading &&
              items.length === 0 &&
              Array.from({ length: 12 }, (_, index) => (
                <ProductSkeleton key={index} />
              ))}
          </div>
          {error && items.length > 0 && (
            <div className="inline-error">
              <CircleAlert size={16} /> {error}{' '}
              <button type="button" onClick={() => retry(nextCursor)}>
                Retry
              </button>
            </div>
          )}
          <div className="load-more" ref={sentinelRef}>
            {requestStatus === 'loadingMore' && (
              <>
                <LoaderCircle className="spin" size={17} /> Loading more objects
              </>
            )}
            {!nextCursor && items.length > 0 && !loading && (
              <>
                <span className="end-mark" /> End of this collection{' '}
                <span className="end-mark" />
              </>
            )}
            {nextCursor && requestStatus !== 'loadingMore' && (
              <button
                type="button"
                className="load-more-button"
                onClick={() => retry(nextCursor)}
              >
                {requestStatus === 'failed'
                  ? 'Retry'
                  : `Load ${CATALOG_PAGE_SIZE} more`}{' '}
                <ArrowDown size={14} />
              </button>
            )}
          </div>
        </div>
      </section>
      <footer className="page-footer">
        <span>FORM & FIELD / DIGITAL ARCHIVE</span>
        <span>DESIGNED TO BE DISCOVERED</span>
      </footer>
    </main>
  );
}
