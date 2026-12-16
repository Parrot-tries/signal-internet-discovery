import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { curatedDiscoveries } from '../data/discoveries';
import { parseStringArray, parseSubmissions } from '../lib/format';
import type { Discovery } from '../types';

const SAVED_KEY = 'signal.saved.v1';
const SUBMISSIONS_KEY = 'signal.submissions.v1';

interface LibraryContextValue {
  savedIds: string[];
  submissions: Discovery[];
  allDiscoveries: Discovery[];
  isSaved: (id: string) => boolean;
  toggleSaved: (id: string) => void;
  addSubmission: (discovery: Discovery) => void;
}

const LibraryContext = createContext<LibraryContextValue | null>(null);

function readSaved(): string[] {
  try {
    return parseStringArray(window.localStorage.getItem(SAVED_KEY));
  } catch {
    return [];
  }
}

function readSubmissions(): Discovery[] {
  try {
    return parseSubmissions(window.localStorage.getItem(SUBMISSIONS_KEY));
  } catch {
    return [];
  }
}

function write(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be blocked or full (private mode, quota). The app still works for this session.
  }
}

export function LibraryProvider({ children }: { children: ReactNode }) {
  const [savedIds, setSavedIds] = useState<string[]>(readSaved);
  const [submissions, setSubmissions] = useState<Discovery[]>(readSubmissions);

  // Persist the sanitized state. This also repairs malformed storage after a reload.
  useEffect(() => {
    write(SAVED_KEY, savedIds);
  }, [savedIds]);

  useEffect(() => {
    write(SUBMISSIONS_KEY, submissions);
  }, [submissions]);

  // Keep several open tabs of SIGNAL in sync.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === SAVED_KEY) setSavedIds(readSaved());
      if (event.key === SUBMISSIONS_KEY) setSubmissions(readSubmissions());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // Curated entries keep their archive numbers; local submissions are appended after them.
  const allDiscoveries = useMemo(() => [...curatedDiscoveries, ...submissions], [submissions]);

  const isSaved = useCallback((id: string) => savedIds.includes(id), [savedIds]);

  const toggleSaved = useCallback((id: string) => {
    setSavedIds((current) =>
      current.includes(id) ? current.filter((savedId) => savedId !== id) : [id, ...current],
    );
  }, []);

  const addSubmission = useCallback((discovery: Discovery) => {
    setSubmissions((current) => [discovery, ...current.filter((item) => item.id !== discovery.id)]);
  }, []);

  const value = useMemo<LibraryContextValue>(
    () => ({ savedIds, submissions, allDiscoveries, isSaved, toggleSaved, addSubmission }),
    [savedIds, submissions, allDiscoveries, isSaved, toggleSaved, addSubmission],
  );

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
}

export function useLibrary(): LibraryContextValue {
  const context = useContext(LibraryContext);
  if (!context) throw new Error('useLibrary must be used inside LibraryProvider.');
  return context;
}
