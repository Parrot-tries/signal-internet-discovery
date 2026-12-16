import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  footnote?: string;
}

export function EmptyState({ icon, title, description, action, footnote }: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="noise-panel relative overflow-hidden border border-line bg-surface px-6 py-16 text-center sm:px-10 sm:py-24"
    >
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-line-strong bg-bg text-lime">
        {icon}
      </div>
      <h3 className="mt-7 text-3xl font-medium tracking-[-0.035em] text-ink sm:text-4xl">{title}</h3>
      <p className="mx-auto mt-4 max-w-md text-[0.95rem] leading-relaxed text-muted">{description}</p>
      {action && <div className="mt-8 flex flex-wrap items-center justify-center gap-3">{action}</div>}
      {footnote && <p className="mono-label mt-8">{footnote}</p>}
    </motion.div>
  );
}
