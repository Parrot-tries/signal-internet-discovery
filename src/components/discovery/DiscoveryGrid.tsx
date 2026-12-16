import { AnimatePresence, motion } from 'framer-motion';
import { useMemo } from 'react';
import { useLibrary } from '../../hooks/useLibrary';
import type { Discovery } from '../../types';
import { DiscoveryCard } from './DiscoveryCard';

interface DiscoveryGridProps {
  discoveries: Discovery[];
  className?: string;
}

const EASE = [0.22, 1, 0.36, 1] as const;

/** Responsive card grid with layout transitions when filters change. */
export function DiscoveryGrid({ discoveries, className = '' }: DiscoveryGridProps) {
  const { allDiscoveries } = useLibrary();

  const indexById = useMemo(() => {
    const map = new Map<string, number>();
    allDiscoveries.forEach((item, i) => map.set(item.id, i + 1));
    return map;
  }, [allDiscoveries]);

  return (
    <motion.div layout className={`grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 ${className}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        {discoveries.map((discovery) => (
          <motion.div
            key={discovery.id}
            layout
            initial={{ opacity: 0, y: 12, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.26, ease: EASE }}
            className="h-full"
          >
            <DiscoveryCard discovery={discovery} index={indexById.get(discovery.id) ?? 1} />
          </motion.div>
        ))}
      </AnimatePresence>
    </motion.div>
  );
}
