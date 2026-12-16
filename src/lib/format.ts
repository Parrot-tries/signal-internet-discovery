import { categoryMap, classificationMap, isCategoryId, isClassificationId } from '../data/taxonomy';
import type { Discovery } from '../types';

export function slugify(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'discovery';
}

export function isSafeHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

/** A loose key for duplicate detection: host (without www) plus path. */
export function urlKey(value: string): string {
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase().replace(/^www\./, '');
    const path = url.pathname.replace(/\/+$/, '');
    return `${host}${path}`.toLowerCase();
  } catch {
    return value.trim().toLowerCase();
  }
}

export function displayHost(value: string): string {
  try {
    return new URL(value).hostname.replace(/^www\./, '');
  } catch {
    return value;
  }
}

export function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Date unknown';
  return new Intl.DateTimeFormat('en', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatMonthYear(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Unknown';
  return new Intl.DateTimeFormat('en', {
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function padIndex(value: number): string {
  return String(value).padStart(2, '0');
}

export function truncate(value: string, max: number): string {
  if (value.length <= max) return value;
  return `${value.slice(0, max - 1).trimEnd()}…`;
}

/** Runtime guard for locally stored submissions. Returns null when data is malformed. */
export function parseDiscovery(value: unknown): Discovery | null {
  if (typeof value !== 'object' || value === null) return null;
  const item = value as Record<string, unknown>;

  if (
    typeof item.id !== 'string' ||
    typeof item.slug !== 'string' ||
    typeof item.title !== 'string' ||
    typeof item.url !== 'string' ||
    typeof item.tagline !== 'string' ||
    typeof item.description !== 'string' ||
    typeof item.addedAt !== 'string' ||
    !Array.isArray(item.tags) ||
    !isCategoryId(item.category) ||
    !isClassificationId(item.classification)
  ) {
    return null;
  }

  if (
    !/^local-[a-z0-9-]+$/i.test(item.id) ||
    !/^[a-z0-9-]+$/.test(item.slug) ||
    !isSafeHttpUrl(item.url) ||
    !item.tags.every((tag): tag is string => typeof tag === 'string')
  ) {
    return null;
  }

  return {
    id: item.id,
    slug: item.slug,
    title: item.title.slice(0, 80),
    url: item.url,
    tagline: item.tagline.slice(0, 120),
    description: item.description.slice(0, 400),
    category: item.category,
    classification: item.classification,
    tags: item.tags.slice(0, 8).map((tag) => tag.slice(0, 32)),
    addedAt: item.addedAt,
    featured: false,
    whyItMatters: typeof item.whyItMatters === 'string' ? item.whyItMatters.slice(0, 400) : undefined,
    source: 'local',
  };
}

export function parseSubmissions(raw: string | null): Discovery[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const discoveries: Discovery[] = [];
    for (const entry of parsed) {
      const discovery = parseDiscovery(entry);
      if (discovery && !seen.has(discovery.id)) {
        seen.add(discovery.id);
        discoveries.push(discovery);
      }
    }
    return discoveries.slice(0, 100);
  } catch {
    return [];
  }
}

export function parseStringArray(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return Array.from(new Set(parsed.filter((item): item is string => typeof item === 'string'))).slice(
      0,
      500,
    );
  } catch {
    return [];
  }
}

export function describeDiscovery(discovery: Discovery): string {
  const category = categoryMap[discovery.category]?.label ?? discovery.category;
  const classification = classificationMap[discovery.classification]?.label ?? discovery.classification;
  return `${discovery.title} — ${category}, ${classification}`;
}
