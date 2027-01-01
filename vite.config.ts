import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

interface YtSearchVideo {
  videoId?: string;
  title?: string;
  description?: string;
  timestamp?: string;
  seconds?: number;
  thumbnail?: string;
  image?: string;
  author?: { name?: string };
}

interface YtSearchResult {
  videos?: YtSearchVideo[];
}

interface YtPlaylistResult {
  title?: string;
  listId?: string;
  videos?: Array<{
    videoId?: string;
    title?: string;
    duration?: { timestamp?: string; seconds?: number };
    author?: { name?: string };
    thumbnail?: string;
  }>;
}

type YtSearchFn = ((q: string) => Promise<YtSearchResult>) &
  ((opts: { listId: string }) => Promise<YtPlaylistResult>);

async function getYtSearchFn(): Promise<YtSearchFn> {
  const mod = (await import('yt-search')) as unknown as {
    default?: YtSearchFn;
  } & YtSearchFn;
  const fn = typeof mod === 'function' ? mod : mod.default;
  if (typeof fn !== 'function') {
    throw new Error('Could not initialize yt-search module.');
  }
  return fn;
}

function readJsonBody(req: any): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => chunks.push(chunk));
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? (JSON.parse(raw) as Record<string, unknown>) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function attachFolioApiMiddleware(
  middlewares: { use: (route: string, handler: (req: any, res: any, next: () => void) => void) => void },
  envGeminiKey: string
) {
  // 1. Zero-API-key song search via yt-search
  middlewares.use('/api/music-search', async (req, res, next) => {
    if (req.method !== 'GET') {
      next();
      return;
    }

    try {
      const reqUrl = new URL(req.url ?? '/', 'http://localhost');
      const query = (reqUrl.searchParams.get('q') ?? '').trim();
      const limitParam = parseInt(reqUrl.searchParams.get('limit') ?? '12', 10);
      const limit = Number.isFinite(limitParam) ? Math.min(20, Math.max(1, limitParam)) : 12;

      if (!query) {
        res.statusCode = 400;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ error: 'Missing query parameter "q".', results: [] }));
        return;
      }

      const ytSearch = await getYtSearchFn();
      const searchData = await ytSearch(query);
      const videos = Array.isArray(searchData?.videos) ? searchData.videos : [];

      const results = videos
        .filter((v) => Boolean(v.videoId))
        .slice(0, limit)
        .map((v) => ({
          videoId: v.videoId as string,
          title: v.title ?? 'Untitled Track',
          channelTitle: v.author?.name ?? 'YouTube',
          description: v.description ?? '',
          duration: v.timestamp ?? undefined,
          seconds: typeof v.seconds === 'number' ? v.seconds : undefined,
          thumbnailUrl:
            v.thumbnail ?? v.image ?? `https://i.ytimg.com/vi/${v.videoId}/hqdefault.jpg`,
        }));

      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ results }));
    } catch (err) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      res.end(
        JSON.stringify({
          error: err instanceof Error ? err.message : 'Local music search failed.',
          results: [],
        })
      );
    }
  });

  // 2. Zero-API-key playlist importer (supports YouTube's newer lockupViewModel & legacy playlistVideoRenderer)
  middlewares.use('/api/playlist-import', async (req, res, next) => {
    if (req.method !== 'GET') {
      next();
      return;
    }

    try {
      const reqUrl = new URL(req.url ?? '/', 'http://localhost');
      const listId = (reqUrl.searchParams.get('listId') ?? '').trim();

      if (!listId) {
        res.statusCode = 400;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ error: 'Missing playlist ID.', tracks: [] }));
        return;
      }

      const pageRes = await fetch(`https://www.youtube.com/playlist?list=${encodeURIComponent(listId)}`, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          'Accept-Language': 'en-US,en;q=0.9',
        },
      });
      const html = await pageRes.text();
      const match = html.match(/var ytInitialData = (\{.+?\});<\/script>/s);

      const tracks: Array<{ videoId: string; title: string; artist: string; duration?: string }> = [];
      let playlistTitle = 'Imported Playlist';

      if (match) {
        const data = JSON.parse(match[1]);
        playlistTitle = data?.metadata?.playlistMetadataRenderer?.title || playlistTitle;
        const seen = new Set<string>();
        const walk = (node: any) => {
          if (!node || typeof node !== 'object') return;
          if (
            node.lockupViewModel?.contentId &&
            node.lockupViewModel?.metadata?.lockupMetadataViewModel?.title?.content
          ) {
            const id = String(node.lockupViewModel.contentId);
            const title = String(node.lockupViewModel.metadata.lockupMetadataViewModel.title.content);
            if (/^[a-zA-Z0-9_-]{11}$/.test(id) && !seen.has(id)) {
              seen.add(id);
              tracks.push({ videoId: id, title, artist: playlistTitle });
            }
            return;
          }
          if (node.playlistVideoRenderer?.videoId) {
            const vr = node.playlistVideoRenderer;
            const id = String(vr.videoId);
            const title =
              vr.title?.runs?.map((r: any) => r.text).join('') ?? vr.title?.simpleText ?? 'Untitled Track';
            const artist =
              vr.shortBylineText?.runs?.map((r: any) => r.text).join('') ?? playlistTitle;
            const duration = vr.lengthText?.simpleText;
            if (!seen.has(id)) {
              seen.add(id);
              tracks.push({ videoId: id, title, artist, duration });
            }
            return;
          }
          if (Array.isArray(node)) node.forEach(walk);
          else Object.values(node).forEach(walk);
        };
        walk(data);
      }

      // Fallback to yt-search if HTML parsing returned empty
      if (tracks.length === 0) {
        const ytSearch = await getYtSearchFn();
        const playlist = await ytSearch({ listId });
        playlistTitle = playlist?.title ?? playlistTitle;
        for (const v of playlist?.videos ?? []) {
          if (v.videoId) {
            tracks.push({
              videoId: v.videoId,
              title: v.title ?? 'Untitled Track',
              artist: v.author?.name ?? 'Audio Track',
              duration: v.duration?.timestamp ?? undefined,
            });
          }
        }
      }

      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json');
      res.end(
        JSON.stringify({
          playlistTitle,
          tracks: tracks.slice(0, 60),
        })
      );
    } catch (err) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      res.end(
        JSON.stringify({
          error: err instanceof Error ? err.message : 'Could not import playlist.',
          tracks: [],
        })
      );
    }
  });

  // 3. Gemini AI Official OST recommendation route
  middlewares.use('/api/ai-recommend', async (req, res, next) => {
    if (req.method === 'GET') {
      // Reports whether the server has a GEMINI_API_KEY configured via .env.local
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ serverKeyConfigured: Boolean(envGeminiKey) }));
      return;
    }

    if (req.method !== 'POST') {
      next();
      return;
    }

    try {
      const body = await readJsonBody(req);
      const clientKey = typeof body.apiKey === 'string' ? body.apiKey.trim() : '';
      const activeKey = clientKey || envGeminiKey;

      if (!activeKey) {
        res.statusCode = 400;
        res.setHeader('Content-Type', 'application/json');
        res.end(
          JSON.stringify({
            error: 'No Gemini API key configured. Add it in Recommendation or Settings, or set GEMINI_API_KEY in .env.local.',
            recommendations: [],
          })
        );
        return;
      }

      const bookTitle = String(body.bookTitle ?? '').trim();
      const author = String(body.author ?? '').trim();
      const chapterNumber = body.chapterNumber ?? '';
      const chapterTitle = String(body.chapterTitle ?? '').trim();
      const chapterSummary = String(body.chapterSummary ?? '').trim();
      const moods = Array.isArray(body.moods) ? body.moods.join(', ') : '';

      const prompt = [
        'You are a music supervisor scoring a book for someone reading it.',
        'Given the book, chapter title and summary:',
        '1. Break the chapter into its emotional beats (Opening, Turning Point, Ending), noting mood, energy, tension, setting and time of day.',
        '2. Suggest 8 tracks that fit those beats, in reading order.',
        '',
        'Rules:',
        '- Prefer instrumental music, since lyrics distract from reading.',
        '- If the book has an official film score, consider it first, but match by scene and mood, not just by track name. Include other composers where they fit better.',
        '- Suggest only real tracks you are confident exist.',
        '- Avoid music whose mood gives away later events.',
        '',
        'Example: Philosopher\'s Stone, Chapter 1 (quiet night, mystery, a baby left on a doorstep) -> "The Arrival of Baby Harry", John Williams: gentle, magical and hushed.',
        '',
        `Book: "${bookTitle}" by ${author || 'Unknown'}`,
        `Chapter ${chapterNumber}: "${chapterTitle}"`,
        chapterSummary ? `Summary: ${chapterSummary}` : '',
        moods ? `Mood tags: ${moods}` : '',
        '',
        'Return ONLY valid JSON with this exact shape:',
        '{"beats":[{"stage":"Opening","description":"...","mood":"...","energy":"...","tension":"...","setting":"...","timeOfDay":"..."},{"stage":"Turning Point",...},{"stage":"Ending",...}],"recommendations":[{"order":1,"beat":"Opening","title":"...","composer":"...","album":"...","reason":"...","instrumental":true,"isOfficialOst":true}]}',
      ]
        .filter(Boolean)
        .join('\n');

      const endpoint =
        'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';
      const geminiRes = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': activeKey,
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.35,
            responseMimeType: 'application/json',
          },
        }),
      });

      if (!geminiRes.ok) {
        const errData = await geminiRes.json().catch(() => null);
        const msg =
          errData?.error?.message || `Gemini API returned status ${geminiRes.status}. Check your API key.`;
        res.statusCode = geminiRes.status;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ error: msg, beats: [], recommendations: [] }));
        return;
      }

      const geminiData = await geminiRes.json();
      const rawText: string =
        geminiData?.candidates?.[0]?.content?.parts?.[0]?.text ?? '{}';
      const parsed = JSON.parse(rawText) as {
        beats?: Array<{
          stage?: string;
          description?: string;
          mood?: string;
          energy?: string;
          tension?: string;
          setting?: string;
          timeOfDay?: string;
        }>;
        recommendations?: Array<{
          order?: number;
          beat?: string;
          title?: string;
          composer?: string;
          album?: string;
          reason?: string;
          instrumental?: boolean;
          isOfficialOst?: boolean;
        }>;
      };

      const beats = Array.isArray(parsed.beats) ? parsed.beats.slice(0, 3) : [];
      const recs = Array.isArray(parsed.recommendations)
        ? parsed.recommendations.filter((r) => Boolean(r.title)).slice(0, 8)
        : [];

      // Resolve each recommended track to its cleanest playable YouTube upload in parallel
      const ytSearch = await getYtSearchFn();
      const enriched = await Promise.all(
        recs.map(async (rec, idx) => {
          const query = `${rec.title ?? ''} ${rec.composer ?? ''} ${rec.album ?? bookTitle}`
            .replace(/\s+/g, ' ')
            .trim();
          try {
            const searchData = await ytSearch(query);
            const candidates = Array.isArray(searchData?.videos)
              ? searchData.videos.filter((v) => Boolean(v.videoId))
              : [];
            const titleLower = (rec.title ?? '').toLowerCase();
            const composerLower = (rec.composer ?? '').toLowerCase();

            // Pick best matching upload (avoiding tutorials/reactions/covers)
            const best =
              candidates.find((v) => {
                const vt = (v.title ?? '').toLowerCase();
                return (
                  vt.includes(titleLower.slice(0, 14)) &&
                  !/(tutorial|synthesia|reaction|review|karaoke|piano cover)/i.test(vt) &&
                  (!composerLower || vt.includes(composerLower.split(' ').slice(-1)[0]) || (v.author?.name ?? '').toLowerCase().includes(composerLower.split(' ').slice(-1)[0]))
                );
              }) ?? candidates[0];

            if (!best?.videoId) return null;
            return {
              videoId: best.videoId,
              order: typeof rec.order === 'number' ? rec.order : idx + 1,
              beat: rec.beat ?? (idx < 3 ? 'Opening' : idx < 6 ? 'Turning Point' : 'Ending'),
              title: rec.title ?? best.title ?? 'Untitled Track',
              channelTitle: rec.composer || best.author?.name || 'Official Soundtrack',
              album: rec.album ?? '',
              reason: rec.reason ?? '',
              duration: best.timestamp ?? undefined,
              instrumental: rec.instrumental !== false,
              isOfficialOst: Boolean(rec.isOfficialOst),
              badge: rec.isOfficialOst ? 'Official OST' : 'Closest Match',
              thumbnailUrl:
                best.thumbnail ??
                best.image ??
                `https://i.ytimg.com/vi/${best.videoId}/hqdefault.jpg`,
            };
          } catch {
            return null;
          }
        })
      );

      const finalResults = enriched.filter(Boolean);
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ beats, recommendations: finalResults }));
    } catch (err) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      res.end(
        JSON.stringify({
          error: err instanceof Error ? err.message : 'Gemini AI recommendation failed.',
          recommendations: [],
        })
      );
    }
  });
}

function folioLocalApiPlugin(envGeminiKey: string): Plugin {
  return {
    name: 'folio-local-api',
    configureServer(server) {
      attachFolioApiMiddleware(server.middlewares, envGeminiKey);
    },
    configurePreviewServer(server) {
      attachFolioApiMiddleware(server.middlewares, envGeminiKey);
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const envGeminiKey = (env.GEMINI_API_KEY ?? '').trim();

  return {
    plugins: [react(), tailwindcss(), folioLocalApiPlugin(envGeminiKey)],
    server: {
      port: 5173,
      open: false,
      allowedHosts: true,
    },
  };
});
