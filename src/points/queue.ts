// Points on the phone (feat_points): the list of finished paaths and malas, kept without an account (a guest) and sent
// to the server when there is an account and a connection. Pure parts only: no React, no storage (tested with Node,
// src/points/queue.test.mjs). The server works the points out again from the events; nothing here is trusted by it.
import { compute, cleanEvent, DEFAULT_CONFIG, type PointsConfig, type PointsEvent, type Result } from '../../backend/points.js';

export const KEY = 'sangat-saathi:points:v1'; // { events: PointsEvent[], sent: string[] }
export const MAX_EVENTS = 2000; // oldest first out
export const BATCH = 100; // the server takes at most 100 events a call

// `time` is the reading or counting time gathered towards the next paath or mala; `malas` how many of a day's malas
// have been taken into account; `owner` the account the events on this phone belong to ('' while a guest).
export type Local = { events: PointsEvent[]; sent: string[]; owner: string; time: Record<string, { sec: number; at: number }>; malas: Record<string, number> };
export const empty = (): Local => ({ events: [], sent: [], owner: '', time: {}, malas: {} });
const KEEP_TIME_MS = 12 * 3600000; // a paath left half read is not finished days later on yesterday's time
const MAX_STEP = 60; // seconds one gap between two taps, or one tick, may add

export function parse(raw: string | null | undefined): Local {
  try {
    const v = JSON.parse(raw || '');
    const events = Array.isArray(v.events) ? v.events.filter((e: any) => e && typeof e.id === 'string' && Number.isFinite(e.ts)).slice(-MAX_EVENTS) : [];
    const sent = Array.isArray(v.sent) ? v.sent.filter((s: unknown) => typeof s === 'string').slice(-MAX_EVENTS) : [];
    const time: Local['time'] = {}, malas: Local['malas'] = {};
    for (const [k, x] of Object.entries<any>(v.time || {}).slice(0, 200)) if (x && Number.isFinite(x.sec) && Number.isFinite(x.at)) time[k] = { sec: x.sec, at: x.at };
    for (const [k, n] of Object.entries<any>(v.malas || {}).slice(-60)) if (Number.isFinite(n)) malas[k] = n;
    return { events, sent, owner: typeof v.owner === 'string' ? v.owner : '', time, malas };
  } catch { return empty(); }
}

const rid = () => Array.from({ length: 16 }, () => Math.floor(Math.random() * 36).toString(36)).join('');

// The phone's time zone at a moment. The figures of a guest need it too: with no event yet "today" was the day in UTC,
// so before 5:30 in the morning in India the Seva page still showed yesterday.
export function phoneZone(now = Date.now()): { tz: string; tzOffsetMin: number } {
  let tz = '';
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { /* keep empty */ }
  return { tz, tzOffsetMin: -new Date(now).getTimezoneOffset() };
}
// A new event for a paath or mala that just finished. tz is the phone's time zone at that moment.
export function makeEvent(type: 'paath' | 'mala', durationSec: number, baniId?: number, now = Date.now()): PointsEvent {
  const { tz, tzOffsetMin } = phoneZone(now);
  return { id: rid(), type, ...(type === 'paath' ? { baniId } : {}), ts: now, durationSec: Math.round(durationSec), tz, tzOffsetMin } as PointsEvent;
}

// Keeps it only if the rules of the server would keep it (not too fast, a real bani), and never twice.
export function record(local: Local, e: PointsEvent, cfg: PointsConfig = DEFAULT_CONFIG, now = Date.now()): Local {
  if ('reject' in cleanEvent(e, cfg, now) || local.events.some((x) => x.id === e.id)) return local;
  return { ...local, events: [...local.events, e].slice(-MAX_EVENTS) };
}

export const timeKey = (type: 'paath' | 'mala', baniId?: number) => (type === 'mala' ? 'mala' : `b${baniId}`);

