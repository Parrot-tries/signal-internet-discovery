import { useEffect } from 'react';

const BASE_TITLE = 'SIGNAL — The Internet Is Bigger Than You Think';

/** Set the document title and optional meta description for the current route. */
export function useDocumentTitle(title?: string, description?: string): void {
  useEffect(() => {
    document.title = title ? `${title} — SIGNAL` : BASE_TITLE;

    if (description) {
      const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
      if (meta) meta.content = description;
    }

    return () => {
      document.title = BASE_TITLE;
    };
  }, [title, description]);
}
