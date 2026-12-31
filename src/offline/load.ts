// Loading with a saved copy: the small rules behind the content reload (src/content.tsx), BaniDB's saved banis and
// Hukamnama (src/api/banidb.ts) and the Kirtan library's saved first page (src/kirtanlibrary/hooks.ts).
// No app imports, so node can test them (src/offline/load.test.mjs). docs/OFFLINE-AUDIT.md explains each choice.

// The admin content: asked at start, every five minutes while the app is open, and when it comes back to the front
// after five minutes or more away. A failed ask is tried again after 3, 10 and 30 seconds (a restarting backend).
export const CONTENT_TIMEOUT_MS = 8_000;
export const CONTENT_SLOW_LINE_MS = 32_000; // more, once /api/content/start was answered: 230 KB on a weak signal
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
// `longer`: asked once, when the time is up: how much more to give, when it is known by then that the server does answer and
// only the line is slow. Giving up then would throw away what has come and ask for all of it again.
export async function fetchJsonWithin(url: string, opts: { timeoutMs: number; fetchFn?: FetchFn; longer?: () => number }): Promise<unknown> {
  const fetchFn: FetchFn = opts.fetchFn ?? (fetch as unknown as FetchFn);
  const ctl = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<never>((_, reject) => {
    const stop = () => { ctl.abort(); reject(Object.assign(new Error('timed out'), { name: 'AbortError' })); };
    timer = setTimeout(() => {
      const more = opts.longer?.() ?? 0;
      if (more > 0) timer = setTimeout(stop, more); else stop();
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

// The saved copy at once, and the network behind it (H4). For texts that do not change from day to day (a bani, a page of
// a Granth): nobody waits on a weak signal for words that are already on the phone. `network` saves its own answer, so a
// corrected text is there at the next open; a refresh that fails is no error, the saved copy stays. `refreshAfterMs`
// leaves the phone free to draw the page first (a long bani is a few MB to read in); null: no refresh this time.
export async function savedOrNetwork<T>(
  network: () => Promise<T>,
  saved: () => Promise<T | null | undefined>,
  opts: { refreshAfterMs?: number | null } = {},
): Promise<{ value: T; fromSaved: boolean }> {
  const s = await saved().catch(() => null);
  if (s == null) return { value: await network(), fromSaved: false };
  const after = opts.refreshAfterMs === undefined ? REFRESH_AFTER_MS : opts.refreshAfterMs;
  if (after !== null) setTimeout(() => { network().catch(() => {}); }, after);
  return { value: s, fromSaved: true };
}
export const REFRESH_AFTER_MS = 4_000;

// Each text is refreshed once while the app is open: reading Japji Sahib three times is one download, not three.
export function oncePerRun() {
  const done = new Set<string>();
  return (key: string): number | null => { if (done.has(key)) return null; done.add(key); return REFRESH_AFTER_MS; };
}

// Saving the Nitnem banis before they are ever opened (H4): on Wi-Fi or a cable, never on mobile data. A browser that
// does not say what it is on counts only when it reports a fast line and the person has not asked to save data.
export type Net = { connected: boolean; type?: string; web?: { type?: string; effectiveType?: string; saveData?: boolean } | null };
export function freeToSave(n: Net): boolean {
  if (!n.connected) return false;
  if (n.web !== undefined) {
    const w = n.web;
    if (!w || w.saveData) return false;
    return w.type ? w.type === 'wifi' || w.type === 'ethernet' : w.effectiveType === '4g';
  }
  return n.type === 'WIFI' || n.type === 'ETHERNET';
}

// Why a list's ask failed: no connection or a time out ('offline'), or the server's own refusal or a bad answer ('error').
export type Failure = 'offline' | 'error';
export function failureOf(e: unknown): Failure {
  const name = (e as { name?: string } | null)?.name;
  return e instanceof TypeError || name === 'AbortError' || name === 'TypeError' ? 'offline' : 'error';
}