// Adds time spent reading a bani, or counting towards a mala.
export function spend(local: Local, key: string, sec: number, now = Date.now()): Local {
  const old = local.time[key];
  const had = old && now - old.at < KEEP_TIME_MS ? old.sec : 0;
  return { ...local, time: { ...local.time, [key]: { sec: had + Math.max(0, Math.min(MAX_STEP, sec)), at: now } } };
}
// The time since the last tap or tick of `key` (0 for the first).
export const since = (local: Local, key: string, now = Date.now()) => {
  const old = local.time[key];
  return old ? Math.max(0, Math.min(MAX_STEP, (now - old.at) / 1000)) : 0;
};

// One reading is one paath. `counted`: this visit's paath has been taken; `ended`: the last line is on screen now. A phone
// left open on the last line gathers no more time, so it does not turn into a second paath; going back up to read it
// again starts a new one.
export const reading = (counted: boolean, ended: boolean): { counted: boolean; gathers: boolean } => {
  const still = counted && ended;
  return { counted: still, gathers: !still };
};

// Finishes a paath or mala with the time gathered for it. The time cannot reach back over the one finished before it
// (the server refuses two at once). Unchanged when there has not been time enough; the time is used up when it counts.
export function finish(local: Local, type: 'paath' | 'mala', baniId: number | undefined, cfg: PointsConfig = DEFAULT_CONFIG, now = Date.now()): Local {
  const key = timeKey(type, baniId);
  const last = local.events.reduce((m, e) => (e.ts <= now && e.ts > m ? e.ts : m), 0);
  const sec = Math.min(local.time[key]?.sec ?? 0, last ? (now - last) / 1000 : Infinity);
  const next = record(local, makeEvent(type, Math.floor(sec), baniId, now), cfg, now);
  if (next === local) return local;
  const { [key]: _used, ...time } = next.time;
  return { ...next, time };
}

// The Simran count of `day` is now `count`. A mala is complete at every 108; each is taken once, so undo and count
// again does not count it twice. One finished too fast does not count.
export function countMalas(local: Local, day: string, count: number, cfg: PointsConfig = DEFAULT_CONFIG, now = Date.now()): Local {
  const full = Math.floor(count / 108);
  if (full <= (local.malas[day] ?? 0)) return local;
  const done = finish(local, 'mala', undefined, cfg, now);
  const { mala: _used, ...time } = done.time;
  return { ...done, time, malas: { ...done.malas, [day]: full } };
}
// "Start over" in Simran starts today's malas from 0 again.
export const resetMalas = (local: Local, day: string): Local => ({ ...local, malas: { ...local.malas, [day]: 0 } });
// "Start over" taken back: the count that was there comes back on top of what was counted since, so its malas are added to
// those already credited and none is credited twice.
export const backMalas = (local: Local, day: string, count: number): Local => ({ ...local, malas: { ...local.malas, [day]: (local.malas[day] ?? 0) + Math.floor(count / 108) } });

// The sign-in offer: events made before this account, which the person has neither moved nor kept on the phone.
export const needsOffer = (local: Local, username: string) => local.owner !== username && unsent(local).length > 0;
export const moveTo = (local: Local, username: string): Local => ({ ...local, owner: username });
export const keepHere = (local: Local, username: string): Local => ({ ...local, owner: username, sent: [...new Set([...local.sent, ...local.events.map((e) => e.id)])].slice(-MAX_EVENTS) });

// What still has to go to the server, in batches.
export const unsent = (local: Local): PointsEvent[] => { const s = new Set(local.sent); return local.events.filter((e) => !s.has(e.id)); };
export const nextBatch = (local: Local): PointsEvent[] => unsent(local).slice(0, BATCH);

// After a call: every event the server answered about (kept, already had, or refused for good) is done and is not sent
// again. A refused event is also dropped from the list, so a refused one never keeps points on the phone.
export function afterSend(local: Local, sentIds: string[], rejectedIds: string[] = []): Local {
  const gone = new Set(rejectedIds);
  return { ...local, events: local.events.filter((e) => !gone.has(e.id)), sent: [...new Set([...local.sent, ...sentIds])].slice(-MAX_EVENTS) };
}

// Guest points shown on the phone, worked out the same way as the server.
export const guestPoints = (local: Local, cfg: PointsConfig = DEFAULT_CONFIG, now = Date.now()): Result => compute(local.events, cfg, { now });
export const offerCount = (local: Local) => unsent(local).length;
