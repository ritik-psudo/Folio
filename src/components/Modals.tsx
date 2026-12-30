import { useEffect, useRef, useState } from 'react';
import {
  X,
  Search,
  Loader2,
  Plus,
  Trash2,
  Download,
  Upload,
  RotateCcw,
  Sun,
  Moon,
  Check,
  Clock,
  ExternalLink,
  BookOpen,
  Disc3,
  Link2,
  AlertCircle,
  ImagePlus,
  Wand2,
} from 'lucide-react';
import {
  BOOK_PALETTES,
  MOOD_OPTIONS,
  type AppSettings,
  type Book,
  type Chapter,
  type ReadingStatus,
  type TimestampCue,
  type Track,
} from '../types';
import {
  buildChapterOstQuery,
  extractStartTimeFromUrl,
  extractYouTubeId,
  fetchYouTubeOEmbed,
  formatSeconds,
  parseTimeInput,
  rankYouTubeResultsForChapter,
  searchMusicLocal,
  type RankedYouTubeResult,
} from '../utils/youtube';
import {
  fetchBookDetails,
  fetchSuggestedCovers,
  getGoogleImagesSearchUrl,
  parsePastedChapters,
  searchOpenLibrary,
  type BookSearchHit,
  type FetchedChapterDraft,
  type SuggestedCover,
} from '../utils/openLibrary';
import { createId } from '../utils/storage';

/* ---------------- Shared Modal Shell ---------------- */

function ModalShell({
  title,
  subtitle,
  onClose,
  maxWidth = 'max-w-xl',
  children,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  maxWidth?: string;
  children: React.ReactNode;
}) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`flex max-h-[90vh] w-full ${maxWidth} flex-col overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-lg)] animate-rise-in`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border-hairline)] px-5 py-4">
          <div className="min-w-0">
            <h2 className="font-serif-editorial text-2xl font-medium text-[var(--text-primary)]">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-0.5 text-xs text-[var(--text-secondary)] truncate">{subtitle}</p>
            )}
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--text-muted)] transition hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
      </div>
    </div>
  );
}

/* ---------------- Mood Picker ---------------- */

function MoodPicker({
  selected,
  onChange,
}: {
  selected: string[];
  onChange: (next: string[]) => void;
}) {
  const toggle = (mood: string) => {
    if (selected.includes(mood)) {
      onChange(selected.filter((m) => m !== mood));
    } else if (selected.length < 5) {
      onChange([...selected, mood]);
    }
  };

  return (
    <div className="flex flex-wrap gap-1.5">
      {MOOD_OPTIONS.map((mood) => {
        const active = selected.includes(mood);
        return (
          <button
            key={mood}
            type="button"
            onClick={() => toggle(mood)}
            className={`rounded-full border px-2.5 py-1 text-xs transition cursor-pointer ${
              active
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] font-medium'
                : 'border-[var(--border-subtle)] bg-[var(--bg-input)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
            }`}
          >
            {mood}
          </button>
        );
      })}
    </div>
  );
}

/* ---------------- Book Modal ---------------- */

interface BookModalProps {
  existing?: Book;
  onSave: (bookData: {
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
  }) => void;
  onDelete?: (bookId: string) => void;
  onClose: () => void;
}

