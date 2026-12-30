import {
  Plus,
  BookOpen,
  CheckCircle2,
  Circle,
  Music,
  Pencil,
  Search,
  X,
} from 'lucide-react';
import type { Book, Chapter } from '../types';
import { BookCover } from './BookCover';

interface SidebarProps {
  books: Book[];
  activeBook: Book | null;
  activeChapterId: string | null;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSelectBook: (bookId: string) => void;
  onSelectChapter: (chapterId: string) => void;
  onAddBook: () => void;
  onEditBook: (book: Book) => void;
  onAddChapter: () => void;
  onCloseMobile?: () => void;
}

export function Sidebar({
  books,
  activeBook,
  activeChapterId,
  searchQuery,
  onSearchChange,
  onSelectBook,
  onSelectChapter,
  onAddBook,
  onEditBook,
  onAddChapter,
  onCloseMobile,
}: SidebarProps) {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredBooks = normalizedQuery
    ? books.filter(
        (b) =>
          b.title.toLowerCase().includes(normalizedQuery) ||
          b.author.toLowerCase().includes(normalizedQuery) ||
          b.chapters.some(
            (c) =>
              c.title.toLowerCase().includes(normalizedQuery) ||
              c.tracks.some(
                (t) =>
                  t.title.toLowerCase().includes(normalizedQuery) ||
                  t.artist.toLowerCase().includes(normalizedQuery)
              )
          )
      )
    : books;

  const filteredChapters: Chapter[] = activeBook
    ? normalizedQuery
      ? activeBook.chapters.filter(
          (c) =>
            c.title.toLowerCase().includes(normalizedQuery) ||
            c.summary.toLowerCase().includes(normalizedQuery) ||
            c.moods.some((m) => m.toLowerCase().includes(normalizedQuery)) ||
            c.tracks.some(
              (t) =>
                t.title.toLowerCase().includes(normalizedQuery) ||
                t.artist.toLowerCase().includes(normalizedQuery)
            )
        )
      : activeBook.chapters
    : [];

  const chaptersToShow =
    normalizedQuery && filteredChapters.length === 0 ? activeBook?.chapters ?? [] : filteredChapters;

  const finishedCount = activeBook?.chapters.filter((c) => c.status === 'finished').length ?? 0;
  const totalChapters = activeBook?.chapters.length ?? 0;
  const progressPct = totalChapters > 0 ? Math.round((finishedCount / totalChapters) * 100) : 0;

  return (
    <aside className="flex h-full w-full flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-sidebar)]">
      {/* Search inside shelf */}
      <div className="p-3.5 pb-2.5">
        <div className="flex items-center justify-between gap-2 mb-2.5 lg:hidden">
          <span className="font-serif-editorial text-lg font-medium text-[var(--text-primary)]">
            Library
          </span>
          {onCloseMobile && (
            <button
              onClick={onCloseMobile}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
              aria-label="Close sidebar"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Filter books, chapters, songs..."
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] py-2 pl-9 pr-8 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none transition focus:border-[var(--accent)]"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              aria-label="Clear filter"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Bookshelf Section */}
      <div className="px-3.5 pt-2 pb-3 border-b border-[var(--border-hairline)]">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
            Your Books ({books.length})
          </span>
          <button
            onClick={onAddBook}
            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium text-[var(--accent)] transition hover:bg-[var(--accent-soft)] cursor-pointer"
          >
            <Plus className="h-3 w-3" />
            Add Book
          </button>
        </div>

        <div className="max-h-[210px] space-y-1 overflow-y-auto pr-0.5">
          {filteredBooks.length === 0 ? (
            <p className="py-4 text-center text-xs text-[var(--text-muted)]">
              No matching books found.
            </p>
          ) : (
            filteredBooks.map((book) => {
              const isSelected = book.id === activeBook?.id;
              const songCount = book.chapters.reduce((sum, c) => sum + c.tracks.length, 0);
              return (
                <div
                  key={book.id}
                  onClick={() => onSelectBook(book.id)}
                  className={`group flex items-center gap-2.5 rounded-xl p-2 transition cursor-pointer ${
                    isSelected
                      ? 'bg-[var(--accent-soft)] border border-[var(--border-strong)]'
                      : 'border border-transparent hover:bg-[var(--bg-surface-hover)]/70'
                  }`}
                >
                  <BookCover book={book} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div
                      className={`truncate font-serif-editorial text-[14px] font-medium leading-tight ${
                        isSelected ? 'text-[var(--text-primary)]' : 'text-[var(--text-primary)]/90'
                      }`}
                    >
                      {book.title}
                    </div>
                    <div className="mt-0.5 truncate text-[11px] text-[var(--text-secondary)]">
                      {book.author}
                    </div>
                    <div className="mt-0.5 text-[10px] font-mono-tech text-[var(--text-muted)]">
                      {book.chapters.length} ch · {songCount} {songCount === 1 ? 'song' : 'songs'}
                    </div>
                  </div>
                  {isSelected && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onEditBook(book);
                      }}
                      title="Edit book details"
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[var(--text-secondary)] opacity-70 transition hover:bg-[var(--bg-surface-hover)] hover:opacity-100 cursor-pointer"
                    >
                      <Pencil className="h-3 w-3" />
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Chapters Section */}
      <div className="flex flex-1 flex-col min-h-0 px-3.5 pt-3 pb-3">
        <div className="mb-2 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
              Chapters
            </span>
            {activeBook && (
              <p className="truncate text-xs text-[var(--text-secondary)]" title={activeBook.title}>
                {activeBook.title}
              </p>
            )}
          </div>
          {activeBook && (
            <button
              onClick={onAddChapter}
              className="inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium text-[var(--accent)] transition hover:bg-[var(--accent-soft)] cursor-pointer"
            >
              <Plus className="h-3 w-3" />
              Chapter
            </button>
          )}
        </div>

        {/* Reading progress bar */}
        {activeBook && totalChapters > 0 && (
          <div className="mb-3">
            <div className="mb-1 flex items-center justify-between text-[10px] font-mono-tech text-[var(--text-muted)]">
              <span>Reading Progress</span>
              <span>
                {finishedCount}/{totalChapters} finished ({progressPct}%)
              </span>
            </div>
            <div className="h-1 w-full overflow-hidden rounded-full bg-[var(--border-subtle)]">
              <div
                className="h-full rounded-full bg-[var(--sage)] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Chapter List */}
        <div className="flex-1 space-y-1 overflow-y-auto pr-0.5">
          {!activeBook ? (
            <div className="py-8 text-center text-xs text-[var(--text-muted)]">
              Add a book to start assigning chapter soundtracks.
            </div>
          ) : chaptersToShow.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[var(--border-subtle)] p-5 text-center">
              <p className="text-xs text-[var(--text-secondary)]">No chapters added yet.</p>
              <button
                onClick={onAddChapter}
                className="mt-2 inline-flex items-center gap-1 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-medium text-[var(--accent)] cursor-pointer"
              >
                <Plus className="h-3 w-3" />
                Add First Chapter
              </button>
            </div>
          ) : (
            chaptersToShow.map((chapter) => {
              const isSelected = chapter.id === activeChapterId;
              return (
                <button
                  key={chapter.id}
                  onClick={() => {
                    onSelectChapter(chapter.id);
                    onCloseMobile?.();
                  }}
                  className={`flex w-full items-start gap-2.5 rounded-xl px-2.5 py-2.5 text-left transition cursor-pointer ${
                    isSelected
                      ? 'bg-[var(--bg-surface-elevated)] border border-[var(--border-strong)] shadow-sm'
                      : 'border border-transparent hover:bg-[var(--bg-surface-hover)]/65'
                  }`}
                >
                  <span className="mt-0.5 shrink-0">
                    {chapter.status === 'finished' ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-[var(--sage)]" />
                    ) : chapter.status === 'reading' ? (
                      <BookOpen className="h-3.5 w-3.5 text-[var(--accent)]" />
                    ) : (
                      <Circle className="h-3.5 w-3.5 text-[var(--text-muted)]/60" />
                    )}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                        Ch. {String(chapter.number).padStart(2, '0')}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-canvas)]/70 px-1.5 py-0.5 font-mono-tech text-[10px] text-[var(--text-muted)]">
                        <Music className="h-2.5 w-2.5" />
                        {chapter.tracks.length}
                      </span>
                    </div>
                    <div
                      className={`mt-0.5 truncate font-serif-editorial text-[14px] leading-snug ${
                        isSelected ? 'text-[var(--accent)] font-medium' : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {chapter.title}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </aside>
  );
}
