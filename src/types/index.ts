export type CategoryId =
  | 'archives'
  | 'developer-tools'
  | 'creative-coding'
  | 'design'
  | 'maps-place'
  | 'internet-culture';

export type ClassificationId =
  | 'LOST'
  | 'USEFUL'
  | 'EXPERIMENTAL'
  | 'OPEN SOURCE'
  | 'HIDDEN';

export type SortOption = 'newest' | 'alpha';

export interface Category {
  id: CategoryId;
  label: string;
  index: string;
  blurb: string;
}

export interface Classification {
  id: ClassificationId;
  label: string;
  description: string;
  color: string;
  soft: string;
}

export interface Discovery {
  id: string;
  slug: string;
  title: string;
  url: string;
  tagline: string;
  description: string;
  category: CategoryId;
  classification: ClassificationId;
  tags: string[];
  addedAt: string;
  featured: boolean;
  whyItMatters?: string;
  source: 'curated' | 'local';
}

export interface DiscoveryFilters {
  query: string;
  category: CategoryId | 'all';
  classification: ClassificationId | 'all';
  sort: SortOption;
}

export interface SubmissionValues {
  name: string;
  url: string;
  description: string;
  category: CategoryId | '';
  classification: ClassificationId | '';
  tags: string;
}

export type SubmissionErrors = Partial<Record<keyof SubmissionValues, string>>;
