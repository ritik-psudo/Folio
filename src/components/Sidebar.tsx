import { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Circle,
  Music,
  Pencil,
  X,
} from 'lucide-react';
import type { Book } from '../types';
import { BookCover } from './BookCover';

const YEAR_ROMANS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];

interface SidebarProps {
  books: Book[];
  activeBook: Book | null;
  activeChapterId: string | null;
  onSelectBook: (bookId: string) => void;
  onSelectChapter: (chapterId: string) => void;
  onEditBook: (book: Book) => void;
  onCloseMobile?: () => void;
}

export function Sidebar({
  books,
  activeBook,
  activeChapterId,
  onSelectBook,
  onSelectChapter,
  onEditBook,
  onCloseMobile,
}: SidebarProps) {
  const [mischiefManaged, setMischiefManaged] = useState(false);

  const finishedCount = activeBook?.chapters.filter((c) => c.status === 'finished').length ?? 0;
  const totalChapters = activeBook?.chapters.length ?? 0;
  const progressPct = totalChapters > 0 ? Math.round((finishedCount / totalChapters) * 100) : 0;

  return (
    <aside className="flex h-full w-full flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-sidebar)]">
      {/* Mobile Drawer Header */}
      <div className="flex items-center justify-between gap-2 px-3.5 pt-3.5 pb-1 lg:hidden">
        <span className="font-serif-editorial text-lg font-medium text-[var(--text-primary)]">
          Hogwarts Library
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

      {/* Seven Volumes Bookshelf */}
      <div className="px-3.5 pt-3.5 pb-3 border-b border-[var(--border-hairline)]">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
            The Seven Volumes
          </span>
          <span className="font-mono-tech text-[10px] text-[var(--accent)]/80" title="Restricted Section">
            I–VII
          </span>
        </div>

        <div className="max-h-[260px] space-y-1 overflow-y-auto pr-0.5">
          {books.map((book, idx) => {
            const yearRoman = YEAR_ROMANS[idx] ?? '';
            const isSelected = book.id === activeBook?.id;
            const songCount = book.chapters.reduce((sum, c) => sum + c.tracks.length, 0);
            const shortTitle = book.title.replace(/^Harry Potter and the\s+/i, '');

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
                  <div className="flex items-center gap-1.5 min-w-0">
                    {yearRoman && (
                      <span
                        className="font-mono-tech text-[9px] uppercase tracking-wider shrink-0 px-1 rounded bg-white/5 text-[var(--accent)]"
                        style={{ borderColor: book.accentColor }}
                      >
                        Yr {yearRoman}
                      </span>
                    )}
                    <div
                      className={`truncate font-serif-editorial text-[14px] font-medium leading-tight ${
                        isSelected ? 'text-[var(--text-primary)]' : 'text-[var(--text-primary)]/90'
                      }`}
                      title={book.title}
                    >
                      {shortTitle}
                    </div>
                  </div>
                  <div className="mt-0.5 truncate text-[10px] font-mono-tech text-[var(--text-muted)]">
                    {book.year ? `${book.year} · ` : ''}
                    {book.chapters.length} ch · {songCount} cues
                  </div>
                </div>
                {isSelected && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onEditBook(book);
                    }}
                    title="Edit volume cover & details"
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[var(--text-secondary)] opacity-70 transition hover:bg-[var(--bg-surface-hover)] hover:opacity-100 cursor-pointer"
                  >
                    <Pencil className="h-3 w-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Chapters Section */}
      <div className="flex flex-1 flex-col min-h-0 px-3.5 pt-3 pb-2">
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
              Select a volume above to begin.
            </div>
          ) : (
            activeBook.chapters.map((chapter) => {
              const isSelected = chapter.id === activeChapterId;
              const isPlatform934 = activeBook.id === 'hp-1' && chapter.number === 6;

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
                        {isPlatform934 && (
                          <span className="ml-1.5 text-[var(--accent)]" title="Platform 9¾">
                            · 9¾
                          </span>
                        )}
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

      {/* Subtle Marauder's Map easter egg footer */}
      <div className="safe-pb-sm border-t border-[var(--border-hairline)] px-3.5 pt-2.5 text-center">
        <button
          onClick={() => setMischiefManaged((v) => !v)}
          className="font-serif-editorial italic text-[11px] text-[var(--text-muted)]/80 transition hover:text-[var(--accent)] cursor-pointer select-none"
          title="Tap the parchment"
        >
          {mischiefManaged
            ? 'Mischief managed.'
            : 'I solemnly swear I am up to good reading.'}
        </button>
      </div>
    </aside>
  );
}
