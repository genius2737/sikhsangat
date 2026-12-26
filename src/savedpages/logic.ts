// Saved pages (owner, 20 Dec 2026): the rules and words of the app's own reader for pages saved from SikhNet
// (www.sikhnet.com), Gurmat Veechar, Sri Guru Granth Darpan and sikh-history.com. Those sites refuse to be shown inside
// other apps on the web; the owner reports that his permission from them covers copying their text into Sangat Saathi.
// The server keeps the saved copies (backend/savedpages.js; saved by backend/scripts/save-pages.js). Plain TypeScript
// with no React Native imports, so logic.test.mjs runs it under Node.

import { writtenDate } from '../chrome/dates.ts';
export type Lang = 'en' | 'pa' | 'hi';
export type Run = { text: string; b?: boolean; i?: boolean; href?: string };
export type Block =
  | { t: 'h'; level: number; runs: Run[] }
  | { t: 'p' | 'li' | 'quote' | 'pre'; runs: Run[] }
  | { t: 'img'; file: string; alt: string; w: number; h: number }
  | { t: 'hr' };
export type SavedPage = { key: string; url: string; site: string; siteName: string; title: string; savedAt: string; blocks: Block[] };

const SITES: Record<string, string> = {
  'sikhnet.com': 'SikhNet',
  'gurmatveechar.com': 'Gurmat Veechar',
  'gurugranthdarpan.net': 'Sri Guru Granth Darpan',
  'sikh-history.com': 'Sikh History (sikh-history.com)',
};
const PAGE_EXT = /\.(html?|php|aspx?|shtml|cfm|jsp)$/i;
const bare = (h: string) => h.toLowerCase().replace(/^www\./, '');

// The same rule as savedKey() in backend/savedpages.js (logic.test.mjs checks they agree): the one key for a page
// address, or '' when it is not a page of the four sites.
export function savedKey(raw: string): string {
  let u: URL;
  try { u = new URL(String(raw || '').trim()); } catch { return ''; }
  if ((u.protocol !== 'https:' && u.protocol !== 'http:') || u.username || u.password) return '';
  if (u.port && u.port !== '80' && u.port !== '443') return '';
  const host = u.hostname.toLowerCase();
  const site = bare(host);
  if (!SITES[site]) return '';
  if (site === 'sikhnet.com' && host !== 'sikhnet.com' && host !== 'www.sikhnet.com') return '';
  let p = u.pathname.replace(/\/{2,}/g, '/');
  if (/[{}]|%7b|%7d/i.test(p + u.search)) return '';
  const last = p.split('/').pop() || '';
  if (last.includes('.') && !PAGE_EXT.test(last)) return '';
  if (site === 'sikhnet.com' && /^\/(gurbani\/audio|radio|stream)(\/|$)/i.test(p)) return '';
  if (p.length > 1) p = p.replace(/\/+$/, '');
  return `https://${site}${p || '/'}${u.search}`;
}
export const siteNameOf = (key: string) => { try { return SITES[bare(new URL(key).hostname)] || ''; } catch { return ''; } };

