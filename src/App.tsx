import { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import {
  BookOpen,
  Plus,
  Pencil,
  CheckCircle2,
  Circle,
  Settings,
  Sun,
  Moon,
  Menu,
  ChevronLeft,
  ChevronRight,
  StickyNote,
  Sparkles,
  Download,
} from 'lucide-react';
import type {
  AppSettings,
  Book,
  Chapter,
  FolioState,
  ReadingStatus,
  RepeatMode,
  TimestampCue,
  Track,
} from './types';
import type { FetchedChapterDraft } from './utils/openLibrary';
import {
  createId,
  createInitialState,
  exportLibraryJson,
  loadState,
  parseImportedLibrary,
  saveState,
} from './utils/storage';
import {
  rankYouTubeResultsForChapter,
  searchMusicLocal,
  type ImportedPlaylistTrack,
  type RankedYouTubeResult,
} from './utils/youtube';
import { Sidebar } from './components/Sidebar';
import { BookCover } from './components/BookCover';
import { YouTubePlayerDeck } from './components/YouTubePlayerDeck';
import { SuggestedTracks } from './components/SuggestedTracks';
import { TrackList } from './components/TrackList';
import { BookModal, ChapterModal, SettingsModal, TrackModal } from './components/Modals';

type ModalState =
  | { type: 'none' }
  | { type: 'book'; existing?: Book }
  | { type: 'chapter'; existing?: Chapter }
  | { type: 'track'; existing?: Track }
  | { type: 'settings' };

export default function App() {
  const [state, setState] = useState<FolioState>(() => loadState());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [modal, setModal] = useState<ModalState>({ type: 'none' });
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('chapter');
  const [shuffle, setShuffle] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [autoPlaySignal, setAutoPlaySignal] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  // Keyboard shortcut signals for player deck
  const [playPauseSignal, setPlayPauseSignal] = useState(0);
  const [seekDeltaSignal, setSeekDeltaSignal] = useState({ seq: 0, delta: 0 });
  const [muteToggleSignal, setMuteToggleSignal] = useState(0);

  // Reading note quick-save state
  const [noteDraft, setNoteDraft] = useState('');

  // Auto-resolution state for unlinked selected tracks
  const [resolvingTrackId, setResolvingTrackId] = useState<string | null>(null);
  const resolvedAttemptedRef = useRef<Set<string>>(new Set());

  // PWA install prompt (Chrome / Edge / Android Chrome)
  const [installPrompt, setInstallPrompt] = useState<{
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
  } | null>(null);

  // Persist to localStorage
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Apply theme attribute to document root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.settings.theme);
  }, [state.settings.theme]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((curr) => (curr === message ? null : curr));
    }, 2600);
  }, []);

  useEffect(() => {
    const onBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(
        e as unknown as {
          prompt: () => Promise<void>;
          userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
        }
      );
    };
    const onAppInstalled = () => {
      setInstallPrompt(null);
      showToast('Lumos Audio installed!');
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
    window.addEventListener('appinstalled', onAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, [showToast]);

  const activeBook = useMemo(
    () => state.books.find((b) => b.id === state.activeBookId) ?? state.books[0] ?? null,
    [state.books, state.activeBookId]
  );

  const activeChapter = useMemo(
    () =>
      activeBook?.chapters.find((c) => c.id === state.activeChapterId) ??
      activeBook?.chapters[0] ??
      null,
    [activeBook, state.activeChapterId]
  );

  const activeTrack = useMemo(
    () =>
      activeChapter?.tracks.find((t) => t.id === state.activeTrackId) ??
      activeChapter?.tracks[0] ??
      null,
    [activeChapter, state.activeTrackId]
  );

  // Keep reading note draft synced with active chapter
  useEffect(() => {
    setNoteDraft(activeChapter?.readingNote ?? '');
  }, [activeChapter?.id, activeChapter?.readingNote]);

  // Automatically search & attach the best Official OST match when an unlinked track is selected
  useEffect(() => {
    if (!activeBook || !activeChapter || !activeTrack) return;
    if (activeTrack.youtubeId) return;
    if (resolvedAttemptedRef.current.has(activeTrack.id)) return;

    const bookId = activeBook.id;
    const chapterId = activeChapter.id;
    const trackId = activeTrack.id;
    const bookTitle = activeBook.title;
    const trackTitle = activeTrack.title;
    const trackArtist = activeTrack.artist;
    const query =
      activeTrack.searchQuery ||
      `${trackTitle} ${trackArtist} ${bookTitle} official soundtrack`.replace(/\s+/g, ' ').trim();

    resolvedAttemptedRef.current.add(trackId);
    setResolvingTrackId(trackId);

    let cancelled = false;
    searchMusicLocal(query, 10)
      .then((raw) => {
        if (raw.length === 0) return;
        const ranked = rankYouTubeResultsForChapter(raw, {
          bookTitle,
          chapterTitle: activeChapter.title,
          query: `${trackTitle} ${trackArtist}`,
          preferredArtist: trackArtist,
        });
        const best = ranked[0];
        if (!best?.videoId) return;

        setState((prev) => ({
          ...prev,
          books: prev.books.map((b) =>
            b.id === bookId
              ? {
                  ...b,
                  chapters: b.chapters.map((c) =>
                    c.id === chapterId
                      ? {
                          ...c,
                          tracks: c.tracks.map((t) =>
                            t.id === trackId && !t.youtubeId
                              ? { ...t, youtubeId: best.videoId }
                              : t
                          ),
                        }
                      : c
                  ),
                }
              : b
          ),
        }));
      })
      .catch(() => {
        // Allow retry if user switches away and back
        resolvedAttemptedRef.current.delete(trackId);
      })
      .finally(() => {
        if (!cancelled) {
          setResolvingTrackId((curr) => (curr === trackId ? null : curr));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeBook, activeChapter, activeTrack]);

  const activeChapterIdx = activeBook
    ? activeBook.chapters.findIndex((c) => c.id === activeChapter?.id)
    : -1;
  const activeTrackIdx = activeChapter
    ? activeChapter.tracks.findIndex((t) => t.id === activeTrack?.id)
    : -1;

  const selectBook = (bookId: string) => {
    const book = state.books.find((b) => b.id === bookId);
    if (!book) return;
    const firstReading = book.chapters.find((c) => c.status === 'reading') ?? book.chapters[0];
    setState((prev) => ({
      ...prev,
      activeBookId: book.id,
      activeChapterId: firstReading?.id ?? null,
      activeTrackId: firstReading?.tracks[0]?.id ?? null,
    }));
  };

  const selectChapter = (chapterId: string) => {
    if (!activeBook) return;
    const ch = activeBook.chapters.find((c) => c.id === chapterId);
    if (!ch) return;
    setState((prev) => ({
      ...prev,
      activeChapterId: ch.id,
      activeTrackId: ch.tracks[0]?.id ?? null,
    }));
  };

  const selectTrack = useCallback((trackId: string, autoPlay: boolean) => {
    setState((prev) => ({ ...prev, activeTrackId: trackId }));
    if (autoPlay) setAutoPlaySignal((n) => n + 1);
  }, []);

  const handleNextTrack = useCallback(() => {
    if (!activeChapter || activeChapter.tracks.length === 0) return;
    const tracks = activeChapter.tracks;
    if (shuffle && tracks.length > 1) {
      const candidates = tracks.filter((t) => t.id !== activeTrack?.id);
      const next = candidates[Math.floor(Math.random() * candidates.length)];
      if (next) selectTrack(next.id, true);
      return;
    }
    const nextIdx = activeTrackIdx + 1;
    if (nextIdx < tracks.length) {
      selectTrack(tracks[nextIdx].id, true);
    } else if (repeatMode === 'chapter') {
      selectTrack(tracks[0].id, true);
    }
  }, [activeChapter, activeTrack?.id, activeTrackIdx, repeatMode, shuffle, selectTrack]);

  const handlePrevTrack = useCallback(() => {
    if (!activeChapter || activeChapter.tracks.length === 0) return;
    const tracks = activeChapter.tracks;
    const prevIdx = activeTrackIdx - 1;
    if (prevIdx >= 0) {
      selectTrack(tracks[prevIdx].id, true);
    } else if (repeatMode === 'chapter') {
      selectTrack(tracks[tracks.length - 1].id, true);
    }
  }, [activeChapter, activeTrackIdx, repeatMode, selectTrack]);

  const handleTrackEnded = useCallback(() => {
    if (repeatMode === 'track' && activeTrack) {
      setAutoPlaySignal((n) => n + 1);
      return;
    }
    if (state.settings.autoAdvance) {
      handleNextTrack();
    }
  }, [repeatMode, activeTrack, state.settings.autoAdvance, handleNextTrack]);

  // Global keyboard shortcuts (disabled when typing in inputs/modals)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (modal.type !== 'none') return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
      ) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        setPlayPauseSignal((n) => n + 1);
      } else if (e.key === 'j' || e.key === 'J') {
        setSeekDeltaSignal((prev) => ({ seq: prev.seq + 1, delta: -10 }));
      } else if (e.key === 'l' || e.key === 'L') {
        setSeekDeltaSignal((prev) => ({ seq: prev.seq + 1, delta: 10 }));
      } else if (e.key === 'm' || e.key === 'M') {
        setMuteToggleSignal((n) => n + 1);
      } else if (e.key === '[') {
        handlePrevTrack();
      } else if (e.key === ']') {
        handleNextTrack();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modal.type, handlePrevTrack, handleNextTrack]);

  const updateSettings = (partial: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...partial },
    }));
  };

  /* ---------------- CRUD Handlers ---------------- */

  const handleSaveBook = (data: {
    id?: string;
    title: string;
    author: string;
    year?: string;
    genre?: string;
    coverUrl?: string;
    goodreadsUrl?: string;
    description?: string;
    workKey?: string;
    spineColor: string;
    accentColor: string;
    initialChapterTitle?: string;
    fetchedChapters?: FetchedChapterDraft[];
  }) => {
    if (data.id) {
      setState((prev) => ({
        ...prev,
        books: prev.books.map((b) => {
          if (b.id !== data.id) return b;
          let nextChapters = b.chapters;
          if (data.fetchedChapters && data.fetchedChapters.length > 0) {
            const existingTitles = new Set(b.chapters.map((c) => c.title.toLowerCase()));
            const additions: Chapter[] = data.fetchedChapters
              .filter((fc) => !existingTitles.has(fc.title.toLowerCase()))
              .map((fc) => ({
                id: createId('ch'),
                number: fc.number,
                title: fc.title,
                summary: fc.summary,
                moods: [],
                status: 'unread' as ReadingStatus,
                readingNote: '',
                tracks: [],
              }));
            if (additions.length > 0) {
              nextChapters = [...b.chapters, ...additions].sort((a, b) => a.number - b.number);
            }
          }
          return {
            ...b,
            title: data.title,
            author: data.author,
            year: data.year,
            genre: data.genre,
            coverUrl: data.coverUrl,
            goodreadsUrl: data.goodreadsUrl,
            description: data.description,
            workKey: data.workKey,
            spineColor: data.spineColor,
            accentColor: data.accentColor,
            chapters: nextChapters,
          };
        }),
      }));
      showToast('Book details updated');
    } else {
      const chapters: Chapter[] =
        data.fetchedChapters && data.fetchedChapters.length > 0
          ? data.fetchedChapters.map((fc, idx) => ({
              id: createId('ch'),
              number: fc.number,
              title: fc.title,
              summary: fc.summary,
              moods: [],
              status: idx === 0 ? ('reading' as ReadingStatus) : ('unread' as ReadingStatus),
              readingNote: '',
              tracks: [],
            }))
          : [
              {
                id: createId('ch'),
                number: 1,
                title: data.initialChapterTitle || 'Chapter One',
                summary: data.description ? data.description.slice(0, 200) : '',
                moods: [],
                status: 'reading',
                readingNote: '',
                tracks: [],
              },
            ];

      const newBook: Book = {
        id: createId('book'),
        title: data.title,
        author: data.author,
        year: data.year,
        genre: data.genre,
        coverUrl: data.coverUrl,
        goodreadsUrl: data.goodreadsUrl,
        description: data.description,
        workKey: data.workKey,
        spineColor: data.spineColor,
        accentColor: data.accentColor,
        createdAt: Date.now(),
        chapters,
      };
      setState((prev) => ({
        ...prev,
        books: [newBook, ...prev.books],
        activeBookId: newBook.id,
        activeChapterId: chapters[0]?.id ?? null,
        activeTrackId: null,
      }));
      showToast(
        chapters.length > 1
          ? `Added "${newBook.title}" with ${chapters.length} chapters`
          : `Added "${newBook.title}" to your shelf`
      );
    }
    setModal({ type: 'none' });
  };

  const handleDeleteBook = (bookId: string) => {
    setState((prev) => {
      const remaining = prev.books.filter((b) => b.id !== bookId);
      const nextBook = remaining[0] ?? null;
      const nextCh = nextBook?.chapters[0] ?? null;
      return {
        ...prev,
        books: remaining,
        activeBookId: prev.activeBookId === bookId ? nextBook?.id ?? null : prev.activeBookId,
        activeChapterId: prev.activeBookId === bookId ? nextCh?.id ?? null : prev.activeChapterId,
        activeTrackId:
          prev.activeBookId === bookId ? nextCh?.tracks[0]?.id ?? null : prev.activeTrackId,
      };
    });
    setModal({ type: 'none' });
    showToast('Book removed from shelf');
  };

  const handleSaveChapter = (data: {
    id?: string;
    number: number;
    title: string;
    summary: string;
    moods: string[];
    status: ReadingStatus;
    readingNote: string;
  }) => {
    if (!activeBook) return;
    if (data.id) {
      setState((prev) => ({
        ...prev,
        books: prev.books.map((b) =>
          b.id === activeBook.id
            ? {
                ...b,
                chapters: b.chapters
                  .map((c) => (c.id === data.id ? { ...c, ...data } : c))
                  .sort((a, b) => a.number - b.number),
              }
            : b
        ),
      }));
      showToast('Chapter updated');
    } else {
      const newChapter: Chapter = {
        id: createId('ch'),
        number: data.number,
        title: data.title,
        summary: data.summary,
        moods: data.moods,
        status: data.status,
        readingNote: data.readingNote,
        tracks: [],
      };
      setState((prev) => ({
        ...prev,
        books: prev.books.map((b) =>
          b.id === activeBook.id
            ? {
                ...b,
                chapters: [...b.chapters, newChapter].sort((a, b) => a.number - b.number),
              }
            : b
        ),
        activeChapterId: newChapter.id,
        activeTrackId: null,
      }));
      showToast(`Added Ch. ${newChapter.number}: ${newChapter.title}`);
    }
    setModal({ type: 'none' });
  };

  const handleDeleteChapter = (chapterId: string) => {
    if (!activeBook) return;
    setState((prev) => {
      const nextBooks = prev.books.map((b) =>
        b.id === activeBook.id
          ? { ...b, chapters: b.chapters.filter((c) => c.id !== chapterId) }
          : b
      );
      const updatedBook = nextBooks.find((b) => b.id === activeBook.id);
      const nextCh = updatedBook?.chapters[0] ?? null;
      return {
        ...prev,
        books: nextBooks,
        activeChapterId:
          prev.activeChapterId === chapterId ? nextCh?.id ?? null : prev.activeChapterId,
        activeTrackId:
          prev.activeChapterId === chapterId ? nextCh?.tracks[0]?.id ?? null : prev.activeTrackId,
      };
    });
    setModal({ type: 'none' });
    showToast('Chapter removed');
  };

  const cycleChapterStatus = () => {
    if (!activeBook || !activeChapter) return;
    const order: ReadingStatus[] = ['unread', 'reading', 'finished'];
    const nextStatus = order[(order.indexOf(activeChapter.status) + 1) % order.length];
    setState((prev) => ({
      ...prev,
      books: prev.books.map((b) =>
        b.id === activeBook.id
          ? {
              ...b,
              chapters: b.chapters.map((c) =>
                c.id === activeChapter.id ? { ...c, status: nextStatus } : c
              ),
            }
          : b
      ),
    }));
    showToast(
      nextStatus === 'finished'
        ? 'Marked chapter finished'
        : nextStatus === 'reading'
          ? 'Marked as currently reading'
          : 'Marked as not started'
    );
  };

  const saveReadingNote = () => {
    if (!activeBook || !activeChapter) return;
    if (noteDraft === activeChapter.readingNote) return;
    setState((prev) => ({
      ...prev,
      books: prev.books.map((b) =>
        b.id === activeBook.id
          ? {
              ...b,
              chapters: b.chapters.map((c) =>
                c.id === activeChapter.id ? { ...c, readingNote: noteDraft } : c
              ),
            }
          : b
      ),
    }));
    showToast('Reading note saved');
  };

  const handleSaveTrack = (data: {
    id?: string;
    title: string;
    artist: string;
    youtubeId: string;
    fitNote: string;
    moods: string[];
    startSeconds?: number;
    cues: TimestampCue[];
    searchQuery?: string;
  }) => {
    if (!activeBook || !activeChapter) return;
    if (data.id) {
      setState((prev) => ({
        ...prev,
        books: prev.books.map((b) =>
          b.id === activeBook.id
            ? {
                ...b,
                chapters: b.chapters.map((c) =>
                  c.id === activeChapter.id
                    ? {
                        ...c,
                        tracks: c.tracks.map((t) =>
                          t.id === data.id ? { ...t, ...data } : t
                        ),
                      }
                    : c
                ),
              }
            : b
        ),
      }));
      showToast('Track updated');
    } else {
      const newTrack: Track = {
        id: createId('trk'),
        title: data.title,
        artist: data.artist,
        youtubeId: data.youtubeId,
        fitNote: data.fitNote,
        moods: data.moods,
        startSeconds: data.startSeconds,
        cues: data.cues,
        searchQuery: data.searchQuery,
        addedAt: Date.now(),
      };
      setState((prev) => ({
        ...prev,
        books: prev.books.map((b) =>
          b.id === activeBook.id
            ? {
                ...b,
                chapters: b.chapters.map((c) =>
                  c.id === activeChapter.id ? { ...c, tracks: [...c.tracks, newTrack] } : c
                ),
              }
            : b
        ),
        activeTrackId: newTrack.id,
      }));
      showToast(`Added "${newTrack.title}" to Ch. ${activeChapter.number}`);
    }
    setModal({ type: 'none' });
  };

  const handleSwapYouTubeUrl = (
    trackId: string,
    youtubeId: string,
    fetchedTitle?: string,
    fetchedArtist?: string,
    startSeconds?: number
  ) => {
    if (!activeBook || !activeChapter) return;
    setState((prev) => ({
      ...prev,
      books: prev.books.map((b) =>
        b.id === activeBook.id
          ? {
              ...b,
              chapters: b.chapters.map((c) =>
                c.id === activeChapter.id
                  ? {
                      ...c,
                      tracks: c.tracks.map((t) =>
                        t.id === trackId
                          ? {
                              ...t,
                              youtubeId,
                              title: t.title || fetchedTitle || t.title,
                              artist:
                                (t.artist === 'YouTube Audio' || t.artist === 'Audio Track') &&
                                fetchedArtist
                                  ? fetchedArtist
                                  : t.artist,
                              ...(startSeconds ? { startSeconds } : {}),
                            }
                          : t
                      ),
                    }
                  : c
              ),
            }
          : b
      ),
    }));
    showToast('Track URL linked');
  };

  const handleQuickAddFromUrl = (
    youtubeId: string,
    title: string,
    artist: string,
    startSeconds?: number
  ) => {
    if (!activeBook || !activeChapter) return;
    const newTrack: Track = {
      id: createId('trk'),
      title,
      artist,
      youtubeId,
      fitNote: '',
      moods: [],
      startSeconds,
      cues: [],
      addedAt: Date.now(),
    };
    setState((prev) => ({
      ...prev,
      books: prev.books.map((b) =>
        b.id === activeBook.id
          ? {
              ...b,
              chapters: b.chapters.map((c) =>
                c.id === activeChapter.id ? { ...c, tracks: [...c.tracks, newTrack] } : c
              ),
            }
          : b
      ),
      activeTrackId: newTrack.id,
    }));
    showToast(`Added "${title}" to Ch. ${activeChapter.number}`);
  };

  const handleImportPlaylist = (playlistTitle: string, incoming: ImportedPlaylistTrack[]) => {
    if (!activeBook || !activeChapter || incoming.length === 0) return;

    const existingIds = new Set(activeChapter.tracks.map((t) => t.youtubeId).filter(Boolean));
    const uniqueIncoming = incoming.filter((t) => !existingIds.has(t.videoId));

    if (uniqueIncoming.length === 0) {
      showToast('All tracks from that playlist are already in this chapter');
      return;
    }

    const addedTracks: Track[] = uniqueIncoming.map((item, idx) => ({
      id: createId('trk'),
      title: item.title,
      artist: item.artist,
      youtubeId: item.videoId,
      fitNote: `Imported from "${playlistTitle}".`,
      moods: [],
      cues: [],
      addedAt: Date.now() + idx,
    }));

    setState((prev) => ({
      ...prev,
      books: prev.books.map((b) =>
        b.id === activeBook.id
          ? {
              ...b,
              chapters: b.chapters.map((c) =>
                c.id === activeChapter.id
                  ? { ...c, tracks: [...c.tracks, ...addedTracks] }
                  : c
              ),
            }
          : b
      ),
      activeTrackId: prev.activeTrackId ?? addedTracks[0]?.id ?? null,
    }));
    showToast(`Imported ${addedTracks.length} songs from "${playlistTitle}"`);
  };

  const handleToggleFavorite = (trackId: string) => {
    if (!activeBook || !activeChapter) return;
    setState((prev) => ({
      ...prev,
      books: prev.books.map((b) =>
        b.id === activeBook.id
          ? {
              ...b,
              chapters: b.chapters.map((c) =>
                c.id === activeChapter.id
                  ? {
                      ...c,
                      tracks: c.tracks.map((t) =>
                        t.id === trackId ? { ...t, isFavorite: !t.isFavorite } : t
                      ),
                    }
                  : c
              ),
            }
          : b
      ),
    }));
  };

  const handleDeleteTrack = (trackId: string) => {
    if (!activeBook || !activeChapter) return;
    setState((prev) => {
      const remaining = activeChapter.tracks.filter((t) => t.id !== trackId);
      return {
        ...prev,
        books: prev.books.map((b) =>
          b.id === activeBook.id
            ? {
                ...b,
                chapters: b.chapters.map((c) =>
                  c.id === activeChapter.id ? { ...c, tracks: remaining } : c
                ),
              }
            : b
        ),
        activeTrackId:
          prev.activeTrackId === trackId ? remaining[0]?.id ?? null : prev.activeTrackId,
      };
    });
    showToast('Track removed');
  };

  const handleMoveTrack = (trackId: string, direction: 'up' | 'down') => {
    if (!activeBook || !activeChapter) return;
    const idx = activeChapter.tracks.findIndex((t) => t.id === trackId);
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (idx < 0 || targetIdx < 0 || targetIdx >= activeChapter.tracks.length) return;
    const reordered = [...activeChapter.tracks];
    const [moved] = reordered.splice(idx, 1);
    reordered.splice(targetIdx, 0, moved);
    setState((prev) => ({
      ...prev,
      books: prev.books.map((b) =>
        b.id === activeBook.id
          ? {
              ...b,
              chapters: b.chapters.map((c) =>
                c.id === activeChapter.id ? { ...c, tracks: reordered } : c
              ),
            }
          : b
      ),
    }));
  };

  const handleImportFile = async (file: File) => {
    try {
      const text = await file.text();
      const books = parseImportedLibrary(text);
      const firstBook = books[0];
      const firstCh = firstBook?.chapters[0] ?? null;
      setState((prev) => ({
        ...prev,
        books,
        activeBookId: firstBook?.id ?? null,
        activeChapterId: firstCh?.id ?? null,
        activeTrackId: firstCh?.tracks[0]?.id ?? null,
      }));
      setModal({ type: 'none' });
      showToast(`Imported ${books.length} books`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not import JSON file.');
    }
  };

  const handleResetDemo = () => {
    const fresh = createInitialState();
    setState((prev) => ({
      ...fresh,
      settings: { ...fresh.settings, theme: prev.settings.theme },
    }));
    setModal({ type: 'none' });
    showToast('Starter library restored');
  };

  const existingVideoIds = useMemo(
    () =>
      new Set(
        (activeChapter?.tracks ?? [])
          .map((t) => t.youtubeId)
          .filter((id): id is string => Boolean(id))
      ),
    [activeChapter]
  );

  const handleAddSuggestion = (res: RankedYouTubeResult) => {
    if (!activeBook || !activeChapter) return;
    const already = activeChapter.tracks.find((t) => t.youtubeId === res.videoId);
    if (already) {
      selectTrack(already.id, true);
      showToast(`Playing "${already.title}"`);
      return;
    }

    // If an unlinked curated track matches closely (e.g., "The Arrival of Baby Harry"), link it instead of duplicating!
    const resTitleLower = res.title.toLowerCase();
    const matchingUnlinked = activeChapter.tracks.find((t) => {
      if (t.youtubeId) return false;
      const tWords = t.title
        .toLowerCase()
        .split(/\s+/)
        .filter((w) => w.length >= 4);
      const hits = tWords.filter((w) => resTitleLower.includes(w));
      return tWords.length > 0 && hits.length >= Math.min(2, tWords.length);
    });

    if (matchingUnlinked) {
      handleSwapYouTubeUrl(matchingUnlinked.id, res.videoId, res.title, res.channelTitle);
      selectTrack(matchingUnlinked.id, false);
      showToast(`Linked "${matchingUnlinked.title}"`);
      return;
    }

    const newTrack: Track = {
      id: createId('trk'),
      title: res.title,
      artist: res.channelTitle,
      youtubeId: res.videoId,
      fitNote:
        res.badge === 'Official OST'
          ? 'Official soundtrack match for this chapter.'
          : 'Matched via in-app search.',
      moods: [],
      cues: [],
      addedAt: Date.now(),
    };
    setState((prev) => ({
      ...prev,
      books: prev.books.map((b) =>
        b.id === activeBook.id
          ? {
              ...b,
              chapters: b.chapters.map((c) =>
                c.id === activeChapter.id ? { ...c, tracks: [...c.tracks, newTrack] } : c
              ),
            }
          : b
      ),
      activeTrackId: newTrack.id,
    }));
    showToast(`Added "${newTrack.title}" to Ch. ${activeChapter.number}`);
  };

  const cycleRepeat = () => {
    setRepeatMode((prev) => (prev === 'off' ? 'chapter' : prev === 'chapter' ? 'track' : 'off'));
  };

  const hasPrev =
    Boolean(activeChapter && activeChapter.tracks.length > 1) &&
    (activeTrackIdx > 0 || repeatMode === 'chapter');
  const hasNext =
    Boolean(activeChapter && activeChapter.tracks.length > 1) &&
    (activeTrackIdx < (activeChapter?.tracks.length ?? 0) - 1 || repeatMode === 'chapter');

  const nextChapterNum =
    activeBook && activeBook.chapters.length > 0
      ? Math.max(...activeBook.chapters.map((c) => c.number)) + 1
      : 1;

  return (
    <div
      className="flex h-[100dvh] flex-col overflow-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)]"
      style={{ backgroundImage: 'var(--glow-accent)' }}
    >
      {/* Top Bar */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-2 sm:gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-sidebar)]/85 px-3 sm:px-4 backdrop-blur-md">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] lg:hidden cursor-pointer"
            aria-label="Open Seven Volumes"
          >
            <Menu className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-2.5 min-w-0">
            {/* Subtle Deathly Hallows minimalist brand mark */}
            <div
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)] border border-[var(--border-strong)] text-[var(--accent)]"
              title="Together, they make one master of soundtracks"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-4.5 w-4.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 3.5L21 19.5H3L12 3.5Z" />
                <circle cx="12" cy="14" r="4.6" />
                <line x1="12" y1="3.5" x2="12" y2="19.5" />
              </svg>
            </div>
            <div className="flex items-baseline gap-2 min-w-0">
              <span className="font-serif-editorial text-xl font-semibold tracking-tight text-[var(--text-primary)]">
                Lumos Audio
              </span>
              <span className="hidden sm:inline text-[11px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
                Wizarding Reading Soundtracks
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {installPrompt && (
            <button
              onClick={async () => {
                await installPrompt.prompt();
                const choice = await installPrompt.userChoice;
                if (choice.outcome === 'accepted') {
                  setInstallPrompt(null);
                }
              }}
              title="Install Lumos Audio as an app"
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-ink)] shadow-sm transition hover:bg-[var(--accent-hover)] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Install App</span>
              <span className="sm:hidden">Install</span>
            </button>
          )}

          <button
            onClick={() =>
              updateSettings({ theme: state.settings.theme === 'dark' ? 'light' : 'dark' })
            }
            title={
              state.settings.theme === 'dark'
                ? 'Lumos — Switch to sunlit parchment'
                : 'Nox — Switch to Hogwarts candlelight'
            }
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            {state.settings.theme === 'dark' ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          <button
            onClick={() => setModal({ type: 'settings' })}
            title="Settings & Owl Post backup"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Main Split Workspace */}
      <div className="flex flex-1 min-h-0 overflow-hidden relative">
        {/* Desktop Sidebar */}
        <div className="hidden lg:flex w-[310px] xl:w-[330px] shrink-0 h-full">
          <Sidebar
            books={state.books}
            activeBook={activeBook}
            activeChapterId={activeChapter?.id ?? null}
            onSelectBook={selectBook}
            onSelectChapter={selectChapter}
            onEditBook={(book) => setModal({ type: 'book', existing: book })}
          />
        </div>

        {/* Mobile Drawer Sidebar */}
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 z-40 flex bg-black/60 backdrop-blur-xs lg:hidden animate-fade-in"
            onClick={() => setMobileMenuOpen(false)}
          >
            <div className="w-[310px] max-w-[88vw] h-full" onClick={(e) => e.stopPropagation()}>
              <Sidebar
                books={state.books}
                activeBook={activeBook}
                activeChapterId={activeChapter?.id ?? null}
                onSelectBook={selectBook}
                onSelectChapter={selectChapter}
                onEditBook={(book) => {
                  setMobileMenuOpen(false);
                  setModal({ type: 'book', existing: book });
                }}
                onCloseMobile={() => setMobileMenuOpen(false)}
              />
            </div>
          </div>
        )}

        {/* Center Reading Stage */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden px-3.5 py-4 sm:px-6 sm:py-6 lg:px-10 safe-pb">
          {!activeBook ? (
            <div className="mx-auto flex max-w-md flex-col items-center justify-center py-24 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
                <BookOpen className="h-7 w-7" />
              </div>
              <h1 className="font-serif-editorial text-3xl text-[var(--text-primary)]">
                Your shelf is waiting
              </h1>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                Add a book you are reading and pair each chapter with its ideal YouTube soundtrack.
              </p>
              <button
                onClick={() => setModal({ type: 'book' })}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-6 py-2.5 text-sm font-semibold text-[var(--accent-ink)] transition hover:bg-[var(--accent-hover)] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Add Your First Book
              </button>
            </div>
          ) : !activeChapter ? (
            <div className="mx-auto flex max-w-md flex-col items-center justify-center py-24 text-center">
              <BookCover book={activeBook} size="lg" className="mb-5" />
              <h1 className="font-serif-editorial text-3xl text-[var(--text-primary)]">
                {activeBook.title}
              </h1>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">{activeBook.author}</p>
              <button
                onClick={() => setModal({ type: 'chapter' })}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-6 py-2.5 text-sm font-semibold text-[var(--accent-ink)] transition hover:bg-[var(--accent-hover)] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Add First Chapter
              </button>
            </div>
          ) : (
            <div className="mx-auto max-w-[1160px] space-y-6 pb-12">
              {/* Chapter Editorial Header */}
              <section className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-5 border-b border-[var(--border-hairline)] pb-5 sm:pb-6">
                <div className="flex items-start gap-3.5 sm:block">
                  <BookCover book={activeBook} size="md" className="sm:hidden shrink-0" />
                  <BookCover book={activeBook} size="lg" className="hidden sm:flex" />
                  <div className="sm:hidden min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-[var(--text-secondary)]">
                      <span className="font-medium text-[var(--accent)] leading-snug">
                        {activeBook.title}
                      </span>
                      <span className="opacity-40">·</span>
                      <span className="font-mono-tech text-[10px]">
                        Ch. {String(activeChapter.number).padStart(2, '0')}
                        {activeBook.id === 'hp-1' && activeChapter.number === 6 ? ' · 9¾' : ''}
                      </span>
                    </div>
                    <h1 className="mt-1 font-serif-editorial text-2xl font-medium tracking-tight text-[var(--text-primary)] leading-tight">
                      {activeChapter.title}
                    </h1>
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="hidden sm:flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
                    <span className="font-medium text-[var(--accent)]">{activeBook.title}</span>
                    <span className="opacity-40">·</span>
                    <span>{activeBook.author}</span>
                    {activeBook.year && (
                      <>
                        <span className="opacity-40">·</span>
                        <span className="font-mono-tech text-[11px]">{activeBook.year}</span>
                      </>
                    )}
                  </div>

                  <div className="hidden sm:flex mt-2 flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="font-mono-tech text-xs uppercase tracking-[0.14em] text-[var(--text-muted)]">
                      Chapter {String(activeChapter.number).padStart(2, '0')}
                      {activeBook.id === 'hp-1' && activeChapter.number === 6 && (
                        <span className="ml-2 text-[var(--accent)]" title="Platform Nine and Three-Quarters">
                          · 9¾
                        </span>
                      )}
                    </span>
                    <h1 className="font-serif-editorial text-3xl sm:text-4xl font-medium tracking-tight text-[var(--text-primary)] leading-tight">
                      {activeChapter.title}
                    </h1>
                  </div>

                  {activeChapter.summary && (
                    <p className="mt-0 sm:mt-2.5 max-w-2xl font-serif-editorial italic text-[15px] sm:text-[17px] leading-relaxed text-[var(--text-secondary)]">
                      &ldquo;{activeChapter.summary}&rdquo;
                    </p>
                  )}

                  {/* Mood Pills */}
                  {activeChapter.moods.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {activeChapter.moods.map((mood) => (
                        <span
                          key={mood}
                          className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]"
                        >
                          {mood}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Header Actions */}
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <button
                      onClick={cycleChapterStatus}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold shadow-sm transition cursor-pointer ${
                        activeChapter.status === 'finished'
                          ? 'border-[var(--sage)]/45 bg-[var(--sage-soft)] text-[var(--sage)]'
                          : 'border-transparent bg-[var(--accent)] text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]'
                      }`}
                    >
                      {activeChapter.status === 'finished' ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : activeChapter.status === 'reading' ? (
                        <BookOpen className="h-3.5 w-3.5" />
                      ) : (
                        <Circle className="h-3.5 w-3.5" />
                      )}
                      {activeChapter.status === 'finished'
                        ? 'Finished'
                        : activeChapter.status === 'reading'
                          ? 'Reading'
                          : 'Mark Reading'}
                    </button>

                    <button
                      onClick={() => setModal({ type: 'track' })}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Song
                    </button>

                    <button
                      onClick={() => setModal({ type: 'chapter', existing: activeChapter })}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      <Pencil className="h-3 w-3" />
                      Edit
                    </button>
                  </div>
                </div>
              </section>

              {/* Side-by-Side Player Deck + Soundtracks for This Chapter */}
              <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,0.96fr)_minmax(0,1.04fr)] gap-5 items-stretch">
                <YouTubePlayerDeck
                  book={activeBook}
                  track={activeTrack}
                  chapterTitle={activeChapter.title}
                  autoPlaySignal={autoPlaySignal}
                  volume={state.settings.defaultVolume}
                  repeatMode={repeatMode}
                  shuffle={shuffle}
                  hasPrev={hasPrev}
                  hasNext={hasNext}
                  isAutoResolving={Boolean(activeTrack && resolvingTrackId === activeTrack.id)}
                  onVolumeChange={(v) => updateSettings({ defaultVolume: v })}
                  onRepeatCycle={cycleRepeat}
                  onShuffleToggle={() => setShuffle((s) => !s)}
                  onPrev={handlePrevTrack}
                  onNext={handleNextTrack}
                  onEnded={handleTrackEnded}
                  onPlayingChange={setIsPlaying}
                  onSwapYouTubeUrl={handleSwapYouTubeUrl}
                  onQuickAddFromUrl={handleQuickAddFromUrl}
                  onImportPlaylist={handleImportPlaylist}
                  playPauseSignal={playPauseSignal}
                  seekDeltaSignal={seekDeltaSignal}
                  muteToggleSignal={muteToggleSignal}
                />

                {/* Track Queue Card beside Music Player */}
                <section className="flex flex-col rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 shadow-[var(--shadow-sm)] min-h-0">
                  <div className="mb-3 flex items-center justify-between gap-2 shrink-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <Sparkles className="h-4 w-4 text-[var(--accent)] shrink-0" />
                      <h2 className="font-serif-editorial text-xl font-medium text-[var(--text-primary)] truncate">
                        Soundtracks for This Chapter
                      </h2>
                      <span className="rounded-full bg-[var(--bg-input)] border border-[var(--border-subtle)] px-2 py-0.5 font-mono-tech text-[11px] text-[var(--text-muted)] shrink-0">
                        {activeChapter.tracks.length}
                      </span>
                    </div>
                  </div>

                  <div className="flex-1 max-h-[360px] overflow-y-auto pr-1">
                    <TrackList
                      tracks={activeChapter.tracks}
                      activeTrackId={activeTrack?.id ?? null}
                      isPlaying={isPlaying}
                      onSelectTrack={selectTrack}
                      onToggleFavorite={handleToggleFavorite}
                      onEditTrack={(track) => setModal({ type: 'track', existing: track })}
                      onDeleteTrack={handleDeleteTrack}
                      onMoveTrack={handleMoveTrack}
                    />
                  </div>
                </section>
              </div>

              {/* Gemini AI / Zero-API-key Official OST Recommendations */}
              <SuggestedTracks
                book={activeBook}
                chapter={activeChapter}
                geminiApiKey={state.settings.geminiApiKey ?? ''}
                existingVideoIds={existingVideoIds}
                onAddSuggestion={handleAddSuggestion}
                onSaveGeminiKey={(key) => {
                  updateSettings({ geminiApiKey: key });
                  showToast('Gemini API key saved');
                }}
              />

              {/* Reader Margin Note */}
              <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)]">
                    <StickyNote className="h-3.5 w-3.5 text-[var(--accent)]" />
                    Reader&rsquo;s Margin Note
                  </span>
                  {noteDraft !== activeChapter.readingNote && (
                    <button
                      onClick={saveReadingNote}
                      className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-[11px] font-medium text-[var(--accent)] cursor-pointer"
                    >
                      Save Note
                    </button>
                  )}
                </div>
                <textarea
                  rows={2}
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  onBlur={saveReadingNote}
                  placeholder="Jot down the exact paragraph to press play, lighting cues, or a favorite quote from this chapter..."
                  className="w-full resize-none rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none transition focus:border-[var(--accent)]"
                />
              </section>

              {/* Previous / Next Chapter Navigation */}
              {activeBook.chapters.length > 1 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-[var(--border-hairline)] pt-5">
                  <button
                    disabled={activeChapterIdx <= 0}
                    onClick={() => {
                      const prev = activeBook.chapters[activeChapterIdx - 1];
                      if (prev) selectChapter(prev.id);
                    }}
                    className="inline-flex w-full items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-left text-xs transition hover:border-[var(--border-strong)] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed min-w-0"
                  >
                    <ChevronLeft className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                        Previous Chapter
                      </div>
                      <div className="truncate font-serif-editorial text-sm text-[var(--text-primary)]">
                        {activeChapterIdx > 0
                          ? activeBook.chapters[activeChapterIdx - 1].title
                          : '—'}
                      </div>
                    </div>
                  </button>

                  <button
                    disabled={activeChapterIdx >= activeBook.chapters.length - 1}
                    onClick={() => {
                      const next = activeBook.chapters[activeChapterIdx + 1];
                      if (next) selectChapter(next.id);
                    }}
                    className="inline-flex w-full items-center justify-end gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-right text-xs transition hover:border-[var(--border-strong)] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed min-w-0"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                        Next Chapter
                      </div>
                      <div className="truncate font-serif-editorial text-sm text-[var(--text-primary)]">
                        {activeChapterIdx < activeBook.chapters.length - 1
                          ? activeBook.chapters[activeChapterIdx + 1].title
                          : '—'}
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                  </button>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Modals */}
      {modal.type === 'book' && (
        <BookModal
          existing={modal.existing}
          onSave={handleSaveBook}
          onDelete={handleDeleteBook}
          onClose={() => setModal({ type: 'none' })}
        />
      )}

      {modal.type === 'chapter' && activeBook && (
        <ChapterModal
          bookTitle={activeBook.title}
          nextNumber={nextChapterNum}
          existing={modal.existing}
          onSave={handleSaveChapter}
          onDelete={handleDeleteChapter}
          onClose={() => setModal({ type: 'none' })}
        />
      )}

      {modal.type === 'track' && activeBook && activeChapter && (
        <TrackModal
          bookTitle={activeBook.title}
          chapterTitle={activeChapter.title}
          existing={modal.existing}
          onSave={handleSaveTrack}
          onClose={() => setModal({ type: 'none' })}
        />
      )}

      {modal.type === 'settings' && (
        <SettingsModal
          settings={state.settings}
          onUpdateSettings={updateSettings}
          onExport={() => {
            exportLibraryJson(state.books);
            showToast('Library exported as JSON');
          }}
          onImport={handleImportFile}
          onResetDemo={handleResetDemo}
          onClose={() => setModal({ type: 'none' })}
        />
      )}

      {/* Subtle Toast Notification */}
      {toast && (
        <div className="fixed bottom-4 left-4 right-4 sm:bottom-5 sm:left-auto sm:right-5 z-50 mx-auto max-w-sm rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] px-4 py-2 text-center text-xs font-medium text-[var(--text-primary)] shadow-[var(--shadow-md)] animate-rise-in">
          {toast}
        </div>
      )}
    </div>
  );
}
