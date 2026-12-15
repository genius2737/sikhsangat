import { useCallback, useEffect, useState } from 'react';
import { AccessibilityInfo, AppState } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { dayKey, msToMidnight } from './logic';
import { useDisplay } from '@/display/context';

const KEEP_AWAKE_TAG = 'simran';

// Screen stays on only while the Simran tab is focused; released when you switch tabs or leave.
export function useKeepAwakeWhileFocused() {
  useFocusEffect(useCallback(() => {
    activateKeepAwakeAsync(KEEP_AWAKE_TAG).catch(() => {});
    return () => { deactivateKeepAwake(KEEP_AWAKE_TAG).catch(() => {}); };
  }, []));
}

// True when the OS or the person (Settings > Display) asks for reduced motion. Follows changes while the app is open.
export function useReducedMotion() {
  const chosen = useDisplay().reduceMotion;
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled().then((v) => { if (live) setReduced(v); }).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => { live = false; sub.remove(); };
  }, []);
  return chosen || reduced;
}

// Today's local day key, updated at midnight and when the app comes back to the foreground.
export function useToday() {
  const [today, setToday] = useState(dayKey);
  useEffect(() => {
    const t = setTimeout(() => setToday(dayKey()), msToMidnight());
    return () => clearTimeout(t);
  }, [today]);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => { if (s === 'active') setToday(dayKey()); });
    return () => sub.remove();
  }, []);
  return today;
}
