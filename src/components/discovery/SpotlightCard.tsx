import { ArrowUpRight } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { formatMonthYear, padIndex } from '../../lib/format';
import type { Discovery } from '../../types';
import { ClassificationBadge } from './ClassificationBadge';
import { DiscoveryArt } from './DiscoveryArt';
import { SaveButton } from './SaveButton';

interface SpotlightCardProps {
  discovery: Discovery;
  index: number;
}

/** Large horizontal editorial card for the lead featured discovery. */
export function SpotlightCard({ discovery, index }: SpotlightCardProps) {
  const location = useLocation();
  const from = `${location.pathname}${location.search}`;
  const target = `/discoveries/${discovery.slug}`;
  const linkState = { from };

  return (
    <article className="discovery-card overflow-hidden lg:grid lg:grid-cols-12">
      <Link
        to={target}
        state={linkState}
        tabIndex={-1}
        aria-hidden="true"
        className="relative block overflow-hidden border-b border-line lg:col-span-7 lg:border-b-0 lg:border-r"
      >
        <DiscoveryArt
          discovery={discovery}
          index={index}
          variant="detail"
          className="card-art aspect-[16/10] h-full w-full lg:aspect-auto lg:min-h-[490px]"
        />
      </Link>

      <div className="flex flex-col p-6 sm:p-8 lg:col-span-5 lg:p-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <ClassificationBadge classification={discovery.classification} />
          <span className="eyebrow text-lime">Featured signal</span>
        </div>

        <div className="mt-8 flex-1 lg:mt-10">
          <p className="mono-label">
            {padIndex(index)} / {formatMonthYear(discovery.addedAt)}
          </p>
          <h3 className="mt-4 text-[clamp(2.2rem,3.6vw,3.4rem)] font-medium leading-[0.98] tracking-[-0.045em] text-ink">
            <Link to={target} state={linkState} className="transition-colors duration-200 hover:text-lime">
              {discovery.title}
            </Link>
          </h3>
          <p className="mt-4 font-serif text-[1.7rem] italic leading-[1.12] text-lime">{discovery.tagline}</p>
          <p className="mt-5 text-[0.95rem] leading-relaxed text-muted">{discovery.description}</p>
          {discovery.whyItMatters && (
            <p className="mt-5 border-l border-line-strong pl-4 text-sm leading-relaxed text-ink/80">
              {discovery.whyItMatters}
            </p>
          )}
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-line pt-6">
          <Link to={target} state={linkState} className="btn btn-primary">
            Explore entry
            <ArrowUpRight size={17} strokeWidth={1.9} aria-hidden="true" />
          </Link>
          <SaveButton discovery={discovery} variant="button" />
        </div>
      </div>
    </article>
  );
}