const str = (v: unknown, max = 300) => (typeof v === 'string' ? v.slice(0, max) : '');
const IMG = /^[a-f0-9]{40}\.(jpg|png|gif|webp)$/;
const httpUrl = (v: unknown) => { const s = str(v, 2000).trim(); return /^https?:\/\/[^\s]+$/i.test(s) ? s : ''; };
function cleanRuns(v: unknown): Run[] {
  const out: Run[] = [];
  for (const x of Array.isArray(v) ? v.slice(0, 3000) : []) {
    if (!x || typeof x !== 'object') continue;
    const r = x as Record<string, unknown>;
    const text = str(r.text, 200000);
    if (!text) continue;
    const run: Run = { text };
    if (r.b === true) run.b = true;
    if (r.i === true) run.i = true;
    const href = httpUrl(r.href);
    if (href) run.href = href;
    out.push(run);
  }
  return out;
}
// The server's answer, checked: the key must be the page asked for, every block of a known kind, pictures only by their
// saved file name (never an outside address), links only http(s).
export function cleanPage(raw: unknown, asked: string): SavedPage | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const key = savedKey(str(r.key, 2000));
  if (!key || key !== savedKey(asked)) return null;
  const blocks: Block[] = [];
  for (const x of Array.isArray(r.blocks) ? r.blocks.slice(0, 6000) : []) {
    if (!x || typeof x !== 'object') continue;
    const b = x as Record<string, unknown>;
    if (b.t === 'hr') { blocks.push({ t: 'hr' }); continue; }
    if (b.t === 'img') {
      const file = str(b.file, 60);
      if (!IMG.test(file)) continue;
      const w = Number(b.w) > 0 ? Math.min(20000, Math.round(Number(b.w))) : 0, h = Number(b.h) > 0 ? Math.min(20000, Math.round(Number(b.h))) : 0;
      blocks.push({ t: 'img', file, alt: str(b.alt), w, h });
      continue;
    }
    const runs = cleanRuns(b.runs);
    if (!runs.length) continue;
    if (b.t === 'h') blocks.push({ t: 'h', level: Math.min(6, Math.max(1, Number(b.level) || 2)), runs });
    else if (b.t === 'p' || b.t === 'li' || b.t === 'quote' || b.t === 'pre') blocks.push({ t: b.t, runs });
  }
  if (!blocks.some((b) => 'runs' in b)) return null;
  const siteName = siteNameOf(key);
  return { key, url: httpUrl(r.url) || key, site: bare(new URL(key).hostname), siteName, title: str(r.title).replace(/\s+/g, ' ').trim() || siteName, savedAt: str(r.savedAt, 40), blocks };
}

// The keys the server says are saved (GET /api/saved-pages), checked.
export function cleanKeys(raw: unknown): string[] {
  const keys = raw && typeof raw === 'object' ? (raw as { keys?: unknown }).keys : null;
  return Array.isArray(keys) ? keys.filter((k): k is string => typeof k === 'string' && savedKey(k) === k).slice(0, 50000) : [];
}

