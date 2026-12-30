// Save my progress online (feat_accounts): signing in, saving progress to the server and bringing it back.
// Only the keys in SYNC_KEYS (those switched on) are ever read for this; the Family Tree and everything else stay on the phone.
// Without an account nothing here runs and nothing leaves the phone.
import { useEffect, useSyncExternalStore } from 'react';
import { AppState, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Sharing from 'expo-sharing';
import { File, Paths } from 'expo-file-system';
import { API_URL, useContent } from '@/content';
import type { Section, Summary } from '../../backend/progress.js';
import { afterSync, allowedSections, baseFor, SECTION_NAMES, cleanCode, collect, endsSession, hasProgress, keyOfLine, keysFor, MIRRORED, mustAsk, only, oversized, parseSession, problem, Provider, Session, signedIn, SocialConfig, SocialCredential } from './logic';
import { accountChanged, flushAll, hasFlusher, holdCopies, synced } from './registry';
import { migrateLettersProgress } from '@/learn/lettersMigrate';
import { S } from './strings';

const SESSION_KEY = 'sangat-saathi:account:v1';
const BASE_KEY = 'sangat-saathi:account:base:v1'; // the server's copy at the last sync, for counting mistakes practised away
// The account the base belongs to. Signing out keeps the base, so signing in to the same account again goes on from it
// (nothing counted twice, nothing taken off elsewhere comes back); any other account starts without one.
const BASE_OWNER_KEY = 'sangat-saathi:account:base-owner:v1';

// ---------- the session, shared by every screen ----------
let session: Session | null = null;
let loaded = false;
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
function load() {
  loading ??= AsyncStorage.getItem(SESSION_KEY).catch(() => null).then((raw) => { session = parseSession(raw); loaded = true; emit(); });
  return loading;
}
async function setSession(next: Session | null) {
  session = next; emit();
  if (next) await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(next)).catch(() => {});
  else await AsyncStorage.removeItem(SESSION_KEY).catch(() => {});
}
const subscribe = (l: () => void) => { listeners.add(l); load(); return () => { listeners.delete(l); }; };
// The session for code outside a component (points sync).
export const currentSession = () => load().then(() => session);
export function useAccount() {
  const s = useSyncExternalStore(subscribe, () => session);
  const ready = useSyncExternalStore(subscribe, () => loaded);
  return { session: s, ready, signedIn: signedIn(s) };
}

