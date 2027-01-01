import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import {
  Sparkles,
  Loader2,
  RefreshCw,
  Plus,
  Play,
  AlertCircle,
  KeyRound,
  Check,
  Wand2,
  Clock,
  MapPin,
  Gauge,
  Radio,
} from 'lucide-react';
import type { Book, Chapter, ChannelAlternate } from '../types';
import { CURATED_CHAPTER_SCORES } from '../data/curatedScores';
import {
  buildChapterOstQuery,
  checkServerGeminiConfigured,
  fetchGeminiRecommendations,
  rankYouTubeResultsForChapter,
  searchMusicLocal,
  type RankedYouTubeResult,
  type RecommendationPlanResponse,
} from '../utils/youtube';

// In-memory cache keyed by chapter + mode so switching chapters stays instant
const planCache = new Map<string, RecommendationPlanResponse>();

interface SuggestedTracksProps {
  book: Book;
  chapter: Chapter;
  geminiApiKey: string;
  existingVideoIds: Set<string>;
  onAddSuggestion: (result: RankedYouTubeResult) => void;
  onSaveGeminiKey: (key: string) => void;
}

const BEAT_STYLES: Record<string, string> = {
  Opening: 'border-[var(--border-strong)] bg-[var(--accent-soft)]/50 text-[var(--accent)]',
  'Turning Point': 'border-[var(--sage)]/35 bg-[var(--sage-soft)] text-[var(--sage)]',
  Ending: 'border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] text-[var(--text-primary)]',
};

function getTierBadgeLabel(tier: number): string {
  if (tier === 1) return 'Official Channel';
  if (tier === 2) return 'Artist - Topic';
  if (tier === 3) return 'WaterTower Music';
  return 'Official Alternate';
}

