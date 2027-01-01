export interface YouTubeOEmbedResult {
  title: string;
  authorName: string;
  thumbnailUrl: string;
}

export interface YouTubeSearchResult {
  videoId: string;
  title: string;
  channelTitle: string;
  thumbnailUrl: string;
  description?: string;
  duration?: string;
  seconds?: number;
}

export interface EmotionalBeatSummary {
  stage: string;
  description: string;
  mood: string;
  energy: string;
  tension: string;
  setting: string;
  timeOfDay: string;
}

export interface RankedYouTubeResult extends YouTubeSearchResult {
  matchScore: number;
  badge?: 'Official OST' | 'Closest Match';
  isOfficialOst: boolean;
  reason?: string;
  album?: string;
  beat?: string;
  order?: number;
  instrumental?: boolean;
  source?: 'gemini' | 'curated' | 'local';
}

export interface RecommendationPlanResponse {
  beats: EmotionalBeatSummary[];
  recommendations: RankedYouTubeResult[];
  source: 'gemini' | 'curated' | 'local';
}

export interface ImportedPlaylistTrack {
  videoId: string;
  title: string;
  artist: string;
  duration?: string;
}

export interface ImportedPlaylistResponse {
  playlistTitle: string;
  tracks: ImportedPlaylistTrack[];
}

export interface OstRankingContext {
  bookTitle?: string;
  chapterTitle?: string;
  query?: string;
  preferredArtist?: string;
}

const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;

/**
 * Extracts an 11-character YouTube video ID from any standard YouTube URL
 * (watch, youtu.be, embed, shorts, music.youtube.com, live) or raw ID string.
 */
export function extractYouTubeId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  if (YOUTUBE_ID_REGEX.test(trimmed)) {
    return trimmed;
  }

  try {
    const withProto = trimmed.startsWith('http') ? trimmed : `https://${trimmed}`;
    const url = new URL(withProto);
    const host = url.hostname.replace(/^www\./, '').replace(/^m\./, '');

    if (host === 'youtu.be') {
      const id = url.pathname.split('/').filter(Boolean)[0];
      return id && YOUTUBE_ID_REGEX.test(id) ? id : null;
    }

    if (host === 'youtube.com' || host === 'music.youtube.com' || host === 'youtube-nocookie.com') {
      const vParam = url.searchParams.get('v');
      if (vParam && YOUTUBE_ID_REGEX.test(vParam)) {
        return vParam;
      }

      const segments = url.pathname.split('/').filter(Boolean);
      if (segments.length >= 2 && ['embed', 'shorts', 'live', 'v'].includes(segments[0])) {
        const id = segments[1];
        return id && YOUTUBE_ID_REGEX.test(id) ? id : null;
      }
    }
  } catch {
    // Fallback regex extraction if URL parsing fails
    const match = trimmed.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([a-zA-Z0-9_-]{11})/);
    if (match) return match[1];
  }

  return null;
}

export function getYouTubeThumbnail(videoId: string, quality: 'hq' | 'mq' | 'max' = 'hq'): string {
  const file = quality === 'max' ? 'maxresdefault.jpg' : quality === 'mq' ? 'mqdefault.jpg' : 'hqdefault.jpg';
  return `https://i.ytimg.com/vi/${videoId}/${file}`;
}

export function getYouTubeWatchUrl(videoId: string, startSeconds?: number): string {
  const base = `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`;
  if (startSeconds && startSeconds > 0) {
    return `${base}&t=${Math.floor(startSeconds)}s`;
  }
  return base;
}

export function getYouTubeSearchUrl(query: string): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query.trim())}`;
}

/**
 * Fetches video metadata via YouTube's public oEmbed endpoint (no API key required).
 */
export async function fetchYouTubeOEmbed(videoId: string): Promise<YouTubeOEmbedResult | null> {
  try {
    const targetUrl = `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`;
    const endpoint = `https://www.youtube.com/oembed?url=${encodeURIComponent(targetUrl)}&format=json`;
    const response = await fetch(endpoint);
    if (!response.ok) return null;
    const data = await response.json();
    return {
      title: typeof data.title === 'string' ? data.title : '',
      authorName: typeof data.author_name === 'string' ? data.author_name : '',
      thumbnailUrl:
        typeof data.thumbnail_url === 'string' ? data.thumbnail_url : getYouTubeThumbnail(videoId),
    };
  } catch {
    return null;
  }
}

