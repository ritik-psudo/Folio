import { useEffect, useState } from 'react';
import type { Book } from '../types';

interface BookCoverProps {
  book: Book;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'w-9 h-[52px] rounded-[4px] text-[8px]',
  md: 'w-12 h-[70px] rounded-[5px] text-[9px]',
  lg: 'w-20 h-[116px] rounded-[6px] text-[11px]',
};

export function BookCover({ book, size = 'md', className = '' }: BookCoverProps) {
  const [imgFailed, setImgFailed] = useState(false);

  // Reset error state whenever the cover URL changes so new or retried covers display cleanly
  useEffect(() => {
    setImgFailed(false);
  }, [book.coverUrl]);

  const showImage = Boolean(book.coverUrl) && !imgFailed;

  if (showImage) {
    return (
      <div
        className={`relative shrink-0 overflow-hidden shadow-md border border-[var(--border-hairline)] ${SIZE_CLASSES[size]} ${className}`}
        style={{ backgroundColor: book.spineColor }}
      >
        <img
          src={book.coverUrl}
          alt={book.title}
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover"
        />
        <div className="book-cover-sheen pointer-events-none absolute inset-0" />
      </div>
    );
  }

  return (
    <div
      className={`book-cover-sheen relative shrink-0 overflow-hidden shadow-md border border-white/10 flex flex-col justify-between p-1.5 select-none ${SIZE_CLASSES[size]} ${className}`}
      style={{
        backgroundColor: book.spineColor,
        color: book.accentColor,
      }}
      title={book.title}
    >
      <div
        className="w-full h-px opacity-50"
        style={{ backgroundColor: book.accentColor }}
      />
      <div className="font-serif-editorial font-medium leading-[1.08] line-clamp-3 text-center">
        {book.title}
      </div>
      <div
        className="w-full h-px opacity-50"
        style={{ backgroundColor: book.accentColor }}
      />
    </div>
  );
}
