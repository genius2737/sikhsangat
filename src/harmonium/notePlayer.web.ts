// The harmonium's sounds in a browser, through the browser's own sound engine (Web Audio). The <audio> element that expo-audio
// uses there leaves about a twentieth of a second of silence each time a loop starts again (heard in every held note and in the
// drone), fetches a waiting file from the internet again, and on an iPhone ignores the volume, so no note could fade or be made
// softer. Here every file is opened once and kept, and its loop has no seam. Same few controls as the phone's player.
import { Asset } from 'expo-asset';
import type { NotePlayer } from './notePlayer';
import { threeRounds } from './noteLoop';

export type { NotePlayer };
type Sound = { buffer: AudioBuffer; seconds: number };
const Engine: typeof AudioContext | undefined = typeof window === 'undefined' ? undefined : window.AudioContext || (window as any).webkitAudioContext;
const QUICK = 0.005; // seconds: a change of loudness this fast is not heard as a click
let ctx: AudioContext | null = null;
let rest: ReturnType<typeof setTimeout> | null = null;
const players = new Set<object>();
const ready = new Map<string, Sound>(), opening = new Map<string, Promise<Sound>>();

// iPhone (Safari 17 and later): on the harmonium's own pages the keys are heard with the ring switch on silent too, as the
// Listen player is. Not on other pages, where a page may be listening to the learner sing; and Listen to me changes it (mic.web.ts).
const ring = (loud: boolean) => {
  const s = typeof navigator === 'undefined' ? null : (navigator as any).audioSession;
  try { if (s && s.type === (loud ? 'auto' : 'playback') && (!loud || /\/harmonium/.test(window.location.pathname))) s.type = loud ? 'playback' : 'auto'; } catch {}
};
const wake = () => { if (ctx && players.size && ctx.state !== 'running') ctx.resume().catch(() => {}); };
function engine(): AudioContext | null {
  if (!Engine) return null;
  if (!ctx) {
    ctx = new Engine({ latencyHint: 'interactive' });
    // A browser lets a page sound only after a press: on a phone that is when the first finger is lifted, not when it lands.
    for (const e of ['pointerup', 'touchend', 'keydown']) window.addEventListener(e, wake, true);
  }
  return ctx;
}

function open(url: string): Promise<Sound> {
  let p = opening.get(url);
  if (!p) {
    p = fetch(url).then((r) => { if (!r.ok) throw new Error(`sound ${r.status}`); return r.arrayBuffer(); }).then(async (file) => {
      const three = threeRounds(file);
      const buffer = await new Promise<AudioBuffer>((ok, no) => { engine()!.decodeAudioData(three?.file ?? file, ok, no); }); // older Safari has no promise here
      const sound = { buffer, seconds: three?.seconds ?? buffer.duration };
      ready.set(url, sound);
      return sound;
    });
    opening.set(url, p);
    p.catch(() => opening.delete(url)); // no internet just now: the next press tries again
  }
  return p;
}

export function notePlayer(source: number): NotePlayer {
  const url = Asset.fromModule(source).uri;
  let volume = 1, on = false, node: AudioBufferSourceNode | null = null, level: GainNode | null = null;
  const start = (s: Sound) => {
    const c = engine()!, n = c.createBufferSource(), g = c.createGain();
    n.buffer = s.buffer;
    g.gain.value = volume;
    n.connect(g); g.connect(c.destination);
    if (me.loop) {
      n.loop = true; n.loopStart = s.buffer.duration > s.seconds * 2 ? s.seconds : 0; n.loopEnd = n.loopStart + s.seconds;
      n.start();
    } else n.start(0, 0, s.seconds);
    n.onended = () => { g.disconnect(); if (node === n) { node = null; level = null; on = false; } };
    node = n; level = g;
  };
  const stop = () => {
    if (!node || !ctx) return;
    const now = ctx.currentTime;
    level!.gain.setTargetAtTime(0, now, QUICK);
    try { node.stop(now + QUICK * 6); } catch {}
    node = null; level = null;
  };
  const me: NotePlayer = {
    loop: false,
    get volume() { return volume; },
    set volume(v: number) { volume = v; if (level && ctx) level.gain.setTargetAtTime(v, ctx.currentTime, QUICK); },
    play() {
      if (!engine()) return;
      wake();
      on = true;
      if (node) return;
      const s = ready.get(url);
      if (s) start(s);
      else open(url).then((got) => { if (on && !node) start(got); }).catch(() => {});
    },
    pause() { on = false; stop(); },
    async seekTo() { if (node) { stop(); const s = ready.get(url); if (s) start(s); } }, // only ever to the beginning
    remove() {
      on = false; stop(); players.delete(me);
      // The last one gone (the harmonium was left): let the sound engine rest.
      if (!players.size && ctx && !rest) rest = setTimeout(() => { rest = null; if (!players.size) { ctx?.suspend().catch(() => {}); ring(false); } }, 1000);
    },
  };
  players.add(me);
  ring(true);
  if (engine()) open(url).catch(() => {});
  return me;
}
