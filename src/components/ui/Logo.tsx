import { Link } from 'react-router-dom';

interface LogoProps {
  className?: string;
  /** Hide the wordmark and show only the mark (for tight spaces). */
  markOnly?: boolean;
}

export function SignalMark({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 52" fill="none" className={className} aria-hidden="true">
      <g stroke="currentColor" strokeWidth="3" strokeLinecap="round">
        <path d="M6 24a18 18 0 0 1 24-16.9" />
        <path d="M12 28a11.5 11.5 0 0 1 15.2-9.7" />
        <path d="M42 28a18 18 0 0 1-24 16.9" />
        <path d="M36 24a11.5 11.5 0 0 1-15.2 9.7" />
      </g>
      <circle cx="24" cy="26" r="4.4" fill="currentColor" />
    </svg>
  );
}

export function Logo({ className = '', markOnly = false }: LogoProps) {
  return (
    <Link
      to="/"
      aria-label="SIGNAL — home"
      className={`group inline-flex shrink-0 items-center gap-2.5 ${className}`}
    >
      <SignalMark className="h-[26px] w-[24px] text-lime transition-transform duration-300 group-hover:rotate-90" />
      {!markOnly && (
        <span className="flex items-baseline gap-1.5">
          <span className="text-[19px] font-bold leading-none tracking-[0.2em] text-ink">SIGNAL</span>
          <span className="mb-[1px] inline-block h-[5px] w-[5px] bg-lime" aria-hidden="true" />
        </span>
      )}
    </Link>
  );
}
