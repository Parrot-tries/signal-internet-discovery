import { categories } from '../../data/taxonomy';
import type { CategoryId } from '../../types';

interface CategoryFilterProps {
  value: CategoryId | 'all';
  onChange: (value: CategoryId | 'all') => void;
  counts: Map<string, number>;
  total: number;
  className?: string;
}

/** Territory filter used in the explorer. */
export function CategoryFilter({ value, onChange, counts, total, className = '' }: CategoryFilterProps) {
  return (
    <div role="group" aria-label="Filter by category" className={`flex flex-wrap gap-2 ${className}`}>
      <button
        type="button"
        className="filter-chip"
        aria-pressed={value === 'all'}
        onClick={() => onChange('all')}
      >
        All territories
        <span className="ml-1.5 font-mono text-[10px] opacity-60">{total}</span>
      </button>

      {categories.map((category) => (
        <button
          key={category.id}
          type="button"
          className="filter-chip"
          aria-pressed={value === category.id}
          onClick={() => onChange(category.id)}
        >
          {category.label}
          <span className="ml-1.5 font-mono text-[10px] opacity-60">{counts.get(category.id) ?? 0}</span>
        </button>
      ))}
    </div>
  );
}
