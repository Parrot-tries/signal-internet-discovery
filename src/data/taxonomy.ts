import type { Category, CategoryId, Classification, ClassificationId } from '../types';

export const categories: Category[] = [
  {
    id: 'archives',
    label: 'Archives',
    index: '01',
    blurb: 'Libraries, collections and the long memory of the web.',
  },
  {
    id: 'developer-tools',
    label: 'Developer Tools',
    index: '02',
    blurb: 'Software that helps you make, fix and ship things.',
  },
  {
    id: 'creative-coding',
    label: 'Creative Coding',
    index: '03',
    blurb: 'Code as a material for play, data and three dimensions.',
  },
  {
    id: 'design',
    label: 'Design',
    index: '04',
    blurb: 'Type, colour, research and the craft of looking closely.',
  },
  {
    id: 'maps-place',
    label: 'Maps & Place',
    index: '05',
    blurb: 'Tools for seeing the planet and hearing it too.',
  },
  {
    id: 'internet-culture',
    label: 'Internet Culture',
    index: '06',
    blurb: 'Personal pages, odd rituals and the web before the feed.',
  },
];

export const classifications: Classification[] = [
  {
    id: 'LOST',
    label: 'Lost',
    description: 'Forgotten gems and old websites that still deserve a visit.',
    color: '#f4a261',
    soft: 'rgba(244, 162, 97, 0.12)',
  },
  {
    id: 'USEFUL',
    label: 'Useful',
    description: 'Tools and websites worth keeping within reach.',
    color: '#c8ff3d',
    soft: 'rgba(200, 255, 61, 0.10)',
  },
  {
    id: 'EXPERIMENTAL',
    label: 'Experimental',
    description: 'Creative and unusual digital experiences.',
    color: '#c9a7ff',
    soft: 'rgba(201, 167, 255, 0.12)',
  },
  {
    id: 'OPEN SOURCE',
    label: 'Open Source',
    description: 'Projects and developer resources built in the open.',
    color: '#7cd9ff',
    soft: 'rgba(124, 217, 255, 0.12)',
  },
  {
    id: 'HIDDEN',
    label: 'Hidden',
    description: 'Underrated corners that deserve more attention.',
    color: '#ff8fa3',
    soft: 'rgba(255, 143, 163, 0.12)',
  },
];

export const categoryMap: Record<CategoryId, Category> = Object.fromEntries(
  categories.map((category) => [category.id, category]),
) as Record<CategoryId, Category>;

export const classificationMap: Record<ClassificationId, Classification> = Object.fromEntries(
  classifications.map((classification) => [classification.id, classification]),
) as Record<ClassificationId, Classification>;

export function isCategoryId(value: unknown): value is CategoryId {
  return typeof value === 'string' && categories.some((category) => category.id === value);
}

export function isClassificationId(value: unknown): value is ClassificationId {
  return (
    typeof value === 'string' && classifications.some((classification) => classification.id === value)
  );
}
