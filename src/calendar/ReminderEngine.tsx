// Runs the calendar reminders (feat_reminders_fix) for the whole app: takes over the old one-switch reminders once, follows
// dashboard changes to event dates, schedules the next firings on a phone at every app start, and runs the page clock on the web.
// When the app comes back to the front, a phone whose permission or time zone changed meanwhile is scheduled again.
import { useEffect } from 'react';
import { AppState, Platform } from 'react-native';
import { useContent } from '@/content';
import { useAppLang, useOnboarding } from '@/onboarding/store';
import { useChromeLang } from '@/chrome/useChrome';
import { setDailyLang } from '@/notifications';
import { syncAlerts } from '@/alerts/store';
import { syncQuoteReminder } from '@/dailyquote/remind';
import { useEvents } from './hooks';
import { migrateOld, rescheduleIfChanged, setReminderLang, startWebClock, syncWithEvents } from './remindStore';

export function ReminderEngine() {
  const { on } = useContent();
  const enabled = on('reminders_fix');
  const events = useEvents();
  const lang = useAppLang();
  useEffect(() => { setReminderLang(lang); }, [lang]);
  // The daily Hukamnama, Amrit Vela and Nitnem reminders too, once the saved language has been read.
  const pageLang = useChromeLang();
  const { ready } = useOnboarding();
  useEffect(() => { if (ready) setDailyLang(pageLang).catch(() => {}); }, [ready, pageLang]);
  // The Pangti's own daily reminder, on the phone only.
  const quoteOn = on('daily_quote');
  useEffect(() => { if (ready && Platform.OS !== 'web') syncQuoteReminder(pageLang, quoteOn).catch(() => {}); }, [ready, pageLang, quoteOn]);
  // News and Hukamnama alerts (src/alerts): the server is told of this phone's or browser's choice again, once a day.
  useEffect(() => { if (ready) syncAlerts(pageLang).catch(() => {}); }, [ready, pageLang]);
  useEffect(() => (enabled ? startWebClock() : undefined), [enabled]);
  useEffect(() => {
    if (!enabled) return;
    migrateOld(events).then(() => syncWithEvents(events)).catch(() => {});
  }, [enabled, events, lang]); // a new language writes them again
  useEffect(() => {
    if (!enabled || Platform.OS === 'web') return;
    const sub = AppState.addEventListener('change', (a) => { if (a === 'active') rescheduleIfChanged().catch(() => {}); });
    return () => sub.remove();
  }, [enabled]);
  return null;
}
