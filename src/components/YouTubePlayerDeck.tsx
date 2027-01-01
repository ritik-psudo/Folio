import { useEffect, useRef, useState, useCallback } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Repeat,
  Repeat1,
  Shuffle,
  Link2,
  AlertCircle,
  Clock,
  Disc3,
  Plus,
  Loader2,
  ExternalLink,
  ListMusic,
} from 'lucide-react';
import type { Book, RepeatMode, Track } from '../types';
import {
  extractStartTimeFromUrl,
  extractYouTubeId,
  extractYouTubePlaylistId,
  fetchYouTubeOEmbed,
  formatSeconds,
  getYouTubeWatchUrl,
  importYouTubePlaylist,
  type ImportedPlaylistTrack,
} from '../utils/youtube';
import { fetchAlbumArt } from '../utils/albumArt';

interface YTPlayerInstance {
  loadVideoById: (args: { videoId: string; startSeconds?: number }) => void;
  cueVideoById: (args: { videoId: string; startSeconds?: number }) => void;
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  setVolume: (volume: number) => void;
  mute: () => void;
  unMute: () => void;
  isMuted: () => boolean;
  getCurrentTime: () => number;
  getDuration: () => number;
  getPlayerState: () => number;
  destroy: () => void;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        element: HTMLElement | string,
        config: {
          width?: string | number;
          height?: string | number;
          videoId?: string;
          playerVars?: Record<string, string | number>;
          events?: {
            onReady?: (event: { target: YTPlayerInstance }) => void;
            onStateChange?: (event: { data: number; target: YTPlayerInstance }) => void;
            onError?: (event: { data: number }) => void;
          };
        }
      ) => YTPlayerInstance;
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytApiPromise: Promise<void> | null = null;

function loadYouTubeIframeAPI(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (window.YT?.Player) return Promise.resolve();
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise<void>((resolve) => {
    const existing = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prevCallback === 'function') prevCallback();
      resolve();
    };
    if (!existing) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      document.head.appendChild(script);
    }
  });

  return ytApiPromise;
}

interface YouTubePlayerDeckProps {
  book: Book;
  track: Track | null;
  chapterTitle: string;
  autoPlaySignal: number;
  volume: number;
  repeatMode: RepeatMode;
  shuffle: boolean;
  hasPrev: boolean;
  hasNext: boolean;
  isAutoResolving?: boolean;
  onVolumeChange: (v: number) => void;
  onRepeatCycle: () => void;
  onShuffleToggle: () => void;
  onPrev: () => void;
  onNext: () => void;
  onEnded: () => void;
  onPlayingChange: (isPlaying: boolean) => void;
  onSwapYouTubeUrl: (
    trackId: string,
    youtubeId: string,
    title?: string,
    artist?: string,
    startSeconds?: number
  ) => void;
  onQuickAddFromUrl: (
    youtubeId: string,
    title: string,
    artist: string,
    startSeconds?: number
  ) => void;
  onImportPlaylist: (playlistTitle: string, tracks: ImportedPlaylistTrack[]) => void;
  playPauseSignal: number;
  seekDeltaSignal: { seq: number; delta: number };
  muteToggleSignal: number;
}

const ERROR_MESSAGES: Record<number, string> = {
  2: 'Invalid URL or video ID.',
  5: 'This audio cannot be streamed in the browser player.',
  100: 'This track is unavailable or private.',
  101: 'Playback outside the original page is disabled for this URL.',
  150: 'Playback outside the original page is disabled for this URL.',
};

