import { isCategoryId, isClassificationId } from '../data/taxonomy';
import type { CategoryId, ClassificationId, Discovery, SubmissionErrors, SubmissionValues } from '../types';
import { slugify, truncate, urlKey } from './format';

export const LIMITS = {
  nameMin: 2,
  nameMax: 60,
  descriptionMin: 20,
  descriptionMax: 280,
  tagsMin: 1,
  tagsMax: 5,
  tagLengthMin: 2,
  tagLengthMax: 24,
} as const;

export interface NormalizedSubmission {
  url: string;
  tags: string[];
}

export interface SubmissionResult {
  valid: boolean;
  errors: SubmissionErrors;
  normalized: NormalizedSubmission | null;
}

/** Normalize and validate a http(s) URL. Bare domains get https:// prefixed. */
export function normalizeSubmittedUrl(raw: string): { ok: true; url: string } | { ok: false; error: string } {
  const trimmed = raw.trim();
  if (!trimmed) return { ok: false, error: 'Enter the website URL.' };
  if (/\s/.test(trimmed)) return { ok: false, error: 'The URL cannot contain spaces.' };

  // Reject non-web schemes (javascript:, data:, mailto:, ftp:) before trying to parse.
  // host:port (for example example.com:8080) is not a scheme, so it still gets https://.
  const schemeLike = /^([a-z][a-z0-9+.-]*):/i.exec(trimmed);
  const looksLikeHostPort = /^[a-z0-9.-]+:\d+(?:\/|$)/i.test(trimmed);
  const hasWebScheme = /^https?:\/\//i.test(trimmed);
  if (schemeLike && !hasWebScheme && !looksLikeHostPort) {
    return { ok: false, error: 'Only http:// and https:// links are accepted.' };
  }

  const withScheme = hasWebScheme ? trimmed : `https://${trimmed}`;

  let url: URL;
  try {
    url = new URL(withScheme);
  } catch {
    return { ok: false, error: 'Enter a valid URL, such as example.com or https://example.com.' };
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    return { ok: false, error: 'Only http:// and https:// links are accepted.' };
  }
  if (url.username || url.password) {
    return { ok: false, error: 'Remove the username and password from the URL.' };
  }

  const host = url.hostname.toLowerCase();
  const looksLocal = host === 'localhost' || host.endsWith('.local') || /^\d{1,3}(\.\d{1,3}){3}$/.test(host);
  const hasTld = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/.test(host);
  if (looksLocal || !hasTld) {
    return { ok: false, error: 'Enter a public website address with a domain name.' };
  }

  url.hash = '';
  const result = url.toString();
  return { ok: true, url: result.endsWith('/') && url.pathname === '/' && !url.search ? result.slice(0, -1) : result };
}

export function parseTags(raw: string): { tags: string[]; error?: string } {
  const parts = raw
    .split(',')
    .map((tag) => tag.trim().toLowerCase().replace(/\s+/g, ' '))
    .filter(Boolean);
  const unique = Array.from(new Set(parts));

  if (unique.length < LIMITS.tagsMin) return { tags: unique, error: 'Add at least one tag, separated by commas.' };
  if (unique.length > LIMITS.tagsMax) return { tags: unique, error: `Use no more than ${LIMITS.tagsMax} tags.` };

  for (const tag of unique) {
    if (tag.length < LIMITS.tagLengthMin || tag.length > LIMITS.tagLengthMax) {
      return { tags: unique, error: `Each tag must be ${LIMITS.tagLengthMin}–${LIMITS.tagLengthMax} characters long.` };
    }
    if (!/^[a-z0-9][a-z0-9 +#.&'-]*[a-z0-9+#]$/.test(tag)) {
      return { tags: unique, error: 'Tags can use letters, numbers, spaces and + # . & \' - only.' };
    }
  }

  return { tags: unique };
}

export function validateSubmission(values: SubmissionValues, existing: Discovery[]): SubmissionResult {
  const errors: SubmissionErrors = {};
  const name = values.name.trim();
  const description = values.description.trim();

  if (!name) errors.name = 'Enter the website name.';
  else if (name.length < LIMITS.nameMin) errors.name = `Use at least ${LIMITS.nameMin} characters.`;
  else if (name.length > LIMITS.nameMax) errors.name = `Keep the name under ${LIMITS.nameMax} characters.`;

  const urlResult = normalizeSubmittedUrl(values.url);
  let normalizedUrl: string | null = null;
  if (!urlResult.ok) {
    errors.url = urlResult.error;
  } else {
    normalizedUrl = urlResult.url;
    const key = urlKey(urlResult.url);
    const duplicate = existing.some((discovery) => urlKey(discovery.url) === key);
    if (duplicate) errors.url = 'That URL is already in the archive. Try another discovery.';
  }

  if (!description) errors.description = 'Describe the website in a sentence or two.';
  else if (description.length < LIMITS.descriptionMin) {
    errors.description = `Add a little more detail (at least ${LIMITS.descriptionMin} characters).`;
  } else if (description.length > LIMITS.descriptionMax) {
    errors.description = `Keep the description under ${LIMITS.descriptionMax} characters.`;
  }

  if (!values.category || !isCategoryId(values.category)) errors.category = 'Choose a category.';
  if (!values.classification || !isClassificationId(values.classification)) {
    errors.classification = 'Choose a classification.';
  }

  const tagsResult = parseTags(values.tags);
  if (tagsResult.error) errors.tags = tagsResult.error;

  const valid = Object.keys(errors).length === 0 && normalizedUrl !== null;
  return {
    valid,
    errors,
    normalized: valid && normalizedUrl ? { url: normalizedUrl, tags: tagsResult.tags } : null,
  };
}

/** Build a local Discovery from validated values. Slugs stay unique across the archive. */
export function buildLocalDiscovery(
  values: SubmissionValues,
  normalized: NormalizedSubmission,
  existing: Discovery[],
): Discovery {
  const now = new Date();
  const rawId =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${now.getTime().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  const id = `local-${rawId}`;

  const baseSlug = slugify(values.name);
  const taken = new Set(existing.map((discovery) => discovery.slug));
  let slug = baseSlug;
  let suffix = 2;
  while (taken.has(slug)) {
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  const description = values.description.trim();
  const firstSentence = description.split(/(?<=[.!?])\s/)[0] ?? description;

  return {
    id,
    slug,
    title: values.name.trim(),
    url: normalized.url,
    tagline: truncate(firstSentence, 72),
    description,
    category: values.category as CategoryId,
    classification: values.classification as ClassificationId,
    tags: normalized.tags,
    addedAt: now.toISOString(),
    featured: false,
    source: 'local',
  };
}
