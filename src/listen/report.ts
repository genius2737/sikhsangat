// Tells the server that a Radio or Kirtan row's official stream or embed player did not play here (feat_radio), so the
// dashboard can show a failure count beside the row (backend/listenfail.js). Only the list, the row id and one reason
// word are sent: no address, device, account or audio. Fire and forget: a failed report is simply dropped.
import { API_URL } from '@/content';
import { failReason } from './logic';

export function reportFailure(report: { list: 'radio' | 'kirtan'; id: string } | undefined, raw: string | null | undefined) {
  if (!API_URL || !report) return;
  fetch(`${API_URL}/api/listen/failed`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ list: report.list, id: report.id, reason: failReason(raw) }),
  }).catch(() => {});
}
