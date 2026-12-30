import type { AppSettings, Book, FolioState } from '../types';
import { createSeedBooks } from '../data/seedLibrary';

const STORAGE_KEY = 'folio-book-soundtracks:v3';

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  playerLayout: 'wide',
  autoAdvance: true,
  defaultVolume: 75,
};

export function createInitialState(): FolioState {
  const books = createSeedBooks();
  const firstBook = books[0] ?? null;
  const firstChapter = firstBook?.chapters[0] ?? null;
  const firstTrack = firstChapter?.tracks[0] ?? null;

  return {
    books,
    activeBookId: firstBook?.id ?? null,
    activeChapterId: firstChapter?.id ?? null,
    activeTrackId: firstTrack?.id ?? null,
    settings: { ...DEFAULT_SETTINGS },
  };
}

export function loadState(): FolioState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<FolioState>;

    if (!Array.isArray(parsed.books) || parsed.books.length === 0) {
      return createInitialState();
    }

    const activeBook =
      parsed.books.find((b) => b.id === parsed.activeBookId) ?? parsed.books[0] ?? null;
    const activeChapter =
      activeBook?.chapters.find((c) => c.id === parsed.activeChapterId) ??
      activeBook?.chapters[0] ??
      null;
    const activeTrack =
      activeChapter?.tracks.find((t) => t.id === parsed.activeTrackId) ??
      activeChapter?.tracks[0] ??
      null;

    return {
      books: parsed.books,
      activeBookId: activeBook?.id ?? null,
      activeChapterId: activeChapter?.id ?? null,
      activeTrackId: activeTrack?.id ?? null,
      settings: {
        ...DEFAULT_SETTINGS,
        ...(parsed.settings ?? {}),
      },
    };
  } catch {
    return createInitialState();
  }
}

export function saveState(state: FolioState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors gracefully
  }
}

export function exportLibraryJson(books: Book[]): void {
  const payload = {
    app: 'Folio Book Soundtracks',
    version: 1,
    exportedAt: new Date().toISOString(),
    books,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `folio-library-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export function parseImportedLibrary(jsonText: string): Book[] {
  const parsed = JSON.parse(jsonText);
  const books = Array.isArray(parsed) ? parsed : parsed?.books;
  if (!Array.isArray(books) || books.length === 0) {
    throw new Error('The file does not contain any valid books.');
  }
  const valid = books.every(
    (b: unknown) =>
      typeof b === 'object' &&
      b !== null &&
      typeof (b as Book).id === 'string' &&
      typeof (b as Book).title === 'string' &&
      Array.isArray((b as Book).chapters)
  );
  if (!valid) {
    throw new Error('Library format is invalid or missing required book fields.');
  }
  return books as Book[];
}

export function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}
