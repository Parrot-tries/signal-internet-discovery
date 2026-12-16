import { AnimatePresence, motion } from 'framer-motion';
import { Bookmark, BookmarkCheck } from 'lucide-react';
import { useLibrary } from '../../hooks/useLibrary';
import type { Discovery } from '../../types';

interface SaveButtonProps {
  discovery: Discovery;
  variant?: 'icon' | 'button';
  className?: string;
}

/**
 * Save toggle. Icon variant sits on card artwork; button variant is used on
 * the spotlight and detail pages. It never navigates, so it is safe inside cards.
 */
export function SaveButton({ discovery, variant = 'icon', className = '' }: SaveButtonProps) {
  const { isSaved, toggleSaved } = useLibrary();
  const saved = isSaved(discovery.id);
  const Icon = saved ? BookmarkCheck : Bookmark;

  const handleClick = () => toggleSaved(discovery.id);

  if (variant === 'icon') {
    return (
      <button
        type="button"
        className={`icon-btn ${className}`}
        aria-pressed={saved}
        aria-label={saved ? `Remove ${discovery.title} from saved` : `Save ${discovery.title}`}
        title={saved ? 'Remove from saved' : 'Save to collection'}
        onClick={handleClick}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={saved ? 'saved' : 'unsaved'}
            initial={{ scale: 0.6, opacity: 0, y: 2 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.6, opacity: 0, y: -2 }}
            transition={{ duration: 0.16 }}
            className="inline-flex"
          >
            <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
          </motion.span>
        </AnimatePresence>
      </button>
    );
  }

  return (
    <button
      type="button"
      className={`btn btn-outline ${className}`}
      aria-pressed={saved}
      onClick={handleClick}
      style={saved ? { borderColor: 'var(--color-lime)', color: 'var(--color-lime)' } : undefined}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={saved ? 'saved' : 'unsaved'}
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.6, opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="inline-flex"
        >
          <Icon size={16} strokeWidth={1.8} aria-hidden="true" />
        </motion.span>
      </AnimatePresence>
      <span>{saved ? 'Saved to collection' : 'Save to collection'}</span>
    </button>
  );
}
