// May the Gurbani alarm ring at its exact minute on this Android phone? Read from the app's own helper (modules/sangat-bgvoice).
// 'unknown' on an iPhone, on the web, and in a build without the helper: then nothing is said.
import { native } from '@/affirmations/bgvoiceNative';
import { exactState, type ExactState } from './logic';

export function readExact(): ExactState {
  try { return exactState(native?.exactAlarmsAllowed ? native.exactAlarmsAllowed() : null); } catch { return 'unknown'; }
}

// The phone's own "Alarms & reminders" page for this app, where the person allows it.
export function openExact() { try { native?.openExactAlarmSettings(); } catch {} }
