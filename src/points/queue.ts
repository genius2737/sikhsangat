// Points on the phone (feat_points): the list of finished paaths and malas, kept without an account (a guest) and sent
// to the server when there is an account and a connection. Pure parts only: no React, no storage (tested with Node,
// src/points/queue.test.mjs). The server works the points out again from the events; nothing here is trusted by it.
import { compute, cleanEvent, DEFAULT_CONFIG, type PointsConfig, type PointsEvent, type Result } from '../../backend/points.js';

export const KEY = 'sangat-saathi:points:v1'; // { events: PointsEvent[], sent: string[] }
export const MAX_EVENTS = 2000; // oldest first out
export const BATCH = 100; // the server takes at most 100 events a call

export type Local = { events: PointsEvent[]; sent: string[] };
export const empty = (): Local => ({ events: [], sent: [] });

export function parse(raw: string | null | undefined): Local {
  try {
    const v = JSON.parse(raw || '');
    const events = Array.isArray(v.events) ? v.events.filter((e: any) => e && typeof e.id === 'string' && Number.isFinite(e.ts)).slice(-MAX_EVENTS) : [];
    const sent = Array.isArray(v.sent) ? v.sent.filter((s: unknown) => typeof s === 'string').slice(-MAX_EVENTS) : [];
    return { events, sent };
  } catch { return empty(); }
}

const rid = () => Array.from({ length: 16 }, () => Math.floor(Math.random() * 36).toString(36)).join('');

// A new event for a paath or mala that just finished. tz is the phone's time zone at that moment.
export function makeEvent(type: 'paath' | 'mala', durationSec: number, baniId?: number, now = Date.now()): PointsEvent {
  let tz = '';
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { /* keep empty */ }
  return { id: rid(), type, ...(type === 'paath' ? { baniId } : {}), ts: now, durationSec: Math.round(durationSec), tz, tzOffsetMin: -new Date(now).getTimezoneOffset() } as PointsEvent;
}

// Keeps it only if the rules of the server would keep it (not too fast, a real bani), and never twice.
export function record(local: Local, e: PointsEvent, cfg: PointsConfig = DEFAULT_CONFIG, now = Date.now()): Local {
  if ('reject' in cleanEvent(e, cfg, now) || local.events.some((x) => x.id === e.id)) return local;
  return { ...local, events: [...local.events, e].slice(-MAX_EVENTS) };
}

// What still has to go to the server, in batches.
export const unsent = (local: Local): PointsEvent[] => { const s = new Set(local.sent); return local.events.filter((e) => !s.has(e.id)); };
export const nextBatch = (local: Local): PointsEvent[] => unsent(local).slice(0, BATCH);

// After a call: every event the server answered about (kept, already had, or refused for good) is done and is not sent
// again. A refused event is also dropped from the list, so a refused one never keeps points on the phone.
export function afterSend(local: Local, sentIds: string[], rejectedIds: string[] = []): Local {
  const gone = new Set(rejectedIds);
  return { events: local.events.filter((e) => !gone.has(e.id)), sent: [...new Set([...local.sent, ...sentIds])].slice(-MAX_EVENTS) };
}

// Guest points shown on the phone, worked out the same way as the server.
export const guestPoints = (local: Local, cfg: PointsConfig = DEFAULT_CONFIG, now = Date.now()): Result => compute(local.events, cfg, { now });
// After sign-in the phone's guest events are all offered: the person chooses; "move" is to send them, "keep" leaves them here.
export const offerCount = (local: Local) => unsent(local).length;
