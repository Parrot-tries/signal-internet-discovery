import { ArrowRight, Telescope } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageTransition } from '../components/ui/PageTransition';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function NotFoundPage() {
  useDocumentTitle('Page not found');

  return (
    <PageTransition>
      <section className="shell flex min-h-[62vh] flex-col justify-center py-20 lg:py-28">
        <p className="eyebrow flex items-center gap-3">
          <span className="text-lime">404</span>
          <span>Signal lost</span>
        </p>
        <div className="mt-6 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <h1 className="max-w-4xl text-[clamp(2.8rem,7vw,6rem)] font-medium leading-[0.93] tracking-[-0.055em] text-ink">
            The page you tuned to is{' '}
            <span className="font-serif font-normal italic">off the air.</span>
          </h1>
          <Telescope
            size={72}
            strokeWidth={1}
            className="hidden flex-none text-lime lg:block"
            aria-hidden="true"
          />
        </div>
        <p className="mt-6 max-w-lg text-base leading-relaxed text-muted">
          This address does not match a page in SIGNAL. The link may be old, or the route may have moved. The
          archive is still right here.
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
