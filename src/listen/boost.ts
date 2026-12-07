// Louder: an optional boost for quiet recordings, off unless the listener turns it on. Pure logic with the browser parts
// handed in, so the tests run it directly (src/listen/boost.test.mjs). The phone app cannot do this yet: its player
// takes a volume of 1 at most.
//
// On the website the player's sound is led through: gain (+6 dB) -> compressor (turns loud parts down) -> a hard ceiling
// that no sample can pass. Two things would silence a recording once it is led through, so in both cases the player is
// left exactly as it was: a server that does not let this page read its audio, and an audio engine the browser will not
// start.

export const BOOST_GAIN = 2; // +6 dB before the limiter
export const KNEE = 0.8; // below this a sample is left alone
export const CEILING = 0.97; // and none goes above this

export function limit(x: number) {
  const a = Math.abs(x);
  if (a <= KNEE) return x;
  return Math.sign(x) * (KNEE + (CEILING - KNEE) * Math.tanh((a - KNEE) / (CEILING - KNEE)));
}

// The WaveShaper's table over inputs -1 to 1 (it holds the end values for anything beyond).
export function limiterCurve(size = 4097) {
  const curve = new Float32Array(size);
  const top = Math.fround(CEILING) > CEILING ? CEILING - 1e-6 : CEILING;
  for (let i = 0; i < size; i++) curve[i] = Math.max(-top, Math.min(top, limit((2 * i) / (size - 1) - 1)));
  return curve;
}

export function boostPlatform(env: { os: string; volume: 'full' | 'mute-only'; hasAudioContext: boolean }) {
  return env.os === 'web' && env.volume === 'full' && env.hasAudioContext;
}

// What the listener is told: 'blocked' means on, but this recording plays at its normal level.
export type BoostState = 'off' | 'on' | 'blocked';

type Node = { connect: (to: any) => unknown; disconnect: () => void };
type Context = {
  state: string;
  destination: unknown;
  resume: () => Promise<unknown>;
  createMediaElementSource: (m: any) => Node;
  createGain: () => any;
  createDynamicsCompressor: () => any;
  createWaveShaper: () => any;
};
export type Media = {
  src: string;
  currentSrc?: string;
  crossOrigin: string | null;
  currentTime: number;
  readyState?: number;
  paused: boolean;
  playbackRate: number;
  load: () => void;
  play: () => Promise<unknown>;
  addEventListener: (name: string, f: () => void, o?: { once: boolean }) => void;
};

export function createBooster(env: { context: () => Context; origin: string; allowed: (url: string) => Promise<boolean> }) {
  // A media element can be given to the audio engine only once, so what was made for it is kept.
  const routed = new WeakMap<Media, { source: Node; gain: any; comp: any; shaper: any }>();
  const wanted = new WeakMap<Media, boolean>();

  const sameServer = (url: string) => {
    if (/^(blob|data):/.test(url)) return true;
    try { return new URL(url, env.origin).origin === env.origin; } catch { return false; }
  };

  function connect(ctx: Context, g: { source: Node; gain: any; comp: any; shaper: any }, on: boolean) {
    g.source.disconnect();
    g.gain.disconnect?.();
    g.comp.disconnect?.();
    g.shaper.disconnect?.();
    if (!on) { g.source.connect(ctx.destination); return; }
    g.source.connect(g.gain);
    g.gain.connect(g.comp);
    g.comp.connect(g.shaper);
    g.shaper.connect(ctx.destination);
  }

  // Read the file again, this time asking the server's permission to use its sound, and carry on from the same place.
  function reloadShared(media: Media) {
    const at = media.currentTime, wasPlaying = !media.paused, rate = media.playbackRate, src = media.src;
    media.crossOrigin = 'anonymous';
    media.addEventListener('loadedmetadata', () => {
      if (at > 0) media.currentTime = at;
      media.playbackRate = rate;
      if (wasPlaying) media.play().catch(() => {});
    }, { once: true });
    media.src = src;
    media.load();
  }

  async function apply(media: Media, on: boolean): Promise<BoostState> {
    wanted.set(media, on);
    const have = routed.get(media);
    if (have) {
      const ctx = env.context();
      if (ctx.state !== 'running') await ctx.resume().catch(() => {});
      connect(ctx, have, on);
      return on ? 'on' : 'off';
    }
    if (!on) return 'off';
    const url = media.currentSrc || media.src;
    if (!url) return 'blocked';
    const shared = sameServer(url) || media.crossOrigin != null;
    if (!shared && !(await env.allowed(url).catch(() => false))) return 'blocked';
    const ctx = env.context();
    if (ctx.state !== 'running') await Promise.race([ctx.resume().catch(() => {}), new Promise((r) => setTimeout(r, 500))]);
    if (!wanted.get(media) || (media.currentSrc || media.src) !== url) return 'off'; // turned off, or another recording by now
    if (routed.has(media)) return 'on';
    if (ctx.state !== 'running') return 'blocked';
    // Reloading a recording that is still starting would cut off the player's own play(), so wait until it is playing.
    if (!shared && !media.paused && (media.readyState ?? 4) < 3) {
      await new Promise<void>((r) => media.addEventListener('playing', () => r(), { once: true }));
      if (!wanted.get(media) || (media.currentSrc || media.src) !== url) return 'off';
      if (routed.has(media)) return 'on';
    }
    if (!shared) reloadShared(media);
    const g = { source: ctx.createMediaElementSource(media), gain: ctx.createGain(), comp: ctx.createDynamicsCompressor(), shaper: ctx.createWaveShaper() };
    g.gain.gain.value = BOOST_GAIN;
    g.comp.threshold.value = -8;
    g.comp.knee.value = 6;
    g.comp.ratio.value = 20;
    g.comp.attack.value = 0.003;
    g.comp.release.value = 0.25;
    g.shaper.curve = limiterCurve();
    routed.set(media, g);
    connect(ctx, g, true);
    return 'on';
  }

  return { apply };
}
