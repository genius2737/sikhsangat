// One GET for JSON with a time limit and two retries, with no app imports so node can test it.
// Retried: no connection, time out, 5xx, 429, and a 200 that isn't JSON (a captive portal or proxy page).
// Not retried: other 4xx, which are the server's real answer. Nothing is remembered between calls.
export const TIMEOUT_MS = 10_000; // for the server to answer
export const BODY_TIMEOUT_MS = 60_000; // then for the download: a long bani is up to 5 MB
export const RETRY_DELAYS_MS = [800, 2500];

type Opts = { fetchFn?: (url: string, init: any) => Promise<any>; wait?: (ms: number) => Promise<unknown>; timeoutMs?: number; bodyTimeoutMs?: number };

export async function getJson(url: string, opts: Opts = {}): Promise<any> {
  const fetchFn = opts.fetchFn ?? fetch;
  const wait = opts.wait ?? ((ms: number) => new Promise((r) => setTimeout(r, ms)));
  for (let attempt = 0; ; attempt++) {
    const ctl = new AbortController();
    let timer = setTimeout(() => ctl.abort(), opts.timeoutMs ?? TIMEOUT_MS);
    try {
      const r = await fetchFn(url, { signal: ctl.signal, headers: { Accept: 'application/json' } });
      if (!r.ok) throw Object.assign(new Error(`BaniDB ${r.status}`), { status: r.status });
      clearTimeout(timer);
      timer = setTimeout(() => ctl.abort(), opts.bodyTimeoutMs ?? BODY_TIMEOUT_MS);
      return await r.json();
    } catch (e) {
      const s = (e as { status?: number } | null)?.status;
      const final = !!s && s < 500 && s !== 429;
      if (final || attempt >= RETRY_DELAYS_MS.length) throw e;
    } finally {
      clearTimeout(timer);
    }
    await wait(RETRY_DELAYS_MS[attempt]);
  }
}
