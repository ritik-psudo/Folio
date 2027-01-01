import fs from 'node:fs/promises';
import path from 'node:path';
import ytSearch from 'yt-search';

const BAD_WORDS_RE =
  /(tutorial|synthesia|reaction|review|karaoke|guitar tab|piano cover|violin cover|cello cover|accordion|8d audio|slowed|reverb|nightcore|loop|1 hour|2 hours|3 hours|10 hours|roblox|minecraft|mashup|remix|lego)/i;

function normalize(s) {
  return (s ?? '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

function parseTrackSpec(raw) {
  const idx = raw.lastIndexOf(' - ');
  if (idx === -1) return { title: raw.trim(), artist: '' };
  return { title: raw.slice(0, idx).trim(), artist: raw.slice(idx + 3).trim() };
}

function getChannelTier(channelName, artist) {
  const ch = normalize(channelName);
  const art = normalize(artist);
  if (ch.includes('watertower')) return 3;
  if (art) {
    if (ch === `${art} topic` || (channelName.toLowerCase().includes('- topic') && ch.includes(art))) {
      return 2;
    }
    if (
      ch === art ||
      ch === `${art}vevo` ||
      ch === `${art} official` ||
      ch === `${art} music`
    ) {
      return 1;
    }
  }
  return 4;
}

function computeRelevance(video, title, artist) {
  const vTitle = normalize(video.title);
  const vChan = normalize(video.author?.name);
  const targetTokens = normalize(title).split(' ').filter((w) => w.length >= 2);
  const matched = targetTokens.filter((w) => vTitle.includes(w));
  const titleRatio = targetTokens.length > 0 ? matched.length / targetTokens.length : 0;
  let score = titleRatio * 100;
  if (artist && (vTitle.includes(normalize(artist)) || vChan.includes(normalize(artist)))) score += 20;
  if (vTitle.includes('soundtrack') || vTitle.includes('official')) score += 12;
  if (BAD_WORDS_RE.test(video.title ?? '')) score -= 60;
  if (typeof video.seconds === 'number' && video.seconds > 900) score -= 40;
  if (typeof video.seconds === 'number' && video.seconds < 20) score -= 30;
  return { score, titleRatio };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function resolveWithRetry(specStr) {
  const { title, artist } = parseTrackSpec(specStr);
  const queries = [
    `${title} ${artist} Harry Potter soundtrack`.trim(),
    `${title} ${artist}`.trim(),
  ];

  for (const query of queries) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const res = await ytSearch(query);
        const videos = (res?.videos ?? []).filter((v) => Boolean(v.videoId));
        if (videos.length === 0) {
          await sleep(800);
          continue;
        }
        const scored = videos
          .map((v) => ({
            videoId: v.videoId,
            url: `https://www.youtube.com/watch?v=${v.videoId}`,
            videoTitle: v.title ?? title,
            channelTitle: v.author?.name ?? 'YouTube',
            duration: v.timestamp ?? undefined,
            tier: getChannelTier(v.author?.name ?? '', artist),
            ...computeRelevance(v, title, artist),
          }))
          .filter((item) => item.titleRatio >= 0.35 && item.score > 10);

        const pool = scored.length > 0 ? scored : videos.slice(0, 3).map((v) => ({
          videoId: v.videoId,
          url: `https://www.youtube.com/watch?v=${v.videoId}`,
          videoTitle: v.title ?? title,
          channelTitle: v.author?.name ?? 'YouTube',
          duration: v.timestamp ?? undefined,
          tier: getChannelTier(v.author?.name ?? '', artist),
          ...computeRelevance(v, title, artist),
        }));

        pool.sort((a, b) => (a.tier !== b.tier ? a.tier - b.tier : b.score - a.score));
        const unique = [];
        const seen = new Set();
        for (const it of pool) {
          if (!seen.has(it.videoId)) {
            seen.add(it.videoId);
            unique.push(it);
          }
        }
        const primary = unique[0];
        if (!primary) continue;
        return {
          title,
          artist,
          primary: {
            videoId: primary.videoId,
            url: primary.url,
            videoTitle: primary.videoTitle,
            channelTitle: primary.channelTitle,
            duration: primary.duration,
            tier: primary.tier,
          },
          alternates: unique
            .slice(1)
            .filter((item) => item.tier <= 3 || item.channelTitle !== primary.channelTitle)
            .slice(0, 3)
            .map((a) => ({
              videoId: a.videoId,
              url: a.url,
              videoTitle: a.videoTitle,
              channelTitle: a.channelTitle,
              duration: a.duration,
              tier: a.tier,
            })),
        };
      } catch (err) {
        console.warn(`Retry ${attempt} failed for "${specStr}": ${err?.message ?? err}`);
        await sleep(1200 * attempt);
      }
    }
  }
  return null;
}

async function main() {
  const resolvedPath = path.resolve('src/data/harryPotterResolved.json');
  const resolvedMap = JSON.parse(await fs.readFile(resolvedPath, 'utf8'));

  const misses = Object.entries(resolvedMap).filter(([, v]) => !v?.primary?.url);
  console.log(`Retrying ${misses.length} missed tracks gently...`);

  for (let i = 0; i < misses.length; i++) {
    const [spec, existing] = misses[i];
    const result = await resolveWithRetry(spec);
    if (result) {
      resolvedMap[spec] = { ...result, bookContext: existing?.bookContext };
      console.log(`[${i + 1}/${misses.length}] OK: ${spec} -> T${result.primary.tier} (${result.primary.channelTitle}) ${result.primary.url}`);
    } else {
      console.log(`[${i + 1}/${misses.length}] STILL MISS: ${spec}`);
    }
    await sleep(700);
  }

  // Rebuild strict JSON file preserving exact existing order
  const existingStrict = JSON.parse(
    await fs.readFile(path.resolve('src/data/harryPotterSongs.json'), 'utf8')
  );
  const strictJson = existingStrict.map((entry) => {
    const primaryTrackName = entry.song_properties.primary_track_name;
    const resolved = resolvedMap[primaryTrackName];
    return {
      book_name: entry.book_name,
      song_properties: {
        chapter_name: entry.song_properties.chapter_name,
        primary_track_name: primaryTrackName,
        official_song_yt__url: resolved?.primary?.url ?? entry.song_properties.official_song_yt__url ?? '',
      },
    };
  });

  await fs.writeFile(resolvedPath, JSON.stringify(resolvedMap, null, 2), 'utf8');
  await fs.writeFile(
    path.resolve('src/data/harryPotterSongs.json'),
    JSON.stringify(strictJson, null, 2),
    'utf8'
  );

  const missing = strictJson.filter((e) => !e.song_properties.official_song_yt__url).length;
  console.log(`\nDone! ${strictJson.length - missing}/${strictJson.length} chapters now have preloaded YouTube URLs (${missing} missing).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
