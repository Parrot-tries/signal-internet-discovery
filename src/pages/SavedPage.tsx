import { ArrowRight, Bookmark, Plus } from 'lucide-react';
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { DiscoveryGrid } from '../components/discovery/DiscoveryGrid';
import { EmptyState } from '../components/ui/EmptyState';
import { PageTransition } from '../components/ui/PageTransition';
import { Reveal } from '../components/ui/Reveal';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useLibrary } from '../hooks/useLibrary';
import type { Discovery } from '../types';

export function SavedPage() {
  useDocumentTitle('Saved collection');
  const { savedIds, allDiscoveries } = useLibrary();

  const saved = useMemo(
    () =>
      savedIds
        .map((id) => allDiscoveries.find((item) => item.id === id))
        .filter((item): item is Discovery => Boolean(item)),
    [savedIds, allDiscoveries],
  );

  return (
    <PageTransition>
      <section className="shell pb-20 pt-10 lg:pb-28 lg:pt-14">
        <Reveal immediate className="flex flex-col gap-6 border-b border-line pb-10 md:flex-row md:items-end md:justify-between md:gap-10">
          <div>
            <p className="eyebrow flex items-center gap-3">
              <span className="text-lime">(03)</span>
              <span>Personal collection</span>
            </p>
            <h1 className="mt-4 text-[clamp(2.75rem,6.4vw,5.5rem)] font-medium leading-[0.94] tracking-[-0.055em] text-ink">
              Saved for <span className="font-serif font-normal italic">later.</span>
            </h1>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-muted md:pb-2">
            A quiet shelf in your browser. Saved signals stay on this device and survive a page reload.
          </p>
        </Reveal>

        <div className="mt-8">
          {saved.length === 0 ? (
            <EmptyState
              icon={<Bookmark size={24} strokeWidth={1.6} aria-hidden="true" />}
              title="Nothing saved. Yet."
              description="Tap the bookmark on any discovery and it will wait for you here, even after you close the tab."
              action={
                <Link to="/explore" className="btn btn-primary">
                  Explore the archive
                  <ArrowRight size={16} strokeWidth={1.9} aria-hidden="true" />
                </Link>
              }
              footnote="Stored locally in this browser"
            />
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-muted" role="status" aria-live="polite">
                  <span className="font-medium text-ink">{saved.length}</span> saved{' '}
                  {saved.length === 1 ? 'signal' : 'signals'}
                </p>
                <p className="mono-label">Most recently saved first</p>
              </div>

              <DiscoveryGrid discoveries={saved} className="mt-6" />

              <p className="mt-8 max-w-2xl border-t border-line pt-5 text-xs leading-relaxed text-faint">
                Your collection is stored in this browser only. Clearing site data or switching devices starts a
                fresh collection. Use the bookmark button on any card to remove it.
              </p>
            </>
          )}
        </div>

        <Reveal className="mt-12 flex flex-col items-start justify-between gap-5 border border-line bg-surface p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <p className="eyebrow text-lime">Keep exploring</p>
            <p className="mt-2 max-w-lg text-lg font-medium tracking-[-0.02em] text-ink">
              Found something that belongs here?
            </p>
          </div>
          <Link to="/submit" className="btn btn-outline shrink-0">
            <Plus size={16} strokeWidth={2} aria-hidden="true" />
            Submit a site
          </Link>
        </Reveal>
      </section>
    </PageTransition>
  );
}
