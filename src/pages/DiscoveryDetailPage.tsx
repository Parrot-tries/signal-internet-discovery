import { ArrowRight, ChevronLeft, CircleAlert, ExternalLink } from 'lucide-react';
import { useMemo } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ClassificationBadge } from '../components/discovery/ClassificationBadge';
import { DiscoveryArt } from '../components/discovery/DiscoveryArt';
import { DiscoveryGrid } from '../components/discovery/DiscoveryGrid';
import { SaveButton } from '../components/discovery/SaveButton';
import { PageTransition } from '../components/ui/PageTransition';
import { categoryMap, classificationMap } from '../data/taxonomy';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useLibrary } from '../hooks/useLibrary';
import { displayHost, formatDate, isSafeHttpUrl, padIndex } from '../lib/format';
import type { Discovery } from '../types';

interface DetailLocationState {
  from?: unknown;
}

function timeValue(iso: string): number {
  const value = new Date(iso).getTime();
  return Number.isNaN(value) ? 0 : value;
}

export function DiscoveryDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const location = useLocation();
  const { allDiscoveries } = useLibrary();

  const discovery = useMemo(
    () => allDiscoveries.find((item) => item.slug === slug),
    [allDiscoveries, slug],
  );

  useDocumentTitle(discovery ? discovery.title : 'Signal not found', discovery?.description);

  const related = useMemo<Discovery[]>(() => {
    if (!discovery) return [];
    return allDiscoveries
      .filter((item) => item.id !== discovery.id)
      .map((item) => ({
        item,
        score:
          (item.category === discovery.category ? 2 : 0) +
          (item.classification === discovery.classification ? 1 : 0),
      }))
      .sort((a, b) => b.score - a.score || timeValue(b.item.addedAt) - timeValue(a.item.addedAt))
      .slice(0, 3)
      .map((entry) => entry.item);
  }, [allDiscoveries, discovery]);

  if (!discovery) {
    return (
      <PageTransition>
        <section className="shell py-24 lg:py-32">
          <p className="eyebrow flex items-center gap-3">
            <span className="text-lime">404</span>
            <span>Signal lost</span>
          </p>
          <h1 className="mt-5 max-w-3xl text-[clamp(2.6rem,6vw,5rem)] font-medium leading-[0.95] tracking-[-0.05em] text-ink">
            This signal has <span className="font-serif font-normal italic">faded.</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-muted">
            We could not find a discovery at this address. It may have been saved on another device, or the link
            may be incomplete.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/explore" className="btn btn-primary">
              Explore the archive
              <ArrowRight size={16} strokeWidth={1.9} aria-hidden="true" />
            </Link>
            <Link to="/" className="btn btn-outline">
              Back to Discover
            </Link>
          </div>
        </section>
      </PageTransition>
    );
  }

  const archiveIndex = allDiscoveries.findIndex((item) => item.id === discovery.id) + 1;
  const category = categoryMap[discovery.category];
  const classification = classificationMap[discovery.classification];
  const safeUrl = isSafeHttpUrl(discovery.url) ? discovery.url : null;
  const host = displayHost(discovery.url);
  const isLocal = discovery.source === 'local';

  const state = location.state as DetailLocationState | null;
  const stateFrom = typeof state?.from === 'string' ? state.from : null;
  const backTo = stateFrom && stateFrom.startsWith('/') && !stateFrom.startsWith('//') ? stateFrom : '/explore';
  const backLabel = stateFrom === '/' ? 'Back to Discover' : 'Back to discoveries';

  const meta = [
    { label: 'Territory', value: category?.label ?? discovery.category },
    { label: 'Classification', value: classification.label },
    { label: 'Added to archive', value: formatDate(discovery.addedAt) },
    { label: 'Source', value: isLocal ? 'Local submission' : 'Curated by SIGNAL' },
    { label: 'Archive number', value: `N° ${padIndex(archiveIndex)}` },
  ];

  return (
    <PageTransition>
      <article className="shell pb-20 pt-8 lg:pb-28 lg:pt-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            to={backTo}
            className="inline-flex min-h-10 items-center gap-1.5 text-sm text-muted transition-colors hover:text-lime"
          >
            <ChevronLeft size={16} strokeWidth={1.8} aria-hidden="true" />
            {backLabel}
          </Link>
          <p className="mono-label">
            Archive / {padIndex(archiveIndex)} of {padIndex(allDiscoveries.length)}
          </p>
        </div>

        {/* Title block + primary actions */}
        <header className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-8">
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2.5">
              <ClassificationBadge classification={discovery.classification} size="lg" />
              <span className="inline-flex items-center border border-line px-2.5 py-[7px] font-mono text-[10px] uppercase leading-none tracking-[0.12em] text-muted">
                {category?.index ?? '—'} / {category?.label ?? discovery.category}
              </span>
              {isLocal && (
                <span className="inline-flex items-center border border-lime/40 px-2.5 py-[7px] font-mono text-[10px] uppercase leading-none tracking-[0.12em] text-lime">
                  Local submission
                </span>
              )}
            </div>

            <h1 className="mt-6 text-[clamp(2.8rem,6.6vw,6rem)] font-medium leading-[0.92] tracking-[-0.055em] text-ink">
              {discovery.title}
            </h1>
            <p className="mt-5 max-w-2xl font-serif text-[clamp(1.6rem,3vw,2.4rem)] italic leading-[1.1] text-lime">
              {discovery.tagline}
            </p>
          </div>

          <div className="w-full lg:col-span-4 lg:justify-self-end">
            {safeUrl ? (
              <a
                href={safeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary btn-lg w-full"
                aria-label={`Visit ${discovery.title} in a new tab`}
              >
                Visit website
                <ExternalLink size={17} strokeWidth={1.9} aria-hidden="true" />
              </a>
            ) : (
              <span className="btn btn-outline btn-lg w-full opacity-50" aria-disabled="true">
                Link unavailable
              </span>
            )}
            <SaveButton discovery={discovery} variant="button" className="mt-3 w-full" />
            <p className="mt-3 truncate text-center font-mono text-[10px] uppercase tracking-[0.1em] text-faint">
              {host}
            </p>
          </div>
        </header>

        {/* Generative artwork */}
        <DiscoveryArt discovery={discovery} index={archiveIndex} variant="detail" className="mt-10 aspect-[16/10] w-full sm:aspect-[16/8] lg:mt-12 lg:aspect-[21/8]" />

        {/* Description + metadata */}
        <div className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <p className="eyebrow">About this signal</p>
            <p className="mt-5 text-xl leading-[1.55] text-ink/90 sm:text-2xl sm:leading-[1.5]">
              {discovery.description}
            </p>

            {discovery.whyItMatters && (
              <div className="mt-8 border-l-2 border-lime py-1 pl-5">
                <p className="eyebrow text-lime">Why it is here</p>
                <p className="mt-2 max-w-xl text-base leading-relaxed text-ink/80">{discovery.whyItMatters}</p>
              </div>
            )}

            {isLocal && (
              <div className="mt-8 flex gap-3 border border-line bg-surface p-4 text-sm leading-relaxed text-muted">
                <CircleAlert size={18} strokeWidth={1.7} className="mt-0.5 flex-none text-lime" aria-hidden="true" />
                <p>
                  This entry was submitted on this device. It lives only in this browser and is not part of the
                  public, shared archive.
                </p>
              </div>
            )}

            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-line pt-6">
              <Link to={backTo} className="text-link">
                <ChevronLeft size={15} strokeWidth={1.8} aria-hidden="true" />
                {backLabel}
              </Link>
              {safeUrl && (
                <a
                  href={safeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-link"
                  aria-label={`Open ${host} in a new tab`}
                >
                  Open {host}
                  <ExternalLink size={14} strokeWidth={1.8} aria-hidden="true" />
                </a>
              )}
            </div>
          </div>

          <aside className="lg:col-span-4 lg:col-start-9" aria-label="Discovery details">
            <dl className="border-t border-line">
              {meta.map((row) => (
                <div key={row.label} className="flex items-baseline justify-between gap-6 border-b border-line py-4">
                  <dt className="mono-label">{row.label}</dt>
                  <dd className="text-right text-sm text-ink/90">{row.value}</dd>
                </div>
              ))}
              <div className="border-b border-line py-4">
                <dt className="mono-label">Tags</dt>
                <dd className="mt-3 flex flex-wrap gap-2">
                  {discovery.tags.map((tag) => (
                    <span
                      key={tag}
                      className="border border-line px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-muted"
                    >
                      #{tag.replace(/\s+/g, '-')}
                    </span>
                  ))}
                </dd>
              </div>
            </dl>
            <p className="mt-4 text-xs leading-relaxed text-faint">
              External links open in a new tab. SIGNAL does not control the content of other websites.
            </p>
          </aside>
        </div>

        {/* Nearby signals */}
        {related.length > 0 && (
          <section className="mt-20 border-t border-line pt-10 lg:mt-28 lg:pt-12" aria-labelledby="nearby-heading">
            <div className="flex flex-wrap items-end justify-between gap-5">
              <div>
                <p className="eyebrow">Nearby signals</p>
                <h2
                  id="nearby-heading"
                  className="mt-3 text-3xl font-medium tracking-[-0.04em] text-ink sm:text-4xl"
                >
                  Keep following the <span className="font-serif font-normal italic">thread.</span>
                </h2>
              </div>
              <Link to="/explore" className="text-link">
                Explore all
                <ArrowRight size={15} strokeWidth={1.8} aria-hidden="true" />
              </Link>
            </div>
            <DiscoveryGrid discoveries={related} className="mt-8" />
          </section>
        )}
      </article>
    </PageTransition>
  );
}
