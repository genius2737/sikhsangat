// The native helper for Next and Previous on the lock screen, the notification and headsets (modules/sangat-track-buttons;
// docs/LOCK-SCREEN.md). Null on the web (the browser's own Media Session does it, mediaSession.ts), in Expo Go and in a
// build made before it; every caller works without it.
import { Platform } from 'react-native';
import { requireOptionalNativeModule } from 'expo';
import type { AudioPlayer } from 'expo-audio';
import type { NativeButtons, TrackAction } from './trackButtons';

// 'play' (Android): Play was pressed on the lock screen, in the notification or on a headset.
export type PhoneAction = TrackAction | 'play' | 'unavailable';
type Listener = { addListener(event: 'onTrackButton', f: (e: { action: PhoneAction; at?: number }) => void): { remove(): void } };
type Ios = Listener & { beforeLockScreen(): void; setTrackButtons(next: boolean, previous: boolean): void };
type Android = Listener & { setTrackButtons(player: AudioPlayer, next: boolean, previous: boolean): void };

const module = Platform.OS === 'web' ? null : requireOptionalNativeModule<Ios | Android>('SangatTrackButtons');

export function nativeButtons(player: AudioPlayer): NativeButtons | null {
  if (!module) return null;
  if (Platform.OS === 'ios') {
    const m = module as Ios;
    return { before: () => m.beforeLockScreen(), set: (b) => m.setTrackButtons(b.next, b.previous) };
  }
  const m = module as Android;
  return { before: () => {}, set: (b) => m.setTrackButtons(player, b.next, b.previous) };
}

// `at` (Android): when the phone got the press, on the same clock as Date.now().
export function onTrackButton(f: (action: PhoneAction, at?: number) => void): () => void {
  const sub = module?.addListener('onTrackButton', (e) => f(e.action, e.at));
  return () => sub?.remove();
}

// The affirmations sound has a player of its own and shows itself on the lock screen (src/affirmations/player.ts).
const lostListeners = new Set<() => void>();
export function lockScreenTaken() { lostListeners.forEach((f) => f()); }
export function onLockScreenTaken(f: () => void): () => void { lostListeners.add(f); return () => { lostListeners.delete(f); }; }
