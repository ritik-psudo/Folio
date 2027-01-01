import {
  Play,
  Heart,
  Pencil,
  Trash2,
  ArrowUp,
  ArrowDown,
  Music2,
  Clock,
  Link2,
} from 'lucide-react';
import type { Track } from '../types';
import { formatSeconds } from '../utils/youtube';

interface TrackListProps {
  tracks: Track[];
  activeTrackId: string | null;
  isPlaying: boolean;
  onSelectTrack: (trackId: string, autoPlay: boolean) => void;
  onToggleFavorite: (trackId: string) => void;
  onEditTrack: (track: Track) => void;
  onDeleteTrack: (trackId: string) => void;
  onMoveTrack: (trackId: string, direction: 'up' | 'down') => void;
}

export function TrackList({
  tracks,
  activeTrackId,
  isPlaying,
  onSelectTrack,
  onToggleFavorite,
  onEditTrack,
  onDeleteTrack,
  onMoveTrack,
}: TrackListProps) {
  if (tracks.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-surface)]/60 px-6 py-10 text-center">
        <Music2 className="mx-auto mb-2.5 h-6 w-6 text-[var(--text-muted)]" />
        <p className="text-sm font-medium text-[var(--text-secondary)]">
          No songs saved for this chapter yet.
        </p>
        <p className="mt-1 text-xs text-[var(--text-muted)]">
          Paste a URL in the player above or click &ldquo;Add Song&rdquo; to build this
          chapter&rsquo;s soundtrack.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {tracks.map((track, idx) => {
        const isActive = track.id === activeTrackId;
        const hasVideo = Boolean(track.youtubeId);

        return (
          <div
            key={track.id}
            className={`group flex items-start gap-3.5 rounded-xl border px-4 py-3.5 transition ${
              isActive
                ? 'border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] shadow-[var(--shadow-sm)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)]/70'
            }`}
          >
            {/* Clean audio play button */}
            <button
              onClick={() => onSelectTrack(track.id, true)}
              className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition cursor-pointer ${
                isActive && hasVideo
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)]'
              }`}
              title={hasVideo ? `Play ${track.title}` : `Select ${track.title} to paste URL`}
            >
              {isActive && isPlaying && hasVideo ? (
                <span className="inline-flex items-end gap-[2px] h-3.5">
                  <span className="w-[2.5px] bg-current rounded-full eq-bar-1" />
                  <span className="w-[2.5px] bg-current rounded-full eq-bar-2" />
                  <span className="w-[2.5px] bg-current rounded-full eq-bar-3" />
                </span>
              ) : hasVideo ? (
                <Play className="h-4 w-4 fill-current ml-0.5" />
              ) : (
                <Link2 className="h-4 w-4" />
              )}
            </button>

            {/* Details */}
            <div className="flex-1 min-w-0">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1.5 sm:gap-2 min-w-0">
                <div className="flex-1 min-w-0">
                  <button
                    onClick={() => onSelectTrack(track.id, true)}
                    className="block w-full min-w-0 text-left cursor-pointer"
                  >
                    <h4
                      className={`truncate font-serif-editorial text-[16px] sm:text-[17px] font-medium leading-snug ${
                        isActive ? 'text-[var(--accent)]' : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {track.title}
                    </h4>
                  </button>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--text-secondary)]">
                    <span className="truncate max-w-full">{track.artist}</span>
                    {!hasVideo && (
                      <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-medium text-[var(--accent)]">
                        Needs URL
                      </span>
                    )}
                    {track.startSeconds && track.startSeconds > 0 && (
                      <span className="inline-flex items-center gap-1 font-mono-tech text-[11px] text-[var(--text-muted)]">
                        <Clock className="h-3 w-3" />
                        starts {formatSeconds(track.startSeconds)}
                      </span>
                    )}
                    {track.cues.length > 0 && (
                      <span className="font-mono-tech text-[11px] text-[var(--text-muted)]">
                        · {track.cues.length} {track.cues.length === 1 ? 'cue' : 'cues'}
                      </span>
                    )}
                  </div>
                </div>

                {/* Actions (bigger touch targets on mobile) */}
                <div className="flex items-center gap-1 sm:gap-0.5 shrink-0 -ml-1.5 sm:ml-0">
                  <button
                    onClick={() => onToggleFavorite(track.id)}
                    title={track.isFavorite ? 'Remove favorite' : 'Favorite this fit'}
                    className={`flex h-8 w-8 sm:h-7 sm:w-7 items-center justify-center rounded-lg transition cursor-pointer ${
                      track.isFavorite
                        ? 'text-[var(--accent)]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]'
                    }`}
                  >
                    <Heart className={`h-3.5 w-3.5 ${track.isFavorite ? 'fill-current' : ''}`} />
                  </button>
                  <button
                    onClick={() => onMoveTrack(track.id, 'up')}
                    disabled={idx === 0}
                    title="Move up"
                    className="hidden sm:flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-muted)] transition hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] disabled:opacity-25 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => onMoveTrack(track.id, 'down')}
                    disabled={idx === tracks.length - 1}
                    title="Move down"
                    className="hidden sm:flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-muted)] transition hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] disabled:opacity-25 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => onEditTrack(track)}
                    title="Edit track details"
                    className="flex h-8 w-8 sm:h-7 sm:w-7 items-center justify-center rounded-lg text-[var(--text-muted)] transition hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => onDeleteTrack(track.id)}
                    title="Remove track"
                    className="flex h-8 w-8 sm:h-7 sm:w-7 items-center justify-center rounded-lg text-[var(--text-muted)] transition hover:bg-[var(--rose-soft)] hover:text-[var(--rose)] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {track.fitNote && (
                <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                  {track.fitNote}
                </p>
              )}

              {track.moods.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {track.moods.map((mood) => (
                    <span
                      key={mood}
                      className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/60 px-2 py-0.5 text-[11px] text-[var(--text-muted)]"
                    >
                      {mood}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
