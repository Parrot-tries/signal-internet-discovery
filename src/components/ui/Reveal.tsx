import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

const EASE = [0.22, 1, 0.36, 1] as const;

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  /** Use true for content already in the first viewport so it does not wait for scroll. */
  immediate?: boolean;
}

/** Subtle, one-time reveal when a section scrolls into view. */
export function Reveal({ children, className = '', delay = 0, immediate = false }: RevealProps) {
  const shown = { opacity: 1, y: 0 };
  const hidden = { opacity: 0, y: 20 };

  return (
    <motion.div
      className={className}
      initial={hidden}
      {...(immediate
        ? { animate: shown }
        : { whileInView: shown, viewport: { once: true, margin: '0px 0px -70px 0px' } })}
      transition={{ duration: 0.55, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}
