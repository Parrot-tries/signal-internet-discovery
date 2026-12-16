import { ArrowRight, ArrowUpRight, Search } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ClassificationFilter } from '../components/discovery/ClassificationFilter';
import { DiscoveryCard } from '../components/discovery/DiscoveryCard';
import { DiscoveryGrid } from '../components/discovery/DiscoveryGrid';
import { SpotlightCard } from '../components/discovery/SpotlightCard';
import { PageTransition } from '../components/ui/PageTransition';
import { Reveal } from '../components/ui/Reveal';
import { SectionHeading } from '../components/ui/SectionHeading';
import { categories, categoryMap, classificationMap } from '../data/taxonomy';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useLibrary } from '../hooks/useLibrary';
import { formatDate, padIndex } from '../lib/format';
import { countByCategory, countByClassification, filterAndSort } from '../lib/search';
import type { ClassificationId } from '../types';

const QUICK_SEARCHES = ['radio', 'maps', 'open source', 'type', 'space'];

export function HomePage() {
  useDocumentTitle();
  const navigate = useNavigate();
  const { allDiscoveries } = useLibrary();

  const [query, setQuery] = useState('');
  const [classification, setClassification] = useState<ClassificationId | 'all'>('all');
  const heroInputRef = useRef<HTMLInputElement>(null);

  // Press "/" anywhere on the homepage to jump into the search field.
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
      heroInputRef.current?.focus();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const indexById = useMemo(() => {
    const map = new Map<string, number>();
    allDiscoveries.forEach((item, i) => map.set(item.id, i + 1));
    return map;
  }, [allDiscoveries]);

  const featured = useMemo(() => allDiscoveries.filter((item) => item.featured), [allDiscoveries]);
  const spotlight = featured[0];
  const secondaryFeatured = featured.slice(1, 4);

  const latest = useMemo(
    () =>
      [...allDiscoveries]
        .sort((a, b) => {
          const aTime = new Date(a.addedAt).getTime();
          const bTime = new Date(b.addedAt).getTime();
          return (Number.isNaN(bTime) ? 0 : bTime) - (Number.isNaN(aTime) ? 0 : aTime);
        })
        .slice(0, 6),
    [allDiscoveries],
  );

  const categoryCounts = useMemo(() => countByCategory(allDiscoveries), [allDiscoveries]);
  const classificationCounts = useMemo(() => countByClassification(allDiscoveries), [allDiscoveries]);

  const gridDiscoveries = useMemo(
    () =>
      filterAndSort(allDiscoveries, {
        query: '',
        category: 'all',
        classification,
        sort: 'newest',
      }).slice(0, 6),
    [allDiscoveries, classification],
  );

  const explorerLink =
    classification === 'all' ? '/explore' : `/explore?classification=${encodeURIComponent(classification)}`;

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const term = query.trim();
    navigate(term ? `/explore?q=${encodeURIComponent(term)}` : '/explore');
  };

  const stats = [
    { value: padIndex(allDiscoveries.length), label: 'Discoveries' },
    { value: '06', label: 'Territories' },
    { value: '05', label: 'Signal types' },
  ];

  return (
    <PageTransition>
      {/* ---------- Hero ---------- */}
      <section className="relative overflow-hidden border-b border-line">
        <div className="shell pb-14 pt-10 sm:pt-14 lg:pb-20 lg:pt-20">
          <div className="flex items-center justify-between gap-4 border-b border-line pb-5">
            <p className="eyebrow flex items-center gap-2.5">
              <span className="h-1.5 w-1.5 bg-lime" aria-hidden="true" />
              A field guide to the open web
            </p>
            <p className="eyebrow hidden sm:block">Vol. 01 / {allDiscoveries.length} signals and counting</p>
          </div>

          <div className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-8">
              <h1 className="text-[clamp(2.65rem,8.6vw,8.3rem)] font-medium leading-[0.9] tracking-[-0.055em] text-ink">
                <span className="block">The internet is</span>
                <span className="block">
                  <span className="pr-2 font-serif font-normal italic tracking-[-0.035em] text-lime">bigger</span>{' '}
                  than
                </span>
                <span className="block">you think.</span>
              </h1>
            </div>

            <div className="flex flex-col justify-end lg:col-span-4 lg:border-l lg:border-line lg:pl-8 xl:pl-10">
              <p className="max-w-md text-base leading-relaxed text-ink/85 sm:text-lg">
                SIGNAL is a hand-picked archive of forgotten websites, independent projects and strange, useful
                corners of the internet.
              </p>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
                No algorithm decides what you see next. Browse slowly, follow a thread and save what is worth a
                second look.
              </p>

              <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-line pt-5">
                {stats.map((stat) => (
                  <div key={stat.label} className="flex flex-col">
                    <dt className="mono-label order-2 mt-1.5">{stat.label}</dt>
                    <dd className="order-1 text-2xl font-medium tracking-[-0.03em] text-ink">{stat.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <Reveal immediate delay={0.14} className="mt-10 max-w-3xl lg:mt-14">
            <form onSubmit={handleSearch} role="search" aria-label="Search the archive">
              <label htmlFor="hero-search" className="sr-only">
                Search the archive
              </label>
              <div className="flex items-center border border-line-strong bg-surface transition-colors duration-200 focus-within:border-lime">
                <Search className="ml-4 hidden shrink-0 text-muted sm:block" size={22} strokeWidth={1.6} aria-hidden="true" />
                <input
                  ref={heroInputRef}
                  id="hero-search"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search the archive…"
                  autoComplete="off"
                  enterKeyHint="search"
                  className="h-16 min-w-0 flex-1 bg-transparent px-4 text-base text-ink outline-none placeholder:text-faint focus-visible:outline-none sm:h-[68px] sm:text-lg"
                />
                <kbd className="mr-3 hidden h-6 w-6 flex-none items-center justify-center border border-line font-mono text-[11px] text-faint md:inline-flex">
                  /
                </kbd>
                <button type="submit" className="btn btn-primary m-2 h-12 shrink-0 px-4 sm:h-[52px] sm:px-5">
                  Search
                  <ArrowRight size={16} strokeWidth={2} className="hidden sm:block" aria-hidden="true" />
                </button>
              </div>
            </form>

            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
              <span className="mono-label">Try</span>
              {QUICK_SEARCHES.map((term) => (
                <Link
                  key={term}
                  to={`/explore?q=${encodeURIComponent(term)}`}
                  className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted underline decoration-line-strong underline-offset-4 transition-colors hover:text-lime hover:decoration-lime"
                >
                  {term}
                </Link>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------- Featured ---------- */}
      <section className="shell py-20 lg:py-28">
        <SectionHeading
          index="01"
          eyebrow="Featured signals"
          title={
            <>
              Worth a <span className="font-serif font-normal italic">detour.</span>
            </>
          }
          description="Four places to start if you have ten minutes and no particular plan. Each one rewards a closer look."
          action={
            <Link to="/explore" className="text-link">
              Open the explorer
              <ArrowUpRight size={15} strokeWidth={1.8} aria-hidden="true" />
            </Link>
          }
        />

        {spotlight && (
          <Reveal className="mt-10" delay={0.04}>
            <SpotlightCard discovery={spotlight} index={indexById.get(spotlight.id) ?? 1} />
          </Reveal>
        )}

        {secondaryFeatured.length > 0 && (
          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {secondaryFeatured.map((discovery, i) => (
              <Reveal key={discovery.id} delay={0.06 + i * 0.06} className="h-full">
                <DiscoveryCard discovery={discovery} index={indexById.get(discovery.id) ?? 1} />
              </Reveal>
            ))}
          </div>
        )}
      </section>

      {/* ---------- Latest ---------- */}
      <section className="border-y border-line bg-surface">
        <div className="shell grid gap-10 py-20 lg:grid-cols-12 lg:gap-8 lg:py-28">
          <Reveal className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
            <p className="eyebrow flex items-center gap-3">
              <span className="text-lime">(02)</span>
              <span>Fresh signals</span>
            </p>
            <h2 className="mt-4 text-[clamp(2.1rem,4.2vw,3.5rem)] font-medium leading-[0.98] tracking-[-0.045em] text-ink">
              Recently <span className="font-serif font-normal italic">tuned in.</span>
            </h2>
            <p className="mt-4 max-w-sm text-[0.95rem] leading-relaxed text-muted">
              The newest additions to the index, including anything you submit on this device.
            </p>
            <Link to="/explore" className="text-link mt-6">
              See the full index
              <ArrowRight size={15} strokeWidth={1.8} aria-hidden="true" />
            </Link>
          </Reveal>

          <Reveal className="lg:col-span-8" delay={0.06}>
            <ol className="border-t border-line">
              {latest.map((discovery, i) => {
                const classification = classificationMap[discovery.classification];
                const category = categoryMap[discovery.category];
                return (
                  <li key={discovery.id} className="border-b border-line">
                    <Link
                      to={`/discoveries/${discovery.slug}`}
                      state={{ from: '/' }}
                      className="group grid grid-cols-[2rem_1fr_auto] items-center gap-3 py-5 sm:grid-cols-[3rem_1fr_auto] sm:gap-5 sm:py-6"
                    >
                      <span className="font-mono text-[11px] text-faint transition-colors group-hover:text-lime">
                        {padIndex(i + 1)}
                      </span>
                      <span className="min-w-0">
                        <span className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                          <span className="text-xl font-medium leading-tight tracking-[-0.025em] text-ink transition-colors group-hover:text-lime sm:text-2xl">
                            {discovery.title}
                          </span>
                          {discovery.source === 'local' && (
                            <span className="border border-lime/40 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-lime">
                              Local
                            </span>
                          )}
                        </span>
                        <span className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
                          <span>{category?.label ?? discovery.category}</span>
                          <span className="text-faint" aria-hidden="true">
                            /
                          </span>
                          <span style={{ color: classification.color }}>{classification.label}</span>
                          <span className="text-faint" aria-hidden="true">
                            /
                          </span>
                          <span>{formatDate(discovery.addedAt)}</span>
                        </span>
                      </span>
                      <ArrowUpRight
                        size={20}
                        strokeWidth={1.6}
                        className="text-faint transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-lime"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                );
              })}
            </ol>
          </Reveal>
        </div>
      </section>

      {/* ---------- Categories ---------- */}
      <section className="shell py-20 lg:py-28">
        <SectionHeading
          index="03"
          eyebrow="Territories"
          title={
            <>
              Pick a <span className="font-serif font-normal italic">direction.</span>
            </>
          }
          description="Six loose territories, endlessly overlapping. Start with a mood, not a query."
        />

        <Reveal className="mt-10" delay={0.04}>
          <div className="grid grid-cols-1 gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => {
              const count = categoryCounts.get(category.id) ?? 0;
              return (
                <Link
                  key={category.id}
                  to={`/explore?category=${category.id}`}
                  className="group relative flex min-h-[210px] flex-col justify-between overflow-hidden bg-bg p-6 transition-colors duration-300 hover:bg-raised sm:p-7"
                >
                  <span
                    className="absolute left-0 top-0 h-[2px] w-0 bg-lime transition-all duration-500 ease-out group-hover:w-full"
                    aria-hidden="true"
                  />
                  <span className="flex items-center justify-between gap-4">
                    <span className="mono-label transition-colors group-hover:text-lime">{category.index}</span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-faint">
                      {padIndex(count)} {count === 1 ? 'entry' : 'entries'}
                    </span>
                  </span>

                  <span className="mt-10 block">
                    <span className="block text-2xl font-medium tracking-[-0.03em] text-ink transition-colors group-hover:text-lime">
                      {category.label}
                    </span>
                    <span className="mt-2 block max-w-xs text-sm leading-relaxed text-muted">{category.blurb}</span>
                  </span>

                  <span className="mt-6 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-faint transition-colors group-hover:text-ink">
                    Explore territory
                    <ArrowRight
                      size={13}
                      strokeWidth={1.8}
                      className="transition-transform duration-300 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </span>
                </Link>
              );
            })}
          </div>
        </Reveal>
      </section>

      {/* ---------- Curated grid with live classification filter ---------- */}
      <section className="border-t border-line bg-surface">
        <div className="shell py-20 lg:py-28">
          <SectionHeading
            index="04"
            eyebrow="The curated grid"
            title={
              <>
                Tune the <span className="font-serif font-normal italic">signal.</span>
              </>
            }
            description="Choose the kind of discovery you are after. The grid answers immediately."
            action={
              <Link to="/explore" className="text-link">
                Advanced filters in the explorer
                <ArrowUpRight size={15} strokeWidth={1.8} aria-hidden="true" />
              </Link>
            }
          />

          <Reveal className="mt-8" delay={0.03}>
            <ClassificationFilter
              value={classification}
              onChange={setClassification}
              counts={classificationCounts}
              total={allDiscoveries.length}
            />
          </Reveal>

          <div className="mt-8">
            <DiscoveryGrid discoveries={gridDiscoveries} />
          </div>

          <div className="mt-8 flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="mono-label" role="status" aria-live="polite">
              Showing {padIndex(gridDiscoveries.length)} of {padIndex(allDiscoveries.length)} entries
              {classification !== 'all' && (
                <>
                  {' '}
                  · {classificationMap[classification].label}
                </>
              )}
            </p>
            <Link to={explorerLink} className="text-link">
              View all matches in the explorer
              <ArrowRight size={15} strokeWidth={1.8} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
