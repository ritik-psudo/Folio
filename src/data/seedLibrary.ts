import type { Book, Chapter, ChannelAlternate, Track } from '../types';
import harryPotterSongs from './harryPotterSongs.json';
import resolvedData from './harryPotterResolved.json';
import { HP_CHAPTER_SUMMARIES } from './harryPotterSummaries';

interface SecondarySongJson {
  track_name: string;
  matched_title?: string | null;
  playlist?: string | null;
  official_song_yt__url: string;
}

interface ChapterSongJson {
  book_name: string;
  song_properties: {
    chapter_name: string;
    primary_track_name: string;
    official_song_yt__url: string;
    secondary_tracks?: SecondarySongJson[];
  };
}

interface ResolvedTrackEntry {
  title: string;
  artist: string;
  primary: {
    videoId: string;
    url: string;
    videoTitle: string;
    channelTitle: string;
    duration?: string;
    tier: number;
  } | null;
  alternates: ChannelAlternate[];
}

const SONGS_JSON = harryPotterSongs as ChapterSongJson[];
const RESOLVED_MAP = resolvedData as Record<string, ResolvedTrackEntry>;

const BOOK_META: Record<
  string,
  {
    id: string;
    year: string;
    coverUrl: string;
    spineColor: string;
    accentColor: string;
    description: string;
  }
> = {
  "Harry Potter and the Philosopher's Stone": {
    id: 'hp-1',
    year: '1997',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780747532743-M.jpg',
    spineColor: '#5c1f24',
    accentColor: '#d9b174',
    description:
      'Harry discovers on his eleventh birthday that he is a wizard and boards the Hogwarts Express for his first year at school.',
  },
  'Harry Potter and the Chamber of Secrets': {
    id: 'hp-2',
    year: '1998',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780747538493-M.jpg',
    spineColor: '#1d4434',
    accentColor: '#d4c398',
    description:
      "Warnings from a house-elf, whispers inside the castle walls, and a monster petrifying students mark Harry's second year at Hogwarts.",
  },
  'Harry Potter and the Prisoner of Azkaban': {
    id: 'hp-3',
    year: '1999',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780747542155-M.jpg',
    spineColor: '#1e2e4a',
    accentColor: '#d9b97e',
    description:
      'Sirius Black escapes Azkaban, Dementors patrol Hogwarts, and Harry uncovers secrets tying his parents to his third year.',
  },
  'Harry Potter and the Goblet of Fire': {
    id: 'hp-4',
    year: '2000',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780747546245-M.jpg',
    spineColor: '#693221',
    accentColor: '#e8c78c',
    description:
      'Dragons, merpeople, and a dangerous hedge maze await when Harry’s name mysteriously emerges from the Goblet of Fire.',
  },
  'Harry Potter and the Order of the Phoenix': {
    id: 'hp-5',
    year: '2003',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780747551003-M.jpg',
    spineColor: '#1d364d',
    accentColor: '#e2bd7c',
    description:
      'As the Ministry refuses to accept Voldemort’s return, Harry leads Dumbledore’s Army in secret defense lessons.',
  },
  'Harry Potter and the Half-Blood Prince': {
    id: 'hp-6',
    year: '2005',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780747581086-M.jpg',
    spineColor: '#36233b',
    accentColor: '#dfc493',
    description:
      'Private lessons with Dumbledore illuminate Tom Riddle’s past while an annotated Potions textbook transforms Harry’s sixth year.',
  },
  'Harry Potter and the Deathly Hallows': {
    id: 'hp-7',
    year: '2007',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780545010221-M.jpg',
    spineColor: '#1b2b2c',
    accentColor: '#d9b56e',
    description:
      'On the run beyond Hogwarts, Harry, Ron, and Hermione hunt the final Horcruxes before returning for the decisive stand.',
  },
};

const BOOK_ORDER = Object.keys(BOOK_META);

function parseTrackSpec(spec: string): { title: string; artist: string } {
  const idx = spec.lastIndexOf(' - ');
  if (idx === -1) return { title: spec.trim(), artist: 'John Williams' };
  return { title: spec.slice(0, idx).trim(), artist: spec.slice(idx + 3).trim() };
}

