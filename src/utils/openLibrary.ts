export interface BookSearchHit {
  key: string;
  source: 'openlibrary' | 'googlebooks';
  title: string;
  author: string;
  year?: string;
  coverUrl?: string;
  subject?: string;
  isbn?: string;
  workKey?: string;
  description?: string;
}

export interface FetchedChapterDraft {
  number: number;
  title: string;
  summary: string;
}

export interface FetchedBookDetails {
  description?: string;
  chapters: FetchedChapterDraft[];
  chaptersSource: 'openlibrary-toc' | 'wikibooks' | 'wikipedia' | 'none';
}

/**
 * Parses a pasted list of chapters (one per line, optionally "1. Title — summary")
 * so users can paste any book's table of contents in one click.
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

export function getGoogleImagesSearchUrl(title: string, author?: string): string {
  const q = [title, author, 'book cover'].filter(Boolean).join(' ').trim();
  return `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(q)}`;
}

export interface SuggestedCover {
  url: string;
  label: string;
  source: 'Open Library' | 'Google Books';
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

/**
 * Searches Open Library (free, no key, CORS-friendly) with Google Books fallback.
 */
export async function searchOpenLibrary(query: string): Promise<BookSearchHit[]> {
  const q = query.trim();
  if (!q) return [];

  try {
    const params = new URLSearchParams({
      q,
      limit: '8',
      fields: 'key,title,author_name,first_publish_year,cover_i,subject,isbn',
    });

    const response = await fetch(`https://openlibrary.org/search.json?${params.toString()}`);
    if (response.ok) {
      const data = await response.json();
      const docs = Array.isArray(data.docs) ? data.docs : [];
      if (docs.length > 0) {
        return docs.map(
          (doc: {
            key: string;
            title?: string;
            author_name?: string[];
            first_publish_year?: number;
            cover_i?: number;
            subject?: string[];
            isbn?: string[];
          }) => {
            const title = doc.title ?? 'Untitled';
            const author = doc.author_name?.[0] ?? 'Unknown Author';
            return {
              key: doc.key,
              source: 'openlibrary' as const,
              title,
              author,
              year: doc.first_publish_year ? String(doc.first_publish_year) : undefined,
              coverUrl: doc.cover_i
                ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg`
                : undefined,
              subject: doc.subject?.[0],
              isbn: doc.isbn?.[0],
              workKey: doc.key,
            };
          }
        );
      }
    }
  } catch {
    // Fall back to Google Books below
  }

  // Fallback: Google Books public API (no key required for basic search)
  const params = new URLSearchParams({ q, maxResults: '6' });
  const response = await fetch(`https://www.googleapis.com/books/v1/volumes?${params.toString()}`);
  if (!response.ok) {
    throw new Error('Could not reach Open Library or Google Books.');
  }

  const data = await response.json();
  const items = Array.isArray(data.items) ? data.items : [];

  return items.map(
    (item: {
      id: string;
      volumeInfo?: {
        title?: string;
        authors?: string[];
        publishedDate?: string;
        categories?: string[];
        description?: string;
        imageLinks?: { thumbnail?: string; smallThumbnail?: string };
        industryIdentifiers?: Array<{ type: string; identifier: string }>;
      };
    }) => {
      const info = item.volumeInfo ?? {};
      const title = info.title ?? 'Untitled';
      const author = info.authors?.[0] ?? 'Unknown Author';
      const rawThumb = info.imageLinks?.thumbnail ?? info.imageLinks?.smallThumbnail;
      const isbn =
        info.industryIdentifiers?.find((i) => i.type === 'ISBN_13')?.identifier ??
        info.industryIdentifiers?.[0]?.identifier;

      return {
        key: item.id,
        source: 'googlebooks' as const,
        title,
        author,
        year: info.publishedDate?.slice(0, 4),
        coverUrl: rawThumb ? rawThumb.replace(/^http:\/\//i, 'https://') : undefined,
        subject: info.categories?.[0],
        isbn,
        description: info.description,
      };
    }
  );
}

export type OpenLibraryBookHit = BookSearchHit;

/**
 * Cleans Open Library TOC entries into clean chapter drafts.
 */
function parseOpenLibraryToc(
  toc: Array<string | { title?: string; label?: string; level?: number }>
): FetchedChapterDraft[] {
  const cleaned: string[] = [];
  const noiseRegex =
    /^(cover|title page|copyright|contents|table of contents|dedication|acknowledgments|acknowledgements|about the author|index|bibliography|preface|foreword|also by|note on)/i;

  for (const entry of toc) {
    const raw =
      typeof entry === 'string'
        ? entry
        : (entry.title ?? entry.label ?? '');
    const stripped = raw
      .replace(/^(chapter|ch\.)\s*(\d+|[ivxlcdm]+)\s*[:.\-–—]?\s*/i, '')
      .replace(/^\d+\s*[:.\-–—]\s*/, '')
      .replace(/\s+/g, ' ')
      .trim();

    if (!stripped || stripped.length > 95 || noiseRegex.test(stripped)) continue;
    if (!cleaned.some((c) => c.toLowerCase() === stripped.toLowerCase())) {
      cleaned.push(stripped);
    }
  }

  return cleaned.slice(0, 60).map((title, idx) => ({
    number: idx + 1,
    title,
    summary: '',
  }));
}

/**
 * Fetches a book's intro summary and attempts to extract a chapter list from Wikipedia
 * when Open Library editions omit a digitized Table of Contents.
 */
async function fetchChaptersFromWikipedia(
  title: string,
  author?: string
): Promise<{ description?: string; chapters: FetchedChapterDraft[] }> {
  try {
    const searchParams = new URLSearchParams({
      action: 'query',
      list: 'search',
      srsearch: `${title} ${author ?? ''} novel`,
      srlimit: '3',
      format: 'json',
      origin: '*',
    });
    const searchRes = await fetch(`https://en.wikipedia.org/w/api.php?${searchParams.toString()}`);
    if (!searchRes.ok) return { chapters: [] };
    const searchData = await searchRes.json();
    const firstPage = searchData?.query?.search?.[0];
    if (!firstPage?.title) return { chapters: [] };

    const pageTitle: string = firstPage.title;

    let description: string | undefined;
    try {
      const sumRes = await fetch(
        `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(pageTitle)}`
      );
      if (sumRes.ok) {
        const sumData = await sumRes.json();
        if (typeof sumData?.extract === 'string') {
          description = sumData.extract;
        }
      }
    } catch {
      // ignore summary failure
    }

    const secParams = new URLSearchParams({
      action: 'parse',
      page: pageTitle,
      prop: 'sections|wikitext',
      format: 'json',
      origin: '*',
    });
    const parseRes = await fetch(`https://en.wikipedia.org/w/api.php?${secParams.toString()}`);
    if (!parseRes.ok) return { description, chapters: [] };
    const parseData = await parseRes.json();
    const wikitext: string = parseData?.parse?.wikitext?.['*'] ?? '';
    if (!wikitext) return { description, chapters: [] };

    const chapters: FetchedChapterDraft[] = [];
    const chapterSectionMatch = wikitext.match(
      /==+\s*(?:Chapters|List of chapters|Chapter list|Contents|Chapter summaries|Plot by chapter)\s*==+([\s\S]{0,14000}?)(?:\n==[^=]|$)/i
    );

    if (chapterSectionMatch) {
      const block = chapterSectionMatch[1];
      const lines = block.split('\n');
      for (const line of lines) {
        const trimmed = line.trim();
        const bulletMatch = trimmed.match(
          /^(?:[#*;]+)\s*(?:Chapter\s+\d+\s*[:.\-–—]?\s*)?(?:'''|''|")?([^'"|\n]{2,90}?)(?:'''|''|")?(?:\s*[:.\-–—]\s*(.{5,300}))?$/i
        );
        if (bulletMatch) {
          const cleanTitle = bulletMatch[1]
            .replace(/\[\[(?:[^\]|]+\|)?([^\]]+)\]\]/g, '$1')
            .replace(/\{\{[^}]+\}\}/g, '')
            .replace(/<[^>]+>/g, '')
            .replace(/'''?|"/g, '')
            .trim();
          const cleanSummary = (bulletMatch[2] ?? '')
            .replace(/\[\[(?:[^\]|]+\|)?([^\]]+)\]\]/g, '$1')
            .replace(/\{\{[^}]+\}\}/g, '')
            .replace(/<ref[^>]*>[\s\S]*?<\/ref>/gi, '')
            .replace(/<[^>]+>/g, '')
            .trim();
          if (
            cleanTitle &&
            !/^(see also|references|notes|further reading|external links)$/i.test(cleanTitle) &&
            !chapters.some((c) => c.title.toLowerCase() === cleanTitle.toLowerCase())
          ) {
            chapters.push({
              number: chapters.length + 1,
              title: cleanTitle,
              summary: cleanSummary.slice(0, 240),
            });
          }
        }
      }
    }

    return { description, chapters: chapters.slice(0, 60) };
  } catch {
    return { chapters: [] };
  }
}

/**
 * Checks Wikibooks (e.g. Muggles' Guide / study guides) for structured chapter titles & summaries.
 */
async function fetchChaptersFromWikibooks(title: string): Promise<FetchedChapterDraft[]> {
  try {
    const searchParams = new URLSearchParams({
      action: 'query',
      list: 'search',
      srsearch: `${title} chapters`,
      srlimit: '3',
      format: 'json',
      origin: '*',
    });
    const searchRes = await fetch(`https://en.wikibooks.org/w/api.php?${searchParams.toString()}`);
    if (!searchRes.ok) return [];
    const searchData = await searchRes.json();
    const hits = Array.isArray(searchData?.query?.search) ? searchData.query.search : [];

    for (const hit of hits) {
      const pageTitle: string = hit.title;
      const parseParams = new URLSearchParams({
        action: 'parse',
        page: pageTitle,
        prop: 'wikitext',
        format: 'json',
        origin: '*',
      });
      const parseRes = await fetch(`https://en.wikibooks.org/w/api.php?${parseParams.toString()}`);
      if (!parseRes.ok) continue;
      const parseData = await parseRes.json();
      const wikitext: string = parseData?.parse?.wikitext?.['*'] ?? '';
      if (!wikitext) continue;

      const found: FetchedChapterDraft[] = [];
      const lineRegex = /\[\[[^\]|]*Chapter[ _]+(\d+)\s*[:\-–—]?\s*([^\]|]*)(?:\|([^\]]+))?\]\]/gi;
      let match: RegExpExecArray | null;
      while ((match = lineRegex.exec(wikitext)) !== null) {
        const num = parseInt(match[1], 10);
        const label = (match[3] ?? match[2] ?? '')
          .replace(/^(chapter|ch\.?)\s*\d+\s*[:.\-–—]?\s*/i, '')
          .replace(/_/g, ' ')
          .trim();
        if (num > 0 && label && !found.some((c) => c.number === num)) {
          found.push({ number: num, title: label, summary: '' });
        }
      }

      if (found.length >= 2) {
        return found.sort((a, b) => a.number - b.number).slice(0, 60);
      }
    }
    return [];
  } catch {
    return [];
  }
}

/**
 * Fetches rich book description and real chapter list from Open Library Work/Editions,
 * with Wikibooks and Wikipedia fallbacks when editions omit a digitized TOC.
 */
export async function fetchBookDetails(hit: {
  title: string;
  author?: string;
  workKey?: string;
  description?: string;
}): Promise<FetchedBookDetails> {
  let description = hit.description;
  let chapters: FetchedChapterDraft[] = [];
  let chaptersSource: FetchedBookDetails['chaptersSource'] = 'none';

  if (hit.workKey && hit.workKey.startsWith('/works/')) {
    try {
      const [workRes, edRes] = await Promise.all([
        fetch(`https://openlibrary.org${hit.workKey}.json`),
        fetch(`https://openlibrary.org${hit.workKey}/editions.json?limit=50`),
      ]);

      if (workRes.ok) {
        const workData = await workRes.json();
        const rawDesc =
          typeof workData.description === 'string'
            ? workData.description
            : typeof workData.description?.value === 'string'
              ? workData.description.value
              : undefined;
        if (rawDesc && !description) {
          description = rawDesc.trim();
        }
      }

      if (edRes.ok) {
        const edData = await edRes.json();
        const entries = Array.isArray(edData.entries) ? edData.entries : [];
        let bestEnglishToc: FetchedChapterDraft[] = [];
        let bestAnyToc: FetchedChapterDraft[] = [];

        for (const ed of entries) {
          if (Array.isArray(ed.table_of_contents) && ed.table_of_contents.length > 0) {
            const parsed = parseOpenLibraryToc(ed.table_of_contents);
            if (parsed.length < 2) continue;

            const isEnglish =
              Array.isArray(ed.languages) &&
              ed.languages.some((l: { key?: string }) => l?.key === '/languages/eng');
            const isUnspecified = !Array.isArray(ed.languages) || ed.languages.length === 0;

            if ((isEnglish || isUnspecified) && parsed.length > bestEnglishToc.length) {
              bestEnglishToc = parsed;
            }
            if (parsed.length > bestAnyToc.length) {
              bestAnyToc = parsed;
            }
          }
        }

        const chosen = bestEnglishToc.length >= 2 ? bestEnglishToc : bestAnyToc;
        if (chosen.length >= 2) {
          chapters = chosen;
          chaptersSource = 'openlibrary-toc';
        }
      }
    } catch {
      // Continue to Wikibooks / Wikipedia fallback
    }
  }

  if (chapters.length === 0) {
    const wbChapters = await fetchChaptersFromWikibooks(hit.title);
    if (wbChapters.length >= 2) {
      chapters = wbChapters;
      chaptersSource = 'wikibooks';
    }
  }

  if (chapters.length === 0 || !description) {
    const wiki = await fetchChaptersFromWikipedia(hit.title, hit.author);
    if (!description && wiki.description) {
      description = wiki.description;
    }
    if (chapters.length === 0 && wiki.chapters.length >= 2) {
      chapters = wiki.chapters;
      chaptersSource = 'wikipedia';
    }
  }

  return {
    description,
    chapters,
    chaptersSource,
  };
}
