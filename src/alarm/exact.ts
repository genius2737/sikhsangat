// May the Gurbani alarm ring at its exact minute on this Android phone? Read from the app's own helper (modules/sangat-bgvoice).
// 'unknown' on an iPhone, on the web, and in a build without the helper: then nothing is said.
import { native } from '@/affirmations/bgvoiceNative';
import { Linking } from 'react-native';
import { exactState, type ExactState } from './logic';

export function readExact(): ExactState {
  try { return exactState(native?.exactAlarmsAllowed ? native.exactAlarmsAllowed() : null); } catch { return 'unknown'; }
}

// The phone's own "Alarms & reminders" page for this app; a phone without that page opens the app's page in Settings.
export function openExact() {
  let opened = false;
  try { opened = !!native?.openExactAlarmSettings?.(); } catch {}
  if (!opened) Linking.openSettings().catch(() => {});
}
