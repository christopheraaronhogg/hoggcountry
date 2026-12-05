export interface RecordingDatedVideo {
  readonly id: string;
  readonly published: string;
  readonly recorded?: string;
}

type FetchLike = (input: string, init?: { signal?: AbortSignal }) => Promise<{ ok: boolean; json(): Promise<unknown> }>;

const RECORDING_CACHE_TTL_MS = 30 * 60 * 1000;
const FAILURE_BACKOFF_MS = 5 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 5000;
let failedAtMs: number | null = null;
const VIDEOS_PER_REQUEST = 50;
const recordingCache = new Map<string, { recorded: string; ts: number }>();

export function videoSortStamp(video: { readonly published?: string; readonly recorded?: string }): string {
  return String(video.recorded || video.published || '');
}

export function sortByRecordedThenPublished<T extends { readonly published?: string; readonly recorded?: string }>(
  videos: readonly T[]
): T[] {
  return [...videos].sort((a, b) => videoSortStamp(b).localeCompare(videoSortStamp(a)));
}

export function normalizeRecordingDate(value: unknown): string {
  if (typeof value !== 'string' || !value.trim()) return '';
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? new Date(parsed).toISOString() : '';
}

export function parseRecordingDates(payload: unknown): Map<string, string> {
  const dates = new Map<string, string>();
  const items = (payload as { items?: unknown })?.items;
  if (!Array.isArray(items)) return dates;

  for (const item of items) {
    const record = item as { id?: unknown; recordingDetails?: { recordingDate?: unknown } };
    if (typeof record?.id !== 'string') continue;
    dates.set(record.id, normalizeRecordingDate(record.recordingDetails?.recordingDate));
  }

  return dates;
}

export function clearRecordingDateCache(): void {
  recordingCache.clear();
  failedAtMs = null;
}

export async function attachRecordingDates<T extends RecordingDatedVideo>(
  videos: readonly T[],
  apiKey: string | undefined,
  fetcher: FetchLike = fetch as unknown as FetchLike,
  nowMs = Date.now()
): Promise<T[]> {
  const key = apiKey?.trim();
  if (!key || videos.length === 0) return [...videos];
  const backingOff = failedAtMs !== null && nowMs - failedAtMs < FAILURE_BACKOFF_MS;

  const missing = [
    ...new Set(
      videos
        .map((video) => video.id)
        .filter((id) => {
          const cached = recordingCache.get(id);
          return !cached || nowMs - cached.ts >= RECORDING_CACHE_TTL_MS;
        })
    )
  ];

  for (let index = 0; !backingOff && index < missing.length; index += VIDEOS_PER_REQUEST) {
    const batch = missing.slice(index, index + VIDEOS_PER_REQUEST);
    const url = new URL('https://www.googleapis.com/youtube/v3/videos');
    url.searchParams.set('part', 'recordingDetails');
    url.searchParams.set('id', batch.join(','));
    url.searchParams.set('key', key);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      const response = await fetcher(url.toString(), { signal: controller.signal });
      if (!response.ok) {
        failedAtMs = nowMs;
        break;
      }
      const dates = parseRecordingDates(await response.json());
      failedAtMs = null;
      for (const id of batch) {
        recordingCache.set(id, { recorded: dates.get(id) ?? '', ts: nowMs });
      }
    } catch {
      failedAtMs = nowMs;
      break;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  return videos.map((video) => {
    const recorded = recordingCache.get(video.id)?.recorded;
    return recorded ? { ...video, recorded } : video;
  });
}
