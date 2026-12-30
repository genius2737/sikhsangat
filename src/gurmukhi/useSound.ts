// Gurmukhi sound (feat_gurmukhi_sound): the hook the screens use to speak a letter, sign, cell or word.
// Plays the owner's approved recording when there is one, else the phone's Punjabi voice (named "computer voice"), else
// its Hindi voice for the sounds Hindi shares with Punjabi (named as a Hindi computer voice), else nothing.
// Gurbani is only ever a recording by a person: no computer voice reads it (src/learn/sacred.ts).
import { useCallback, useEffect, useRef, useState } from 'react';
import * as Speech from 'expo-speech';
import { useAudioPlayer, type AudioStatus } from 'expo-audio';
import { API_URL, useContent } from '@/content';
import { hasHindiVoice, hasPunjabiVoice } from '@/learn/hooks';
import { sayAloud } from '@/learn/say';
import { drop, take } from '@/voice/floor';
import { buildLookup, pickSource, RATE, type Clip, type Source, type Speed } from './sound';

// One fetch of the approved recordings, shared by every screen, asked again after five minutes.
let shared: { at: number; lookup: Promise<Map<string, Clip>> } | null = null;
function loadClips(): Promise<Map<string, Clip>> {
  if (shared && Date.now() - shared.at < 5 * 60_000) return shared.lookup;
  const lookup = (async () => {
    if (!API_URL) return new Map<string, Clip>();
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 8000);
    try {
      const r = await fetch(`${API_URL}/api/gurmukhi-sound`, { signal: ctl.signal });
      if (!r.ok) throw new Error(String(r.status));
      return buildLookup(await r.json());
    } finally { clearTimeout(timer); }
  })();
  shared = { at: Date.now(), lookup };
  lookup.catch(() => { if (shared?.lookup === lookup) shared = null; }); // a failed ask is tried again next time
  return lookup;
}

// After a recording is put into the course in the app, the next screen asks the server again at once.
export const forgetClips = () => { shared = null; };

const NO_CLIPS = new Map<string, Clip>();
function speakIt(s: Source, text: string, rate: number) {
  try {
    if (s.kind === 'voice') sayAloud(text, { language: 'pa-IN', rate });
    else if (s.kind === 'hindi') sayAloud(s.text, { language: 'hi-IN', rate }, text);
  } catch {}
}

let nextId = 0;
export type SoundState = 'loading' | 'ready' | 'offline';

// `active` lets a screen use sound only when its own switch is on too, so nothing is fetched for it otherwise.
export function useSound(active = true) {
  const { on } = useContent();
  const enabled = on('gurmukhi_sound') && active;
  const [lookup, setLookup] = useState<Map<string, Clip>>(new Map());
  const [state, setState] = useState<SoundState>('loading');
  const [voice, setVoice] = useState(false);
  const [hindi, setHindi] = useState(false);
  const player = useAudioPlayer(null);
  const live = useRef(true);
  const id = useRef(`sound${nextId++}`).current; // its name on the one-sound floor (src/voice/floor.ts)
  const [ask, setAsk] = useState(0);
  // The last recording that would not open (no internet, a file that is gone), and whether a phone voice said it instead.
  const [failed, setFailed] = useState<{ text: string; voice: boolean } | null>(null);
  const asked = useRef<{ text: string; rate: number } | null>(null);

  useEffect(() => { live.current = true; return () => { live.current = false; drop(id); Speech.stop(); }; }, [id]);
  useEffect(() => {
    if (!enabled) return;
    setState('loading');
    loadClips().then((m) => { if (live.current) { setLookup(m); setState('ready'); } }).catch(() => { if (live.current) setState('offline'); });
    hasPunjabiVoice().then((ok) => { if (live.current) setVoice(ok); }).catch(() => {});
    hasHindiVoice().then((ok) => { if (live.current) setHindi(ok); }).catch(() => {});
  }, [enabled, ask]);
  // Ask the server again now (after a recording was put into the course or taken out in Record the letters).
  const refresh = useCallback(() => { shared = null; setAsk((n) => n + 1); }, []);

  const source = useCallback((text: string): Source => pickSource(text, lookup, API_URL, voice, hindi), [lookup, voice, hindi]);

  const stop = useCallback(() => { asked.current = null; Speech.stop(); try { player.pause(); } catch {} }, [player]);
  // `scale` slows or speeds both kinds of sound for the learner (Learn's speech rate: 0.7 for seniors, 1 for most).
  const play = useCallback((text: string, speed: Speed = 'normal', scale = 1): Source => {
    const rate = RATE[speed] * (scale > 0 && scale <= 2 ? scale : 1);
    const s = pickSource(text, lookup, API_URL, voice, hindi);
    stop();
    setFailed(null);
    if (s.kind !== 'none') take(id, stop); // a lesson's voice, a recording of oneself and kirtan stop
    try {
      if (s.kind === 'recording') {
        asked.current = { text, rate };
        player.replace({ uri: s.url });
        player.setPlaybackRate(rate);
        player.play();
      } else speakIt(s, text, rate);
    } catch {}
    return s;
  }, [lookup, voice, hindi, player, stop, id]);
  useEffect(() => {
    const sub = player.addListener('playbackStatusUpdate', (st: AudioStatus) => {
      const a = asked.current;
      if (!st.error || !a) return;
      asked.current = null;
      const s = pickSource(a.text, NO_CLIPS, API_URL, voice, hindi); // Gurbani still gets no computer voice (sound.ts)
      setFailed({ text: a.text, voice: s.kind !== 'none' });
      speakIt(s, a.text, a.rate);
    });
    return () => sub.remove();
  }, [player, voice, hindi]);

  return { enabled, state, failed, source, play, stop, voice, hindi, refresh };
}
export type Sound = ReturnType<typeof useSound>;