// What a tap on a link inside a saved page does, decided by the screen from these facts:
//   saved   another saved page: the reader shows it
//   app     something the app plays or has a screen for (audio, an official player, a SikhNet Play page): openLink
//   page    any other web page: openLink (phones show it in their viewer)
//   text    nothing: on the website a page that is neither saved nor playable is not a link (it would end on a card)
export type LinkTap = 'saved' | 'app' | 'page' | 'text';
export function linkTap(href: string, o: { saved: boolean; appHandles: boolean; platform: string }): LinkTap {
  if (!/^https?:\/\//i.test(href)) return 'text';
  if (o.saved) return 'saved';
  if (o.appHandles) return 'app';
  return o.platform === 'web' ? 'text' : 'page';
}

// The picture's shape on screen: its own proportions, never taller than it is wide by more than 1.6 (a very tall
// picture is shown whole but smaller), and 4:3 when the size is not known.
export function imageRatio(w: number, h: number): number {
  if (!(w > 0) || !(h > 0)) return 4 / 3;
  return Math.max(1 / 1.6, Math.min(4, w / h));
}

// The date a page was saved, as 20 Dec 2026 ('' when not known).
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export function savedDate(iso: string): string {
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return '';
  const d = new Date(t);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

// Words. Punjabi and Hindi are NOT checked by a native reader yet (same note as the other new screens).
type L3 = Record<Lang, string>;
const W = {
  credit: { en: 'From {site} ({host}), saved on {date}. The text belongs to {site}.', pa: '{site} ({host}) ਤੋਂ, {date} ਨੂੰ ਰੱਖਿਆ ਗਿਆ। ਲਿਖਤ {site} ਦੀ ਹੈ।', hi: '{site} ({host}) से, {date} को रखा गया। लेख {site} का है।' },
  creditNoDate: { en: 'From {site} ({host}). The text belongs to {site}.', pa: '{site} ({host}) ਤੋਂ। ਲਿਖਤ {site} ਦੀ ਹੈ।', hi: '{site} ({host}) से। लेख {site} का है।' },
  original: { en: 'Original page:', pa: 'ਅਸਲ ਪੰਨਾ:', hi: 'मूल पेज:' },
  loading: { en: 'Opening the saved page…', pa: 'ਰੱਖਿਆ ਪੰਨਾ ਖੁੱਲ੍ਹ ਰਿਹਾ ਹੈ…', hi: 'पेज खुल रहा है…' },
  notSaved: { en: 'This page has not been saved in the app yet.', pa: 'ਇਹ ਪੰਨਾ ਅਜੇ ਐਪ ਵਿੱਚ ਨਹੀਂ ਰੱਖਿਆ ਗਿਆ।', hi: 'यह पेज अभी ऐप में नहीं रखा गया है।' },
  offline: { en: 'You are offline, and this page has not been opened on this device before. Connect to the internet, then try again.', pa: 'ਤੁਸੀਂ ਆਫ਼ਲਾਈਨ ਹੋ, ਅਤੇ ਇਹ ਪੰਨਾ ਇਸ ਡਿਵਾਈਸ ’ਤੇ ਪਹਿਲਾਂ ਨਹੀਂ ਖੁੱਲ੍ਹਿਆ। ਇੰਟਰਨੈੱਟ ਨਾਲ ਜੁੜੋ, ਫਿਰ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।', hi: 'आप ऑफ़लाइन हैं, और यह पेज इस डिवाइस पर पहले नहीं खुला। इंटरनेट से जुड़ें, फिर दोबारा कोशिश करें।' },
  failed: { en: 'The saved page did not load. Check the connection and try again.', pa: 'ਰੱਖਿਆ ਪੰਨਾ ਨਹੀਂ ਖੁੱਲ੍ਹਿਆ। ਕਨੈਕਸ਼ਨ ਦੇਖੋ ਅਤੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।', hi: 'रखा हुआ पेज नहीं खुला। कनेक्शन देखें और दोबारा कोशिश करें।' },
  noServer: { en: 'Saved pages need the Sangat Saathi server, and this copy of the app has none.', pa: 'ਰੱਖੇ ਪੰਨਿਆਂ ਲਈ Sangat Saathi ਸਰਵਰ ਚਾਹੀਦਾ ਹੈ, ਅਤੇ ਐਪ ਦੀ ਇਸ ਕਾਪੀ ਕੋਲ ਨਹੀਂ ਹੈ।', hi: 'रखे हुए पेजों के लिए Sangat Saathi सर्वर चाहिए, और ऐप की इस कॉपी के पास नहीं है।' },
  retry: { en: 'Try again', pa: 'ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ', hi: 'दोबारा कोशिश करें' },
  back: { en: 'Back', pa: 'ਵਾਪਸ', hi: 'वापस' },
  picture: { en: 'Picture from the page', pa: 'ਪੰਨੇ ਤੋਂ ਤਸਵੀਰ', hi: 'पेज से तस्वीर' },
  textSize: { en: 'Text size', pa: 'ਅੱਖਰਾਂ ਦਾ ਆਕਾਰ', hi: 'अक्षरों का आकार' },
  smaller: { en: 'Smaller text', pa: 'ਛੋਟੇ ਅੱਖਰ', hi: 'छोटे अक्षर' },
  larger: { en: 'Larger text', pa: 'ਵੱਡੇ ਅੱਖਰ', hi: 'बड़े अक्षर' },
} satisfies Record<string, L3>;
export type WordKey = keyof typeof W;
export const word = (k: WordKey, lang: string) => (W[k] as L3)[(lang === 'pa' || lang === 'hi' ? lang : 'en') as Lang];
export function creditLine(p: { siteName: string; site: string; savedAt: string }, lang: string): string {
  const date = writtenDate(savedDate(p.savedAt), lang);
  const name = p.siteName.replace(` (${p.site})`, ''); // "Sikh History (sikh-history.com)" has the address already
  return word(date ? 'credit' : 'creditNoDate', lang).replace(/\{site\}/g, name).replace('{host}', p.site).replace('{date}', date);
}

// The reader's text sizes (a step of the reader's own A- and A+): 0 is the normal size.
export const SIZE_STEPS = [-2, -1, 0, 1, 2, 3] as const;
export const clampStep = (n: number) => Math.max(SIZE_STEPS[0], Math.min(SIZE_STEPS[SIZE_STEPS.length - 1], Math.round(n) || 0));
export const sizeFor = (base: number, step: number) => base + clampStep(step) * 2;
