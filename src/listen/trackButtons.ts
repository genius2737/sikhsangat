// The phone's lock screen, notification and headset buttons for the shared player (docs/LOCK-SCREEN.md). Pure: the player
// and the native helper are handed in, so it runs under plain Node tests (src/listen/trackButtons.test.mjs).
//
// What the lock screen shows, for kirtan, paath, katha and everything else that plays through the app's list alike:
//   a recording in a list    Previous, Play / Pause, Next. Each only while there is one: no Previous on the first, no Next
//                            on the last; Shuffle and Repeat all count as in the player (src/listen/queue.ts).
//   a recording on its own   Back 10 s, Play / Pause, Forward 10 s, as before.
//   live radio               Play / Pause.
// The position bar stays for every recording. Without the native helper (Expo Go, an older build, or a phone where it could
// not be put up) every recording shows Back 10 s and Forward 10 s, as before.
import type { ListenItem } from './logic';
import type { MediaMeta } from './mediaSession';

export type TrackButtons = { next: boolean; previous: boolean };
export type TrackAction = 'next' | 'previous';
export type LockOptions = { isLiveStream: true } | { showSeekForward: boolean; showSeekBackward: boolean };

export const NO_BUTTONS: TrackButtons = { next: false, previous: false };

export function buttonsFor(o: { kind: ListenItem['kind']; hasNext: boolean; hasPrev: boolean }): TrackButtons {
  return o.kind === 'radio' ? NO_BUTTONS : { next: o.hasNext, previous: o.hasPrev };
}

// The phone has room for one pair beside Play / Pause (iOS shows only the seconds when both pairs are on), so the seconds
// give way while there is a next or a previous.
export function lockOptions(kind: ListenItem['kind'], b: TrackButtons, tracks: boolean): LockOptions {
  if (kind === 'radio') return { isLiveStream: true };
  const seconds = !(tracks && (b.next || b.previous));
  return { showSeekForward: seconds, showSeekBackward: seconds };
}

// One press can arrive twice (a headset that sends its key by two ways), and a press can meet a track that has just
// started by itself or from a button in the app. Inside SAME_PRESS_MS of either it is not a second jump.
// `at`: when the phone got the press. A slow or just woken phone can hand two presses to the app together, a second or more
// after the first (seen on Android 16, 27 December 2026): by the time they arrive they look like one press sent twice.
export const SAME_PRESS_MS = 300;
export function pressGate(now: () => number = Date.now) {
  let last: { action: TrackAction; at: number } | null = null;
  let started = -Infinity;
  let pressed: number | null = null; // while an allowed press is carried out: the track it starts began with that press
  return {
    started() { started = pressed ?? now(); },
    allow(action: TrackAction, given?: number): boolean {
      const at = given ?? now();
      if (at - started < SAME_PRESS_MS) return false;
      if (last && last.action === action && at - last.at < SAME_PRESS_MS) return false;
      last = { action, at };
      pressed = given ?? null;
      return true;
    },
    done() { pressed = null; },
  };
}