/**
 * Extracts a YouTube playlist ID from a playlist URL, watch URL with ?list=, or raw ID.
 */
export function extractYouTubePlaylistId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  try {
    const withProto = trimmed.startsWith('http') ? trimmed : `https://${trimmed}`;
    const url = new URL(withProto);
    const listParam = url.searchParams.get('list');
    if (listParam && /^[a-zA-Z0-9_-]{10,}$/.test(listParam)) {
      return listParam;
    }
  } catch {
    // fall through
  }

  // Raw playlist ID (e.g., PL..., OLAK5uy_..., RD...)
  if (/^(PL|OLAK5uy_|UU|FL|RD)[a-zA-Z0-9_-]{8,}$/.test(trimmed)) {
    return trimmed;
  }

  return null;
}

/**
 * Fetches tracks from a YouTube playlist using Lumos Audio's zero-API-key local route.
 */
export async function importYouTubePlaylist(listId: string): Promise<ImportedPlaylistResponse> {
  const params = new URLSearchParams({ listId });
  const response = await fetch(`/api/playlist-import?${params.toString()}`);
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.error || 'Could not import playlist.');
  }
  return {
    playlistTitle: data?.playlistTitle ?? 'Imported Playlist',
    tracks: Array.isArray(data?.tracks) ? data.tracks : [],
  };
}

/**
 * Checks whether the local Vite server has GEMINI_API_KEY configured via .env.local.
 */
export async function checkServerGeminiConfigured(): Promise<boolean> {
  try {
    const res = await fetch('/api/ai-recommend');
    if (!res.ok) return false;
    const data = await res.json();
    return Boolean(data?.serverKeyConfigured);
  } catch {
    return false;
  }
}

/**
 * Requests Gemini AI music-supervisor beat breakdown + 8 ordered Official OST recommendations
 * for a book chapter, automatically resolved to playable track IDs via the local yt-search endpoint.
 */
export async function fetchGeminiRecommendations(payload: {
  bookTitle: string;
  author?: string;
  chapterNumber: number;
  chapterTitle: string;
  chapterSummary?: string;
  moods?: string[];
  apiKey?: string;
}): Promise<RecommendationPlanResponse> {
  const response = await fetch('/api/ai-recommend', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.error || 'Gemini AI recommendation failed.');
  }
  const beats: EmotionalBeatSummary[] = Array.isArray(data?.beats) ? data.beats : [];
  const recs = Array.isArray(data?.recommendations) ? data.recommendations : [];
  const recommendations: RankedYouTubeResult[] = recs.map((r: any, idx: number) => ({
    videoId: r.videoId,
    title: r.title ?? 'Untitled Track',
    channelTitle: r.channelTitle ?? 'Official Soundtrack',
    thumbnailUrl: r.thumbnailUrl ?? getYouTubeThumbnail(r.videoId, 'mq'),
    duration: r.duration,
    matchScore: 100 - idx * 3,
    isOfficialOst: Boolean(r.isOfficialOst),
    badge: r.isOfficialOst ? 'Official OST' : 'Closest Match',
    reason: r.reason ?? '',
    album: r.album ?? '',
    beat: r.beat ?? '',
    order: typeof r.order === 'number' ? r.order : idx + 1,
    instrumental: r.instrumental !== false,
    source: 'gemini' as const,
  }));

  return { beats, recommendations, source: 'gemini' };
}

/**
 * Searches music via Lumos Audio's zero-API-key local endpoint (/api/music-search powered by yt-search).
 * Works automatically whenever running `npm run dev` or `npm run preview`.
 */
