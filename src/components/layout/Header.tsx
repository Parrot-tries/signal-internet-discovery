import { AnimatePresence, motion } from 'framer-motion';
import { Bookmark, Menu, Plus, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useLibrary } from '../../hooks/useLibrary';
import { Logo } from '../ui/Logo';

const NAV_ITEMS = [
  { to: '/', label: 'Discover', index: '01', end: true },
  { to: '/explore', label: 'Explore', index: '02', end: false },
  { to: '/saved', label: 'Saved', index: '03', end: false },
];

const EASE = [0.22, 1, 0.36, 1] as const;

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const location = useLocation();
  const { savedIds } = useLibrary();

  // Close the mobile panel after any navigation.
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  // Escape closes the menu and lock page scroll while it is open.
  useEffect(() => {
    if (!mobileOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-[rgba(8,9,8,0.88)] backdrop-blur-md">
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <div className="shell flex h-[72px] items-center justify-between gap-6">
        <Logo />

        <nav aria-label="Primary" className="hidden items-center gap-8 lg:flex">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
            >
              {item.label}
              {item.to === '/saved' && savedIds.length > 0 && (
                <span
                  className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-lime px-1 font-mono text-[10px] font-medium leading-none text-lime-ink"
                  aria-label={`${savedIds.length} saved`}
                >
                  {savedIds.length}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <Link to="/submit" className="btn btn-outline btn-sm hidden sm:inline-flex">
            <Plus size={15} strokeWidth={2} aria-hidden="true" />
            Submit a site
          </Link>

          <Link
            to="/saved"
            className="icon-btn relative lg:hidden"
            aria-label={`Saved discoveries${savedIds.length ? `, ${savedIds.length} saved` : ''}`}
          >
            <Bookmark size={17} strokeWidth={1.8} aria-hidden="true" />
            {savedIds.length > 0 && (
              <span
                className="absolute -right-1.5 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-lime px-1 font-mono text-[10px] font-medium leading-none text-lime-ink"
                aria-hidden="true"
              >
                {savedIds.length}
              </span>
            )}
          </Link>

          <button
            ref={menuButtonRef}
            type="button"
            className="icon-btn lg:hidden"
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((open) => !open)}
          >
            {mobileOpen ? (
              <X size={19} strokeWidth={1.8} aria-hidden="true" />
            ) : (
              <Menu size={19} strokeWidth={1.8} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.button
              type="button"
              tabIndex={-1}
              aria-label="Close navigation menu"
              className="fixed inset-x-0 bottom-0 top-[72px] z-40 cursor-default bg-black/70 lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileOpen(false)}
            />

            <motion.nav
              id="mobile-navigation"
              aria-label="Mobile"
              className="absolute inset-x-0 top-full z-50 border-b border-line bg-bg lg:hidden"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.24, ease: EASE }}
            >
              <div className="shell flex flex-col py-4">
                {NAV_ITEMS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `flex items-center justify-between border-b border-line py-4 text-2xl font-medium tracking-[-0.03em] transition-colors ${
                        isActive ? 'text-lime' : 'text-ink hover:text-lime'
                      }`
                    }
                  >
                    <span>{item.label}</span>
                    <span className="flex items-center gap-3">
                      {item.to === '/saved' && savedIds.length > 0 && (
                        <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-lime px-1.5 font-mono text-[11px] font-medium text-lime-ink">
                          {savedIds.length}
                        </span>
                      )}
                      <span className="mono-label">{item.index}</span>
                    </span>
                  </NavLink>
                ))}

                <Link to="/submit" className="btn btn-primary btn-lg mt-6 w-full">
                  <Plus size={17} strokeWidth={2} aria-hidden="true" />
                  Submit a site
                </Link>
                <p className="mt-4 pb-2 text-center font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
                  Saved locally in this browser
                </p>
              </div>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
