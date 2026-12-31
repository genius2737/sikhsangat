// How a recording of the shared player is made silent on the phone (./tracks.ts): fetched into the app's cache and made there by
// the Android helper, as Sankat Mochan's (./make.ts). An iPhone and an older build cannot (CAN_SILENT).
import { createAudioPlayer } from 'expo-audio';
import { Directory, File, Paths } from 'expo-file-system';
import { native } from '@/affirmations/bgvoiceNative';
import { freePlayer } from '@/listen/freePlayer';
import { Cannot, MOST_SECONDS } from './choice';
import { CAN_SILENT } from './make';
import type { Env, Live, Made } from './tracks';

export { CAN_SILENT };
export const KEEPS_PITCH = true; // Android's player keeps the pitch at any speed
export const canRead = (_url: string): Promise<boolean> => Promise.resolve(true);

export const live: Live | null = native && typeof native.silentLive === 'function' && typeof native.silentBars === 'function' ? {
  set: (player, on) => { try { return native!.silentLive!(player, on); } catch { return false; } },
  bars: (player, seconds, count) => { try { return native!.silentBars!(player, seconds, count); } catch { return ''; } },
} : null;

const LENGTH_MS = 20000;
const KEEP_BYTES = 100 * 1024 * 1024; // of ordinary recordings fetched for this
// The helper keeps 150 MB of silent sound and then lets the oldest go: of 96,000 bytes a second, this many seconds.
const ROOM = Math.floor((145 * 1024 * 1024) / 96000);

// The length, by a player that only loads. Its reports come also with the screen off, when timers rest.
const length = (url: string) => new Promise<number>((done, no) => {
  const p = createAudioPlayer({ uri: url });
  const end = (f: () => void) => { clearTimeout(timer); sub.remove(); freePlayer(p); f(); };
  const timer = setTimeout(() => end(() => no(new Cannot('net'))), LENGTH_MS);
  const sub = p.addListener('playbackStatusUpdate', (s) => {
    if (s.error) end(() => no(new Cannot('net')));
    else if (s.isLoaded && s.duration > 0) end(() => done(s.duration));
  });
});

// A name of its own for every address: "01.mp3" is in many albums.
function nameOf(url: string) {
  let a = 5381, b = 52711;
  for (let i = 0; i < url.length; i++) { const c = url.charCodeAt(i); a = Math.imul(a, 33) ^ c; b = Math.imul(b, 31) + c | 0; }
  return `${(a >>> 0).toString(36)}${(b >>> 0).toString(36)}`;
}
function tidy(dir: Directory, keep: string) {
  try {
    const all = dir.list().filter((f): f is File => f instanceof File && f.name !== keep).sort((x, y) => (y.modificationTime ?? 0) - (x.modificationTime ?? 0));
    let sum = 0;
    for (const f of all) { sum += f.size ?? 0; if (sum > KEEP_BYTES) f.delete(); }
  } catch { /* the phone clears its cache itself when it needs the room */ }
}
async function fetched(url: string): Promise<string> {
  if (!/^https?:/.test(url)) return url; // saved for offline
  const dir = new Directory(Paths.cache, 'silent-from'), name = nameOf(url);
  if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
  const whole = new File(dir, name);
  if (whole.exists && whole.size) return whole.uri;
  // Under another name until it is complete: half a recording is never taken for the whole.
  const part = await File.downloadFileAsync(url, new File(dir, `${name}.part`), { idempotent: true });
  if (!part.size) throw new Error('empty');
  if (whole.exists) whole.delete();
  await part.move(whole);
  tidy(dir, name);
  return new File(dir, name).uri;
}

async function make(url: string, gone: () => boolean): Promise<Made> {
  let from: string;
  try { from = await fetched(url); } catch { throw new Cannot('net'); }
  if (gone()) throw new Cannot('gone');
  try { return await native!.silentFile!(decodeURIComponent(from.replace(/^file:\/\//, ''))); } catch (e) { throw new Cannot(/too long/.test(String(e)) ? 'long' : 'read'); }
}

export const trackEnv: Env = {
  most: MOST_SECONDS, room: ROOM, spare: ROOM, oneByOne: false, length, make,
  there: (m) => { try { return new File(m.uri).exists; } catch { return false; } },
  free: () => {}, // the helper keeps its own folder small
};
