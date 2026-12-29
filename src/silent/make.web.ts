// The completely silent sound (./shift.ts) in the browser: the recording is fetched, read by the browser itself and moved up here. A
// browser does not hand over its speaking voice, so a line of text cannot be made silent (CAN_SILENT_LINE).
import { OUT_RATE, silentVoice, strengths, wavOf } from './shift';

export type Silent = { uri: string; levels: string; seconds: number };
const Off = typeof window === 'undefined' ? undefined : window.OfflineAudioContext;
export const CAN_SILENT = !!Off;
export const CAN_SILENT_LINE = false;
export const onPhone = (url: string): Promise<string> => Promise.resolve(url);

const KEEP = 4;
const made = new Map<string, Promise<Silent>>();
const rest = () => new Promise((r) => setTimeout(r, 0));

export function silentOf(url: string): Promise<Silent> {
  const had = made.get(url);
  if (had) return had;
  const get = (async () => {
    const res = await fetch(url);
    if (!res.ok) throw new Error(String(res.status));
    const heard = await new Off!(1, 1, OUT_RATE).decodeAudioData(await res.arrayBuffer());
    const x = new Float32Array(heard.length);
    for (let c = 0; c < heard.numberOfChannels; c++) { const d = heard.getChannelData(c); for (let i = 0; i < d.length; i++) x[i] += d[i] / heard.numberOfChannels; }
    const pcm = await silentVoice(x, heard.sampleRate, rest);
    return { uri: URL.createObjectURL(new Blob([wavOf(pcm)], { type: 'audio/wav' })), levels: strengths(x, heard.sampleRate), seconds: heard.duration };
  })();
  get.catch(() => made.delete(url));
  made.set(url, get);
  // The oldest go, but never the one now asked for.
  for (const [k, v] of made) { if (made.size <= KEEP) break; made.delete(k); v.then((s) => URL.revokeObjectURL(s.uri)).catch(() => {}); }
  return get;
}
export const silentLine = (_text: string, _voice: string, _rate: number): Promise<Silent> => Promise.reject(new Error('not in a browser'));
