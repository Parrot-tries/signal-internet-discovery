import type { CSSProperties } from 'react';
import { classificationMap } from '../../data/taxonomy';
import type { ClassificationId } from '../../types';

interface ClassificationBadgeProps {
  classification: ClassificationId;
  size?: 'md' | 'lg';
  className?: string;
}

/** Colour-coded label for one of the five SIGNAL classifications. */
export function ClassificationBadge({ classification, size = 'md', className = '' }: ClassificationBadgeProps) {
  const item = classificationMap[classification];
  return (
    <span
      className={`badge ${size === 'lg' ? 'badge-lg' : ''} ${className}`}
      style={{ '--badge-color': item.color } as CSSProperties}
    >
      {item.label}
    </span>
  );
}