// ---------- talking to the server ----------
export class AccountError extends Error {
  key?: string; // the name of the English line in strings.ts, so the screen can show the same line in the app language
  constructor(message: string, key?: string) { super(message); this.key = key; }
}
const say = (status: number, body: any) => { const m = problem(status, body), key = m in S ? m : keyOfLine(m, S); return new AccountError(key ? (S as any)[key] : m, key); };
// A line the app made, or one the server sent that the app knows, in the app language (its `key` names it in strings.ts); any other line from the server as it was sent.
export const errorText = (words: typeof S, e: unknown): string => (!(e instanceof AccountError) ? words.failed : (e.key && typeof words[e.key as keyof typeof S] === 'string' ? (words[e.key as keyof typeof S] as string) : e.message));
export async function call(method: string, path: string, body?: unknown, token?: string, base = '/api/account'): Promise<any> {
  let status = 0, json: any = null;
  try {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 20000);
    const r = await fetch(`${API_URL}${base}${path}`, {
      method, signal: ctl.signal,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    clearTimeout(timer);
    status = r.status; json = await r.json().catch(() => null);
  } catch { status = 0; }
  if (status >= 200 && status < 300) return json;
  // A token that ran out (or was signed out elsewhere) keeps the name on this phone, for signing in again.
  if (endsSession(status, json) && token && session) await setSession({ ...session, token: '', expiresAt: 0 });
  throw say(status, json);
}
async function start(r: { username: string; token: string; expiresAt: number; account?: string }) {
  // A base noted without an account (kept by a session from before accounts had ids, whose sign-in ran out) is noted as
  // this account's when the same username signs in again, and dropped for anyone else.
  const prev = session;
  const owner = await AsyncStorage.getItem(BASE_OWNER_KEY).catch(() => null);
  if (!owner && prev && !prev.account && typeof r.account === 'string') {
    if (prev.username.toLowerCase() === r.username.toLowerCase()) await AsyncStorage.setItem(BASE_OWNER_KEY, r.account).catch(() => {});
    else await AsyncStorage.multiRemove([BASE_KEY, BASE_OWNER_KEY]).catch(() => {});
  }
  await setSession({ username: r.username, token: r.token, expiresAt: r.expiresAt, syncedAt: 0, ...(typeof r.account === 'string' ? { account: r.account } : {}) });
}

// Each returns the recovery code to show once.
export async function signUp(username: string, password: string): Promise<string> {
  const r = await call('POST', '/signup', { username: username.trim(), password });
  await start(r);
  await saveNow().catch(() => {});
  return r.recoveryCode;
}
export async function signIn(username: string, password: string) {
  const r = await call('POST', '/signin', { username: username.trim(), password });
  await start(r);
  await saveNow().catch(() => {});
}
export async function recover(username: string, code: string, password: string): Promise<string> {
  const r = await call('POST', '/recover', { username: username.trim(), code: cleanCode(code), password });
  await start(r);
  await saveNow().catch(() => {});
  return r.recoveryCode;
}
// Progress stays on this phone.
// Saved items and Simran stay too, but the Simran counts from the account's other phones are taken off this phone.
export async function signOut() {
  const s = session;
  const pending = running; // a sync already on its way finishes first, so its answer cannot come back after leaving
  await setSession(null);
  await pending?.catch(() => {});
  // The base is kept only when it can be told apart from another account's: with this account's id noted.
  // A session from before accounts had ids (an older password sign-in) cannot, so its base goes, as it always did.
  if (!s?.account) await AsyncStorage.multiRemove([BASE_KEY, BASE_OWNER_KEY]).catch(() => {});
  else if (!(await AsyncStorage.getItem(BASE_OWNER_KEY).catch(() => 'x'))) await AsyncStorage.setItem(BASE_OWNER_KEY, s.account).catch(() => {});
  await accountChanged();
  if (s && s.token) await call('POST', '/signout', {}, s.token).catch(() => {});
}

// ---------- Google and Apple (feat_social_login) ----------
export const socialApi = {
  config: (): Promise<SocialConfig> => call('GET', '/social'),
  nonce: async (): Promise<string> => (await call('POST', '/social/nonce', {})).nonce,
};
// Sections behind their own switch (affirmation lists: feat_affirm_edit; Saved and Simran: feat_sync_saved_simran) are
// read, sent and written back only while it is on. Set by useAutoSave from the dashboard switches.
let sections = allowedSections(() => false);
// The sections to sync now: those switched on, and of the copies kept by a store (Saved, Simran) only while that store
// is ready to take the answer in.
const syncable = () => sections.filter((s) => !MIRRORED[s] || hasFlusher(MIRRORED[s]!));
const readProgress = async (secs: Section[]) => {
  await migrateLettersProgress(AsyncStorage); // progress saved under the old key counts too
  await flushAll(); // copies kept for syncing (Saved, Simran) are brought up to date first
  return Object.fromEntries(await AsyncStorage.multiGet(keysFor(secs)));
};
// Signs in, or makes the account the first time. Progress already on this phone waits for addPhoneProgress().
export async function socialSignIn({ appleCode, ...credential }: SocialCredential) {
  await load();
  const previous = session;
  const secs = syncable();
  const guest = hasProgress(await readProgress(secs), secs);
  const r = await call('POST', '/social/signin', credential);
  // Signing in again to the account this phone last synced with (its base kept on sign-out) goes on without asking.
  const owner = await AsyncStorage.getItem(BASE_OWNER_KEY).catch(() => null);
  const paused = owner !== r.account && mustAsk(previous, r.account, guest);
  await setSession({ username: r.username, token: r.token, expiresAt: r.expiresAt, syncedAt: 0, account: r.account, via: credential.provider, ...(paused ? { paused } : {}) });
  if (!paused) await saveNow().catch(() => {});
}
export async function addPhoneProgress() {
  if (!session) return;
  const { paused, ...rest } = session;
  // The person chose to add this phone's progress to this account: it goes as a first sync (no base), so it is joined.
  // A base already kept for this account (signed out and in again) stays.
  if (rest.account && (await AsyncStorage.getItem(BASE_OWNER_KEY).catch(() => null)) !== rest.account) await AsyncStorage.multiSet([[BASE_KEY, '{}'], [BASE_OWNER_KEY, rest.account]]).catch(() => {});
  await setSession(rest);
  await saveNow();
}
export async function linkSocial({ appleCode, ...credential }: SocialCredential, password: string) {
  if (!signedIn(session)) throw new AccountError(S.expired, 'expired');
  await call('POST', '/social/link', { ...credential, password }, session.token);
}
export async function unlinkSocial(provider: Provider) {
  if (!signedIn(session)) throw new AccountError(S.expired, 'expired');
  await call('POST', '/social/unlink', { provider }, session.token);
}

// With a password, or (an account made with Google or Apple) a fresh sign-in. appleCode lets the server end Apple's permission.
export async function deleteAccount(proof: { password: string; appleCode?: string } | SocialCredential) {
  if (!session) return;
  await call('DELETE', '', proof, session.token);
  const pending = running;
  await setSession(null);
  await pending?.catch(() => {});
  await AsyncStorage.multiRemove([BASE_KEY, BASE_OWNER_KEY]).catch(() => {});
  await accountChanged();
}
export async function accountInfo(): Promise<{ username: string; syncedAt: number; summary: Summary; methods: ('password' | Provider)[] } | null> {
  if (!signedIn(session)) return null;
  return call('GET', '/me', undefined, session.token);
}

// Save now: send this phone's progress, get back the merged copy, and save it here.
let running: Promise<void> | null = null;
export function saveNow(): Promise<void> {
  // Checked before `running` is set: an early exit inside it would clear it too soon and leave it stuck.
  if (session?.paused) return Promise.resolve(); // nothing leaves or changes until the person adds this phone's progress
  if (!signedIn(session)) return Promise.reject(new AccountError(S.expired, 'expired'));
  running ??= (async () => {
    try {
      const token = session!.token;
      const account = session!.account ?? '';
      const [[, rawBase], [, rawOwner]] = await AsyncStorage.multiGet([BASE_KEY, BASE_OWNER_KEY]);
      const owner = rawOwner || null; // '' (written by a session without an account id) counts as not known
      // This phone last synced with another account: nothing from that account's other phones goes to this one, and
      // what is on the phone (which may hold that account's saved items and progress) waits for the person to say to
      // add it, as on a first sign-in with Google or Apple.
      if (account && owner != null && owner !== account) {
        await accountChanged();
        const secs0 = syncable();
        if (hasProgress(await readProgress(secs0), secs0)) {
          if (session && session.token === token) await setSession({ ...session, paused: true });
          return;
        }
      }
      let secs = syncable();
      const all = collect(await readProgress(secs), secs);
      const big = oversized(all); // left out this time, so the rest still saves; their copies here stay as they are
      secs = secs.filter((s) => !big.includes(s));
      const sent = only(all, secs);
      // Simran needs no base (each phone sends its own totals), so it is not sent twice.
      const { simran: _noBase, ...base } = baseFor(rawBase, owner, account, secs);
      const r = await call('POST', '/sync', { progress: sent, base }, token);
      // Written back only: sections the server took (not switched off there, not too large), that its answer holds,
      // and, for the copies a store keeps (Saved, Simran), only while that store can still take the answer in.
      const skipped: string[] = Array.isArray(r.skipped) ? r.skipped : [];
      const tooBig = [...big, ...(Array.isArray(r.tooBig) ? r.tooBig : [])] as Section[];
      const release = holdCopies(); // copies are not rewritten from here until the answer is in the app
      try {
        const used = secs.filter((s) => !skipped.includes(s) && r.progress && r.progress[s] && (!MIRRORED[s] || hasFlusher(MIRRORED[s]!)));
        const now = Object.fromEntries(await AsyncStorage.multiGet(keysFor(used)));
        const { save, base: fresh } = afterSync(r.progress, now, only(sent, used), used);
        // Sections left out this time keep their earlier base, so the next sync of them still knows what was removed.
        const { simran: _s, ...next } = { ...only(baseFor(rawBase, owner, account, SECTION_NAMES), SECTION_NAMES.filter((s) => !used.includes(s))), ...fresh };
        const pairs = Object.entries(save);
        if (pairs.length) await AsyncStorage.multiSet(pairs);
        await AsyncStorage.multiSet([[BASE_KEY, JSON.stringify(next)], ...(account ? [[BASE_OWNER_KEY, account] as [string, string]] : [])]);
        for (const [k, v] of pairs) synced(k, v);
      } finally { release(); }
      if (session && session.token === token) await setSession({ ...session, syncedAt: r.syncedAt || Date.now(), ...(tooBig.length ? { tooBig } : { tooBig: undefined }) });
    } finally { running = null; }
  })();
  return running;
}

// Download my data: the server's file, shared from the phone (downloaded in a browser).
export async function downloadMyData() {
  if (!signedIn(session)) throw new AccountError(S.expired, 'expired');
  const data = await call('GET', '/export', undefined, session.token);
  const name = 'sangat-saathi-my-data.json', text = JSON.stringify(data, null, 1);
  if (Platform.OS === 'web') {
    const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    return;
  }
  try {
    const f = new File(Paths.cache, name);
    if (f.exists) f.delete();
    f.create(); f.write(text);
    if (!(await Sharing.isAvailableAsync())) throw new Error();
    await Sharing.shareAsync(f.uri, { mimeType: 'application/json', UTI: 'public.json', dialogTitle: S.download });
  } catch { throw new AccountError(S.shareError, 'shareError'); }
}

// While signed in, progress is also saved when the app goes to the background. Mounted once, in app/_layout.tsx.
export function useAutoSave() {
  const { on } = useContent();
  const enabled = !!API_URL && on('accounts');
  sections = allowedSections(on);
  useEffect(() => {
    if (!enabled) return;
    load();
    const sub = AppState.addEventListener('change', (st) => { if (st === 'background' && signedIn(session)) saveNow().catch(() => {}); });
    return () => sub.remove();
  }, [enabled]);
}
