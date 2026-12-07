// The website's half of Louder (src/listen/boost.ts): the browser's audio engine and the player's media element.
import type { AudioPlayer } from 'expo-audio';
import { boostPlatform, createBooster, type BoostState, type Media } from './boost';

const Engine: typeof AudioContext | undefined = typeof window === 'undefined' ? undefined : window.AudioContext || (window as any).webkitAudioContext;
let engine: AudioContext | null = null;
function context() {
  if (!engine) {
    const made = new Engine!();
    // An interrupted engine (a call, another app) would leave a boosted recording silent: start it again.
    made.onstatechange = () => { if (made.state !== 'running' && made.state !== 'closed') made.resume().catch(() => {}); };
    engine = made;
  }
  return engine;
}

// May this page read the file's sound? Asks for the file and stops as soon as the answer's headers are in.
async function allowed(url: string) {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), 8000);
  try {
    return (await fetch(url, { mode: 'cors', credentials: 'omit', signal: stop.signal })).ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
    stop.abort();
  }
}

const booster = createBooster({ context, origin: typeof window === 'undefined' ? '' : window.location.origin, allowed });

export const boostAvailable = (volume: 'full' | 'mute-only') => boostPlatform({ os: 'web', volume, hasAudioContext: !!Engine });
export const primeBoost = () => { try { context().resume().catch(() => {}); } catch {} };

export async function applyBoost(player: AudioPlayer, on: boolean): Promise<BoostState> {
  // expo-audio's web player keeps its <audio> element here and makes a new one for every recording.
  const media = (player as unknown as { media?: Media }).media;
  if (!media) return 'off';
  try {
    return await booster.apply(media, on);
  } catch {
    return on ? 'blocked' : 'off';
  }
}