// Android: expo-audio gives the phone's sound (audio focus) back each time its player stops for a moment, also while it loads
// after a jump or on a slow line, and then goes on without asking again: a call or another player did not stop the recording.
// Its play asks again when that is needed, and changes nothing else while the sound is on.
// "Is it still playing?" and that play are two calls to the phone, and the listener's Pause (or a call) can fall between them:
// the play then undid it, and the recording went on (Android 16, 29 December 2026: Pause pressed just as a track started). The
// phone's report of that Pause arrives after the asking, so a report of a Pause while the player plays only because of the
// asking stops it again. But Pause and then Play on a headset, on a busy phone, looks the same when the report of that Pause arrives: the player
// plays already. The phone tells of a Play that was pressed before it tells that the player plays (TrackButtonsPlayer.kt), so the next word
// decides: a press of Play, and it goes on; "it plays", and nobody pressed (Android 14 and 16, 3 January 2027: it stayed paused).
//   heard    every report of the player
//   ask      Play was pressed on the lock screen, in the notification or on a headset: the sound has started already
//   chosen   the app itself is about to play: a late report of an older Pause no longer counts
//   change   the app is about to pause this track and put in another: what the phone told of the old one until then is still on its way on a busy
//            phone. It is not the new one playing, and that Pause is the app's own (Android 16, 2 January 2027: after Next the track stayed paused)
export function soundHold(player: { readonly playing: boolean; play: () => void; pause: () => void }, android: boolean) {
  let on = false;
  let asked = false; // the last play from here was only the asking
  let doubt = false; // a Pause was told of, and the player plays: by the asking, or because Play was pressed?
  let stopped = false; // paused here, for a Pause that the asking had undone
  let older = false; // reports of the track before, up to the app's own Pause of it
  const ask = () => { if (player.playing) { asked = true; player.play(); } };
  return {
    heard(s: { playing: boolean; isBuffering: boolean; isLoaded: boolean }) {
      if (!android) return;
      const now = s.playing && !s.isBuffering;
      if (older) {
        older = s.playing;
        on = now;
        return;
      }
      if (doubt && now) {
        doubt = false;
        if (player.playing) { stopped = true; player.pause(); }
      } else if (asked && s.isLoaded && !s.playing && !s.isBuffering) {
        asked = false;
        doubt = player.playing;
      } else if (now && !on) ask();
      on = now;
    },
    ask() {
      if (!android || older) return;
      // Told of only after it plays (not the order above): paused from here already, for a Pause that is older than this Play.
      if (stopped) { stopped = false; asked = false; player.play(); return; }
      doubt = false;
      // Pressed while the last report still says playing: the report of an older Pause is on its way, and must not stop this Play.
      const late = on;
      ask();
      if (late) asked = false;
    },
    chosen() { asked = false; doubt = false; stopped = false; },
    change() { older = android && player.playing; },
  };
}

export type LockPlayer = {
  setActiveForLockScreen: (active: boolean, meta?: { title: string; artist: string; albumTitle: string }, options?: LockOptions) => void;
  clearLockScreenControls: () => void;
};
// modules/sangat-track-buttons, put into one shape for both phones by trackButtonsNative.ts.
export type NativeButtons = { before: () => void; set: (b: TrackButtons) => void };

const same = (a: TrackButtons, b: TrackButtons) => a.next === b.next && a.previous === b.previous;

// describe: the title, ragi and album of an item (metaOf in ./mediaSession, the same words as the website's lock screen).
export function lockScreen(player: LockPlayer, native: NativeButtons | null, describe: (it: ListenItem) => MediaMeta) {
  let helper = native;
  let shown: { item: ListenItem; buttons: TrackButtons } | null = null;

  const put = (b: TrackButtons) => { try { helper?.set(b); } catch { helper = null; } };
  function show(item: ListenItem, b: TrackButtons) {
    const m = describe(item);
    try { helper?.before(); } catch { helper = null; }
    player.setActiveForLockScreen(true, { title: m.title, artist: m.artist, albumTitle: m.album }, lockOptions(item.kind, b, !!helper));
    shown = { item, buttons: b };
    // Always, also with no buttons: Android has a new session after every call above, and iOS keeps the last ones.
    const had = !!helper;
    put(b);
    // The helper failed at this very moment: show the seconds instead.
    if (had && !helper && (b.next || b.previous)) show(item, b);
  }
  return {
    // A track starts: its title and buttons.
    show,
    // The list, Shuffle or Repeat changed while it plays.
    update(b: TrackButtons) {
      if (!shown || same(shown.buttons, b)) return;
      const before = lockOptions(shown.item.kind, shown.buttons, !!helper);
      const after = lockOptions(shown.item.kind, b, !!helper);
      // Seconds and track buttons change places: the player has to be shown again.
      if (JSON.stringify(before) !== JSON.stringify(after)) { show(shown.item, b); return; }
      shown.buttons = b;
      put(b);
    },
    clear() {
      shown = null;
      try { player.clearLockScreenControls(); } catch {}
      put(NO_BUTTONS);
    },
    // Another player of the app is about to take the lock screen (the affirmations sound): nothing of this one is offered
    // there, and its call starts clean like every other (before).
    lost() {
      try { helper?.before(); } catch { helper = null; }
      if (!shown) return;
      shown = null;
      put(NO_BUTTONS);
    },
    // Play after a pause: take the lock screen back if it was lost.
    back(item: ListenItem, b: TrackButtons) { if (!shown) show(item, b); },
    // The phone could not put the buttons up: Back 10 s and Forward 10 s from now on.
    unavailable() {
      if (!helper) return;
      helper = null;
      if (shown) show(shown.item, shown.buttons);
    },
  };
}
export type LockScreen = ReturnType<typeof lockScreen>;
