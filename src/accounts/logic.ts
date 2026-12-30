// Save my progress online: the pure parts, tested with Node (src/accounts/logic.test.mjs). No React, no storage.
// Which saved keys may leave the phone and how two copies merge live in backend/progress.js, shared with the server.
import { SECTIONS, SECTION_MAX_BYTES, clean, isSeedOnly, merge, simranTotals, type Progress, type Section, type Summary } from '../../backend/progress.js';
import type { S } from './strings';

export type Message = keyof typeof S;
export const SECTION_NAMES = Object.keys(SECTIONS) as Section[];
// The phone's storage keys that are synced. Nothing else is read for syncing.
export const SYNC_KEYS: string[] = SECTION_NAMES.map((s) => SECTIONS[s]);
// Kept on the phone only, never synced (checked by the tests).
export const NEVER_SYNCED = ['sangat-saathi:familytree:v1', 'sangat-saathi:harmonium:recordings:v1', 'sangat-saathi:v1'];
// Sections that leave the phone only while their own dashboard switch is on (the name without feat_). While it is off
// the section is not read, not sent and not written back, so the phone's own copy is untouched; its last base is kept
// for when the switch is on again.
export const GATED: Partial<Record<Section, string>> = { affirm_lists: 'affirm_edit', saved: 'sync_saved_simran', simran: 'sync_saved_simran' };
export const allowedSections = (on: (flag: string) => boolean): Section[] => SECTION_NAMES.filter((s) => !GATED[s] || on(GATED[s]!));
export const keysFor = (sections: Section[]) => sections.map((s) => SECTIONS[s]);
// Sections synced from a copy that a store keeps for this (src/accounts/mirror.ts): they are synced only while that
// store is ready to take the answer in, so an answer is never written where nothing puts it into the app.
export const MIRRORED: Partial<Record<Section, string>> = { saved: 'saved-simran', simran: 'saved-simran' };
// Sections over their own size limit (Saved, Simran): left out of this sync, so learning progress still saves.
export function oversized(p: Progress): Section[] {
  return (Object.keys(SECTION_MAX_BYTES) as Section[]).filter((s) => p[s] && utf8Bytes(JSON.stringify(p[s])) > (SECTION_MAX_BYTES as Record<string, number>)[s]);
}
// Bytes as the server counts them (Gurmukhi letters take 3 each).
export function utf8Bytes(text: string): number {
  let n = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    if (c < 0x80) n += 1; else if (c < 0x800) n += 2; else if (c >= 0xd800 && c <= 0xdbff) { n += 4; i++; } else n += 3;
  }
  return n;
}
// Only the given sections of a progress copy.
export function only(p: Progress, sections: Section[]): Progress {
  const out: Progress = {};
  for (const s of sections) if (p[s]) out[s] = p[s];
  return out;
}

// ---------- form checks: the same rules as backend/accounts.js, so most mistakes are caught before sending ----------
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;
export function checkUsername(v: string): Message | '' {
  const s = v.normalize('NFC').trim();
  return /^[A-Za-z0-9._-]{3,30}$/.test(s) || (s.length <= 100 && EMAIL.test(s)) ? '' : 'nameBad';
}
export function checkPassword(v: string, again?: string): Message | '' {
  if ([...v].length < 8) return 'pwShort';
  if (v.length > 200) return 'pwLong';
  if (again !== undefined && again !== v) return 'pwDiffer';
  return '';
}
export const cleanCode = (v: string) => v.toUpperCase().replace(/[^A-Z0-9]/g, '');
export const checkCode = (v: string): Message | '' => (cleanCode(v).length === 16 ? '' : 'codeBad');

// ---------- what is sent, and what is written back ----------
function parse(raw: string | null | undefined): Record<string, unknown> | null {
  if (!raw) return null;
  try { const p = JSON.parse(raw); return p && typeof p === 'object' && !Array.isArray(p) ? p : null; } catch { return null; }
}
// The saved values of SYNC_KEYS (as AsyncStorage holds them) to the progress that leaves the phone: progress fields
// only, so settings such as the drone, the age group or slow mode stay here.
export function collect(raws: Record<string, string | null | undefined>, sections: Section[] = SECTION_NAMES): Progress {
  const out: Record<string, unknown> = {};
  for (const s of sections) { const v = parse(raws[SECTIONS[s]]); if (v) out[s] = v; }
  return clean(out);
}
// The values to save on the phone for a merged copy: each section's progress fields over what the phone has (so its
// settings are kept). Only keys that change are returned.
export function writes(raws: Record<string, string | null | undefined>, merged: Progress, sections: Section[] = SECTION_NAMES): Record<string, string> {
  const out: Record<string, string> = {};
  for (const s of sections) {
    const m = merged[s];
    if (!m) continue;
    const key = SECTIONS[s], local = parse(raws[key]) ?? {};
    const next = JSON.stringify({ v: 1, ...local, ...m });
    if (next !== raws[key]) out[key] = next;
  }
  return out;
}
// After the server answers. The phone may have moved on while the answer was on its way, so the server's copy is merged
// once more with what the phone has now (what was sent is the base: only changes since then count again).
// base: kept for the next sync, the copy the server now holds.
// sections: those switched on; the others are neither written to the phone nor kept in the base.
export function afterSync(server: Progress, now: Record<string, string | null | undefined>, sent: Progress, sections: Section[] = SECTION_NAMES): { save: Record<string, string>; base: Progress } {
  return { save: writes(now, merge(only(clean(server), sections), collect(now, sections), sent), sections), base: only(clean(server), sections) };
}

