import type { ReactNode } from 'react';
import { Reveal } from './Reveal';

interface SectionHeadingProps {
  index: string;
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
}

export function SectionHeading({ index, eyebrow, title, description, action }: SectionHeadingProps) {
  return (
    <Reveal className="flex flex-col gap-6 border-t border-line pt-6 md:flex-row md:items-end md:justify-between md:gap-10">
      <div className="max-w-2xl">
        <p className="eyebrow flex items-center gap-3">
          <span className="text-lime">({index})</span>
          <span>{eyebrow}</span>
        </p>
        <h2 className="mt-4 text-[clamp(2rem,4.2vw,3.5rem)] font-medium leading-[0.98] tracking-[-0.045em] text-ink">
          {title}
        </h2>
        {description && <p className="mt-4 max-w-xl text-[0.95rem] leading-relaxed text-muted">{description}</p>}
      </div>
      {action && <div className="shrink-0 pb-1">{action}</div>}
    </Reveal>
  );
}
