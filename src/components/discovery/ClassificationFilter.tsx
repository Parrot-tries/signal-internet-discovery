import { classifications } from '../../data/taxonomy';
import type { ClassificationId } from '../../types';

interface ClassificationFilterProps {
  value: ClassificationId | 'all';
  onChange: (value: ClassificationId | 'all') => void;
  counts: Map<string, number>;
  total: number;
  className?: string;
}

/** Working filter for the five classifications. Every button has a live count. */
export function ClassificationFilter({ value, onChange, counts, total, className = '' }: ClassificationFilterProps) {
  return (
    <div role="group" aria-label="Filter by classification" className={`flex flex-wrap gap-2 ${className}`}>
      <button
        type="button"
        className="filter-pill"
        aria-pressed={value === 'all'}
        onClick={() => onChange('all')}
      >
        All signals
        <span className="pill-count">{total}</span>
      </button>

      {classifications.map((classification) => (
        <button
          key={classification.id}
          type="button"
          className="filter-pill"
          aria-pressed={value === classification.id}
          onClick={() => onChange(classification.id)}
        >
          <span
            className="h-1.5 w-1.5 flex-none rounded-full"
            style={{ backgroundColor: classification.color }}
            aria-hidden="true"
          />
          {classification.label}
          <span className="pill-count">{counts.get(classification.id) ?? 0}</span>
        </button>
      ))}
    </div>
  );
}