export function BookModal({ existing, onSave, onDelete, onClose }: BookModalProps) {
  const [lookupQuery, setLookupQuery] = useState('');
  const [lookupHits, setLookupHits] = useState<BookSearchHit[]>([]);
  const [lookupBusy, setLookupBusy] = useState(false);
  const [lookupError, setLookupError] = useState('');
  const [fetchingDetails, setFetchingDetails] = useState(false);
  const [chaptersStatus, setChaptersStatus] = useState('');

  const [title, setTitle] = useState(existing?.title ?? '');
  const [author, setAuthor] = useState(existing?.author ?? '');
  const [year, setYear] = useState(existing?.year ?? '');
  const [genre, setGenre] = useState(existing?.genre ?? '');
  const [coverUrl, setCoverUrl] = useState(existing?.coverUrl ?? '');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [workKey, setWorkKey] = useState(existing?.workKey ?? '');
  const [fetchedChapters, setFetchedChapters] = useState<FetchedChapterDraft[]>([]);
  const [spineColor, setSpineColor] = useState(existing?.spineColor ?? BOOK_PALETTES[0].spine);
  const [accentColor, setAccentColor] = useState(existing?.accentColor ?? BOOK_PALETTES[0].accent);
  const [initialChapterTitle, setInitialChapterTitle] = useState('Chapter One');
  const [pasteTocOpen, setPasteTocOpen] = useState(false);
  const [pasteTocText, setPasteTocText] = useState('');
  const [coverPickerOpen, setCoverPickerOpen] = useState(Boolean(existing));
  const [suggestedCovers, setSuggestedCovers] = useState<SuggestedCover[]>([]);
  const [coversLoading, setCoversLoading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const coverFileInputRef = useRef<HTMLInputElement | null>(null);
  const [error, setError] = useState('');

  // Auto-load suggested cover options whenever user edits book cover / opens Edit Book
  const loadSuggestedCovers = async () => {
    if (!title.trim()) return;
    setCoversLoading(true);
    setUploadError('');
    const results = await fetchSuggestedCovers(title.trim(), author.trim());
    setSuggestedCovers(results);
    setCoversLoading(false);
  };

  useEffect(() => {
    if (existing && coverPickerOpen && suggestedCovers.length === 0 && title.trim()) {
      void loadSuggestedCovers();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coverPickerOpen]);

  // Compresses uploaded book cover images to a compact JPEG data URL for safe localStorage persistence
  const handleCoverUpload = (file: File) => {
    setUploadError('');
    if (!file.type.startsWith('image/')) {
      setUploadError('Please select an image file (JPG, PNG, or WebP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxWidth = 360;
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          setCoverUrl(typeof reader.result === 'string' ? reader.result : '');
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        setCoverUrl(canvas.toDataURL('image/jpeg', 0.86));
      };
      img.onerror = () => setUploadError('Could not process that image file.');
      if (typeof reader.result === 'string') {
        img.src = reader.result;
      }
    };
    reader.onerror = () => setUploadError('Failed to read image file.');
    reader.readAsDataURL(file);
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookupQuery.trim()) return;
    setLookupBusy(true);
    setLookupError('');
    try {
      const hits = await searchOpenLibrary(lookupQuery);
      setLookupHits(hits);
      if (hits.length === 0) {
        setLookupError('No books found. You can enter details manually below.');
      }
    } catch {
      setLookupError('Could not reach book search services right now. Enter details manually.');
    } finally {
      setLookupBusy(false);
    }
  };

  const applyHit = async (hit: BookSearchHit) => {
    setTitle(hit.title);
    setAuthor(hit.author);
    if (hit.year) setYear(hit.year);
    if (hit.subject) setGenre(hit.subject);
    if (hit.coverUrl) setCoverUrl(hit.coverUrl);
    if (hit.description) setDescription(hit.description);
    setWorkKey(hit.workKey ?? '');
    setLookupHits([]);

    setFetchingDetails(true);
    setChaptersStatus('Fetching book summary & chapter list...');
    const details = await fetchBookDetails({
      title: hit.title,
      author: hit.author,
      workKey: hit.workKey,
      description: hit.description,
    });
    setFetchingDetails(false);

    if (details.description) setDescription(details.description);
    if (details.chapters.length > 0) {
      setFetchedChapters(details.chapters);
      setChaptersStatus(
        `Fetched ${details.chapters.length} chapters (${
          details.chaptersSource === 'openlibrary-toc'
            ? 'Open Library Table of Contents'
            : details.chaptersSource === 'wikibooks'
              ? 'Wikibooks study guide'
              : 'Wikipedia chapter index'
        }).`
      );
    } else {
      setFetchedChapters([]);
      setChaptersStatus(
        'Summary loaded. No structured chapter list was found in open catalogs — you can add chapters manually or edit anytime.'
      );
    }
  };

  const handleFetchExistingChapters = async () => {
    if (!title.trim()) return;
    setFetchingDetails(true);
    setChaptersStatus('Looking up summary & chapters...');
    const details = await fetchBookDetails({
      title: title.trim(),
      author: author.trim(),
      workKey: workKey || undefined,
      description: description || undefined,
    });
    setFetchingDetails(false);

    if (details.description && !description) setDescription(details.description);
    if (details.chapters.length > 0) {
      setFetchedChapters(details.chapters);
      setChaptersStatus(
        `Found ${details.chapters.length} chapters from ${
          details.chaptersSource === 'openlibrary-toc'
            ? 'Open Library Table of Contents'
            : details.chaptersSource === 'wikibooks'
              ? 'Wikibooks'
              : 'Wikipedia'
        }. Saving will merge missing chapters.`
      );
    } else {
      setChaptersStatus('No automatic chapter list was found for this title.');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a book title.');
      return;
    }
    const finalAuthor = author.trim() || 'Unknown Author';
    onSave({
      id: existing?.id,
      title: title.trim(),
      author: finalAuthor,
      year: year.trim() || undefined,
      genre: genre.trim() || undefined,
      coverUrl: coverUrl.trim() || undefined,
      description: description.trim() || undefined,
      workKey: workKey.trim() || undefined,
      spineColor,
      accentColor,
      initialChapterTitle: existing ? undefined : initialChapterTitle.trim() || 'Chapter One',
      fetchedChapters: fetchedChapters.length > 0 ? fetchedChapters : undefined,
    });
  };

  return (
    <ModalShell
      title={existing ? 'Edit Book' : 'Search & Add a Book'}
      subtitle="Fetches covers, synopses & chapters via Open Library, Google Books & Wikipedia."
      onClose={onClose}
      maxWidth="max-w-2xl"
    >
      {!existing && (
        <form onSubmit={handleLookup} className="mb-4">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Search any book (auto-fills cover, summary &amp; chapters)
            </label>
          </div>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="text"
                value={lookupQuery}
                onChange={(e) => setLookupQuery(e.target.value)}
                placeholder="e.g. Harry Potter, Percy Jackson, Mistborn, The Hobbit..."
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] py-2 pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--accent)]"
                autoFocus
              />
            </div>
            <button
              type="submit"
              disabled={lookupBusy}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-ink)] transition hover:bg-[var(--accent-hover)] disabled:opacity-50 cursor-pointer shrink-0"
            >
              {lookupBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Search'}
            </button>
          </div>
          {lookupError && <p className="mt-1.5 text-xs text-[var(--text-muted)]">{lookupError}</p>}
          {lookupHits.length > 0 && (
            <div className="mt-2.5 grid gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-2 max-h-60 overflow-y-auto">
              {lookupHits.map((hit) => (
                <div
                  key={hit.key}
                  className="flex items-center gap-3 rounded-lg p-2 transition hover:bg-[var(--bg-surface-hover)]"
                >
                  {hit.coverUrl ? (
                    <img
                      src={hit.coverUrl}
                      alt={hit.title}
                      className="h-12 w-8 rounded object-cover shrink-0"
                    />
                  ) : (
                    <div className="flex h-12 w-8 items-center justify-center rounded bg-[var(--bg-surface-elevated)] text-[var(--text-muted)] shrink-0">
                      <BookOpen className="h-3.5 w-3.5" />
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => void applyHit(hit)}
                    className="min-w-0 flex-1 text-left cursor-pointer"
                  >
                    <div className="truncate text-sm font-medium text-[var(--text-primary)]">
                      {hit.title}
                    </div>
                    <div className="truncate text-xs text-[var(--text-secondary)]">
                      {hit.author} {hit.year ? `· ${hit.year}` : ''} ·{' '}
                      <span className="text-[var(--text-muted)]">
                        {hit.source === 'openlibrary' ? 'Open Library' : 'Google Books'}
                      </span>
                    </div>
                  </button>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => void applyHit(hit)}
                      className="rounded-full bg-[var(--accent-soft)] px-2.5 py-1 text-[11px] font-medium text-[var(--accent)] cursor-pointer"
                    >
                      Select
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </form>
      )}

      {/* Chapter fetch status / preview */}
      {(fetchingDetails || chaptersStatus || fetchedChapters.length > 0) && (
        <div className="mb-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-3">
          <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
            {fetchingDetails ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--accent)] shrink-0" />
            ) : (
              <BookOpen className="h-3.5 w-3.5 text-[var(--accent)] shrink-0" />
            )}
            <span>{chaptersStatus}</span>
          </div>
          {fetchedChapters.length > 0 && (
            <div className="mt-2.5 max-h-36 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-1 pr-1">
              {fetchedChapters.map((ch) => (
                <div
                  key={`${ch.number}-${ch.title}`}
                  className="truncate rounded-lg bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] text-[var(--text-secondary)]"
                >
                  <span className="font-mono-tech text-[var(--accent)] mr-1.5">
                    {String(ch.number).padStart(2, '0')}
                  </span>
                  {ch.title}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Book Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setError('');
              }}
              placeholder="Harry Potter and the Chamber of Secrets"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Author
            </label>
            <input
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="J.K. Rowling"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                Year
              </label>
              <input
                type="text"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                placeholder="1998"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                Genre
              </label>
              <input
                type="text"
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                placeholder="Fantasy"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
              />
            </div>
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Book Summary / Synopsis
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short overview of the book..."
              className="w-full resize-none rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
            />
          </div>

          {/* Book Cover Editor: Preview + Upload Custom Image + Suggested Editions */}
          <div className="sm:col-span-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-medium text-[var(--text-secondary)]">
                Book Cover
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => coverFileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-[11px] font-medium text-[var(--accent)] transition hover:bg-[var(--accent)]/25 cursor-pointer"
                >
                  <ImagePlus className="h-3.5 w-3.5" />
                  Upload Cover
                </button>
                <input
                  ref={coverFileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleCoverUpload(file);
                    e.target.value = '';
                  }}
                />
                <button
                  type="button"
                  onClick={() => {
                    const next = !coverPickerOpen;
                    setCoverPickerOpen(next);
                    if (next && title.trim()) void loadSuggestedCovers();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] px-3 py-1 text-[11px] font-medium text-[var(--text-primary)] transition hover:bg-[var(--bg-surface-hover)] cursor-pointer"
                >
                  <Search className="h-3 w-3" />
                  {coverPickerOpen ? 'Hide Suggestions' : 'Suggested Covers'}
                </button>
                <a
                  href={getGoogleImagesSearchUrl(title || 'book', author)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  Google Images
                  <ExternalLink className="h-2.5 w-2.5" />
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="h-[88px] w-[60px] shrink-0 overflow-hidden rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-center">
                {coverUrl ? (
                  <img
                    src={coverUrl}
                    alt={title || 'Book cover preview'}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <BookOpen className="h-5 w-5 text-[var(--text-muted)]" />
                )}
              </div>
              <div className="flex-1 min-w-0 space-y-2">
                <input
                  type="text"
                  value={coverUrl.startsWith('data:') ? '' : coverUrl}
                  onFocus={() => {
                    if (!coverPickerOpen && title.trim()) {
                      setCoverPickerOpen(true);
                      void loadSuggestedCovers();
                    }
                  }}
                  onChange={(e) => setCoverUrl(e.target.value)}
                  placeholder={
                    coverUrl.startsWith('data:')
                      ? 'Custom uploaded image saved (paste URL to replace)'
                      : 'Paste image URL or upload a cover image...'
                  }
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
                />
                {coverUrl && (
                  <button
                    type="button"
                    onClick={() => setCoverUrl('')}
                    className="text-[11px] text-[var(--text-muted)] hover:text-[var(--rose)] cursor-pointer"
                  >
                    Remove cover (use cloth binding)
                  </button>
                )}
                {uploadError && <p className="text-[11px] text-[var(--rose)]">{uploadError}</p>}
              </div>
            </div>

            {coverPickerOpen && (
              <div className="border-t border-[var(--border-hairline)] pt-3">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
                  <span>Suggested covers (Google Books &amp; Open Library)</span>
                  <button
                    type="button"
                    onClick={() => void loadSuggestedCovers()}
                    disabled={coversLoading || !title.trim()}
                    className="text-[var(--accent)] hover:underline cursor-pointer disabled:opacity-50"
                  >
                    {coversLoading ? 'Loading...' : 'Refresh'}
                  </button>
                </div>

                {coversLoading ? (
                  <div className="flex items-center gap-2 py-3 text-xs text-[var(--text-secondary)]">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--accent)]" />
                    Finding alternate editions &amp; covers...
                  </div>
                ) : suggestedCovers.length === 0 ? (
                  <p className="py-2 text-xs text-[var(--text-muted)]">
                    No alternate covers loaded yet. Enter a book title and click Refresh, or upload
                    your own image.
                  </p>
                ) : (
                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 max-h-48 overflow-y-auto pr-1">
                    {suggestedCovers.map((c) => {
                      const active = coverUrl === c.url;
                      return (
                        <button
                          key={c.url}
                          type="button"
                          onClick={() => setCoverUrl(c.url)}
                          title={`${c.label} · ${c.source}`}
                          className={`group relative overflow-hidden rounded-md border transition cursor-pointer ${
                            active
                              ? 'border-[var(--accent)] ring-2 ring-[var(--accent)]/40'
                              : 'border-[var(--border-subtle)] hover:border-[var(--accent)]'
                          }`}
                        >
                          <img
                            src={c.url}
                            alt={c.label}
                            className="aspect-[2/3] w-full object-cover"
                            loading="lazy"
                          />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {!existing && fetchedChapters.length === 0 && (
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                First Chapter Title (if no chapter list fetched)
              </label>
              <input
                type="text"
                value={initialChapterTitle}
                onChange={(e) => setInitialChapterTitle(e.target.value)}
                placeholder="Chapter One"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
              />
            </div>
          )}

          {/* Instant bulk paste chapters helper */}
          <div className="sm:col-span-2">
            <button
              type="button"
              onClick={() => setPasteTocOpen((v) => !v)}
              className="text-xs font-medium text-[var(--accent)] hover:underline cursor-pointer"
            >
              {pasteTocOpen ? 'Hide bulk chapter importer' : '+ Paste full chapter list (one per line)'}
            </button>
            {pasteTocOpen && (
              <div className="mt-2 space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-3">
                <textarea
                  rows={4}
                  value={pasteTocText}
                  onChange={(e) => setPasteTocText(e.target.value)}
                  placeholder={'1. The Worst Birthday\n2. Dobby\'s Warning\n3. The Burrow — Ron rescues Harry...'}
                  className="w-full resize-y rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
                />
                <button
                  type="button"
                  onClick={() => {
                    const parsed = parsePastedChapters(pasteTocText);
                    if (parsed.length > 0) {
                      setFetchedChapters(parsed);
                      setChaptersStatus(`Parsed ${parsed.length} chapters ready to save.`);
                      setPasteTocOpen(false);
                    }
                  }}
                  className="rounded-full bg-[var(--accent-soft)] px-3.5 py-1.5 text-xs font-medium text-[var(--accent)] cursor-pointer"
                >
                  Import Pasted Chapters
                </button>
              </div>
            )}
          </div>
        </div>

        {existing && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5">
            <span className="text-xs text-[var(--text-secondary)]">
              Want to pull missing chapters or synopsis from Open Library / Wikipedia?
            </span>
            <button
              type="button"
              onClick={() => void handleFetchExistingChapters()}
              disabled={fetchingDetails}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1.5 text-xs font-medium text-[var(--accent)] cursor-pointer disabled:opacity-50"
            >
              {fetchingDetails ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Search className="h-3 w-3" />
              )}
              Fetch Chapters
            </button>
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
            Cloth Binding Color (fallback cover)
          </label>
          <div className="flex flex-wrap gap-2">
            {BOOK_PALETTES.map((p) => {
              const selected = p.spine === spineColor;
              return (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => {
                    setSpineColor(p.spine);
                    setAccentColor(p.accent);
                  }}
                  title={p.name}
                  className={`flex h-9 items-center gap-2 rounded-xl border px-2.5 text-xs transition cursor-pointer ${
                    selected
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-input)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <span
                    className="h-4 w-4 rounded-sm border border-white/15"
                    style={{ backgroundColor: p.spine }}
                  />
                  <span>{p.name.split(' ')[0]}</span>
                </button>
              );
            })}
          </div>
        </div>

        {error && <p className="text-xs text-[var(--rose)]">{error}</p>}

        <div className="flex items-center justify-between border-t border-[var(--border-hairline)] pt-4">
          {existing && onDelete ? (
            <button
              type="button"
              onClick={() => onDelete(existing.id)}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium text-[var(--rose)] transition hover:bg-[var(--rose-soft)] cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete Book
            </button>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-[var(--border-subtle)] px-4 py-2 text-xs font-medium text-[var(--text-secondary)] transition hover:bg-[var(--bg-surface-hover)] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-5 py-2 text-xs font-semibold text-[var(--accent-ink)] transition hover:bg-[var(--accent-hover)] cursor-pointer"
            >
              <Check className="h-3.5 w-3.5" />
              {existing
                ? 'Save Changes'
                : fetchedChapters.length > 0
                  ? `Add Book (${fetchedChapters.length} ch)`
                  : 'Add Book'}
            </button>
          </div>
        </div>
      </form>
    </ModalShell>
  );
}

/* ---------------- Chapter Modal ---------------- */

interface ChapterModalProps {
  bookTitle: string;
  nextNumber: number;
  existing?: Chapter;
  onSave: (data: {
    id?: string;
    number: number;
    title: string;
    summary: string;
    moods: string[];
    status: ReadingStatus;
    readingNote: string;
  }) => void;
  onDelete?: (chapterId: string) => void;
  onClose: () => void;
}

export function ChapterModal({
  bookTitle,
  nextNumber,
  existing,
  onSave,
  onDelete,
  onClose,
}: ChapterModalProps) {
  const [number, setNumber] = useState(String(existing?.number ?? nextNumber));
  const [title, setTitle] = useState(existing?.title ?? '');
  const [summary, setSummary] = useState(existing?.summary ?? '');
  const [moods, setMoods] = useState<string[]>(existing?.moods ?? []);
  const [status, setStatus] = useState<ReadingStatus>(existing?.status ?? 'unread');
  const [readingNote, setReadingNote] = useState(existing?.readingNote ?? '');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a chapter title.');
      return;
    }
    const parsedNum = Math.max(0, parseInt(number, 10) || nextNumber);
    onSave({
      id: existing?.id,
      number: parsedNum,
      title: title.trim(),
      summary: summary.trim(),
      moods,
      status,
      readingNote: readingNote.trim(),
    });
  };

  return (
    <ModalShell
      title={existing ? 'Edit Chapter' : 'Add Chapter'}
      subtitle={bookTitle}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-[90px_1fr] gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Ch. #
            </label>
            <input
              type="number"
              min={0}
              value={number}
              onChange={(e) => setNumber(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2 font-mono-tech text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Chapter Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setError('');
              }}
              placeholder="e.g. The Mirror of Erised"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
              autoFocus
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
            Chapter Atmosphere / Summary
          </label>
          <textarea
            rows={2}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Describe the setting, emotion, or turning point so you know what soundtrack fits best..."
            className="w-full resize-none rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
            Reading Status
          </label>
          <div className="flex flex-wrap gap-2">
            {(
              [
                { value: 'unread', label: 'Not Started' },
                { value: 'reading', label: 'Reading Now' },
                { value: 'finished', label: 'Finished' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setStatus(opt.value)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                  status === opt.value
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-input)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
            Mood Tags (up to 5)
          </label>
          <MoodPicker selected={moods} onChange={setMoods} />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
            Personal Reading Note
          </label>
          <textarea
            rows={2}
            value={readingNote}
            onChange={(e) => setReadingNote(e.target.value)}
            placeholder="e.g. Cue the second track when the mirror reveals his parents..."
            className="w-full resize-none rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
          />
        </div>

        {error && <p className="text-xs text-[var(--rose)]">{error}</p>}

        <div className="flex items-center justify-between border-t border-[var(--border-hairline)] pt-4">
          {existing && onDelete ? (
            <button
              type="button"
              onClick={() => onDelete(existing.id)}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium text-[var(--rose)] transition hover:bg-[var(--rose-soft)] cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete Chapter
            </button>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-[var(--border-subtle)] px-4 py-2 text-xs font-medium text-[var(--text-secondary)] transition hover:bg-[var(--bg-surface-hover)] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-5 py-2 text-xs font-semibold text-[var(--accent-ink)] transition hover:bg-[var(--accent-hover)] cursor-pointer"
            >
              <Check className="h-3.5 w-3.5" />
              {existing ? 'Save Chapter' : 'Add Chapter'}
            </button>
          </div>
        </div>
      </form>
    </ModalShell>
  );
}

/* ---------------- Track Modal (Zero-API-Key Search Popup + Manual URL Fallback) ---------------- */

interface TrackModalProps {
  bookTitle: string;
  chapterTitle: string;
  existing?: Track;
  onSave: (trackData: {
    id?: string;
    title: string;
    artist: string;
    youtubeId: string;
    fitNote: string;
    moods: string[];
    startSeconds?: number;
    cues: TimestampCue[];
    searchQuery?: string;
  }) => void;
  onClose: () => void;
}

export function TrackModal({
  bookTitle,
  chapterTitle,
  existing,
  onSave,
  onClose,
}: TrackModalProps) {
  const [mode, setMode] = useState<'search' | 'manual'>(existing ? 'manual' : 'search');

  // Local zero-API-key search state
  const [searchQuery, setSearchQuery] = useState(
    existing?.title
      ? `${existing.title} ${existing.artist}`
      : buildChapterOstQuery(bookTitle, chapterTitle)
  );
  const [searchResults, setSearchResults] = useState<RankedYouTubeResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [hasSearched, setHasSearched] = useState(false);

  // Manual URL / details state
  const [urlInput, setUrlInput] = useState(
    existing?.youtubeId ? `https://www.youtube.com/watch?v=${existing.youtubeId}` : ''
  );
  const [youtubeId, setYoutubeId] = useState(existing?.youtubeId ?? '');
  const [title, setTitle] = useState(existing?.title ?? '');
  const [artist, setArtist] = useState(existing?.artist ?? '');
  const [fitNote, setFitNote] = useState(existing?.fitNote ?? '');
  const [moods, setMoods] = useState<string[]>(existing?.moods ?? []);
  const [startTimeInput, setStartTimeInput] = useState(
    existing?.startSeconds ? formatSeconds(existing.startSeconds) : ''
  );
  const [cues, setCues] = useState<TimestampCue[]>(existing?.cues ?? []);
  const [newCueTime, setNewCueTime] = useState('');
  const [newCueLabel, setNewCueLabel] = useState('');
  const [fetchingMeta, setFetchingMeta] = useState(false);
  const [metaMessage, setMetaMessage] = useState('');
  const [error, setError] = useState('');

  const handleLocalSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;

    setSearching(true);
    setSearchError('');
    setHasSearched(true);
    try {
      const raw = await searchMusicLocal(q, 12);
      const ranked = rankYouTubeResultsForChapter(raw, {
        bookTitle,
        chapterTitle,
        query: q,
      });
      setSearchResults(ranked);
      if (ranked.length === 0) {
        setSearchError('No matching songs found. Try a different title or composer.');
      }
    } catch (err) {
      setSearchError(
        err instanceof Error ? err.message : 'Local music search failed. Make sure npm run dev is running.'
      );
    } finally {
      setSearching(false);
    }
  };

  // Auto-run search when opening "+ Add Song" so instant OST results appear right away
  useEffect(() => {
    if (!existing && mode === 'search' && !hasSearched) {
      void handleLocalSearch();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePickResult = (res: RankedYouTubeResult) => {
    onSave({
      id: existing?.id,
      title: res.title,
      artist: res.channelTitle,
      youtubeId: res.videoId,
      fitNote: existing?.fitNote ?? (res.badge === 'Official OST' ? 'Official soundtrack match.' : ''),
      moods: existing?.moods ?? [],
      startSeconds: existing?.startSeconds,
      cues: existing?.cues ?? [],
      searchQuery: `${res.title} ${res.channelTitle} ${bookTitle}`.trim(),
    });
  };

  const handleFetchFromUrl = async (rawValue?: string) => {
    const value = rawValue ?? urlInput;
    const id = extractYouTubeId(value);
    if (!id) {
      setMetaMessage('Paste a valid YouTube URL or 11-character ID.');
      return;
    }
    setYoutubeId(id);
    const extractedStart = extractStartTimeFromUrl(value);
    if (extractedStart && !startTimeInput) {
      setStartTimeInput(formatSeconds(extractedStart));
    }

    setFetchingMeta(true);
    setMetaMessage('');
    const meta = await fetchYouTubeOEmbed(id);
    setFetchingMeta(false);
    if (meta) {
      if (!title.trim() || !existing) setTitle(meta.title);
      if (!artist.trim() || !existing) setArtist(meta.authorName);
      setMetaMessage('Title & artist loaded from URL.');
    } else {
      setMetaMessage('Link recognized. Fill in title & artist below if needed.');
    }
  };

  const handleAddCue = () => {
    const secs = parseTimeInput(newCueTime);
    if (secs === null || !newCueLabel.trim()) return;
    setCues((prev) =>
      [...prev, { id: createId('cue'), seconds: secs, label: newCueLabel.trim() }].sort(
        (a, b) => a.seconds - b.seconds
      )
    );
    setNewCueTime('');
    setNewCueLabel('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalId = urlInput.trim() ? extractYouTubeId(urlInput) ?? youtubeId : '';
    if (urlInput.trim() && !finalId) {
      setError('That does not look like a valid YouTube URL or 11-character ID.');
      return;
    }
    if (!title.trim()) {
      setError('Please enter a song title.');
      return;
    }
    const parsedStart = startTimeInput.trim() ? parseTimeInput(startTimeInput) : 0;
    if (parsedStart === null) {
      setError('Start time should look like 0:45 or 1:30.');
      return;
    }

    onSave({
      id: existing?.id,
      title: title.trim(),
      artist: artist.trim() || 'Audio Track',
      youtubeId: finalId,
      fitNote: fitNote.trim(),
      moods,
      startSeconds: parsedStart > 0 ? parsedStart : undefined,
      cues,
      searchQuery: `${title.trim()} ${artist.trim()} ${bookTitle}`.trim(),
    });
  };

  return (
    <ModalShell
      title={existing ? 'Edit Song' : 'Add Song'}
      subtitle={`${bookTitle} · ${chapterTitle}`}
      maxWidth="max-w-2xl"
      onClose={onClose}
    >
      {/* Mode Switcher */}
      <div className="mb-4 flex rounded-full border border-[var(--border-subtle)] bg-[var(--bg-input)] p-1 w-fit">
        <button
          type="button"
          onClick={() => setMode('search')}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
            mode === 'search'
              ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Search className="h-3.5 w-3.5" />
          Search Songs
        </button>
        <button
          type="button"
          onClick={() => setMode('manual')}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
            mode === 'manual'
              ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Link2 className="h-3.5 w-3.5" />
          {existing ? 'Edit Details / URL' : 'Paste URL / Details'}
        </button>
      </div>

      {mode === 'search' ? (
        <div className="space-y-4">
          {/* Prominent Search Bar */}
          <form onSubmit={handleLocalSearch} className="flex gap-2">
            <div className="relative flex-1 min-w-0">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--accent)]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search song name, composer, or film OST..."
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-input)] py-2.5 pl-10 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--accent)]"
                autoFocus
              />
            </div>
            <button
              type="submit"
              disabled={searching || !searchQuery.trim()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-xs font-semibold text-[var(--accent-ink)] transition hover:bg-[var(--accent-hover)] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed shrink-0"
            >
              {searching ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Search'}
            </button>
          </form>

          {searchError && (
            <div className="flex items-center gap-2 rounded-xl border border-[var(--rose)]/30 bg-[var(--rose-soft)] px-3.5 py-2.5 text-xs text-[var(--rose)]">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{searchError}</span>
            </div>
          )}

          {/* Search Results List (Ranked Official OST First) */}
          {searching ? (
            <div className="flex items-center justify-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-input)] py-10 text-xs text-[var(--text-secondary)]">
              <Loader2 className="h-4 w-4 animate-spin text-[var(--accent)]" />
              Searching songs &amp; ranking Official OST matches first...
            </div>
          ) : searchResults.length > 0 ? (
            <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
              {searchResults.map((res, idx) => (
                <div
                  key={res.videoId}
                  className={`flex items-center gap-3 rounded-xl border p-3 transition ${
                    idx === 0
                      ? 'border-[var(--border-strong)] bg-[var(--accent-soft)]/50'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-input)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--accent)]">
                    <Disc3 className="h-4.5 w-4.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="line-clamp-1 text-sm font-medium text-[var(--text-primary)]">
                        {res.title}
                      </span>
                      {res.badge && (
                        <span
                          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                            res.badge === 'Official OST'
                              ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                              : 'bg-[var(--sage-soft)] text-[var(--sage)]'
                          }`}
                        >
                          {res.badge}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 truncate text-xs text-[var(--text-secondary)]">
                      <span className="truncate">{res.channelTitle}</span>
                      {res.duration && (
                        <span className="font-mono-tech text-[11px] text-[var(--text-muted)] shrink-0">
                          · {res.duration}
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handlePickResult(res)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                      idx === 0
                        ? 'bg-[var(--accent)] text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]'
                        : 'border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]'
                    }`}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {existing ? 'Use Track' : 'Add'}
                  </button>
                </div>
              ))}
            </div>
          ) : !hasSearched ? (
            <div className="rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-input)]/60 px-4 py-8 text-center text-xs text-[var(--text-secondary)]">
              Type any song, composer, or film OST above and press{' '}
              <span className="font-semibold text-[var(--text-primary)]">Search</span>.
            </div>
          ) : null}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Song URL (paste YouTube link or 11-char ID)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={urlInput}
                onChange={(e) => {
                  setUrlInput(e.target.value);
                  setError('');
                  const id = extractYouTubeId(e.target.value);
                  if (id) setYoutubeId(id);
                }}
                onPaste={(e) => {
                  const pasted = e.clipboardData.getData('text');
                  if (extractYouTubeId(pasted)) {
                    setTimeout(() => handleFetchFromUrl(pasted), 40);
                  }
                }}
                placeholder="https://www.youtube.com/watch?v=... or youtu.be/..."
                className="flex-1 min-w-0 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--accent)]"
                autoFocus
              />
              <button
                type="button"
                onClick={() => handleFetchFromUrl()}
                disabled={fetchingMeta || !urlInput.trim()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] transition hover:bg-[var(--bg-surface-hover)] disabled:opacity-45 cursor-pointer shrink-0"
              >
                {fetchingMeta ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Fetch Info'}
              </button>
            </div>
            {metaMessage && (
              <p className="mt-1 text-[11px] text-[var(--sage)]">{metaMessage}</p>
            )}
          </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Song Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setError('');
              }}
              placeholder="The Arrival of Baby Harry"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div className="grid grid-cols-[1fr_100px] gap-2.5">
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                Composer / Channel
              </label>
              <input
                type="text"
                value={artist}
                onChange={(e) => setArtist(e.target.value)}
                placeholder="John Williams"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                Start At
              </label>
              <input
                type="text"
                value={startTimeInput}
                onChange={(e) => setStartTimeInput(e.target.value)}
                placeholder="0:00"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2 font-mono-tech text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
            Why does this song fit the chapter?
          </label>
          <textarea
            rows={2}
            value={fitNote}
            onChange={(e) => setFitNote(e.target.value)}
            placeholder="e.g. Captures Dumbledore dimming the streetlamps on Privet Drive..."
            className="w-full resize-none rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
            Mood Tags
          </label>
          <MoodPicker selected={moods} onChange={setMoods} />
        </div>

        {/* Timestamp Scene Cues Editor */}
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-3.5">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
            <Clock className="h-3.5 w-3.5 text-[var(--accent)]" />
            Scene Timestamp Cues (optional)
          </div>
          {cues.length > 0 && (
            <div className="mb-2.5 space-y-1.5">
              {cues.map((cue) => (
                <div
                  key={cue.id}
                  className="flex items-center justify-between gap-2 rounded-lg bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-mono-tech text-[var(--accent)] shrink-0">
                      {formatSeconds(cue.seconds)}
                    </span>
                    <span className="truncate text-[var(--text-primary)]">{cue.label}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCues((prev) => prev.filter((c) => c.id !== cue.id))}
                    className="text-[var(--text-muted)] hover:text-[var(--rose)] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
          <div className="flex gap-2">
            <input
              type="text"
              value={newCueTime}
              onChange={(e) => setNewCueTime(e.target.value)}
              placeholder="1:45"
              className="w-20 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 font-mono-tech text-xs text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
            />
            <input
              type="text"
              value={newCueLabel}
              onChange={(e) => setNewCueLabel(e.target.value)}
              placeholder="Scene moment (e.g. Hagrid descends)"
              className="flex-1 min-w-0 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddCue();
                }
              }}
            />
            <button
              type="button"
              onClick={handleAddCue}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer shrink-0"
            >
              <Plus className="h-3 w-3" />
              Add
            </button>
          </div>
        </div>

        {error && <p className="text-xs text-[var(--rose)]">{error}</p>}

        <div className="flex items-center justify-end gap-2 border-t border-[var(--border-hairline)] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-[var(--border-subtle)] px-4 py-2 text-xs font-medium text-[var(--text-secondary)] transition hover:bg-[var(--bg-surface-hover)] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-5 py-2 text-xs font-semibold text-[var(--accent-ink)] transition hover:bg-[var(--accent-hover)] cursor-pointer"
          >
            <Check className="h-3.5 w-3.5" />
            {existing ? 'Save Track' : 'Add to Chapter'}
          </button>
        </div>
      </form>
      )}
    </ModalShell>
  );
}

/* ---------------- Settings Modal ---------------- */

interface SettingsModalProps {
  settings: AppSettings;
  onUpdateSettings: (partial: Partial<AppSettings>) => void;
  onExport: () => void;
  onImport: (file: File) => void;
  onResetDemo: () => void;
  onClose: () => void;
}

export function SettingsModal({
  settings,
  onUpdateSettings,
  onExport,
  onImport,
  onResetDemo,
  onClose,
}: SettingsModalProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [geminiDraft, setGeminiDraft] = useState(settings.geminiApiKey ?? '');
  const [geminiSaved, setGeminiSaved] = useState(false);

  const saveGeminiKey = () => {
    onUpdateSettings({ geminiApiKey: geminiDraft.trim() });
    setGeminiSaved(true);
    setTimeout(() => setGeminiSaved(false), 1800);
  };

  return (
    <ModalShell
      title="Settings & Library Backup"
      subtitle="All books, chapters, custom covers, and song pairings stay stored locally in your browser."
      onClose={onClose}
    >
      <div className="space-y-5">
        {/* Theme */}
        <div className="flex items-center justify-between gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-4">
          <div>
            <div className="text-sm font-medium text-[var(--text-primary)]">Reading Theme</div>
            <div className="text-xs text-[var(--text-secondary)]">
              Switch between warm candlelight dark and sunlit linen light.
            </div>
          </div>
          <div className="flex rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
            <button
              onClick={() => onUpdateSettings({ theme: 'dark' })}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer ${
                settings.theme === 'dark'
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              <Moon className="h-3.5 w-3.5" />
              Dark
            </button>
            <button
              onClick={() => onUpdateSettings({ theme: 'light' })}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer ${
                settings.theme === 'light'
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              <Sun className="h-3.5 w-3.5" />
              Light
            </button>
          </div>
        </div>

        {/* Playback Preference */}
        <label className="flex items-center justify-between gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-4 cursor-pointer">
          <div>
            <div className="text-sm font-medium text-[var(--text-primary)]">
              Auto-advance within chapter
            </div>
            <div className="text-xs text-[var(--text-secondary)]">
              Automatically play the next song in the chapter when one finishes.
            </div>
          </div>
          <input
            type="checkbox"
            checked={settings.autoAdvance}
            onChange={(e) => onUpdateSettings({ autoAdvance: e.target.checked })}
            className="h-4 w-4 accent-[var(--accent)]"
          />
        </label>

        {/* Optional Gemini AI API Key */}
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-4">
          <div className="flex items-center gap-2 text-sm font-medium text-[var(--text-primary)]">
            <Wand2 className="h-4 w-4 text-[var(--accent)]" />
            Gemini AI OST Advisor (optional)
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
            Add a free Gemini API key from Google AI Studio (or set{' '}
            <code className="rounded bg-[var(--bg-surface)] px-1 font-mono-tech text-[11px]">
              GEMINI_API_KEY
            </code>{' '}
            in{' '}
            <code className="rounded bg-[var(--bg-surface)] px-1 font-mono-tech text-[11px]">
              .env.local
            </code>
            ) so <strong>Recommendation</strong> uses Gemini to pick the closest Official OST for
            every chapter with a one-sentence reason.
          </p>
          <div className="mt-3 flex gap-2">
            <input
              type="password"
              value={geminiDraft}
              onChange={(e) => setGeminiDraft(e.target.value)}
              placeholder="AIzaSy..."
              className="flex-1 min-w-0 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 font-mono-tech text-xs text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
            />
            <button
              onClick={saveGeminiKey}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-ink)] transition hover:bg-[var(--accent-hover)] cursor-pointer shrink-0"
            >
              {geminiSaved ? <Check className="h-3.5 w-3.5" /> : null}
              {geminiSaved ? 'Saved' : 'Save Key'}
            </button>
          </div>
        </div>

        {/* Keyboard Shortcuts */}
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-4">
          <div className="mb-2.5 text-sm font-medium text-[var(--text-primary)]">
            Keyboard Shortcuts
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs text-[var(--text-secondary)]">
            <div className="flex items-center justify-between gap-2">
              <span>Play / Pause</span>
              <kbd className="rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono-tech text-[10px]">
                Space
              </kbd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span>Mute / Unmute</span>
              <kbd className="rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono-tech text-[10px]">
                M
              </kbd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span>Seek -10s / +10s</span>
              <kbd className="rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono-tech text-[10px]">
                J / L
              </kbd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span>Prev / Next track</span>
              <kbd className="rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono-tech text-[10px]">
                [ / ]
              </kbd>
            </div>
          </div>
        </div>

        {/* Backup / Restore */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-4">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={onExport}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] px-4 py-2 text-xs font-medium text-[var(--text-primary)] transition hover:bg-[var(--bg-surface-hover)] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              Export JSON
            </button>
            <button
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] px-4 py-2 text-xs font-medium text-[var(--text-primary)] transition hover:bg-[var(--bg-surface-hover)] cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" />
              Import JSON
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onImport(file);
                e.target.value = '';
              }}
            />
          </div>

          <button
            onClick={onResetDemo}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium text-[var(--rose)] transition hover:bg-[var(--rose-soft)] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Starter Library
          </button>
        </div>
      </div>
    </ModalShell>
  );
}