// ---------- the signed-in session kept on the phone ----------
// account: the server's id for it. via: signed in with Google or Apple. paused: this phone already had progress when it
// signed in and has not yet said to add it, so nothing is sent or changed until it does.
// tooBig: sections left out of the last sync for size (shown on the account screen; not kept when the app restarts).
export type Session = { username: string; token: string; expiresAt: number; syncedAt: number; account?: string; via?: Provider; paused?: boolean; tooBig?: Section[] };
export function parseSession(raw: string | null | undefined): Session | null {
  const p = parse(raw);
  if (!p || typeof p.username !== 'string' || !p.username) return null;
  return {
    username: p.username.slice(0, 100),
    token: typeof p.token === 'string' ? p.token : '',
    expiresAt: typeof p.expiresAt === 'number' ? p.expiresAt : 0,
    syncedAt: typeof p.syncedAt === 'number' ? p.syncedAt : 0,
    ...(typeof p.account === 'string' ? { account: p.account.slice(0, 40) } : {}),
    ...(p.via === 'google' || p.via === 'apple' ? { via: p.via } : {}),
    ...(p.paused === true ? { paused: true } : {}),
  };
}

// ---------- Sign in with Google or Apple (feat_social_login) ----------
export type Provider = 'google' | 'apple';
export type SocialCredential = { provider: Provider; idToken: string; nonce: string; appleCode?: string };
export type SocialConfig = { on: boolean; google: { web: string; ios: string; android: string } | null; apple: boolean };
export const PROVIDER_NAMES: Record<Provider, string> = { google: 'Google', apple: 'Apple' };
// Where Google sends the person back. The same addresses are written in docs/LOGIN-SETUP.md and app.json.
export const appRedirect = (os: string, origin: string) => (os === 'web' ? `${origin}/account` : 'com.sangatsaathi.app:/oauthredirect');
// Whether this phone holds learning progress of its own, which is only added to an account when the person says so.
export function hasProgress(raws: Record<string, string | null | undefined>, sections: Section[] = SECTION_NAMES): boolean {
  const empty = clean(Object.fromEntries(SECTION_NAMES.map((s) => [s, {}])));
  return Object.entries(collect(raws, sections)).filter(([s, v]) => !(s === 'saved' && isSeedOnly(v)) && !(s === 'simran' && !Object.keys(simranTotals(v)).length)).some(([s, v]) => JSON.stringify(v) !== JSON.stringify(empty[s as Section]));
}
// Signing back in to the account this phone was already saving to does not ask again.
export const mustAsk = (previous: Session | null, account: string, guest: boolean) =>
  guest && !(previous?.account === account && !previous.paused);
// Signed in: a token that has not run out. A session whose token ran out keeps the name, for signing in again.
export const signedIn = (s: Session | null, now = Date.now()): s is Session => !!s && !!s.token && s.expiresAt > now;
export const parseBase = (raw: string | null | undefined): Progress => clean(parse(raw) ?? {});
// The base to send: the one kept for this account (signing out keeps it, for signing in again), only the sections
// switched on. Another account starts with none ({}), so the copies are joined and nothing is lost. account: '' when not known (an older session): the base is used as before.
export function baseFor(raw: string | null | undefined, owner: string | null | undefined, account: string, sections: Section[]): Progress {
  // No owner: a base kept before this was recorded. Signing out used to remove the base, so it is this session's.
  if (account && owner && owner !== account) return {};
  return only(parseBase(raw), sections);
}

// ---------- words for the screen ----------
export function when(ts: number, now = Date.now()): string {
  if (!ts) return '';
  const s = Math.round((now - ts) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) { const m = Math.round(s / 60); return `${m} minute${m === 1 ? '' : 's'} ago`; }
  if (s < 86400) { const h = Math.round(s / 3600); return `${h} hour${h === 1 ? '' : 's'} ago`; }
  const d = Math.round(s / 86400);
  return d < 30 ? `${d} day${d === 1 ? '' : 's'} ago` : ((x) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`)(new Date(ts)); // local date (audit L1)
}
export const summaryNumbers = (s: Summary | null | undefined) => ({ harmonium: s?.harmoniumLessons ?? 0, punjabi: s?.punjabiLevel ?? 0 });
// An answer from the server, in plain words. status 0: no connection.
// Whether an answer means this phone's sign-in no longer works. Only a 401 about the token itself does; a mistyped
// password (403, field password) must never sign the person out (audit H2).
export const endsSession = (status: number, body: { field?: unknown; expired?: unknown } | null) =>
  status === 401 && (body?.expired === true || body?.field === 'token' || !body?.field);

// The name of a line the server sent, so that the screen can show it in the app language; undefined for a line this app does not know.
export const keyOfLine = (line: string, words: typeof S): Message | undefined => (Object.keys(words) as Message[]).find((k) => words[k] === line);
export function problem(status: number, body: { error?: unknown; expired?: unknown; off?: unknown } | null): Message | string {
  if (!status) return 'offline';
  if (body?.expired) return 'expired';
  if (body?.off) return 'off';
  if (typeof body?.error === 'string' && body.error && status < 500) return body.error;
  return 'failed';
}
