const albumArtCache = new Map<string, string | null>();
const STORAGE_CACHE_KEY = 'folio-album-art-cache:v1';

let cacheLoaded = false;

function ensureCacheLoaded(): void {
  if (cacheLoaded) return;
  cacheLoaded = true;
  try {
    const raw = localStorage.getItem(STORAGE_CACHE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Record<string, string | null>;
    for (const [k, v] of Object.entries(parsed)) {
      albumArtCache.set(k, v);
    }
  } catch {
    // ignore storage errors
  }
}

function persistCache(): void {
  try {
    const obj: Record<string, string | null> = {};
    let count = 0;
    for (const [k, v] of albumArtCache.entries()) {
      obj[k] = v;
      count += 1;
      if (count > 120) break;
    }
    localStorage.setItem(STORAGE_CACHE_KEY, JSON.stringify(obj));
  } catch {
    // ignore storage errors
  }
}

/**
 * Cleans soundtrack suffixes from track titles so album-art lookup matches OST releases cleanly.
 */
function cleanTrackQuery(title: string, artist: string): string {
  const cleanedTitle = title
    .replace(/\([^)]*(extended|official|audio|video|lyrics|hour|hours|version|scene|film|remaster)[^)]*\)/gi, '')
    .replace(/\[[^\]]*\]/g, '')
    .replace(/\|.*$/, '')
    .replace(/\s+/g, ' ')
    .trim();

  const cleanedArtist = artist
    .replace(/ambient reading soundscape|audio track|youtube audio|watertower music/gi, '')
    .trim();

  return `${cleanedTitle} ${cleanedArtist}`.trim();
}

/**
 * Fetches high-resolution square album artwork via the free, CORS-friendly iTunes Search API.
 * Returns null if no artwork is found or network fails.
 */
export async function fetchAlbumArt(
  title: string,
  artist: string,
  bookTitle?: string
): Promise<string | null> {
  if (!title.trim()) return null;
  ensureCacheLoaded();

  const baseQuery = cleanTrackQuery(title, artist);
  const cacheKey = `${baseQuery.toLowerCase()}::${(bookTitle ?? '').toLowerCase()}`;
  if (albumArtCache.has(cacheKey)) {
    return albumArtCache.get(cacheKey) ?? null;
  }

  const queriesToTry = [baseQuery];
  if (bookTitle && baseQuery.toLowerCase().indexOf(bookTitle.toLowerCase().split(' ')[0]) === -1) {
    queriesToTry.push(`${baseQuery} ${bookTitle}`.trim());
  }

  for (const term of queriesToTry) {
    if (!term) continue;
    try {
      const params = new URLSearchParams({
        term,
        entity: 'song',
        limit: '3',
      });
      const response = await fetch(`https://itunes.apple.com/search?${params.toString()}`);
      if (!response.ok) continue;
      const data = await response.json();
      const hit = Array.isArray(data.results) ? data.results[0] : null;
      const rawUrl: string | undefined = hit?.artworkUrl100;
      if (rawUrl) {
        const hiRes = rawUrl.replace(/\/100x100bb\./, '/600x600bb.');
        albumArtCache.set(cacheKey, hiRes);
        persistCache();
        return hiRes;
      }
    } catch {
      // try next query or fall back
    }
  }

  albumArtCache.set(cacheKey, null);
  persistCache();
  return null;
}