function extractVideoIdFromUrl(url: string): string {
  const m = (url || '').match(/[?&]v=([a-zA-Z0-9_-]{11})/);
  return m ? m[1] : '';
}

function buildTrack(
  spec: string,
  jsonUrl: string,
  chapterId: string,
  trackIdx: number,
  bookIdx: number,
  chapterNum: number,
  now: number
): Track {
  const parsed = parseTrackSpec(spec);
  const resolved = RESOLVED_MAP[spec];
  // harryPotterSongs.json is the PRIMARY source of truth for the song URL
  const videoId = extractVideoIdFromUrl(jsonUrl) || resolved?.primary?.videoId || '';
  const channelName = resolved?.primary?.channelTitle;
  const duration = resolved?.primary?.duration;

  // Keep alternates from other channels excluding the active primary videoId
  const alternates = (resolved?.alternates ?? []).filter((a) => a.videoId && a.videoId !== videoId);

  return {
    id: `${chapterId}-t${trackIdx + 1}`,
    title: parsed.title,
    artist: parsed.artist,
    youtubeId: videoId,
    channelName,
    channelTier: 1,
    alternateChannels: alternates,
    fitNote: videoId
      ? `Preloaded from official playlist${channelName ? ` (${channelName})` : ''}${
          duration ? ` · ${duration}` : ''
        }.`
      : 'Ready to link via URL paste.',
    searchQuery: `${parsed.title} ${parsed.artist} Harry Potter soundtrack`,
    moods: chapterId === 'hp-1-ch1' ? ['Wonder', 'Nocturnal', 'Nostalgic'] : [],
    isFavorite: trackIdx === 0 && bookIdx === 0 && chapterNum === 1,
    cues:
      chapterId === 'hp-1-ch1' && trackIdx === 0
        ? [
            { id: 'cue-1', seconds: 0, label: 'Privet Drive at midnight' },
            { id: 'cue-2', seconds: 84, label: 'McGonagall & Dumbledore speak' },
            { id: 'cue-3', seconds: 175, label: 'Hagrid descends with baby Harry' },
          ]
        : [],
    addedAt: now - (bookIdx * 10000 + chapterNum * 100 + trackIdx),
  };
}

/**
 * Builds all 7 Harry Potter books & all 199 chapters directly from src/data/harryPotterSongs.json.
 */
export function createSeedBooks(): Book[] {
  const now = Date.now();
  const grouped = new Map<string, ChapterSongJson[]>();

  for (const entry of SONGS_JSON) {
    const list = grouped.get(entry.book_name) ?? [];
    list.push(entry);
    grouped.set(entry.book_name, list);
  }

  return BOOK_ORDER.map((bookName, bookIdx) => {
    const meta = BOOK_META[bookName];
    const entries = grouped.get(bookName) ?? [];

    const chapters: Chapter[] = entries.map((entry, chIdx) => {
      const chapterNum = chIdx + 1;
      const chapterId = `${meta.id}-ch${chapterNum}`;
      const sp = entry.song_properties;

      const tracks: Track[] = [
        buildTrack(sp.primary_track_name, sp.official_song_yt__url, chapterId, 0, bookIdx, chapterNum, now),
        ...(sp.secondary_tracks ?? []).map((sec, sIdx) =>
          buildTrack(sec.track_name, sec.official_song_yt__url, chapterId, sIdx + 1, bookIdx, chapterNum, now)
        ),
      ];

      const note = HP_CHAPTER_SUMMARIES[chapterId];

      return {
        id: chapterId,
        number: chapterNum,
        title: sp.chapter_name,
        summary: note?.summary ?? '',
        moods: note?.moods ?? [],
        status: bookIdx === 0 && chapterNum === 1 ? 'reading' : 'unread',
        readingNote: note?.readingNote ?? '',
        tracks,
      };
    });

    return {
      id: meta.id,
      title: bookName,
      author: 'J.K. Rowling',
      year: meta.year,
      genre: 'Fantasy',
      coverUrl: meta.coverUrl,
      description: meta.description,
      spineColor: meta.spineColor,
      accentColor: meta.accentColor,
      createdAt: now - (7 - bookIdx) * 100000,
      chapters,
    };
  });
}
