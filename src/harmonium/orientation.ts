// Android and iOS: the harmonium's playing screens lock the phone sideways the moment they open, and the lock goes
// back to the app's normal lock (upright on a phone) when the person leaves (Back, a tab, another screen), when the app goes to
// the background, or if the screen fails. expo-screen-orientation is part of Expo Go and was already in the app,
// so this needs no new store build. The web version is orientation.web.ts.
import { useCallback } from 'react';
import { AppState, Dimensions } from 'react-native';
import { normalOrientation } from '@/layout';
import { useFocusEffect } from 'expo-router';
import * as ScreenOrientation from 'expo-screen-orientation';
import { createOrientationLock } from './landscape';

export type SidewaysState = {
  overlay: boolean; // the web version is upright and asks the person to turn the phone
  dismiss: () => void; // play upright anyway
  turn?: () => void; // web: try full screen plus the browser's orientation lock (only where the browser allows it)
};

// Back to the app's normal lock: upright on a phone, free on a tablet (src/layout.ts normalOrientation).
const normalLock = () => {
  const { width, height } = Dimensions.get('screen');
  return normalOrientation(width, height) === 'any' ? ScreenOrientation.OrientationLock.DEFAULT : ScreenOrientation.OrientationLock.PORTRAIT_UP;
};
const lock = createOrientationLock({
  // A lesson step: follow the phone (any way the app's config allows), so reading upright is never turned.
  free: () => ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.DEFAULT),
  landscape: () => ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE),
  normal: () => ScreenOrientation.lockAsync(normalLock()),
});

const noop = () => {};

// active false: a reading step, so the phone stays upright until the person starts playing.
export function useSideways(active = true): SidewaysState {
  useFocusEffect(useCallback(() => {
    if (!active) return;
    const release = lock.hold();
    lock.setBackground(AppState.currentState === 'background');
    const sub = AppState.addEventListener('change', (s) => lock.setBackground(s === 'background'));
    // Runs on blur and on unmount, so leaving, Back and a screen that fails (its error boundary unmounts it) all let go.
    return () => { sub.remove(); release(); };
  }, [active]));
  return { overlay: false, dismiss: noop };
}

// A lesson step with keys: the screen follows how the phone is held, never turns it and never asks for it. Upright it
// lays out with the lesson above and the keys below (at most 40% of the height); turned, it uses the sideways layout.
export function useFollowPhone(active = true) {
  useFocusEffect(useCallback(() => {
    if (!active) return;
    const release = lock.hold('free');
    lock.setBackground(AppState.currentState === 'background');
    const sub = AppState.addEventListener('change', (s) => lock.setBackground(s === 'background'));
    return () => { sub.remove(); release(); };
  }, [active]));
}
