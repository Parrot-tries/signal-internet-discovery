import { ArrowUpRight } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { formatMonthYear } from '../../lib/format';
import type { Discovery } from '../../types';
import { ClassificationBadge } from './ClassificationBadge';
import { DiscoveryArt } from './DiscoveryArt';
import { SaveButton } from './SaveButton';

interface DiscoveryCardProps {
  discovery: Discovery;
  /** Stable archive number for the artwork. */
  index: number;
  className?: string;
}

export function DiscoveryCard({ discovery, index, className = '' }: DiscoveryCardProps) {
  const location = useLocation();
  const from = `${location.pathname}${location.search}`;
  const target = `/discoveries/${discovery.slug}`;
  const linkState = { from };

  return (
    <article className={`discovery-card group ${className}`}>
      <div className="relative overflow-hidden border-b border-line">
        <Link
          to={target}
          state={linkState}
          tabIndex={-1}
          aria-hidden="true"
          className="block aspect-[16/10] overflow-hidden"
        >
          <DiscoveryArt discovery={discovery} index={index} className="card-art h-full w-full" />
        </Link>
        <div className="absolute right-3 top-3 z-10">
          <SaveButton discovery={discovery} variant="icon" />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <ClassificationBadge classification={discovery.classification} />
          <span className="mono-label">
            {discovery.source === 'local' ? 'Local · ' : ''}
            {formatMonthYear(discovery.addedAt)}
          </span>
        </div>

        <h3 className="mt-4 text-[1.35rem] font-medium leading-[1.12] tracking-[-0.03em] text-ink">
          <Link to={target} state={linkState} className="transition-colors duration-200 group-hover:text-lime">
            {discovery.title}
          </Link>
        </h3>
        <p className="mt-2 font-serif text-[1.15rem] italic leading-snug text-ink/70">{discovery.tagline}</p>
        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted">{discovery.description}</p>

        <div className="mt-6 flex items-end justify-between gap-4 border-t border-line pt-4">
          <div className="flex min-w-0 flex-wrap gap-x-2 gap-y-1 font-mono text-[10px] uppercase tracking-[0.08em] text-faint">
            {discovery.tags.slice(0, 2).map((tag) => (
              <span key={tag} className="whitespace-nowrap">
                #{tag.replace(/\s+/g, '-')}
              </span>
            ))}
          </div>
          <Link
            to={target}
            state={linkState}
            className="ml-auto inline-flex shrink-0 items-center gap-1.5 text-[13px] font-medium text-ink transition-colors group-hover:text-lime"
            aria-label={`View ${discovery.title}`}
          >
            View
            <ArrowUpRight size={15} strokeWidth={1.8} className="card-arrow" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
