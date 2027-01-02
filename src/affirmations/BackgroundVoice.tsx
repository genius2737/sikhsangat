// The background voice (feat_bg_voice): mounted once in the root layout, next to the faint-line layer. It draws nothing.
// It does nothing at all until the person pressed Start (the session lives in memory only). While running it reads the
// same line the faint layer shows for the same moment (see lineForSlot), at a low audible volume, and keeps going with
// the screen off: Android through the foreground service (modules/sangat-bgvoice), iPhone through the audio background
// mode, and the web only while the page is open (Media Session on an installed web app). Stop silences everything.
// At Very soft, Whisper and Completely silent it goes on behind everything, calls and other apps too (owner, 29 Dec 2026). Otherwise it
// is never heard over other sound (H16): when kirtan, radio or anything else plays, in this app or (Android) another, it
// stops and stays stopped until the person presses Play. An iPhone and a browser do not tell an app what other apps play.
import React, { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { usePathname } from 'expo-router';
import * as Speech from 'expo-speech';
import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import { useContent } from '@/content';
import { useOnboarding } from '@/onboarding/store';
import { useListen } from '@/listen/PlayerProvider';
import { useInPage } from '@/inpage/hooks';
import { ownSound } from './pages';
import { planFor } from './everywhere';
import { useBackgroundLines, useEverywhere, setEverywhere } from './everywhereStore';
import { useAffirmations } from './storage';
import { CAN_SILENT_LINE, silentLine, silentOf } from '@/silent/make';
import { RATE, allDayMayRun, effectiveVolume, isBehind, lineForSlot, loudHere } from './bgvoice';
import { getSession, setSilentNow, stopSession, useSession, voiceEvent, waitSession, useBgVoice } from './bgvoiceStore';
import { native, readBattery, type ServiceAction } from './bgvoiceNative';
import { recordingId } from './logic';
import { voiceForText } from './speak';
import { useVoices, voicesNow } from './voices';
import { VOICE_NOTICE, notificationWords, t3 } from './notice';

// Sound settings for the voice: it mixes with other apps (never stops them), plays with the screen off, and still plays
// with the phone's silent switch on (a deliberate choice: the person pressed Start to hear it).
export const VOICE_AUDIO_MODE = { playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'mixWithOthers', allowsRecording: false, shouldRouteThroughEarpiece: false } as const;
// The mode of the app's other players (src/listen/PlayerProvider.tsx), put back when the voice is quiet.
const PLAYBACK = { playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix', interruptionModeAndroid: 'doNotMix', allowsRecording: false, shouldRouteThroughEarpiece: false } as any;
const BEAT_MS = 500;
const CHECK_MS = 30000; // schedule and battery are looked at twice a minute

// A steady beat. In the Android app it comes from the service, because React Native's timers stop in the background.
function onBeat(fn: () => void): () => void {
  if (native) { const sub = native.addListener('onAction', (e) => { if (e.action === 'tick') fn(); }); return () => sub.remove(); }
  const id = setInterval(fn, BEAT_MS);
  return () => clearInterval(id);
}

export default function BackgroundVoice() {
  const { on } = useContent();
  const lang = useOnboarding().saved.lang;
  const ev = useEverywhere();
  const kept = useBgVoice();
  const vp = { ...kept, loud: loudHere(kept.loud, CAN_SILENT_LINE) };
  const session = useSession();
  const { prefs: aff, recordings } = useAffirmations();
  const listen = useListen();
  const phase = listen.phase;
  const kirtan = !!listen.item; // playing or paused: a recording of the app's own player is there
  const inPage = !!useInPage(); // a video or sound opened inside a page
  const path = usePathname();
  const otherAudio = phase === 'playing' || phase === 'buffering' || phase === 'loading' || inPage;
  const feature = on('bg_voice') && on('affirm_everywhere');
  const live = feature && session.running;
  const featureNow = useRef(feature);
  featureNow.current = feature;
  const { pool } = useBackgroundLines(ev);
  useVoices(live && vp.voiceOn);
  const plan = planFor(ev.speed, ev.intervalSec);

  // The latest values, read by timers without restarting them.
  const now = useRef({ vp, session, pool, recordings, quiet: false });
  // Nothing sounds before the Android helper has said that nothing else is playing (its "focus-held").
  const [clear, setClear] = useState(!native);
  const behind = isBehind(vp);
  const quiet = session.paused || session.waiting || (!behind && (otherAudio || !clear || ownSound(path)));
  now.current = { vp, session, pool, recordings, quiet };
  const speaking = useRef(0); // the line the computer voice is in the middle of, or 0
  const lineNo = useRef(0);
  const turn = useRef(0); // a silent line takes a moment to make: one that is no longer wanted is not played

  const voice = useAudioPlayer(null);
  const bg = useAudioPlayer(null);
  const bgUrl = behind ? '' : aff.bg?.url ?? '';
  const heard = !behind && (vp.voiceOn || !!bgUrl); // words alone are not sound: they need no quiet

  // Stop everything the voice started.
  const silence = () => {
    speaking.current = 0;
    turn.current++;
    setSilentNow(null);
    Speech.stop().catch(() => {});
    try { voice.pause(); } catch {}
    try { bg.pause(); } catch {}
  };

  // The mixing mode is for every player of the app, and a player asks the phone for the sound only in the players' own mode. Left on
  // under the words alone, or beside kirtan, a call did not stop the kirtan any more (read in expo-audio, 2 January 2027). So it is on
  // just around the start of a sound of our own (mixed). On Android never longer: kirtan begun while the voice speaks is started in the
  // same moment, before anything here can change the mode. Elsewhere it stays while the voice is the one sound.
  const stays = Platform.OS !== 'android' && live && (vp.voiceOn || !!bgUrl) && !kirtan;
  useEffect(() => {
    if (!stays) return;
    setAudioModeAsync(VOICE_AUDIO_MODE).catch(() => {});
    return () => { setAudioModeAsync(PLAYBACK).catch(() => {}); };
  }, [stays]);
  const mode = useRef({ stays, mixing: 0 });
  mode.current.stays = stays;
  // Also when nothing is played in the end (Stop while a line was being made), and with two at once only after the second.
  const mixed = (play: () => void) => {
    mode.current.mixing++;
    return setAudioModeAsync(VOICE_AUDIO_MODE).catch(() => {}).then(() => {
      try { play(); } finally {
        if (!--mode.current.mixing && !mode.current.stays) setAudioModeAsync(PLAYBACK).catch(() => {});
      }
    });
  };

  // The service follows the session.
  useEffect(() => {
    if (!live) return;
    // The notification: "Positive affirmations are on", with Pause / Resume and Turn off (allDayText.ts).
    const w = notificationWords(lang, false);
    if (native) { try { native.setSound(heard); native.start(w.title, w.text, w.pause, w.play, w.stop); } catch {} }
    const off = native?.addListener('onAction', (e: { action: ServiceAction }) => {
      if (e.action === 'stop') stopSession('user');
      else if (e.action === 'focus-held') setClear(true);
      // 'on' and 'battery' are OverlayDriver's.
      else if (e.action !== 'tick' && e.action !== 'on' && e.action !== 'battery') { voiceEvent(e.action); if (getSession().paused) silence(); }
    });
    return () => {
      off?.remove(); silence();
      if (native) setClear(false); // the next Start asks the helper again before anything sounds
      // Closing the app unmounts this while the session is still running: the service must carry on then (the words over other
      // apps and the voice go on, with the notification and its Stop button). Only a session that ended, or a feature switched
      // off, stops it.
      if (!getSession().running || !featureNow.current) { try { native?.stop(); } catch {} }
    };
  }, [live]);

  // The website: a browser has one place for a headset's keys. They are the voice's only while it is what is heard, and the kirtan's as
  // soon as there is a recording (src/listen/mediaSession.ts), as in BgVoiceService.kt (tellPhone).
  useEffect(() => {
    if (!live || !heard || kirtan || Platform.OS !== 'web' || typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    const ms = (navigator as any).mediaSession;
    try {
      if (typeof MediaMetadata !== 'undefined') ms.metadata = new MediaMetadata({ title: t3(VOICE_NOTICE, lang), artist: 'Sangat Saathi' });
      ms.setActionHandler('play', () => voiceEvent('play'));
      ms.setActionHandler('pause', () => { voiceEvent('pause'); silence(); });
      ms.setActionHandler('stop', () => stopSession('user'));
    } catch {}
    return () => { try { ['play', 'pause', 'stop'].forEach((a) => ms.setActionHandler(a, null)); ms.metadata = null; } catch {} };
  }, [live, heard, kirtan, lang]);

  // Keep the notification's button in step with Pause/Play (the service holds the wake lock only while playing).
  useEffect(() => { if (live) { try { native?.setSound(heard); native?.setPlaying(!session.paused && !session.waiting, ''); } catch {} } }, [live, session.paused, session.waiting, heard]);
  // Whatever was sounding stops at once, also on a page with a player of its own. The kirtan players get their own sound mode back.
  useEffect(() => { if (live && quiet) { silence(); if (clear) setAudioModeAsync(PLAYBACK).catch(() => {}); } }, [live, quiet, clear]);
  // After any pause the helper is asked again whether something else plays.
  useEffect(() => { if (session.paused || session.waiting) { if (native) setClear(false); } }, [session.paused, session.waiting]);
  // Kirtan, radio or a recording started in this app, or was already playing when Start or Play was pressed.
  useEffect(() => { if (live && heard && otherAudio && !session.paused) { voiceEvent('other-sound'); silence(); } }, [live, heard, otherAudio, session.paused]);
  // "Minimise when started" (Android only; the control is hidden elsewhere).
  useEffect(() => { if (live && vp.minimiseOnStart && native) { try { native.minimise(); } catch {} } }, [session.startedAt]);

  // Run all day: inside the chosen hours, above the battery stop. Outside the hours it waits; low battery stops it.
  useEffect(() => {
    if (!live || !vp.allDay.on || !native) { waitSession(false); return; }
    let last = 0;
    const check = () => {
      if (Date.now() - last < CHECK_MS) return;
      last = Date.now();
      const b = readBattery();
      if (!allDayMayRun({ ...vp.allDay, on: true, schedule: { ...vp.allDay.schedule, on: false } }, new Date(), b.level, b.charging)) { stopSession('battery'); return; }
      const inside = allDayMayRun(vp.allDay, new Date(), b.level, b.charging);
      waitSession(!inside);
      if (!inside) silence();
    };
    check();
    return onBeat(check);
  }, [live, vp.allDay]);

  // Stopping from here also ends the faint lines; a normal Stop must leave nothing running.
  useEffect(() => { if (feature && !session.running && session.stopped) setEverywhere({ on: false }); }, [session.running, session.stopped, feature]);

  // The background sound (the track chosen in the affirmation player), under the voice, at its own volume.
  useEffect(() => {
    try {
      if (!live || quiet || !bgUrl) { bg.pause(); return; }
    } catch { return; }
    // The mixing mode first: in the players' own mode this sound would ask the phone for silence and so stop our own voice.
    let still = true;
    mixed(() => {
      if (!still) return;
      try {
        bg.replace({ uri: bgUrl, name: aff.bg?.title ?? 'Background' });
        bg.loop = true;
        bg.volume = now.current.vp.bgSoundVolume;
        bg.play();
      } catch {}
    });
    return () => { still = false; };
  }, [live, quiet, bgUrl]);
  useEffect(() => { try { bg.volume = vp.bgSoundVolume; } catch {} }, [bg, vp.bgSoundVolume]);

  // The voice: one line per time slot since Start, the same line the faint layer shows for that slot.
  useEffect(() => {
    if (!live || !vp.voiceOn) return;
    const slotNow = () => Math.floor((Date.now() - now.current.session.startedAt) / plan.gap);
    let last = Math.max(0, slotNow()); // the first line comes one beat after Start, like the faint line
    const speak = () => {
      const c = now.current;
      const slot = slotNow();
      if (slot <= last) return;
      last = slot;
      if (c.quiet) return;
      const line = lineForSlot(c.pool, c.session.seed, slot);
      if (!line) return;
      let sound = 'free';
      try { sound = native?.soundState() ?? 'free'; } catch {}
      if (sound === 'incall' && !isBehind(c.vp)) return; // never talk over a phone call
      // Sound from an app that does not announce itself to the phone: this line is left out. Our own sounds count as
      // "playing" for the phone too, so they are not taken for another app.
      if (sound === 'other' && !isBehind(c.vp) && !bg.playing && !voice.playing && !speaking.current) return;
      const vol = effectiveVolume(c.vp);
      Speech.stop().catch(() => {});
      const mine = c.vp.source === 'mine' ? c.recordings[recordingId(line)] : '';
      // A Punjabi or Hindi line is read only by a voice of its language; with none on the phone it is only shown.
      const by = mine ? null : voiceForText(line.text, voicesNow(), c.vp.voiceId);
      if (!mine && !by) { turn.current++; setSilentNow(null); return; }
      if (c.vp.loud === 'silent') {
        // Never the ordinary voice in its place: a line that cannot be made is left out.
        const my = ++turn.current;
        try { voice.pause(); } catch {}
        (mine ? silentOf(mine) : silentLine(line.text, by!.voice, RATE[c.vp.speed])).then((s) => mixed(() => {
          if (my !== turn.current || now.current.quiet || now.current.vp.loud !== 'silent' || !getSession().running) return;
          voice.replace({ uri: s.uri }); voice.volume = vol; voice.play();
          setSilentNow({ levels: s.levels, startedAt: Date.now(), seconds: s.seconds });
        })).catch(() => {});
        return;
      }
      turn.current++;
      setSilentNow(null);
      if (mine) {
        mixed(() => {
          if (now.current.quiet || !getSession().running) return; // other sound started, or Stop was pressed, in between
          try { voice.replace({ uri: mine }); voice.volume = vol; voice.play(); } catch {}
        });
      } else {
        const id = ++lineNo.current;
        const over = () => { if (speaking.current === id) speaking.current = 0; };
        speaking.current = id;
        Speech.speak(line.text, { volume: vol, rate: RATE[c.vp.speed], voice: by!.voice || undefined, language: by!.language, onDone: over, onStopped: over, onError: over });
      }
    };
    const off = onBeat(speak);
    return () => { off(); turn.current++; setSilentNow(null); Speech.stop().catch(() => {}); try { voice.pause(); } catch {} };
  }, [live, vp.voiceOn, plan.gap, session.startedAt]);

  return null;
}
