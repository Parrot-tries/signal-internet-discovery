import { Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CategoryFilter } from '../components/discovery/CategoryFilter';
import { ClassificationFilter } from '../components/discovery/ClassificationFilter';
import { DiscoveryGrid } from '../components/discovery/DiscoveryGrid';
import { EmptyState } from '../components/ui/EmptyState';
import { PageTransition } from '../components/ui/PageTransition';
import { Reveal } from '../components/ui/Reveal';
import { isCategoryId, isClassificationId } from '../data/taxonomy';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useLibrary } from '../hooks/useLibrary';
import { countByCategory, countByClassification, filterAndSort } from '../lib/search';
import type { CategoryId, ClassificationId, SortOption } from '../types';

type FilterKey = 'q' | 'category' | 'classification' | 'sort';

export function ExplorePage() {
  useDocumentTitle('Explore');
  const { allDiscoveries } = useLibrary();
  const [searchParams, setSearchParams] = useSearchParams();
  const searchRef = useRef<HTMLInputElement>(null);

  // URL is the single source of truth, so every filtered view can be linked, reloaded and shared.
  const rawQuery = searchParams.get('q') ?? '';
  // The input owns its text so fast typing never races with router state.
  const [queryInput, setQueryInput] = useState(rawQuery);
  const rawCategory = searchParams.get('category');
  const rawClassification = searchParams.get('classification');
  const rawSort = searchParams.get('sort');

  const category: CategoryId | 'all' = isCategoryId(rawCategory) ? rawCategory : 'all';
  const upperClassification = rawClassification?.trim().toUpperCase();
  const classification: ClassificationId | 'all' = isClassificationId(upperClassification)
    ? upperClassification
    : 'all';
  const sort: SortOption = rawSort === 'alpha' ? 'alpha' : 'newest';

  const results = useMemo(
    () => filterAndSort(allDiscoveries, { query: queryInput, category, classification, sort }),
    [allDiscoveries, queryInput, category, classification, sort],
  );

  const categoryCounts = useMemo(() => countByCategory(allDiscoveries), [allDiscoveries]);
  const classificationCounts = useMemo(() => countByClassification(allDiscoveries), [allDiscoveries]);

  const hasActiveFilters =
    queryInput.trim() !== '' || category !== 'all' || classification !== 'all' || sort !== 'newest';

  const updateParam = (key: FilterKey, value: string) => {
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        const remove =
          value === '' ||
          (key === 'category' && value === 'all') ||
          (key === 'classification' && value === 'all') ||
          (key === 'sort' && value === 'newest');
        if (remove) next.delete(key);
        else next.set(key, value);
        return next;
      },
      { replace: true },
    );
  };

  // Pull external URL changes (back/forward, footer links, shared URLs) into the input.
  useEffect(() => {
    setQueryInput((current) => (current === rawQuery ? current : rawQuery));
  }, [rawQuery]);

  // Results update instantly from local state. The URL follows after a short pause,
  // so fast typing cannot lose characters and the last query always wins.
  useEffect(() => {
    if (queryInput === rawQuery) return;
    const timer = window.setTimeout(() => updateParam('q', queryInput), 160);
    return () => window.clearTimeout(timer);
  }, [queryInput, rawQuery]);

  const clearAll = () => {
    setQueryInput('');
    setSearchParams(new URLSearchParams(), { replace: true });
  };

  // "/" focuses the explorer search from anywhere on the page.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      event.preventDefault();
      searchRef.current?.focus();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <PageTransition>
      <section className="shell pb-20 pt-10 lg:pb-28 lg:pt-14">
        <Reveal immediate className="flex flex-col gap-6 border-b border-line pb-10 md:flex-row md:items-end md:justify-between md:gap-10">
          <div>
            <p className="eyebrow flex items-center gap-3">
              <span className="text-lime">(02)</span>
              <span>Explorer</span>
            </p>
            <h1 className="mt-4 text-[clamp(2.75rem,6.4vw,5.5rem)] font-medium leading-[0.94] tracking-[-0.055em] text-ink">
              Explore the <span className="font-serif font-normal italic">archive.</span>
            </h1>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-muted md:pb-2">
            Every entry in one index. Search by name, description or tag, then narrow the signal until something
            worth following appears.
          </p>
        </Reveal>

        {/* Filter panel */}
        <Reveal immediate delay={0.08} className="mt-8">
          <div className="border border-line bg-surface p-5 sm:p-6">
            <div className="flex flex-col gap-3 lg:flex-row">
              <div className="relative min-w-0 flex-1">
                <label htmlFor="explorer-search" className="sr-only">
                  Search discoveries
                </label>
                <Search
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
                  size={18}
                  strokeWidth={1.7}
                  aria-hidden="true"
                />
                <input
                  ref={searchRef}
                  id="explorer-search"
                  type="search"
                  value={queryInput}
                  onChange={(event) => setQueryInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Escape' && queryInput) {
                      event.preventDefault();
                      setQueryInput('');
                      updateParam('q', '');
                    }
                  }}
                  placeholder="Search name, tag or text…"
                  autoComplete="off"
                  enterKeyHint="search"
                  className="field-input pl-11 pr-14"
                />
                {queryInput ? (
                  <button
                    type="button"
                    onClick={() => {
                      setQueryInput('');
                      updateParam('q', '');
                      searchRef.current?.focus();
                    }}
                    className="absolute right-2 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center text-muted transition-colors hover:text-lime"
                    aria-label="Clear search text"
                  >
                    <X size={17} strokeWidth={1.8} aria-hidden="true" />
                  </button>
                ) : (
                  <kbd className="pointer-events-none absolute right-4 top-1/2 hidden h-6 w-6 -translate-y-1/2 items-center justify-center border border-line font-mono text-[11px] text-faint sm:flex">
                    /
                  </kbd>
                )}
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <div>
                  <label htmlFor="explorer-sort" className="sr-only">
                    Sort discoveries
                  </label>
                  <select
                    id="explorer-sort"
                    value={sort}
                    onChange={(event) => updateParam('sort', event.target.value === 'alpha' ? 'alpha' : 'newest')}
                    className="field-select w-full sm:w-48"
                  >
                    <option value="newest">Newest first</option>
                    <option value="alpha">A to Z</option>
                  </select>
                </div>

                {hasActiveFilters && (
                  <button type="button" onClick={clearAll} className="btn btn-outline h-[50px] shrink-0 px-4 text-[13px]">
                    <X size={15} strokeWidth={1.8} aria-hidden="true" />
                    Clear filters
                  </button>
                )}
              </div>
            </div>

            <div className="mt-6 grid gap-5 border-t border-line pt-5">
              <div className="grid gap-2.5 md:grid-cols-[120px_1fr] md:items-start">
                <span className="mono-label md:pt-2.5" id="territory-label">
                  Territory
                </span>
                <CategoryFilter
                  value={category}
                  onChange={(value) => updateParam('category', value)}
                  counts={categoryCounts}
                  total={allDiscoveries.length}
                />
              </div>

              <div className="grid gap-2.5 md:grid-cols-[120px_1fr] md:items-start">
                <span className="mono-label md:pt-2" id="classification-label">
                  Signal type
                </span>
                <ClassificationFilter
                  value={classification}
                  onChange={(value) => updateParam('classification', value)}
                  counts={classificationCounts}
                  total={allDiscoveries.length}
                />
              </div>
            </div>
          </div>
        </Reveal>

        {/* Result summary */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted" role="status" aria-live="polite">
            Showing <span className="font-medium text-ink">{results.length}</span> of {allDiscoveries.length}{' '}
            {allDiscoveries.length === 1 ? 'discovery' : 'discoveries'}
            {queryInput.trim() && (
              <>
                {' '}
                for <span className="text-ink">“{queryInput.trim()}”</span>
              </>
            )}
          </p>
          {hasActiveFilters && (
            <p className="mono-label hidden sm:block">Filters update live</p>
          )}
        </div>

        <div className="mt-6">
          {results.length > 0 ? (
            <DiscoveryGrid discoveries={results} />
          ) : (
            <EmptyState
              icon={<Search size={24} strokeWidth={1.6} aria-hidden="true" />}
              title="No signals on this frequency."
              description="Try a broader search, remove a filter, or clear everything and tune in again."
              action={
                <button type="button" onClick={clearAll} className="btn btn-primary">
                  Clear all filters
                </button>
              }
              footnote={`${allDiscoveries.length} discoveries are waiting in the full archive`}
            />
          )}
        </div>
      </section>
    </PageTransition>
  );
}
