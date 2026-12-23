// The daily practice reminder (feat_harm_home), through the app's existing reminder code (setFeatureDaily in
// src/notifications.ts: a local notification at the same time every day, the way the Subliminal Affirmation reminder works).
// Phone only: a web page has no scheduler and cannot send a reminder while it is closed, and the screen says so.
import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { type Permission, setFeatureDaily } from '@/notifications';
import { cleanReminder, DEFAULT_REMINDER, parseReminder, type PracticeReminder } from './logic';

export const REMINDER_KEY = 'sangat-saathi:harmhome:reminder:v1';
export const REMINDER_ID = 'harmonium-practice-reminder';
export const reminderSupported = () => Platform.OS !== 'web';

// `words` are the notification's title and body in the app language.
export async function applyReminder(r: PracticeReminder, words: { title: string; body: string }, ask: boolean): Promise<Permission> {
  if (!reminderSupported()) return 'granted';
  try { return await setFeatureDaily(REMINDER_ID, cleanReminder(r), words.title, words.body, '/harmonium', ask); } catch { return 'denied'; }
}

export function useDailyReminder(words: { title: string; body: string }) {
  const [prefs, setPrefs] = useState<PracticeReminder>(DEFAULT_REMINDER);
  const [ready, setReady] = useState(false);
  const [permission, setPermission] = useState<Permission>('granted');
  const w = useRef(words);
  w.current = words;

  // Saved choice, then the schedule is made again in the current language (without asking for anything).
  useEffect(() => {
    let alive = true;
    AsyncStorage.getItem(REMINDER_KEY).catch(() => null).then((raw) => {
      if (!alive) return;
      const r = parseReminder(raw);
      setPrefs(r); setReady(true);
      if (r.enabled) applyReminder(r, w.current, false).then((p) => { if (alive && p !== 'granted') setPermission(p); });
    });
    return () => { alive = false; };
  }, []);
  // The language changed: the notification text changes with it.
  useEffect(() => {
    if (ready && prefs.enabled) applyReminder(prefs, words, false);
  }, [words.title, words.body]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = useCallback(async (next: PracticeReminder) => {
    const clean = cleanReminder(next);
    setPrefs(clean);
    const p = await applyReminder(clean, w.current, true);
    setPermission(p);
    // No permission: the reminder is not on, and the saved choice says so, so it is never shown on when nothing will come.
    const saved = clean.enabled && p !== 'granted' ? { ...clean, enabled: false } : clean;
    setPrefs(saved);
    AsyncStorage.setItem(REMINDER_KEY, JSON.stringify(saved)).catch(() => {});
  }, []);
  return { prefs, ready, permission, set, supported: reminderSupported() };
}