export async function searchMusicLocal(
  query: string,
  limit = 12
): Promise<YouTubeSearchResult[]> {
  const q = query.trim();
  if (!q) return [];

  const params = new URLSearchParams({ q, limit: String(limit) });
  const response = await fetch(`/api/music-search?${params.toString()}`);

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.error || `Music search failed (${response.status}).`);
  }

  return Array.isArray(data?.results) ? data.results : [];
}

const OFFICIAL_LABEL_HINTS = [
  'watertower music',
  'sony classical',
  'decca',
  'universal music',
  'warner music',
  'atlantic records',
  'lakeshore records',
  'milan records',
  'hollywood records',
  'walt disney records',
  'sony music',
  'back lot music',
  ' - topic',
  'vevo',
];

const OFFICIAL_COMPOSER_HINTS = [
  'john williams',
  'howard shore',
  'hans zimmer',
  'ramin djawadi',
  'nicholas britell',
  'alexandre desplat',
  'patrick doyle',
  'nicholas hooper',
  'james horner',
  'joe hisaishi',
  'max richter',
  'bear mccreary',
  'ludwig göransson',
  'ludwig goransson',
  'michael giacchino',
  'dario marianelli',
  'thomas newman',
  'james newton howard',
  'alan silvestri',
  'clint mansell',
  'ennio morricone',
  'ryuichi sakamoto',
];

const OST_KEYWORDS = [
  'original motion picture soundtrack',
  'official soundtrack',
  'official audio',
  'original score',
  'soundtrack',
  'film score',
  'ost',
  'theme',
];

const NOISE_PENALTY_KEYWORDS = [
  'reaction',
  'review',
  'tutorial',
  'synthesia',
  'karaoke',
  'nightcore',
  '8d audio',
  'slowed',
  'roblox',
  'minecraft',
  'fortnite',
  'shorts',
  'tiktok',
  'explained',
  'summary',
  'audiobook',
  'podcast',
  'interview',
  'behind the scenes',
];

const STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'from',
  'with',
  'that',
  'this',
  'chapter',
  'official',
  'ost',
  'soundtrack',
  'music',
  'song',
  'track',
  'score',
  'of',
  'in',
  'on',
  'to',
  'a',
  'an',
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
}

/**
 * Builds an official-OST-first search query from a book and chapter.
 */
export function buildChapterOstQuery(
  bookTitle: string,
  chapterTitle: string,
  hintTrackTitle?: string,
  hintArtist?: string
): string {
  if (hintTrackTitle) {
    return `${hintTrackTitle} ${hintArtist ?? ''} ${bookTitle} official soundtrack`
      .replace(/\s+/g, ' ')
      .trim();
  }
  const cleanBook = bookTitle.replace(/\(.*?\)/g, '').trim();
  const cleanChapter = chapterTitle.replace(/\(.*?\)/g, '').trim();
  return `${cleanBook} ${cleanChapter} official soundtrack OST`.replace(/\s+/g, ' ').trim();
}

/**
 * Ranks YouTube search results so the closest Official OST / score match always floats to #1.
 */
