// Positive affirmations over other apps, and the voice after the app is closed (Android): mounted once in the root layout,
// next to the background voice. It draws nothing itself. While a session runs (the person pressed Start) it hands the Android
// helper (modules/sangat-bgvoice) the next lines and their timing, and whether "over other apps" is on and allowed. The helper
// draws inside the same foreground service as the voice, so the words continue with the screen off and after the app is
// closed; Stop in the notification (or in the app) ends them. Nothing happens on the web, on iPhone or in Expo Go: `native`
// is null there. When the app is closed this component simply stops existing: it must not clear the helper then, so the
// helper is told to stop drawing only by a new message (draw: false) or by its own Stop.
import { useEffect, useRef } from 'react';
import { AppState, Platform } from 'react-native';
import { useContent } from '@/content';
import { useDark } from '@/store';
import { useReducedMotion } from '@/simran/hooks';
import { useListen } from '@/listen/PlayerProvider';
import { useOnboarding } from '@/onboarding/store';
import { setEverywhere, useBackgroundLines, useEverywhere } from './everywhereStore';
import { adoptSession, getSession, stopSession, useBgVoice, useSession } from './bgvoiceStore';
import { notificationWords } from './notice';
import { RATE, effectiveVolume } from './bgvoice';
import { native } from './bgvoiceNative';
import { voiceForAll } from './speak';
import { useVoices } from './voices';
import { buildOverlay, mayDrawOver, needsRefresh, overlayState, type OverlayConfig } from './overlay';

export default function OverlayDriver() {
  const { on } = useContent();
  const ev = useEverywhere();
  const vp = useBgVoice();
  const session = useSession();
  const dark = useDark();
  const still = useReducedMotion();
  const audio = useListen().phase === 'playing';
  const { pool } = useBackgroundLines(ev);
  const sent = useRef<OverlayConfig | null>(null);
  const lang = useOnboarding().saved.lang;

  const live = on('bg_voice') && on('affirm_everywhere') && session.running && Platform.OS === 'android' && !!native;

  // The app was closed while it ran and has been opened again: pick the running session up (same start time, same order of
  // lines) rather than showing "not running" while the notification is still up.
  useEffect(() => {
    if (!native) return;
    try {
      if (native.isRunning() && !getSession().running) {
        const raw = native.overlaySession();
        const o = raw ? JSON.parse(raw) : null;
        if (o && Number.isFinite(o.startedAt) && Number.isFinite(o.seed)) adoptSession(o.startedAt, o.seed, !native.isPlaying());
        else native.stop(); // a notification with nothing behind it: remove it
      }
    } catch {}
  }, []);

  // The notification's words (On, Pause / Resume, Turn off, and the Off notification's Turn on) and the person's "start
  // again after the phone restarts" choice, kept by the helper so they work with the app closed or after a restart.
  useEffect(() => {
    if (!native) return;
    try { native.allDaySetup(JSON.stringify(notificationWords(lang, vp.restartAfterBoot))); } catch {}
  }, [lang, vp.restartAfterBoot]);

  // The helper turned itself on (Turn on in its Off notification) or stopped at the battery stop: follow it.
  useEffect(() => {
    if (!native) return;
    const sub = native.addListener('onAction', (e) => {
      if (e.action === 'battery') { stopSession('battery'); return; }
      if (e.action !== 'on' || getSession().running) return;
      try {
        const raw = native!.overlaySession();
        const o = raw ? JSON.parse(raw) : null;
        if (o && Number.isFinite(o.startedAt) && Number.isFinite(o.seed)) { setEverywhere({ on: true, paused: false }); adoptSession(o.startedAt, o.seed); }
      } catch {}
    });
    return () => sub.remove();
  }, []);

  // The helper draws only while the app is not on screen: inside the app the app's own layer shows the words.
  useEffect(() => {
    if (!live || !native) return;
    const set = (s: string) => { try { native!.setAppForeground(s === 'active'); } catch {} };
    set(AppState.currentState);
    const sub = AppState.addEventListener('change', set);
    return () => sub.remove();
  }, [live]);

  const voices = useVoices(live && vp.voiceOn);
  const wantDraw = vp.overOtherApps && mayDrawOver(audio);
  useEffect(() => {
    if (!native || !live) { sent.current = null; return; }
    let canDraw = false;
    if (wantDraw) {
      let allowed = false;
      let inBuild = false;
      try { allowed = native.canDrawOverlays(); inBuild = native.overlayInBuild(); } catch {}
      canDraw = overlayState({ os: 'android', hasNative: true, inBuild, wanted: true, noticeAccepted: ev.noticeAccepted, granted: allowed }) === 'ok';
    }
    // The helper is told one voice. With none for the language of these lines it only shows them.
    const by = voiceForAll(pool.map((l) => l.text), voices, vp.voiceId);
    const voice = { on: vp.voiceOn && vp.source === 'device' && by !== null, volume: effectiveVolume(vp), rate: RATE[vp.speed], voiceId: by ?? '' };
    const send = () => {
      const cfg = buildOverlay({ pool, seed: session.seed, startedAt: session.startedAt, now: Date.now(), prefs: ev, dark, still, draw: canDraw, voice, allDay: vp.allDay, keepAwake: vp.voiceOn });
      if (!cfg) { sent.current = null; try { native!.overlayClear(); } catch {} return; }
      sent.current = cfg;
      try { native!.overlayConfigure(JSON.stringify(cfg)); } catch {}
    };
    send();
    // While the app is alive, give the helper a fresh window of lines before the old one runs out. The helper's own counting
    // carries on if the app is closed. (No clean-up that clears the helper: closing the app unmounts this too.)
    const sub = native.addListener('onAction', (e) => {
      if (e.action === 'tick' && sent.current && needsRefresh(sent.current, Date.now())) send();
    });
    return () => sub.remove();
  }, [live, wantDraw, pool, session.seed, session.startedAt, ev.speed, ev.intervalSec, ev.opacity, ev.place, ev.size, ev.colour, ev.noticeAccepted, dark, still, vp.voiceOn, vp.source, vp.volume, vp.ownVolume, vp.speed, vp.voiceId, vp.allDay, voices]);

  // When a session ends (Stop, battery, the feature switched off) the helper's own Stop clears what it was given.
  return null;
}
