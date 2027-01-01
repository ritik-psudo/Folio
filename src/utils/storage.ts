import type { AppSettings, Book, FolioState } from '../types';
import { createSeedBooks } from '../data/seedLibrary';
import { HP_CHAPTER_SUMMARIES } from '../data/harryPotterSummaries';

const STORAGE_KEY = 'folio-harry-potter:v2';

const LEGACY_KEYS = [
  'folio-book-soundtracks:v1',
  'folio-book-soundtracks:v2',
  'folio-book-soundtracks:v3',
  'folio-harry-potter:v1',
];

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  playerLayout: 'wide',
  autoAdvance: true,
  defaultVolume: 75,
};

function clearLegacyStorageKeys(): void {
  try {
    for (const key of LEGACY_KEYS) {
      localStorage.removeItem(key);
    }
  } catch {
    // ignore storage errors
  }
}

function isValidHarryPotterLibrary(books: Book[]): boolean {
  if (books.length !== 7) return false;
  return books.every(
    (b) =>
      typeof b.id === 'string' &&
      b.id.startsWith('hp-') &&
      typeof b.title === 'string' &&
      b.title.startsWith('Harry Potter')
  );
}

export function createInitialState(): FolioState {
  clearLegacyStorageKeys();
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
  clearLegacyStorageKeys();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<FolioState>;

    // Enforce dedicated 7-book Harry Potter library — never allow stale Dune/Hobbit/Gatsby state
    if (!Array.isArray(parsed.books) || !isValidHarryPotterLibrary(parsed.books)) {
      const fresh = createInitialState();
      return {
        ...fresh,
        settings: {
          ...DEFAULT_SETTINGS,
          ...(parsed.settings ?? {}),
        },
      };
    }

    // Backfill one-line summaries & moods for any chapter missing them while preserving user edits/progress
    const enrichedBooks: Book[] = parsed.books.map((book) => ({
      ...book,
      chapters: book.chapters.map((chapter) => {
        const meta = HP_CHAPTER_SUMMARIES[chapter.id];
        if (!meta) return chapter;
        return {
          ...chapter,
          summary: chapter.summary || meta.summary,
          moods: chapter.moods.length > 0 ? chapter.moods : meta.moods,
          readingNote: chapter.readingNote || meta.readingNote || '',
        };
      }),
    }));

    const activeBook =
      enrichedBooks.find((b) => b.id === parsed.activeBookId) ?? enrichedBooks[0] ?? null;
    const activeChapter =
      activeBook?.chapters.find((c) => c.id === parsed.activeChapterId) ??
      activeBook?.chapters[0] ??
      null;
    const activeTrack =
      activeChapter?.tracks.find((t) => t.id === parsed.activeTrackId) ??
      activeChapter?.tracks[0] ??
      null;

    return {
      books: enrichedBooks,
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
    app: 'Lumos Audio — Harry Potter Soundtracks',
    version: 2,
    exportedAt: new Date().toISOString(),
    books,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `lumos-audio-harry-potter-${new Date().toISOString().slice(0, 10)}.json`;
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
