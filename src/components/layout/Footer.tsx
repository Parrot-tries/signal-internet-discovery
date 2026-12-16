import { ArrowUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { classifications } from '../../data/taxonomy';
import { Logo } from '../ui/Logo';

export function Footer() {
  const scrollToTop = () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <footer className="border-t border-line bg-bg">
      <div className="shell py-14 lg:py-16">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <Logo />
            <p className="mt-5 max-w-xs text-[0.95rem] leading-relaxed text-muted">
              A field guide to the internet&apos;s overlooked corners. Hand-picked, never computed.
            </p>
            <p className="mt-6 font-serif text-2xl italic leading-tight text-ink">
              The internet is bigger than you think.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7 lg:grid-cols-3">
            <div>
              <p className="eyebrow">Index</p>
              <ul className="mt-4 space-y-2.5 text-sm text-muted">
                <li>
                  <Link to="/" className="transition-colors hover:text-lime">
                    Discover
                  </Link>
                </li>
                <li>
                  <Link to="/explore" className="transition-colors hover:text-lime">
                    Explore the archive
                  </Link>
                </li>
                <li>
                  <Link to="/saved" className="transition-colors hover:text-lime">
                    Saved collection
                  </Link>
                </li>
                <li>
                  <Link to="/submit" className="transition-colors hover:text-lime">
                    Submit a site
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="eyebrow">Signals</p>
              <ul className="mt-4 space-y-2.5 text-sm text-muted">
                {classifications.map((classification) => (
                  <li key={classification.id}>
                    <Link
                      to={`/explore?classification=${encodeURIComponent(classification.id)}`}
                      className="transition-colors hover:text-lime"
                    >
                      {classification.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <p className="eyebrow">Good to know</p>
              <p className="mt-4 text-sm leading-relaxed text-muted">
                No accounts. No tracking. Saves and submissions live only in this browser.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
            © {new Date().getFullYear()} SIGNAL — The Internet&apos;s Lost &amp; Found
          </p>
          <button
            type="button"
            onClick={scrollToTop}
            className="group inline-flex items-center gap-2 self-start font-mono text-[10px] uppercase tracking-[0.12em] text-muted transition-colors hover:text-lime sm:self-auto"
          >
            Back to top
            <ArrowUp
              size={13}
              strokeWidth={1.8}
              className="transition-transform duration-200 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </footer>
  );
}
