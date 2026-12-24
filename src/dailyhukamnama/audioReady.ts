// Is SGPC's audio file there yet? Its page names the day's katha file early in the morning, hours before the katha is
// given and recorded, so a tap on Katha at 9 am ended in an error. The app asks for the file itself first: a request for
// its headers on a phone, and the browser's own audio element on the website (another site's file cannot be asked about
// there in any other way). Nothing is played, kept or downloaded beyond that. No app imports: tested in Node.

// 'unknown': nobody said it is missing (no connection, no answer in time, a refused question). It is then offered as before,
// and a tap says if it cannot play: a slow line, or an iPhone browser that loads no sound before a tap, must not hide it.
export type Ready = 'yes' | 'no' | 'unknown';
type HeadFetch = (url: string, init: { method: 'HEAD'; signal: AbortSignal }) => Promise<{ status: number; headers: { get(name: string): string | null } }>;
type Probe = { preload: string; src: string; onloadedmetadata: unknown; onerror: unknown; removeAttribute(name: string): void; load(): void };
export const ASK_MS = 8_000;
export const ASK_AGAIN_MS = 5 * 60 * 1000; // while the day is open and its katha is not there yet

// What an answer to the header request means. A page instead of a sound file is a "not found" page. A server that does
// not take header requests (405, 501), refuses them or is in trouble has said nothing against the file.
export function readyFrom(status: number, type: string | null): Ready {
  if (status === 404 || status === 410) return 'no';
  if (status >= 200 && status < 300) return /^text\//i.test(type ?? '') ? 'no' : 'yes';
  return 'unknown';
}

export async function fileReady(url: string, by: { fetchFn?: HeadFetch; newAudio?: () => Probe }, timeoutMs = ASK_MS): Promise<Ready> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const ctl = new AbortController();
  const late = new Promise<Ready>((r) => { timer = setTimeout(() => { r('unknown'); ctl.abort(); }, timeoutMs); });
  const audio = by.newAudio?.();
  try {
    if (audio) {
      const answer = new Promise<Ready>((r) => { audio.onloadedmetadata = () => r('yes'); audio.onerror = () => r(typeof navigator !== 'undefined' && navigator.onLine === false ? 'unknown' : 'no'); });
      audio.preload = 'metadata';
      audio.src = url;
      return await Promise.race([answer, late]);
    }
    if (!by.fetchFn) return 'yes';
    return await Promise.race([by.fetchFn(url, { method: 'HEAD', signal: ctl.signal }).then((r) => readyFrom(r.status, r.headers.get('content-type')), () => 'unknown' as const), late]);
  } finally {
    clearTimeout(timer);
    // Let go of the file, so the browser reads no more of it.
    if (audio) { audio.onloadedmetadata = null; audio.onerror = null; audio.removeAttribute('src'); audio.load(); }
  }
}