export function rankYouTubeResultsForChapter(
  results: YouTubeSearchResult[],
  ctx: OstRankingContext
): RankedYouTubeResult[] {
  const queryTokens = tokenize(ctx.query ?? '');
  const bookTokens = tokenize(ctx.bookTitle ?? '');
  const chapterTokens = tokenize(ctx.chapterTitle ?? '');
  const artistLower = (ctx.preferredArtist ?? '').toLowerCase().trim();

  const ranked = results.map((res) => {
    const titleLower = res.title.toLowerCase();
    const channelLower = res.channelTitle.toLowerCase();
    const descLower = (res.description ?? '').toLowerCase();
    const combined = `${titleLower} ${channelLower} ${descLower}`;

    let score = 0;
    let isOfficialOst = false;

    // Official label / Topic channel boost
    if (OFFICIAL_LABEL_HINTS.some((h) => channelLower.includes(h))) {
      score += 48;
      isOfficialOst = true;
    }

    // Known film/series composer boost
    if (OFFICIAL_COMPOSER_HINTS.some((c) => titleLower.includes(c) || channelLower.includes(c))) {
      score += 28;
      isOfficialOst = true;
    }

    // Explicit soundtrack / score wording
    if (titleLower.includes('original motion picture soundtrack') || titleLower.includes('official soundtrack')) {
      score += 36;
      isOfficialOst = true;
    } else if (titleLower.includes('official audio') || titleLower.includes('original score')) {
      score += 26;
      isOfficialOst = true;
    } else if (OST_KEYWORDS.some((kw) => titleLower.includes(kw))) {
      score += 18;
      if (titleLower.includes('ost') || titleLower.includes('soundtrack')) {
        isOfficialOst = true;
      }
    }

    // Preferred artist match
    if (artistLower && (titleLower.includes(artistLower) || channelLower.includes(artistLower))) {
      score += 30;
    }

    // Exact query / title keyword overlap
    for (const token of queryTokens) {
      if (titleLower.includes(token)) score += 16;
      else if (channelLower.includes(token)) score += 8;
    }

    // Book / franchise title overlap
    for (const token of bookTokens) {
      if (titleLower.includes(token)) score += 10;
      else if (combined.includes(token)) score += 4;
    }

    // Chapter title overlap
    for (const token of chapterTokens) {
      if (titleLower.includes(token)) score += 14;
      else if (descLower.includes(token)) score += 5;
    }

    // Penalize non-music / noisy uploads
    for (const bad of NOISE_PENALTY_KEYWORDS) {
      if (titleLower.includes(bad)) score -= 28;
    }

    return {
      ...res,
      matchScore: score,
      isOfficialOst,
    };
  });

  ranked.sort((a, b) => b.matchScore - a.matchScore);

  return ranked.map((item, idx) => ({
    ...item,
    badge:
      idx === 0 && item.isOfficialOst
        ? 'Official OST'
        : idx === 0
          ? 'Closest Match'
          : item.isOfficialOst && item.matchScore >= 45
            ? 'Official OST'
            : undefined,
  }));
}

export function formatSeconds(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return '0:00';
  const rounded = Math.floor(totalSeconds);
  const hours = Math.floor(rounded / 3600);
  const minutes = Math.floor((rounded % 3600) / 60);
  const seconds = rounded % 60;
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

/**
 * Parses "m:ss", "h:mm:ss", or raw integer seconds into seconds. Returns null if invalid.
 */
export function parseTimeInput(input: string): number | null {
  const trimmed = input.trim();
  if (!trimmed) return 0;
  if (/^\d+$/.test(trimmed)) return parseInt(trimmed, 10);

  const parts = trimmed.split(':').map((p) => p.trim());
  if (parts.some((p) => !/^\d+$/.test(p))) return null;

  if (parts.length === 2) {
    const [m, s] = parts.map(Number);
    return m * 60 + s;
  }
  if (parts.length === 3) {
    const [h, m, s] = parts.map(Number);
    return h * 3600 + m * 60 + s;
  }
  return null;
}

export function extractStartTimeFromUrl(input: string): number | undefined {
  try {
    const withProto = input.trim().startsWith('http') ? input.trim() : `https://${input.trim()}`;
    const url = new URL(withProto);
    const t = url.searchParams.get('t') ?? url.searchParams.get('start');
    if (!t) return undefined;
    if (/^\d+s?$/.test(t)) return parseInt(t.replace('s', ''), 10);

    const hMatch = t.match(/(\d+)h/);
    const mMatch = t.match(/(\d+)m/);
    const sMatch = t.match(/(\d+)s/);
    if (hMatch || mMatch || sMatch) {
      return (
        (hMatch ? parseInt(hMatch[1], 10) * 3600 : 0) +
        (mMatch ? parseInt(mMatch[1], 10) * 60 : 0) +
        (sMatch ? parseInt(sMatch[1], 10) : 0)
      );
    }
  } catch {
    return undefined;
  }
  return undefined;
}