export function YouTubePlayerDeck({
  book,
  track,
  chapterTitle,
  autoPlaySignal,
  volume,
  repeatMode,
  shuffle,
  hasPrev,
  hasNext,
  isAutoResolving = false,
  onVolumeChange,
  onRepeatCycle,
  onShuffleToggle,
  onPrev,
  onNext,
  onEnded,
  onPlayingChange,
  onSwapYouTubeUrl,
  onQuickAddFromUrl,
  onImportPlaylist,
  playPauseSignal,
  seekDeltaSignal,
  muteToggleSignal,
}: YouTubePlayerDeckProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const readyRef = useRef(false);
  const lastLoadedVideoRef = useRef<string>('');
  const lastAutoPlaySignalRef = useRef(0);
  const onEndedRef = useRef(onEnded);
  const onPlayingChangeRef = useRef(onPlayingChange);
  const volumeRef = useRef(volume);
  const activeTrackRef = useRef<Track | null>(track);
  const triedFallbackIdsRef = useRef<Set<string>>(new Set());
  const userIntendedPlayRef = useRef(false);

  const [isReady, setIsReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [errorCode, setErrorCode] = useState<number | null>(null);
  const [fallbackNote, setFallbackNote] = useState<string>('');
  const [isSeeking, setIsSeeking] = useState(false);

  // Persistent, minimal "Paste URL / Add Playlist" bar state
  const [urlInput, setUrlInput] = useState('');
  const [urlBusy, setUrlBusy] = useState(false);
  const [playlistBusy, setPlaylistBusy] = useState(false);
  const [urlError, setUrlError] = useState('');

  // Track album art (fetched from iTunes Search API; falls back to vinyl sleeve)
  const [albumArtUrl, setAlbumArtUrl] = useState<string | null>(null);
  const [artImgError, setArtImgError] = useState(false);

  useEffect(() => {
    setArtImgError(false);
    if (!track) {
      setAlbumArtUrl(null);
      return;
    }
    if (track.albumArtUrl) {
      setAlbumArtUrl(track.albumArtUrl);
      return;
    }
    let cancelled = false;
    setAlbumArtUrl(null);
    fetchAlbumArt(track.title, track.artist, book.title).then((url) => {
      if (!cancelled) setAlbumArtUrl(url);
    });
    return () => {
      cancelled = true;
    };
  }, [track?.id, track?.title, track?.artist, track?.albumArtUrl, book.title]);

  useEffect(() => {
    onEndedRef.current = onEnded;
  }, [onEnded]);

  useEffect(() => {
    onPlayingChangeRef.current = onPlayingChange;
  }, [onPlayingChange]);

  useEffect(() => {
    volumeRef.current = volume;
  }, [volume]);

  useEffect(() => {
    activeTrackRef.current = track;
  }, [track]);

  useEffect(() => {
    setErrorCode(null);
    setFallbackNote('');
    setUrlError('');
    setCurrentTime(track?.startSeconds ?? 0);
    setDuration(0);
    triedFallbackIdsRef.current = new Set(track?.youtubeId ? [track.youtubeId] : []);
    userIntendedPlayRef.current = false;
  }, [track?.id, track?.youtubeId, track?.startSeconds]);

  // Mount hidden audio-only YouTube IFrame Player API once a video ID exists
  useEffect(() => {
    if (!track?.youtubeId) return;
    if (playerRef.current || !hostRef.current) return;

    let cancelled = false;
    loadYouTubeIframeAPI().then(() => {
      if (cancelled || !hostRef.current || playerRef.current || !window.YT?.Player) return;

      const mountEl = document.createElement('div');
      mountEl.style.width = '1px';
      mountEl.style.height = '1px';
      hostRef.current.innerHTML = '';
      hostRef.current.appendChild(mountEl);

      const shouldAutoPlayOnMount = autoPlaySignal !== lastAutoPlaySignalRef.current;
      lastLoadedVideoRef.current = track.youtubeId;
      lastAutoPlaySignalRef.current = autoPlaySignal;

      const isLocalOrHttps =
        window.location.protocol === 'https:' ||
        window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1';

      playerRef.current = new window.YT.Player(mountEl, {
        width: '1',
        height: '1',
        videoId: track.youtubeId,
        playerVars: {
          autoplay: shouldAutoPlayOnMount ? 1 : 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          iv_load_policy: 3,
          rel: 0,
          playsinline: 1,
          start: track.startSeconds ? Math.floor(track.startSeconds) : 0,
          // Only send `origin` on HTTPS or localhost — plain HTTP LAN IPs (192.168.x.x) trigger YouTube error 150/101
          ...(isLocalOrHttps ? { origin: window.location.origin } : {}),
        },
        events: {
          onReady: (e) => {
            readyRef.current = true;
            setIsReady(true);
            e.target.setVolume(volumeRef.current);
            const dur = e.target.getDuration();
            if (dur > 0) setDuration(dur);
          },
          onStateChange: (e) => {
            const state = e.data;
            const playing = state === 1;
            setIsPlaying(playing);
            onPlayingChangeRef.current(playing);
            const dur = e.target.getDuration();
            if (dur > 0) setDuration(dur);
            if (state === 1) {
              setErrorCode(null);
              userIntendedPlayRef.current = true;
            }
            if (state === 0) {
              onEndedRef.current();
            }
          },
          onError: (e) => {
            const code = e.data;
            const currTrack = activeTrackRef.current;

            // Automatically try alternate verified uploads if the primary URL blocks embedding (101 / 150)
            if ((code === 101 || code === 150) && currTrack?.alternateChannels?.length) {
              const nextAlt = currTrack.alternateChannels.find(
                (alt) => alt.videoId && !triedFallbackIdsRef.current.has(alt.videoId)
              );
              if (nextAlt && playerRef.current) {
                triedFallbackIdsRef.current.add(nextAlt.videoId);
                lastLoadedVideoRef.current = nextAlt.videoId;
                setErrorCode(null);
                setFallbackNote(`Playing alternate upload (${nextAlt.channelTitle})`);
                try {
                  if (userIntendedPlayRef.current) {
                    playerRef.current.loadVideoById({
                      videoId: nextAlt.videoId,
                      startSeconds: currTrack.startSeconds ?? 0,
                    });
                  } else {
                    playerRef.current.cueVideoById({
                      videoId: nextAlt.videoId,
                      startSeconds: currTrack.startSeconds ?? 0,
                    });
                  }
                  return;
                } catch {
                  // fall through to show error state
                }
              }
            }

            setErrorCode(code);
            setIsPlaying(false);
            onPlayingChangeRef.current(false);
          },
        },
      });
    });

    return () => {
      cancelled = true;
    };
  }, [track?.youtubeId, track?.startSeconds, autoPlaySignal]);

  // Clean up player instance on unmount
  useEffect(() => {
    return () => {
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // ignore
        }
        playerRef.current = null;
        readyRef.current = false;
      }
    };
  }, []);

  // Load new video when active track changes
  useEffect(() => {
    const player = playerRef.current;
    if (!player || !readyRef.current) return;

    if (!track?.youtubeId) {
      try {
        player.pauseVideo();
      } catch {
        // ignore
      }
      setIsPlaying(false);
      onPlayingChangeRef.current(false);
      return;
    }

    const shouldAutoPlay = autoPlaySignal !== lastAutoPlaySignalRef.current;
    if (lastLoadedVideoRef.current === track.youtubeId && !shouldAutoPlay) {
      return;
    }

    lastLoadedVideoRef.current = track.youtubeId;
    lastAutoPlaySignalRef.current = autoPlaySignal;
    setErrorCode(null);

    try {
      if (shouldAutoPlay) {
        player.loadVideoById({
          videoId: track.youtubeId,
          startSeconds: track.startSeconds ?? 0,
        });
      } else {
        player.cueVideoById({
          videoId: track.youtubeId,
          startSeconds: track.startSeconds ?? 0,
        });
      }
    } catch {
      // ignore transient API errors
    }
  }, [track?.id, track?.youtubeId, track?.startSeconds, autoPlaySignal]);

  // Sync volume
  useEffect(() => {
    const player = playerRef.current;
    if (!player || !readyRef.current) return;
    try {
      player.setVolume(volume);
      if (volume === 0) {
        player.mute();
        setIsMuted(true);
      } else if (isMuted) {
        player.unMute();
        setIsMuted(false);
      }
    } catch {
      // ignore
    }
  }, [volume, isMuted]);

  // Poll playback progress
  useEffect(() => {
    if (!isReady || !isPlaying || isSeeking) return;
    const timer = window.setInterval(() => {
      const player = playerRef.current;
      if (!player) return;
      try {
        const time = player.getCurrentTime();
        const dur = player.getDuration();
        if (Number.isFinite(time)) setCurrentTime(time);
        if (Number.isFinite(dur) && dur > 0) setDuration(dur);
      } catch {
        // ignore
      }
    }, 350);
    return () => window.clearInterval(timer);
  }, [isReady, isPlaying, isSeeking]);

  const togglePlayPause = useCallback(() => {
    const player = playerRef.current;
    if (!player || !readyRef.current || !track?.youtubeId) return;
    try {
      if (isPlaying) {
        userIntendedPlayRef.current = false;
        player.pauseVideo();
      } else {
        userIntendedPlayRef.current = true;
        player.playVideo();
      }
    } catch {
      // ignore
    }
  }, [isPlaying, track?.youtubeId]);

  const seekTo = useCallback(
    (seconds: number) => {
      const player = playerRef.current;
      setCurrentTime(seconds);
      if (!player || !readyRef.current || !track?.youtubeId) return;
      try {
        const playerState = player.getPlayerState();
        // Calling seekTo() on an unstarted (-1) or cued (5) YouTube player auto-starts playback;
        // re-cueing with startSeconds preserves the paused state cleanly.
        if (playerState === -1 || playerState === 5) {
          player.cueVideoById({ videoId: track.youtubeId, startSeconds: Math.floor(seconds) });
        } else {
          player.seekTo(seconds, true);
        }
      } catch {
        // ignore
      }
    },
    [track?.youtubeId]
  );

  const toggleMute = useCallback(() => {
    const player = playerRef.current;
    if (!player || !readyRef.current) {
      setIsMuted((prev) => !prev);
      return;
    }
    try {
      if (isMuted) {
        player.unMute();
        setIsMuted(false);
      } else {
        player.mute();
        setIsMuted(true);
      }
    } catch {
      // ignore
    }
  }, [isMuted]);

  // External keyboard shortcut triggers
  const prevPlayPauseSignal = useRef(playPauseSignal);
  useEffect(() => {
    if (playPauseSignal !== prevPlayPauseSignal.current) {
      prevPlayPauseSignal.current = playPauseSignal;
      togglePlayPause();
    }
  }, [playPauseSignal, togglePlayPause]);

  const prevSeekSignal = useRef(seekDeltaSignal.seq);
  useEffect(() => {
    if (seekDeltaSignal.seq !== prevSeekSignal.current) {
      prevSeekSignal.current = seekDeltaSignal.seq;
      const target = Math.max(0, Math.min(duration || 999999, currentTime + seekDeltaSignal.delta));
      seekTo(target);
    }
  }, [seekDeltaSignal, currentTime, duration, seekTo]);

  const prevMuteSignal = useRef(muteToggleSignal);
  useEffect(() => {
    if (muteToggleSignal !== prevMuteSignal.current) {
      prevMuteSignal.current = muteToggleSignal;
      toggleMute();
    }
  }, [muteToggleSignal, toggleMute]);

  // Handle pasted URL: either attach to current track or add as a new track in the chapter
  const submitPastedUrl = async (mode: 'link-or-add' | 'add-new') => {
    const id = extractYouTubeId(urlInput);
    if (!id) {
      setUrlError('Paste a valid YouTube link (watch?v=..., youtu.be/...) or 11-character ID.');
      return;
    }

    setUrlBusy(true);
    setUrlError('');
    const startSec = extractStartTimeFromUrl(urlInput);
    const meta = await fetchYouTubeOEmbed(id);
    setUrlBusy(false);

    if (mode === 'add-new' || !track) {
      onQuickAddFromUrl(
        id,
        meta?.title || 'Untitled Track',
        meta?.authorName || 'Audio Track',
        startSec
      );
    } else {
      onSwapYouTubeUrl(track.id, id, meta?.title || undefined, meta?.authorName || undefined, startSec);
    }

    setUrlInput('');
    setErrorCode(null);
  };

  // Handle pasted playlist URL: imports all tracks from a YouTube playlist into the active chapter
  const submitPlaylistUrl = async () => {
    const listId = extractYouTubePlaylistId(urlInput);
    if (!listId) {
      setUrlError(
        'Paste a YouTube playlist URL (containing ?list=...) or playlist ID to import.'
      );
      return;
    }

    setPlaylistBusy(true);
    setUrlError('');
    try {
      const data = await importYouTubePlaylist(listId);
      if (data.tracks.length === 0) {
        setUrlError('No playable tracks were found in that playlist.');
        return;
      }
      onImportPlaylist(data.playlistTitle, data.tracks);
      setUrlInput('');
    } catch (err) {
      setUrlError(err instanceof Error ? err.message : 'Could not import playlist.');
    } finally {
      setPlaylistBusy(false);
    }
  };

  const hasVideo = Boolean(track?.youtubeId);
  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div className="flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-md)]">
      {/* Hidden audio-only playback engine (zero visible YouTube interface) */}
      <div
        ref={hostRef}
        aria-hidden="true"
        className="pointer-events-none fixed bottom-0 right-0 h-px w-px overflow-hidden opacity-[0.001]"
      />

      {/* Compact Music Player (designed to sit cleanly beside Soundtracks for This Chapter) */}
      <div className="p-4 sm:p-5">
        <div className="flex items-center gap-3 sm:gap-4">
          {/* Music Album Art */}
          <div className="relative h-[72px] w-[72px] sm:h-[88px] sm:w-[88px] shrink-0 overflow-hidden rounded-xl border border-[var(--border-strong)] bg-gradient-to-br from-[#2a2118] via-[#1a1511] to-[#0e0b09] shadow-md flex items-center justify-center">
            {albumArtUrl && !artImgError ? (
              <img
                src={albumArtUrl}
                alt={track ? `${track.title} album art` : 'Album artwork'}
                onError={() => setArtImgError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-[radial-gradient(circle_at_30%_25%,rgba(212,163,89,0.22),transparent_65%)] text-[var(--accent)]">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-strong)] bg-black/35 shadow-inner ${
                    isPlaying && hasVideo ? 'animate-spin' : ''
                  }`}
                  style={{ animationDuration: '6s' }}
                >
                  <Disc3 className="h-6 w-6" />
                </div>
              </div>
            )}
            {albumArtUrl && !artImgError && (
              <span
                className={`absolute bottom-1 right-1 flex h-6 w-6 items-center justify-center rounded-full border border-white/15 bg-black/65 text-[var(--accent)] backdrop-blur-xs ${
                  isPlaying && hasVideo ? 'animate-spin' : ''
                }`}
                style={{ animationDuration: '6s' }}
              >
                <Disc3 className="h-3 w-3" />
              </span>
            )}
          </div>

          {/* Track Meta */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--accent)]">
                    {isAutoResolving ? (
                      <>
                        <Loader2 className="h-3 w-3 animate-spin" />
                        Loading Best Match...
                      </>
                    ) : !track ? (
                      'Ready to Play'
                    ) : !hasVideo ? (
                      'Paste URL Below'
                    ) : isPlaying ? (
                      'Now Playing'
                    ) : (
                      'Selected Track'
                    )}
                  </span>
                  {isPlaying && hasVideo && (
                    <span className="inline-flex items-end gap-[2px] h-2.5">
                      <span className="w-[2px] bg-[var(--accent)] rounded-full eq-bar-1" />
                      <span className="w-[2px] bg-[var(--accent)] rounded-full eq-bar-2" />
                      <span className="w-[2px] bg-[var(--accent)] rounded-full eq-bar-3" />
                    </span>
                  )}
                </div>
                <h3 className="mt-0.5 line-clamp-2 font-serif-editorial text-xl font-medium leading-snug text-[var(--text-primary)]">
                  {track ? track.title : chapterTitle}
                </h3>
                <p className="mt-0.5 truncate text-xs text-[var(--text-secondary)]">
                  {track
                    ? track.artist
                    : 'Paste a song or playlist URL below.'}
                </p>
              </div>

              {track && hasVideo && (
                <a
                  href={getYouTubeWatchUrl(
                    track.youtubeId,
                    currentTime > 5 ? currentTime : track.startSeconds
                  )}
                  target="_blank"
                  rel="noreferrer"
                  title="Open source link"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[var(--text-muted)] transition hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Alternate upload fallback notice */}
        {fallbackNote && errorCode === null && (
          <div className="mt-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--accent-soft)]/50 px-3 py-1.5 text-[11px] text-[var(--accent)]">
            {fallbackNote}
          </div>
        )}

        {/* Playback error alert */}
        {hasVideo && track && errorCode !== null && (
          <div className="mt-3 flex flex-col gap-2 rounded-xl border border-[var(--rose)]/30 bg-[var(--rose-soft)] px-3 py-2.5 text-xs text-[var(--rose)]">
            <div className="flex items-start gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                {ERROR_MESSAGES[errorCode] ?? 'Could not stream this URL.'}
                {errorCode === 101 || errorCode === 150
                  ? ' On mobile LAN HTTP URLs, YouTube blocks some official label embeds — try opening via HTTPS or pick an alternate upload in Recommendation.'
                  : ' Paste another link below to replace it.'}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              <a
                href={getYouTubeWatchUrl(lastLoadedVideoRef.current || track.youtubeId, currentTime)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-full border border-[var(--rose)]/40 bg-black/20 px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)]"
              >
                <ExternalLink className="h-3 w-3" />
                Open Source
              </a>
            </div>
          </div>
        )}

        {/* Seek Bar */}
        <div className="mt-4">
          <div className="relative flex h-4 items-center">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--border-subtle)]">
              <div
                className="h-full rounded-full bg-[var(--accent)] transition-[width] duration-150"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <input
              type="range"
              className="folio-range absolute inset-0 h-full w-full"
              min={0}
              max={duration || 100}
              step={1}
              value={Math.min(currentTime, duration || 100)}
              disabled={!hasVideo || !isReady}
              aria-label="Seek position"
              onMouseDown={() => setIsSeeking(true)}
              onTouchStart={() => setIsSeeking(true)}
              onChange={(e) => setCurrentTime(Number(e.target.value))}
              onMouseUp={(e) => {
                setIsSeeking(false);
                seekTo(Number((e.target as HTMLInputElement).value));
              }}
              onTouchEnd={(e) => {
                setIsSeeking(false);
                seekTo(Number((e.target as HTMLInputElement).value));
              }}
            />
          </div>
          <div className="mt-0.5 flex items-center justify-between font-mono-tech text-[11px] text-[var(--text-muted)]">
            <span>{formatSeconds(currentTime)}</span>
            <span>{duration > 0 ? formatSeconds(duration) : '--:--'}</span>
          </div>
        </div>

        {/* Transport Controls */}
        <div className="mt-2.5 flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2.5">
          <div className="flex items-center justify-center sm:justify-start gap-1.5 sm:gap-1">
            <button
              onClick={onShuffleToggle}
              title="Shuffle chapter tracks"
              className={`flex h-8 w-8 items-center justify-center rounded-full transition cursor-pointer ${
                shuffle
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]'
              }`}
            >
              <Shuffle className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={onPrev}
              disabled={!hasPrev}
              title="Previous track ([)"
              className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-primary)] transition hover:bg-[var(--bg-surface-hover)] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
            >
              <SkipBack className="h-4 w-4" />
            </button>
            <button
              onClick={togglePlayPause}
              disabled={!hasVideo || errorCode !== null}
              title="Play / Pause (Space)"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-ink)] shadow-sm transition hover:bg-[var(--accent-hover)] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
            >
              {isPlaying ? (
                <Pause className="h-5 w-5 fill-current" />
              ) : (
                <Play className="h-5 w-5 fill-current ml-0.5" />
              )}
            </button>
            <button
              onClick={onNext}
              disabled={!hasNext}
              title="Next track (])"
              className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-primary)] transition hover:bg-[var(--bg-surface-hover)] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
            >
              <SkipForward className="h-4 w-4" />
            </button>
            <button
              onClick={onRepeatCycle}
              title={`Repeat: ${repeatMode}`}
              className={`flex h-8 w-8 items-center justify-center rounded-full transition cursor-pointer ${
                repeatMode !== 'off'
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]'
              }`}
            >
              {repeatMode === 'track' ? (
                <Repeat1 className="h-3.5 w-3.5" />
              ) : (
                <Repeat className="h-3.5 w-3.5" />
              )}
            </button>
          </div>

          {/* Volume */}
          <div className="flex items-center justify-center sm:justify-end gap-2">
            <button
              onClick={toggleMute}
              title="Mute / Unmute (M)"
              className="flex h-8 w-8 sm:h-7 sm:w-7 items-center justify-center rounded-full text-[var(--text-secondary)] transition hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="h-3.5 w-3.5" />
              ) : (
                <Volume2 className="h-3.5 w-3.5" />
              )}
            </button>
            <div className="relative flex flex-1 max-w-[180px] sm:flex-none sm:w-20 items-center">
              <div className="h-1 w-full overflow-hidden rounded-full bg-[var(--border-subtle)]">
                <div
                  className="h-full rounded-full bg-[var(--accent)]"
                  style={{ width: `${isMuted ? 0 : volume}%` }}
                />
              </div>
              <input
                type="range"
                className="folio-range absolute inset-0 h-full w-full"
                min={0}
                max={100}
                value={isMuted ? 0 : volume}
                aria-label="Volume"
                onChange={(e) => onVolumeChange(Number(e.target.value))}
              />
            </div>
          </div>
        </div>

        {/* Clickable Timestamp Scene Cues */}
        {track && track.cues.length > 0 && (
          <div className="mt-4 border-t border-[var(--border-hairline)] pt-3">
            <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--text-muted)]">
              <Clock className="h-3 w-3" />
              Scene Cues
            </div>
            <div className="flex flex-wrap gap-1.5">
              {track.cues.map((cue) => (
                <button
                  key={cue.id}
                  onClick={() => seekTo(cue.seconds)}
                  disabled={!hasVideo}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-2.5 py-1 text-[11px] text-[var(--text-secondary)] transition hover:border-[var(--accent)] hover:text-[var(--text-primary)] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
                >
                  <span className="font-mono-tech text-[10px] text-[var(--accent)] shrink-0">
                    {formatSeconds(cue.seconds)}
                  </span>
                  <span className="truncate max-w-[200px] sm:max-w-[230px]">{cue.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Dedicated Paste URL / Add Playlist Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void submitPastedUrl(track ? 'link-or-add' : 'add-new');
        }}
        className="border-t border-[var(--border-subtle)] bg-[var(--bg-input)]/80 px-4 py-3.5"
      >
        <div className="relative">
          <Link2 className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--accent)]" />
          <input
            type="text"
            value={urlInput}
            onChange={(e) => {
              setUrlInput(e.target.value);
              setUrlError('');
            }}
            placeholder={
              track && !hasVideo
                ? `Paste URL for "${track.title}" or a playlist URL...`
                : 'Paste song URL or playlist URL...'
            }
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2 pl-9 pr-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none transition focus:border-[var(--accent)]"
          />
        </div>

        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <button
            type="submit"
            disabled={urlBusy || playlistBusy || !urlInput.trim()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-ink)] transition hover:bg-[var(--accent-hover)] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
          >
            {urlBusy ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Play className="h-3 w-3 fill-current" />
            )}
            {track && !hasVideo ? 'Link URL' : track ? 'Load URL' : 'Add URL'}
          </button>

          {track && (
            <button
              type="button"
              disabled={urlBusy || playlistBusy || !urlInput.trim()}
              onClick={() => void submitPastedUrl('add-new')}
              title="Save as a new track in this chapter"
              className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition hover:bg-[var(--bg-surface-hover)] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Song
            </button>
          )}

          <button
            type="button"
            disabled={urlBusy || playlistBusy || !urlInput.trim()}
            onClick={() => void submitPlaylistUrl()}
            title="Import all tracks from a pasted YouTube playlist URL (?list=...)"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition hover:bg-[var(--bg-surface-hover)] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
          >
            {playlistBusy ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <ListMusic className="h-3.5 w-3.5 text-[var(--accent)]" />
            )}
            Add Playlist
          </button>
        </div>
        {urlError && <p className="mt-1.5 text-xs text-[var(--rose)]">{urlError}</p>}
      </form>
    </div>
  );
}
