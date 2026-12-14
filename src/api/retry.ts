// One GET for JSON with a time limit and two retries, with no app imports so node can test it.
// Retried: no connection, time out, 5xx, 429, and a 200 that isn't JSON (a captive portal or proxy page).
// Not retried: other 4xx, which are the server's real answer. Nothing is remembered between calls.
export const TIMEOUT_MS = 10_000; // for the server to answer
export const BODY_TIMEOUT_MS = 60_000; // then for the download: a long bani is up to 5 MB
export const RETRY_DELAYS_MS = [800, 2500];

// feat_web_offline: one try with a 5 s limit, so a blocked network says so at once and the Retry button does the retrying.
// A time out then carries code 'slow' (problemOf in src/sources/logic.ts and loadMessage in src/offline/logic.ts read it).
export const FAST_TIMEOUT_MS = 5_000;
let fast = false;
export const setFastFail = (on: boolean) => { fast = on; };
export const isFastFail = () => fast;

type Opts = { fetchFn?: (url: string, init: any) => Promise<any>; wait?: (ms: number) => Promise<unknown>; timeoutMs?: number; bodyTimeoutMs?: number };

export async function getJson(url: string, opts: Opts = {}): Promise<any> {
  const fetchFn = opts.fetchFn ?? fetch;
  const wait = opts.wait ?? ((ms: number) => new Promise((r) => setTimeout(r, ms)));
  const quick = fast;
  for (let attempt = 0; ; attempt++) {
    const ctl = new AbortController();
    let timer = setTimeout(() => ctl.abort(), opts.timeoutMs ?? (quick ? FAST_TIMEOUT_MS : TIMEOUT_MS));
    try {
      const r = await fetchFn(url, { signal: ctl.signal, headers: { Accept: 'application/json' } });
      if (!r.ok) throw Object.assign(new Error(`BaniDB ${r.status}`), { status: r.status });
      clearTimeout(timer);
      timer = setTimeout(() => ctl.abort(), opts.bodyTimeoutMs ?? BODY_TIMEOUT_MS);
      return await r.json();
    } catch (e) {
      const s = (e as { status?: number } | null)?.status;
      const final = !!s && s < 500 && s !== 429;
      if (final || quick || attempt >= RETRY_DELAYS_MS.length) {
        if (quick && (e as { name?: string } | null)?.name === 'AbortError') throw Object.assign(new Error('BaniDB took too long'), { code: 'slow' });
        throw e;
      }
    } finally {
      clearTimeout(timer);
    }
    await wait(RETRY_DELAYS_MS[attempt]);
  }
}
