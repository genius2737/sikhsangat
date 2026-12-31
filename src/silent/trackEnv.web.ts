// How a recording of the shared player is made silent in the browser (./tracks.ts). The making itself is ./shift.ts, as everywhere.
import { API_URL } from '@/content';
import { Cannot, MOST_SECONDS } from './choice';
import { OUT_RATE, silentVoice, strengths, wavOf } from './shift';
import type { Env, Live, Made } from './tracks';

const Off = typeof window === 'undefined' ? undefined : window.OfflineAudioContext;
// Read at 16,000 a second: of the voice only 300 to 3,000 Hz is used, and the whole recording has to stand in memory at once.
const READ_RATE = 16000;
const FETCH_MS = 120000, LENGTH_MS = 20000;
// A phone with little memory would close the page at a long recording.
const small = typeof navigator !== 'undefined' && ((navigator as { deviceMemory?: number }).deviceMemory ?? 8) < 4;

export const CAN_SILENT = !!Off;
export const live: Live | null = null; // a browser lets a page change the sound of another site's recording only when the whole file is read
// Slower or faster with the same pitch: without it a slower silent sound would come down to where it is heard.
export const KEEPS_PITCH = typeof HTMLMediaElement === 'undefined' || 'preservesPitch' in HTMLMediaElement.prototype;

const originOf = (url: string) => { try { return new URL(url, window.location.href).origin; } catch { return ''; } };
const ours = (url: string) => /^(blob|data):/.test(url) || originOf(url) === window.location.origin;
const reads = new Map<string, Promise<boolean>>();
// May this page read the files of that site? Asked once for each site, and given up as soon as the answer's headers are in.
export function canRead(url: string): Promise<boolean> {
  if (ours(url) || (API_URL && originOf(url) === originOf(API_URL))) return Promise.resolve(true);
  const site = originOf(url);
  const had = reads.get(site);
  if (had) return had;
  const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 8000);
  const ask = fetch(url, { mode: 'cors', credentials: 'omit', signal: stop.signal }).then((r) => r.ok, () => false).finally(() => { clearTimeout(timer); stop.abort(); });
  ask.then((ok) => { if (!ok && !navigator.onLine) reads.delete(site); });
  reads.set(site, ask);
  return ask;
}

// Between the parts of the work the page draws and answers. Not a timer: a page behind another one gets those once a second.
const pause = () => new Promise<void>((r) => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); r(); }; c.port2.postMessage(0); });

// The length from the file's head, before the whole of it is fetched. A sound element may do so on any site.
const length = (url: string) => new Promise<number>((done, no) => {
  const a = document.createElement('audio');
  const end = (f: () => void) => { clearTimeout(timer); a.onloadedmetadata = a.onerror = null; a.removeAttribute('src'); a.load(); f(); };
  const timer = setTimeout(() => end(() => no(new Cannot('net'))), LENGTH_MS);
  a.preload = 'metadata';
  a.onloadedmetadata = () => { const d = a.duration; end(() => done(d)); };
  a.onerror = () => end(() => no(new Cannot('net')));
  a.src = url;
});

async function make(url: string, gone: () => boolean): Promise<Made> {
  const stop = new AbortController(), began = Date.now();
  const watch = setInterval(() => { if (gone() || Date.now() - began > FETCH_MS) stop.abort(); }, 300);
  let file: ArrayBuffer;
  try {
    const res = await fetch(url, { credentials: 'omit', signal: stop.signal });
    if (!res.ok) throw new Cannot('net');
    file = await res.arrayBuffer();
  } catch (e) {
    if (gone()) throw new Cannot('gone');
    if (e instanceof Cannot || !navigator.onLine || stop.signal.aborted || ours(url)) throw new Cannot('net');
    throw new Cannot((await canRead(url)) ? 'net' : 'host');
  } finally { clearInterval(watch); }
  const rest = async () => { await pause(); if (gone()) throw new Cannot('gone'); };
  let heard: AudioBuffer;
  try { heard = await new Off!(1, 1, READ_RATE).decodeAudioData(file); } catch { throw new Cannot('read'); }
  await rest();
  const x = new Float32Array(heard.length);
  for (let c = 0; c < heard.numberOfChannels; c++) { const d = heard.getChannelData(c); for (let i = 0; i < d.length; i++) x[i] += d[i] / heard.numberOfChannels; }
  if (x.length < READ_RATE / 20) throw new Cannot('read');
  const pcm = await silentVoice(x, READ_RATE, rest);
  return { uri: URL.createObjectURL(new Blob([wavOf(pcm)], { type: 'audio/wav' })), levels: strengths(x, READ_RATE), seconds: pcm.length / OUT_RATE };
}

export const trackEnv: Env = {
  most: small ? MOST_SECONDS / 2 : MOST_SECONDS, room: small ? MOST_SECONDS : MOST_SECONDS * 2, spare: small ? 0 : MOST_SECONDS / 2, oneByOne: true,
  length, make, there: () => true, free: (m) => URL.revokeObjectURL(m.uri),
};
