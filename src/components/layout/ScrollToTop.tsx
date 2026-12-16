import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** Jump to the top when the route changes. Query-string filter changes keep the scroll position. */
export function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}