export function SuggestedTracks({
  book,
  chapter,
  geminiApiKey,
  existingVideoIds,
  onAddSuggestion,
  onSaveGeminiKey,
}: SuggestedTracksProps) {
  const [serverHasGemini, setServerHasGemini] = useState(false);
  const [showKeyBox, setShowKeyBox] = useState(false);
  const [keyDraft, setKeyDraft] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const lastAutoFetchedKeyRef = useRef<string>('');

  const aiEnabled = Boolean(geminiApiKey.trim()) || serverHasGemini;
  const cacheKey = `${chapter.id}::${aiEnabled ? 'gemini' : 'default'}`;

  const [plan, setPlan] = useState<RecommendationPlanResponse | null>(
    () => planCache.get(cacheKey) ?? null
  );

  // Collect alternate priority-channel uploads from this chapter's preloaded tracks (shown at VERY TOP!)
  const priorityAlternates = useMemo(() => {
    const out: Array<ChannelAlternate & { trackTitle: string; trackArtist: string }> = [];
    const seen = new Set<string>();
    for (const track of chapter.tracks) {
      if (!track.alternateChannels) continue;
      for (const alt of track.alternateChannels) {
        if (!alt?.videoId || seen.has(alt.videoId)) continue;
        seen.add(alt.videoId);
        out.push({
          ...alt,
          trackTitle: track.title,
          trackArtist: track.artist,
        });
      }
    }
    // Strict priority order: Tier 1 > Tier 2 > Tier 3 > Tier 4
    out.sort((a, b) => a.tier - b.tier);
    return out;
  }, [chapter.tracks]);

  useEffect(() => {
    void checkServerGeminiConfigured().then((ok) => setServerHasGemini(ok));
  }, []);

  const resolveCuratedPlan = useCallback(async (chapterId: string): Promise<RecommendationPlanResponse | null> => {
    const curated = CURATED_CHAPTER_SCORES[chapterId];
    if (!curated) return null;

    const resolved = await Promise.all(
      curated.tracks.map(async (spec) => {
        const query = `${spec.title} ${spec.composer} ${spec.album}`
          .replace(/\(OST\)|\(Original Score\)/gi, 'soundtrack')
          .trim();
        try {
          const hits = await searchMusicLocal(query, 6);
          const ranked = rankYouTubeResultsForChapter(hits, {
            bookTitle: book.title,
            query: `${spec.title} ${spec.composer}`,
            preferredArtist: spec.composer,
          });
          const best = ranked[0];
          if (!best?.videoId) return null;
          return {
            ...best,
            order: spec.order,
            beat: spec.beat,
            title: spec.title,
            channelTitle: spec.composer,
            album: spec.album,
            reason: spec.reason,
            instrumental: spec.instrumental,
            isOfficialOst: spec.isOfficialOst,
            badge: spec.isOfficialOst ? ('Official OST' as const) : ('Closest Match' as const),
            source: 'curated' as const,
          };
        } catch {
          return null;
        }
      })
    );

    const tracks = resolved.filter((t): t is NonNullable<typeof t> => t !== null);
    return {
      beats: curated.beats,
      recommendations: tracks,
      source: 'curated',
    };
  }, [book.title]);

  const fetchRecommendations = useCallback(
    async (force = false, overrideKey?: string) => {
      const effectiveKey = (overrideKey ?? geminiApiKey).trim();
      const useGemini = Boolean(effectiveKey) || serverHasGemini;
      const targetCacheKey = `${chapter.id}::${useGemini ? 'gemini' : 'default'}`;

      if (!force && planCache.has(targetCacheKey)) {
        setPlan(planCache.get(targetCacheKey) ?? null);
        setError('');
        return;
      }

      setLoading(true);
      setError('');
      try {
        if (useGemini) {
          const aiPlan = await fetchGeminiRecommendations({
            bookTitle: book.title,
            author: book.author,
            chapterNumber: chapter.number,
            chapterTitle: chapter.title,
            chapterSummary: chapter.summary,
            moods: chapter.moods,
            apiKey: effectiveKey || undefined,
          });
          planCache.set(targetCacheKey, aiPlan);
          setPlan(aiPlan);
          if (aiPlan.recommendations.length === 0) {
            setError('Gemini returned no playable soundtrack matches.');
          }
          return;
        }

        const curatedPlan = await resolveCuratedPlan(chapter.id);
        if (curatedPlan && curatedPlan.recommendations.length > 0) {
          planCache.set(targetCacheKey, curatedPlan);
          setPlan(curatedPlan);
          return;
        }

        const moodHint = chapter.moods.slice(0, 2).join(' ');
        const primaryTrack = chapter.tracks[0];
        const query = primaryTrack
          ? `${primaryTrack.title} ${primaryTrack.artist} ${book.title} official soundtrack`
          : moodHint
            ? `${book.title} ${moodHint} instrumental official soundtrack`
            : buildChapterOstQuery(book.title, chapter.title);
        const raw = await searchMusicLocal(query, 12);
        const ranked = rankYouTubeResultsForChapter(raw, {
          bookTitle: book.title,
          chapterTitle: chapter.title,
          query: primaryTrack
            ? `${primaryTrack.title} ${primaryTrack.artist}`
            : `${book.title} ${chapter.title} ${moodHint}`,
          preferredArtist: primaryTrack?.artist,
        })
          .filter((item) => !existingVideoIds.has(item.videoId))
          .slice(0, 6)
          .map((item, idx) => ({
            ...item,
            order: idx + 1,
            beat: idx < 2 ? 'Opening' : idx < 4 ? 'Turning Point' : 'Ending',
            source: 'local' as const,
          }));

        const localPlan: RecommendationPlanResponse = {
          beats: [],
          recommendations: ranked,
          source: 'local',
        };
        planCache.set(targetCacheKey, localPlan);
        setPlan(localPlan);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Could not fetch recommendations.');
      } finally {
        setLoading(false);
      }
    },
    [
      book.title,
      book.author,
      chapter.id,
      chapter.number,
      chapter.title,
      chapter.summary,
      chapter.moods,
      chapter.tracks,
      existingVideoIds,
      geminiApiKey,
      serverHasGemini,
      resolveCuratedPlan,
    ]
  );

  useEffect(() => {
    setError('');
    if (planCache.has(cacheKey)) {
      setPlan(planCache.get(cacheKey) ?? null);
      return;
    }
    setPlan(null);
    if (lastAutoFetchedKeyRef.current !== cacheKey) {
      lastAutoFetchedKeyRef.current = cacheKey;
      void fetchRecommendations(false);
    }
  }, [cacheKey, fetchRecommendations]);

  const handleSaveInlineKey = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = keyDraft.trim();
    if (!trimmed) return;
    onSaveGeminiKey(trimmed);
    setKeyDraft('');
    setShowKeyBox(false);
    void fetchRecommendations(true, trimmed);
  };

  const beats = plan?.beats ?? [];
  const altVideoIds = new Set(priorityAlternates.map((a) => a.videoId));
  const results = (plan?.recommendations ?? []).filter((r) => !altVideoIds.has(r.videoId));

  return (
    <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <Sparkles className="h-4 w-4 text-[var(--accent)] shrink-0" />
          <h2 className="font-serif-editorial text-xl font-medium text-[var(--text-primary)] truncate">
            Recommendation
          </h2>
          {plan?.source === 'gemini' || aiEnabled ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-soft)] border border-[var(--border-strong)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--accent)]">
              <Wand2 className="h-2.5 w-2.5" />
              Gemini AI · Scored in Order
            </span>
          ) : plan?.source === 'curated' ? (
            <span className="inline-flex items-center rounded-full border border-[var(--border-strong)] bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--accent)]">
              Curated Score · Reading Order
            </span>
          ) : (
            <span className="hidden sm:inline-flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-input)] px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
              Priority Channels First
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {!aiEnabled && (
            <button
              onClick={() => setShowKeyBox((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--accent-soft)] px-3 py-1 text-xs font-medium text-[var(--accent)] transition hover:bg-[var(--accent)]/25 cursor-pointer"
            >
              <Wand2 className="h-3 w-3" />
              Use Gemini AI
            </button>
          )}
          <button
            onClick={() => void fetchRecommendations(true)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] disabled:opacity-50 cursor-pointer"
          >
            {loading ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <RefreshCw className="h-3 w-3" />
            )}
            Refresh
          </button>
        </div>
      </div>

      {/* Optional inline Gemini API Key input */}
      {showKeyBox && !aiEnabled && (
        <form
          onSubmit={handleSaveInlineKey}
          className="mt-3 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-input)] p-3.5"
        >
          <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-primary)]">
            <KeyRound className="h-3.5 w-3.5 text-[var(--accent)]" />
            Connect Gemini AI to score any Harry Potter chapter by emotional beats
          </div>
          <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
            Paste your free Gemini API key from Google AI Studio (or set{' '}
            <code className="rounded bg-[var(--bg-surface)] px-1 font-mono-tech">GEMINI_API_KEY</code>{' '}
            in <code className="rounded bg-[var(--bg-surface)] px-1 font-mono-tech">.env.local</code>).
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            <input
              type="password"
              value={keyDraft}
              onChange={(e) => setKeyDraft(e.target.value)}
              placeholder="AIzaSy..."
              className="flex-1 min-w-[200px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 font-mono-tech text-xs text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
              autoFocus
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-ink)] cursor-pointer"
            >
              <Check className="h-3.5 w-3.5" />
              Save &amp; Score Chapter
            </button>
          </div>
        </form>
      )}

      {/* PRIORITY ALTERNATE CHANNELS — always pinned at the VERY TOP per user spec */}
      {priorityAlternates.length > 0 && (
        <div className="mt-4">
          <div className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
            <Radio className="h-3 w-3" />
            Alternate Priority Channels for This Chapter
          </div>
          <div className="space-y-1.5">
            {priorityAlternates.map((alt) => {
              const alreadyAdded = existingVideoIds.has(alt.videoId);
              return (
                <div
                  key={alt.videoId}
                  className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3 rounded-xl border border-[var(--border-strong)] bg-[var(--accent-soft)]/45 px-3 py-2.5 transition hover:border-[var(--accent)]"
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--accent)] font-mono-tech text-[10px] font-semibold">
                      T{alt.tier}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="line-clamp-2 sm:truncate font-serif-editorial text-[15px] font-medium text-[var(--text-primary)] leading-snug">
                          {alt.videoTitle}
                        </span>
                        <span
                          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                            alt.tier <= 2
                              ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                              : alt.tier === 3
                                ? 'bg-[var(--sage-soft)] text-[var(--sage)]'
                                : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                          }`}
                        >
                          {getTierBadgeLabel(alt.tier)}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--text-secondary)]">
                        <span className="truncate max-w-full">{alt.channelTitle}</span>
                        {alt.duration && (
                          <span className="font-mono-tech text-[11px] text-[var(--text-muted)] shrink-0">
                            · {alt.duration}
                          </span>
                        )}
                        <span className="hidden sm:inline truncate text-[11px] text-[var(--text-muted)]">
                          · alt for {alt.trackTitle}
                        </span>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() =>
                      onAddSuggestion({
                        videoId: alt.videoId,
                        title: alt.videoTitle,
                        channelTitle: alt.channelTitle,
                        thumbnailUrl: `https://i.ytimg.com/vi/${alt.videoId}/hqdefault.jpg`,
                        duration: alt.duration,
                        matchScore: 100 - alt.tier * 5,
                        isOfficialOst: alt.tier <= 3,
                        badge: alt.tier <= 3 ? 'Official OST' : 'Closest Match',
                        source: 'curated',
                      })
                    }
                    className={`self-end sm:self-center inline-flex shrink-0 items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                      alreadyAdded
                        ? 'border border-[var(--sage)]/40 bg-[var(--sage-soft)] text-[var(--sage)]'
                        : 'bg-[var(--accent)] text-[var(--accent-ink)] hover:bg-[var(--accent-hover)] font-semibold'
                    }`}
                  >
                    {alreadyAdded ? (
                      <>
                        <Play className="h-3 w-3 fill-current" />
                        Play
                      </>
                    ) : (
                      <>
                        <Plus className="h-3.5 w-3.5" />
                        Add
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 3-Beat Emotional Arc Breakdown */}
      {beats.length > 0 && (
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-2.5">
          {beats.map((beat) => (
            <div
              key={beat.stage}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)]/75 p-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                <span
                  className={`inline-flex shrink-0 whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                    BEAT_STYLES[beat.stage] ?? BEAT_STYLES.Ending
                  }`}
                >
                  {beat.stage}
                </span>
                <span className="truncate text-[11px] font-medium text-[var(--text-secondary)]">
                  {beat.mood}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[var(--text-primary)]/90">
                {beat.description}
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-[var(--text-muted)]">
                <span className="inline-flex items-center gap-1">
                  <Gauge className="h-2.5 w-2.5 text-[var(--accent)]" />
                  {beat.energy} · {beat.tension}
                </span>
                <span className="inline-flex items-center gap-1 truncate max-w-full">
                  <MapPin className="h-2.5 w-2.5 shrink-0" />
                  <span className="truncate">{beat.setting}</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-2.5 w-2.5" />
                  {beat.timeOfDay}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {error ? (
        <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-[var(--rose)]/30 bg-[var(--rose-soft)] px-3.5 py-2.5 text-xs text-[var(--rose)]">
          <div className="flex items-center gap-2 min-w-0">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span className="truncate">{error}</span>
          </div>
          <button
            onClick={() => void fetchRecommendations(true)}
            className="shrink-0 underline font-medium cursor-pointer"
          >
            Retry
          </button>
        </div>
      ) : loading && results.length === 0 ? (
        <div className="mt-3 flex items-center gap-2.5 rounded-xl bg-[var(--bg-input)] px-4 py-4 text-xs text-[var(--text-secondary)]">
          <Loader2 className="h-4 w-4 animate-spin text-[var(--accent)]" />
          {aiEnabled
            ? `Breaking "${chapter.title}" into emotional beats & scoring 8 tracks in reading order...`
            : `Finding more matching cues for "${chapter.title}"...`}
        </div>
      ) : results.length > 0 ? (
        <div className="mt-4 space-y-2">
          {results.map((item, idx) => {
            const alreadyAdded = existingVideoIds.has(item.videoId);
            const orderNum = item.order ?? idx + 1;
            return (
              <div
                key={`${item.videoId}-${orderNum}`}
                className="flex flex-col sm:flex-row sm:items-start gap-2.5 sm:gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-input)]/65 p-3 transition hover:border-[var(--border-strong)]"
              >
                <div className="flex items-start gap-2.5 min-w-0 flex-1">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] font-mono-tech text-xs font-medium text-[var(--accent)]">
                    {String(orderNum).padStart(2, '0')}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="line-clamp-2 sm:truncate font-serif-editorial text-[16px] font-medium text-[var(--text-primary)] leading-snug">
                        {item.title}
                      </span>
                      {item.beat && (
                        <span
                          className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium ${
                            BEAT_STYLES[item.beat] ?? BEAT_STYLES.Ending
                          }`}
                        >
                          {item.beat}
                        </span>
                      )}
                      {item.badge && (
                        <span
                          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                            item.badge === 'Official OST'
                              ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                              : 'bg-[var(--sage-soft)] text-[var(--sage)]'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                      {item.instrumental && (
                        <span className="shrink-0 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/60 px-2 py-0.5 text-[10px] text-[var(--text-muted)]">
                          Instrumental
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--text-secondary)]">
                      <span className="truncate max-w-full">{item.channelTitle}</span>
                      {item.album && (
                        <span className="truncate max-w-full text-[11px] text-[var(--text-muted)]">
                          · {item.album}
                        </span>
                      )}
                      {item.duration && (
                        <span className="font-mono-tech text-[11px] text-[var(--text-muted)] shrink-0">
                          · {item.duration}
                        </span>
                      )}
                    </div>
                    {item.reason && (
                      <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {item.reason}
                      </p>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => onAddSuggestion(item)}
                  className={`self-end sm:self-start mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                    alreadyAdded
                      ? 'border border-[var(--sage)]/40 bg-[var(--sage-soft)] text-[var(--sage)]'
                      : 'border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]'
                  }`}
                >
                  {alreadyAdded ? (
                    <>
                      <Play className="h-3 w-3 fill-current" />
                      Play
                    </>
                  ) : (
                    <>
                      <Plus className="h-3.5 w-3.5" />
                      Add
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      ) : null}
    </section>
  );
}
