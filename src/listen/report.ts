// Tells the server that a row of one of the app's lists did not play here, so the dashboard can show a failure count and
// the app can say "Not available now" before the tap when it keeps failing (backend/listenfail.js). Only the list, the
// row id and one reason word are sent: no address, device, account or audio. Fire and forget: a failed report is dropped.
import { API_URL } from '@/content';
import { failReason, type ReportRow } from './logic';

export function reportFailure(report: ReportRow | undefined, raw: string | null | undefined) {
  if (!API_URL || !report) return;
  fetch(`${API_URL}/api/listen/failed`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ list: report.list, id: report.id, reason: failReason(raw) }),
  }).catch(() => {});
}
