// The Hear your lessons's speaker: the phone's own text-to-speech (expo-speech), free and on the phone.
// One sentence per utterance, so the sentence on screen is lit while it is spoken. The rules (queue, when to stay
// quiet, which voice) are in ./logic.ts; this file only connects them to expo-speech and the screen.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as Speech from 'expo-speech';
import { useFocusEffect } from 'expo-router';
import { useContent } from '@/content';
import { sayAloud } from '@/learn/say';
import {
  acted as actedQ, canSpeak, current, EMPTY_QUEUE, isSacred, load, mayPlay, pause as pauseQ, pickVoice, play as playQ, prompt as promptQ,
  type Item, type Lang, type PhoneVoice, type Queue, type Quiet, rateOf, repeat as repeatQ, spoken, voiceStatus,
} from './logic';
import { useMicOn, useOwner, usePrefs } from './store';
import { drop, ownerNow, take } from './floor';

// The phone's voices, read once. Some phones list them a moment after start, so an empty list is read once more.
let voices: Promise<PhoneVoice[]> | null = null;
function phoneVoices(): Promise<PhoneVoice[]> {
  const read = () => Speech.getAvailableVoicesAsync().then((vs) => vs.map((v) => ({ identifier: v.identifier, language: v.language, quality: String(v.quality), name: v.name })));
  voices ??= read().then((vs) => (vs.length ? vs : new Promise<PhoneVoice[]>((res) => setTimeout(() => read().then(res, () => res([])), 1500)))).catch(() => []);
  return voices;
}
export function useVoiceStatus(lang: Lang) {
  const [list, setList] = useState<PhoneVoice[] | null>(null);
  useEffect(() => { let live = true; phoneVoices().then((vs) => { if (live) setList(vs); }); return () => { live = false; }; }, []);
  return useMemo(() => ({ status: voiceStatus(list, lang), voice: list ? pickVoice(list, lang) : null }), [list, lang]);
}

let nextId = 0;
export type Voice = ReturnType<typeof useVoice>;
// `build` makes the items in the chosen language; `key` says when they are new (a new page, step or phase).
// `quiet` adds the screen's own reasons to wait: a note being held, or the app playing.
export function useVoice(key: string, build: (lang: Lang) => Item[], quiet: { note?: boolean; listen?: boolean } = {}) {
  const feature = useContent().on('voice');
  const [prefs, setPrefs] = usePrefs();
  const active = feature && prefs.on;
  const { status, voice } = useVoiceStatus(prefs.lang);
  const allowed = mayPlay(status, prefs.lang);
  const auto = active && prefs.auto && allowed;
  const id = useRef(`v${nextId++}`).current;
  const mic = useMicOn();
  const owner = useOwner();
  const [screen, setScreen] = useState(true);
  const [q, setQ] = useState<Queue>(EMPTY_QUEUE);
  const buildRef = useRef(build);
  buildRef.current = build;

  // New items: a new page, phase or language. They are read at once only with Auto-read on.
  useEffect(() => { setQ(load(buildRef.current(prefs.lang), auto)); }, [key, prefs.lang, active]); // eslint-disable-line react-hooks/exhaustive-deps
  // Leaving the screen pauses (and stops) the voice; it does not start again by itself.
  useFocusEffect(useCallback(() => { setScreen(true); return () => { setScreen(false); setQ(pauseQ); }; }, []));
  // Another part of the screen (or a recording) took the voice: this one pauses.
  useEffect(() => { if (owner && owner !== id) setQ(pauseQ); }, [owner, id]);

  useEffect(() => () => drop(id), [id]);

  const b: Quiet = { mic, note: !!quiet.note, listen: !!quiet.listen, screen };
  const speakNow = active && allowed && canSpeak(q, b);
  const item = speakNow ? current(q) : null;
  const token = useRef(0);
  useEffect(() => {
    if (!item) return;
    // Belt and braces: a sacred line is never given to the voice, even if one slipped into a script.
    if (isSacred(item.text)) { setQ(spoken); return; }
    const mine = ++token.current;
    take(id, () => { setQ(pauseQ); Speech.stop().catch(() => {}); });
    const said = sayAloud(item.text, {
      language: prefs.lang,
      voice: voice?.identifier,
      rate: rateOf(prefs.speed),
      onDone: () => { if (token.current === mine) setQ(spoken); },
      onError: () => { if (token.current === mine) setQ(spoken); },
      // Stopped by something else (another voice in the app): pause here, so Play goes on from this sentence.
      onStopped: () => { if (token.current === mine) setQ(pauseQ); },
    });
    if (!said) { setQ(spoken); return; } // refused: a sacred name in any script (src/learn/sacred.ts)
    return () => { token.current++; if (ownerNow() === id) Speech.stop().catch(() => {}); };
  }, [item, q.at, prefs.lang, prefs.speed, voice?.identifier, id]);

  const playPause = useCallback(() => setQ((s) => (s.status === 'playing' ? pauseQ(s) : playQ(s))), []);
  const again = useCallback(() => setQ(repeatQ), []);
  const prompt = useCallback((it: Item | null) => setQ((s) => promptQ(s, it, auto)), [auto]);
  const acted = useCallback(() => setQ(actedQ), []);
  const waiting = active && q.status === 'playing' ? (mic ? 'mic' : quiet.note || quiet.listen ? 'music' : null) : null;
  return { active, feature, prefs, setPrefs, q, status, allowed, playPause, again, prompt, acted, waiting, id };
}
