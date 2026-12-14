// Runs the calendar reminders (feat_reminders_fix) for the whole app: takes over the old one-switch reminders once, follows
// dashboard changes to event dates, schedules the next firings on a phone at every app start, and runs the page clock on the web.
import { useEffect } from 'react';
import { useContent } from '@/content';
import { useAppLang } from '@/onboarding/store';
import { useEvents } from './hooks';
import { migrateOld, setReminderLang, startWebClock, syncWithEvents } from './remindStore';

export function ReminderEngine() {
  const { on } = useContent();
  const enabled = on('reminders_fix');
  const events = useEvents();
  const lang = useAppLang();
  useEffect(() => { setReminderLang(lang); }, [lang]);
  useEffect(() => (enabled ? startWebClock() : undefined), [enabled]);
  useEffect(() => {
    if (!enabled) return;
    migrateOld(events).then(() => syncWithEvents(events)).catch(() => {});
  }, [enabled, events]);
  return null;
}
