// Loading with a saved copy: the small rules behind the content reload (src/content.tsx), BaniDB's saved banis and
// Hukamnama (src/api/banidb.ts) and the Kirtan library's saved first page (src/kirtanlibrary/hooks.ts).
// No app imports, so node can test them (src/offline/load.test.mjs). docs/OFFLINE-AUDIT.md explains each choice.

// The admin content: asked at start, every five minutes while the app is open, and when it comes back to the front
// after five minutes or more away. A failed ask is tried again after 3, 10 and 30 seconds (a restarting backend).
export const CONTENT_TIMEOUT_MS = 8_000;
export const CONTENT_REFRESH_MS = 5 * 60 * 1000;
export const CONTENT_RETRY_MS = [3_000, 10_000, 30_000];

// The wait before the next try after `failed` failures in a row, or null when the five-minute reload takes over.
export function retryDelay(failed: number): number | null {
  return Number.isInteger(failed) && failed >= 0 && failed < CONTENT_RETRY_MS.length ? CONTENT_RETRY_MS[failed] : null;
}

// Back in the front: ask again when the last ask (answered or not) is at least five minutes old. Phones pause timers in
// the background, so without this a phone left overnight would show yesterday's content until the next tick.
export function dueForRefresh(lastAskAt: number, now: number, everyMs = CONTENT_REFRESH_MS): boolean {
  return !Number.isFinite(lastAskAt) || now - lastAskAt >= everyMs;
}

type FetchFn = (url: string, init: { signal: AbortSignal }) => Promise<{ ok: boolean; status: number; json: () => Promise<unknown> }>;

// One GET for JSON where a single time limit covers both the answer and its body. A limit that is cleared once the
// headers arrive lets a stalled body hang for ever: the content provider then never finished its first load, and the
// splash screen stayed up. A time out is an error with name 'AbortError' (as fetch's own).
export async function fetchJsonWithin(url: string, opts: { timeoutMs: number; fetchFn?: FetchFn }): Promise<unknown> {
  const fetchFn: FetchFn = opts.fetchFn ?? (fetch as unknown as FetchFn);
  const ctl = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      ctl.abort();
      reject(Object.assign(new Error('timed out'), { name: 'AbortError' }));
    }, opts.timeoutMs);
  });
  try {
    return await Promise.race([
      (async () => {
        const r = await fetchFn(url, { signal: ctl.signal });
        if (!r.ok) throw Object.assign(new Error(String(r.status)), { status: r.status });
        return await r.json();
      })(),
      late,
    ]);
  } finally {
    clearTimeout(timer);
  }
}

// Answers taken in the order they were asked: a slow older answer that lands after a newer one is dropped, so the
// content never goes back to an older copy.
export function newestOnly() {
  let asked = 0;
  return { ask: () => ++asked, isLatest: (n: number) => n === asked };
}

// How long a reader waits for the network before showing the copy saved on the phone (when there is one).
export const SAVED_GRACE_MS = 3_000;

// Network first, but never kept waiting: when a saved copy exists and the network has not answered within `graceMs`
// (a slow or captive network that would otherwise take three tries of 10 s), the saved copy is returned at once. The
// network ask carries on, and `network` itself saves its answer, so the next open has the fresh copy. A failed network
// returns the saved copy at once. With no saved copy the network's own answer or error is returned, however long.
export async function networkOrSaved<T>(
  network: () => Promise<T>,
  saved: () => Promise<T | null | undefined>,
  opts: { graceMs?: number } = {},
): Promise<{ value: T; fromSaved: boolean }> {
  const net = network().then((v) => ({ ok: true as const, v }), (e: unknown) => ({ ok: false as const, e }));
  let timer: ReturnType<typeof setTimeout> | undefined;
  const grace = new Promise<null>((r) => { timer = setTimeout(() => r(null), opts.graceMs ?? SAVED_GRACE_MS); });
  const first = await Promise.race([net, grace]);
  clearTimeout(timer);
  if (first && first.ok) return { value: first.v, fromSaved: false };
  const s = await saved().catch(() => null);
  if (s != null) return { value: s, fromSaved: true };
  const r = first ?? (await net);
  if (r.ok) return { value: r.v, fromSaved: false };
  throw r.e;
}

// Why a list's ask failed: no connection or a time out ('offline'), or the server's own refusal or a bad answer ('error').
export type Failure = 'offline' | 'error';
export function failureOf(e: unknown): Failure {
  const name = (e as { name?: string } | null)?.name;
  return e instanceof TypeError || name === 'AbortError' || name === 'TypeError' ? 'offline' : 'error';
}
