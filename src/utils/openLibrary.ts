export interface FetchedChapterDraft {
  number: number;
  title: string;
  summary: string;
}

export interface SuggestedCover {
  url: string;
  label: string;
  source: 'Open Library' | 'Google Books';
}

export function getGoogleImagesSearchUrl(title: string, author?: string): string {
  const q = [title, author, 'book cover'].filter(Boolean).join(' ').trim();
  return `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(q)}`;
}

/**
 * Parses a pasted list of chapters (one per line, optionally "1. Title — summary").
 */
export function parsePastedChapters(text: string): FetchedChapterDraft[] {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  return lines
    .map((raw, idx) => {
      const cleaned = raw
        .replace(/^(chapter|ch\.?)\s*(\d+|[ivxlcdm]+)\s*[:.\-–—]?\s*/i, '')
        .replace(/^\d+\s*[:.\-–—)]\s*/, '')
        .trim();
      const parts = cleaned.split(/\s+(?:—|–|\|)\s+|\s+-\s+/);
      const title = (parts[0] ?? cleaned).replace(/^["“]|["”]$/g, '').trim();
      const summary = parts.slice(1).join(' — ').trim();
      return {
        number: idx + 1,
        title: title || raw,
        summary,
      };
    })
    .filter((c) => c.title.length > 0);
}

/**
 * Fetches suggested alternate book covers from Open Library & Google Books for a title/author.
 */
export async function fetchSuggestedCovers(
  title: string,
  author?: string
): Promise<SuggestedCover[]> {
  const query = [title, author].filter(Boolean).join(' ').trim();
  if (!query) return [];

  const covers: SuggestedCover[] = [];
  const seen = new Set<string>();

  const pushCover = (url: string | undefined, label: string, source: SuggestedCover['source']) => {
    if (!url || seen.has(url)) return;
    seen.add(url);
    covers.push({ url, label, source });
  };

  await Promise.all([
    (async () => {
      try {
        const params = new URLSearchParams({
          q: query,
          limit: '8',
          fields: 'title,cover_i,first_publish_year',
        });
        const res = await fetch(`https://openlibrary.org/search.json?${params.toString()}`);
        if (!res.ok) return;
        const data = await res.json();
        const docs = Array.isArray(data.docs) ? data.docs : [];
        for (const doc of docs) {
          if (doc.cover_i) {
            pushCover(
              `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg`,
              doc.first_publish_year ? `${doc.title} (${doc.first_publish_year})` : doc.title ?? 'Cover',
              'Open Library'
            );
          }
        }
      } catch {
        // ignore network failures
      }
    })(),
    (async () => {
      try {
        const params = new URLSearchParams({ q: query, maxResults: '6' });
        const res = await fetch(`https://www.googleapis.com/books/v1/volumes?${params.toString()}`);
        if (!res.ok) return;
        const data = await res.json();
        const items = Array.isArray(data.items) ? data.items : [];
        for (const item of items) {
          const info = item.volumeInfo ?? {};
          const raw = info.imageLinks?.thumbnail ?? info.imageLinks?.smallThumbnail;
          if (raw) {
            pushCover(
              raw.replace(/^http:\/\//i, 'https://'),
              info.publishedDate
                ? `${info.title ?? 'Edition'} (${info.publishedDate.slice(0, 4)})`
                : info.title ?? 'Edition',
              'Google Books'
            );
          }
        }
      } catch {
        // ignore network failures
      }
    })(),
  ]);

  return covers.slice(0, 12);
}
