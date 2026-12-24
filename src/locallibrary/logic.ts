// The owner's private local library in the app (feat_local_library, Settings > Owner, app/my-library.tsx): his own kirtan and
// shabad recordings from his PC, by ragi. Private: the list and the audio come only from the owner's server routes under
// /api/admin/local-library, with the token he gets by signing in with the dashboard password. Nothing here is saved on the phone.
// Pure, so it runs under plain Node tests (src/locallibrary/logic.test.mjs). The words are English only for now: this screen is the owner's.

export type LocalItem = { id: string; title: string; ragi: string; bytes: number; audio: string };
export type LocalRagi = { name: string; count: number; items: LocalItem[] };
export type LocalView = { total: number; unknown: string; ragis: LocalRagi[] };

export const TEXT = {
  title: 'My private library',
  section: 'Owner',
  rowTitle: 'My private library',
  rowDetail: 'Owner only: your own recordings by ragi',
  intro: 'Your own kirtan and shabad recordings from your PC, by ragi. Only you can open them: sign in with the same password as the dashboard. They are played from your server and are never public.',
  password: 'Dashboard password',
  signIn: 'Sign in',
  signingIn: 'Signing in',
  signOut: 'Sign out of this library',
  wrongPassword: 'That password did not work.',
  offline: 'Could not reach the server. Check the connection and try again.',
  off: 'The private library is turned off.',
  expired: 'Your sign-in ended. Please sign in again.',
  none: 'No recordings are listed yet. On your PC run scripts/scan-gurmat.mjs, then open this page again.',
  retry: 'Try again',
  noServer: 'This build has no server address, so the library cannot be reached.',
  play: 'Play',
  recording: 'recording',
  recordings: 'recordings',
};

// The audio route of one listed file, and only that.
const AUDIO = /^\/api\/admin\/local-library\/audio\/[0-9a-f]{16}$/;
const s = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');

// The server's list, checked: anything with an unexpected address or id is dropped. null when it is not a list at all.
export function cleanView(j: unknown): LocalView | null {
  const o = j as { ragis?: unknown; unknown?: unknown } | null;
  if (!o || typeof o !== 'object' || !Array.isArray(o.ragis)) return null;
  const ragis: LocalRagi[] = [];
  for (const g of o.ragis.slice(0, 5000) as any[]) {
    const name = s(g && g.name, 160);
    if (!name || !Array.isArray(g.items)) continue;
    const items: LocalItem[] = [];
    for (const x of g.items.slice(0, 20000)) {
      const id = s(x && x.id, 16), title = s(x && x.title, 300), audio = s(x && x.audio, 100);
      if (!/^[0-9a-f]{16}$/.test(id) || !title || !AUDIO.test(audio) || !audio.endsWith(id)) continue;
      items.push({ id, title, ragi: name, bytes: Number(x.bytes) > 0 ? Math.round(Number(x.bytes)) : 0, audio });
    }
    if (items.length) ragis.push({ name, count: items.length, items });
  }
  return { total: ragis.reduce((n, g) => n + g.count, 0), unknown: s(o.unknown, 160) || 'Ragi not identified', ragis };
}

// The address the player opens: the server, the file's route and the owner's token (a player cannot send headers).
// '' when there is no server, no token, or the path is not a listed file's route.
export function audioAddress(base: string, audio: string, token: string): string {
  if (!base || !token || !AUDIO.test(audio) || !/^https?:\/\/[^\s/?#]+$/i.test(base.replace(/\/+$/, ''))) return '';
  return `${base.replace(/\/+$/, '')}${audio}?t=${encodeURIComponent(token)}`;
}

// One recording as the player takes it (the Kirtan library's shape: src/listen/logic.ts ListenItem).
export function toPlayerItem(it: LocalItem, base: string, token: string) {
  return {
    key: `private:${it.id}`, id: it.id, kind: 'kirtan' as const, title: it.title, artist: it.ragi, theme: '', note: '',
    url: audioAddress(base, it.audio, token), license: '', page: '', credit: 'Your own recording',
  };
}

// The sign-in answer's token, or ''.
export function tokenOf(j: unknown): string {
  const t = j && typeof j === 'object' ? (j as { token?: unknown }).token : '';
  return typeof t === 'string' && /^\d{10,16}\.[0-9a-f]{64}$/.test(t) ? t : '';
}
