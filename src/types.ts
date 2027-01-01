export type ReadingStatus = 'unread' | 'reading' | 'finished';

export type RepeatMode = 'off' | 'chapter' | 'track';

export type ThemeMode = 'dark' | 'light';

export type PlayerLayout = 'wide' | 'compact';

export interface TimestampCue {
  id: string;
  seconds: number;
  label: string;
}

export interface ChannelAlternate {
  videoId: string;
  url: string;
  videoTitle: string;
  channelTitle: string;
  duration?: string;
  tier: number;
}

export interface Track {
  id: string;
  title: string;
  artist: string;
  youtubeId: string;
  channelName?: string;
  channelTier?: number;
  alternateChannels?: ChannelAlternate[];
  albumArtUrl?: string;
  fitNote: string;
  searchQuery?: string;
  moods: string[];
  startSeconds?: number;
  isFavorite?: boolean;
  cues: TimestampCue[];
  addedAt: number;
}

export interface Chapter {
  id: string;
  number: number;
  title: string;
  summary: string;
  moods: string[];
  status: ReadingStatus;
  readingNote: string;
  tracks: Track[];
}

export interface Book {
  id: string;
  title: string;
  author: string;
  year?: string;
  genre?: string;
  coverUrl?: string;
  goodreadsUrl?: string;
  description?: string;
  workKey?: string;
  spineColor: string;
  accentColor: string;
  chapters: Chapter[];
  createdAt: number;
}

export interface AppSettings {
  theme: ThemeMode;
  playerLayout: PlayerLayout;
  autoAdvance: boolean;
  defaultVolume: number;
  geminiApiKey?: string;
}

export interface FolioState {
  books: Book[];
  activeBookId: string | null;
  activeChapterId: string | null;
  activeTrackId: string | null;
  settings: AppSettings;
}

export const MOOD_OPTIONS = [
  'Wonder',
  'Cozy',
  'Mysterious',
  'Nocturnal',
  'Whimsical',
  'Rainy',
  'Epic',
  'Tense',
  'Melancholic',
  'Sacred',
  'Adventurous',
  'Jazz',
  'Desert',
  'Nostalgic',
  'Dark',
  'Warm',
] as const;

export const BOOK_PALETTES = [
  { name: 'Burgundy Cloth', spine: '#4f2027', accent: '#d9b174' },
  { name: 'Forest Linen', spine: '#1f3b32', accent: '#d5bd8a' },
  { name: 'Midnight Indigo', spine: '#1d2b44', accent: '#d8b46d' },
  { name: 'Burnt Ochre', spine: '#6a4021', accent: '#efd7ad' },
  { name: 'Slate Plum', spine: '#35263d', accent: '#dec398' },
  { name: 'Deep Teal', spine: '#1b3a40', accent: '#dfc694' },
] as const;
