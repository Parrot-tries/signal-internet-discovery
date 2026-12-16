import { categoryMap, classificationMap } from '../data/taxonomy';
import type { Discovery, DiscoveryFilters } from '../types';
import { displayHost } from './format';

export function normalizeText(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/** Every whitespace-separated term must match at least one searchable field. */
export function matchesQuery(discovery: Discovery, query: string): boolean {
  const terms = normalizeText(query).split(/\s+/).filter(Boolean);
  if (terms.length === 0) return true;

  const haystack = normalizeText(
    [
      discovery.title,
      discovery.tagline,
      discovery.description,
      discovery.whyItMatters ?? '',
      discovery.category,
      categoryMap[discovery.category]?.label ?? '',
      discovery.classification,
      classificationMap[discovery.classification]?.label ?? '',
      discovery.tags.join(' '),
      displayHost(discovery.url),
      discovery.source === 'local' ? 'local submission' : 'curated',
    ].join(' '),
  );

  return terms.every((term) => haystack.includes(term));
}

export function filterAndSort(discoveries: Discovery[], filters: DiscoveryFilters): Discovery[] {
  const { query, category, classification, sort } = filters;

  const filtered = discoveries.filter((discovery) => {
    if (category !== 'all' && discovery.category !== category) return false;
    if (classification !== 'all' && discovery.classification !== classification) return false;
    return matchesQuery(discovery, query);
  });

  return [...filtered].sort((a, b) => {
    if (sort === 'alpha') return a.title.localeCompare(b.title, 'en', { sensitivity: 'base' });
    const aTime = new Date(a.addedAt).getTime();
    const bTime = new Date(b.addedAt).getTime();
    return (Number.isNaN(bTime) ? 0 : bTime) - (Number.isNaN(aTime) ? 0 : aTime) || a.title.localeCompare(b.title);
  });
}

export function countByClassification(discoveries: Discovery[]) {
  const counts = new Map<string, number>();
  for (const discovery of discoveries) {
    counts.set(discovery.classification, (counts.get(discovery.classification) ?? 0) + 1);
  }
  return counts;
}

export function countByCategory(discoveries: Discovery[]) {
  const counts = new Map<string, number>();
  for (const discovery of discoveries) {
    counts.set(discovery.category, (counts.get(discovery.category) ?? 0) + 1);
  }
  return counts;
}
