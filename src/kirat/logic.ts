// Kirat (feat_kirat): jobs, businesses, services and requests posted by the sangat. Pure helpers with no React Native in them, so
// `npm run test:kirat` can run them directly. The backend (backend/kirat.js) checks everything again with the same
// types, categories and limits, and keeps every post hidden until an admin approves it.
//
// Name: Kirat Kamai, honest work, in Gurmukhi ਕਿਰਤ ਕਮਾਈ (owner, 29 Dec 2026). Subtitle: "Jobs, Businesses, Services".
import { dateIn } from '../chrome/dates.ts';
import { asciiDigits } from '../../backend/keyboard.js';

export const NAME = 'Kirat Kamai';
export { NAME_GURMUKHI, SUBTITLE } from './name.ts';

export const TABS = [
  { id: 'jobs', label: 'Jobs' },
  { id: 'business', label: 'Businesses and Services' },
  { id: 'requests', label: 'Requests' },
  { id: 'seva', label: 'Seva' },
  { id: 'satsang', label: 'Satsang' },
  { id: 'ardas', label: 'Ardas' },
] as const;
export type TabId = (typeof TABS)[number]['id'];

export const TYPES = [
  { id: 'hiring', tab: 'jobs', label: 'Hiring', pick: 'I am hiring' },
  { id: 'seeking', tab: 'jobs', label: 'Looking for work', pick: 'I am looking for work' },
  { id: 'business', tab: 'business', label: 'Business', pick: 'I run a business' },
  { id: 'service', tab: 'business', label: 'Service', pick: 'I offer a service' },
  { id: 'request', tab: 'requests', label: 'Request', pick: 'I am asking for a service' },
  { id: 'seva-offer', tab: 'seva', label: 'Seva offered', pick: 'I can offer seva' },
  { id: 'seva-request', tab: 'seva', label: 'Seva needed', pick: 'I need help with seva' },
  { id: 'satsang', tab: 'satsang', label: 'Satsang', pick: 'I am announcing a satsang' },
  { id: 'ardas-request', tab: 'ardas', label: 'Ardas request', pick: 'I would like an ardas said' },
] as const;
export type TypeId = (typeof TYPES)[number]['id'];

// The forms of Post to Kirat (owner, 31 Dec 2026): someone who gives work, someone who wants work, and the sangat's own posts.
// Each has its own page, question and kinds; every kind is in exactly one form.
export const FORMS = [
  { id: 'hiring', title: 'I am hiring', line: 'You need a worker, or someone to do a job for you.', kinds: [{ id: 'hiring', label: 'A worker for a job' }, { id: 'request', label: 'Someone to do a service for me' }] },
  { id: 'work', title: 'I am looking for work', line: 'You want a job, or customers for your service or business.', kinds: [{ id: 'seeking', label: 'A job' }, { id: 'service', label: 'Customers for my service' }, { id: 'business', label: 'Customers for my business' }] },
  { id: 'sangat', title: 'Seva, satsang or ardas', line: 'Offer or ask for seva, tell of a satsang, or ask for an ardas.', kinds: [{ id: 'seva-offer', label: 'I can offer seva' }, { id: 'seva-request', label: 'I need help with seva' }, { id: 'satsang', label: 'I am announcing a satsang' }, { id: 'ardas-request', label: 'I would like an ardas said' }] },
] as const;
export type FormId = (typeof FORMS)[number]['id'];
// The form a kind of post is written in. A kind the person named themselves is a service, so it is with the work they offer.
export const formOf = (type: string) => FORMS.find((f) => f.kinds.some((k) => k.id === type)) ?? FORMS[1];
// The kind a form opens with: the one that belongs to the tab the person came from, else the form's first.
export const firstKind = (form: FormId, tab = ''): TypeId => { const kinds = (FORMS.find((f) => f.id === form) ?? FORMS[0]).kinds; return (kinds.find((k) => tabOf(k.id) === tab) ?? kinds[0]).id; };

export const CATEGORIES = [
  { id: 'food', label: 'Food and catering' },
  { id: 'retail', label: 'Shops and retail' },
  { id: 'transport', label: 'Driving and transport' },
  { id: 'trades', label: 'Construction and trades' },
  { id: 'home', label: 'Home and repairs' },
  { id: 'farming', label: 'Farming' },
  { id: 'office', label: 'Office and finance' },
  { id: 'health', label: 'Health and care' },
  { id: 'education', label: 'Teaching and tutoring' },
  { id: 'tech', label: 'Technology' },
  { id: 'beauty', label: 'Beauty and tailoring' },
  { id: 'events', label: 'Events and printing' },
  { id: 'other', label: 'Other' },
] as const;
export type CategoryId = (typeof CATEGORIES)[number]['id'];

export const SEVA_CATEGORIES = [
  { id: 'langar', label: 'Langar and kitchen' },
  { id: 'upkeep', label: 'Cleaning and upkeep' },
  { id: 'driving', label: 'Driving and lifts' },
  { id: 'visiting', label: 'Visiting and company' },
  { id: 'errands', label: 'Shopping and errands' },
  { id: 'teaching', label: 'Teaching and reading' },
  { id: 'repairs', label: 'Repairs and building' },
  { id: 'care', label: 'Care and health support' },
  { id: 'other', label: 'Other' },
] as const;

export const REASONS = [
  { id: 'spam', label: 'Spam or a scam' },
  { id: 'wrong', label: 'Wrong or out of date' },
  { id: 'offensive', label: 'Offensive or unsafe' },
  { id: 'other', label: 'Something else' },
] as const;
export type ReasonId = (typeof REASONS)[number]['id'];

export const LIMITS = { title: 100, titleMin: 3, description: 1500, descriptionMin: 10, city: 60, country: 60, contactName: 80, email: 120, phone: 25, note: 300, venue: 120, firstName: 30, custom: 40, photos: 4, video: 300 } as const;
// A photo: the server accepts JPEG, PNG or WebP up to this size and checks the file itself (backend/kirat.js).
export const PHOTO_MAX_BYTES = 3_000_000;
export const PHOTO_TYPES: readonly string[] = ['image/jpeg', 'image/png', 'image/webp'];
// "Other" in the list of kinds: the person types their own name for it. It is sent as a service with that name.
export const OTHER_KIND = 'other';
export const OTHER_CATEGORY = 'other';
export const JOB_DAYS = 45; // job, seva and ardas posts end this many days after approval; a satsang ends after its date
export const PAGE = 20;

export const tabOf = (type: string): TabId => (TYPES.find((x) => x.id === type)?.tab ?? 'jobs') as TabId;
export const typeLabel = (id: string) => TYPES.find((x) => x.id === id)?.label ?? '';
// What a kind of post holds (mirrors the server): jobs, businesses, services and requests are 'work'.
export type Shape = 'work' | 'seva' | 'satsang' | 'ardas';
export const shapeOf = (type: string): Shape => (type === 'ardas-request' ? 'ardas' : type === 'satsang' ? 'satsang' : type === 'seva-offer' || type === 'seva-request' ? 'seva' : 'work');
export const categoriesOf = (type: string): readonly { id: string; label: string }[] => (shapeOf(type) === 'seva' ? SEVA_CATEGORIES : shapeOf(type) === 'work' ? CATEGORIES : []);
// The categories a tab's filter offers (none for Satsang and Ardas).
export const categoriesOfTab = (tab: string): readonly { id: string; label: string }[] => (tab === 'seva' ? SEVA_CATEGORIES : tab === 'satsang' || tab === 'ardas' ? [] : CATEGORIES);
export const categoryLabel = (id: string, type?: string) => (type ? categoriesOf(type) : [...CATEGORIES, ...SEVA_CATEGORIES]).find((x) => x.id === id)?.label ?? '';
// A post's category as shown: the person's own words when they chose Other and typed a name.
export const categoryText = (p: { category: string; type: string; customCategory?: string }, say = (s: string) => s) => (p.category === OTHER_CATEGORY && p.customCategory ? p.customCategory : say(categoryLabel(p.category, p.type)));
// A post's kind as shown: the person's own name for it, or the listed kind.
export const kindLabel = (p: { type: string; customType?: string }, say = (s: string) => s) => p.customType || say(typeLabel(p.type));
export const hasPlace = (type: string) => shapeOf(type) !== 'ardas';
export const typesOf = (tab: string) => TYPES.filter((x) => x.tab === tab);
export const isType = (v: unknown): v is TypeId => TYPES.some((x) => x.id === v);
export const isTab = (v: unknown): v is TabId => TABS.some((x) => x.id === v);

// Control characters, zero-width and direction marks (built from their numbers so the file holds no invisible characters).
const CONTROL = new RegExp('[' + [[0, 9], [11, 31], [127, 159], [0x200b, 0x200f], [0x2028, 0x202e], [0x2066, 0x2069]].map(([a, b]) => String.fromCharCode(a) + '-' + String.fromCharCode(b)).join('') + ']', 'g');
// Plain text only: tags and angle brackets are removed, so nothing is ever stored or shown as markup.
export function plainText(v: unknown, max: number, multiline = false): string {
  if (typeof v !== 'string') return '';
  let s = v.normalize('NFC').replace(/\r\n?/g, '\n').replace(/<\/?[a-zA-Z!][^<>]*>/g, ' ').replace(/[<>]/g, ' ')
    .replace(CONTROL, ' ');
  s = multiline ? s.replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n') : s.replace(/\s+/g, ' ');
  return s.trim().slice(0, max);
}

// ---------- the form ----------
export type Draft = {
  type: string; title: string; description: string; category: string; city: string; country: string;
  contactName: string; phone: string; whatsapp: string; email: string; consent: boolean;
  venue: string; startsOn: string; startTime: string; firstName: string; anonymous: boolean;
  // Your own words under Other (a category, or a kind of post), a video link, and the ids of the photos already uploaded.
  customCategory: string; customType: string; videoUrl: string; photos: string[];
};
export const emptyDraft = (type: string = 'hiring'): Draft => ({ type, title: '', description: '', category: '', city: '', country: '', contactName: '', phone: '', whatsapp: '', email: '', consent: false, venue: '', startsOn: '', startTime: '', firstName: '', anonymous: false, customCategory: '', customType: '', videoUrl: '', photos: [] });
export type FieldName = 'type' | 'title' | 'description' | 'category' | 'city' | 'country' | 'contactName' | 'phone' | 'whatsapp' | 'email' | 'consent' | 'venue' | 'startsOn' | 'startTime' | 'firstName' | 'anonymous' | 'customCategory' | 'customType' | 'videoUrl' | 'photos';

// A YouTube or Vimeo link in the one plain form the server keeps, or '' (same rules as parseVideo in backend/kirat.js).
const YT_ID = /^[A-Za-z0-9_-]{11}$/;
export function parseVideo(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const s = raw.trim();
  if (!s || s.length > LIMITS.video || /\s/.test(s)) return '';
  let u: URL;
  try { u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(s) ? s : 'https://' + s); } catch { return ''; }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return '';
  if (u.username || u.password || (u.port && u.port !== '443' && u.port !== '80')) return '';
  const host = u.hostname.toLowerCase().replace(/^www\./, '');
  const seg = u.pathname.split('/').filter(Boolean);
  let yt = '';
  if (host === 'youtu.be') yt = seg[0] || '';
  else if (['youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtube-nocookie.com'].includes(host)) yt = /^\/watch\/?$/.test(u.pathname) ? u.searchParams.get('v') || '' : ['shorts', 'embed', 'live', 'v'].includes(seg[0]) ? seg[1] || '' : '';
  if (yt) return YT_ID.test(yt) ? `https://www.youtube.com/watch?v=${yt}` : '';
  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const m = /^\/(?:video\/)?(\d{6,12})\/?$/.exec(u.pathname);
    return m ? `https://vimeo.com/${m[1]}` : '';
  }
  return '';
}
// The kind the server is told about: "Other" is a service with the name the person typed.
export const realType = (type: string) => (type === OTHER_KIND ? 'service' : type);
// What is wrong with a picture chosen on the phone before it is sent, or null. The server checks the file itself again.
export function photoProblem(f: { size?: number | null; mime?: string | null }): string | null {
  if (f.mime && !PHOTO_TYPES.includes(f.mime.toLowerCase())) return TEXT.photoBadType;
  if (typeof f.size === 'number' && f.size > PHOTO_MAX_BYTES) return TEXT.photoTooBig;
  return null;
}
// What to tell the person when the server did not take a photo (its own message is used for a picture it refused).
export function photoFailText(status: number, serverMessage?: string): string {
  if (status === 429) return 'You have added a lot of photos in a short time. Please try again a little later.';
  if (status === 413) return TEXT.photoTooBig;
  if (status === 400 || status === 415) return typeof serverMessage === 'string' && serverMessage ? serverMessage : TEXT.photoBadType;
  if (status === 503) return TEXT.busy;
  return TEXT.photoFailed;
}
// The picture type from what the phone says, else from the file name ('' if neither is a type the server takes).
export function photoMime(mime: string | null | undefined, uri: string): string {
  const m = (mime || '').toLowerCase();
  if (PHOTO_TYPES.includes(m)) return m;
  if (m) return m; // some other type: refused by photoProblem with its own message
  const ext = /\.([a-z0-9]+)(?:[?#].*)?$/i.exec(uri)?.[1]?.toLowerCase();
  return ext === 'jpg' || ext === 'jpeg' ? 'image/jpeg' : ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : '';
}
export const photoUrl =(base: string, id: string) => `${base}/api/kirat/photos/${encodeURIComponent(id)}`;

// ---------- names typed under Other ----------
// Offered next time: the names an admin approved (from the server) and the ones this phone typed (kept on the phone).
export type SavedNames = { categories: { id: string; scope: string; label: string }[]; types: { id: string; label: string }[] };
export const NO_SAVED: SavedNames = { categories: [], types: [] };
export function parseSaved(j: any): SavedNames {
  const s = j && typeof j === 'object' ? j.saved : null;
  const cats = Array.isArray(s?.categories) ? s.categories : [], types = Array.isArray(s?.types) ? s.types : [];
  return {
    categories: cats.filter((x: any) => x && typeof x.id === 'string' && typeof x.label === 'string' && (x.scope === 'work' || x.scope === 'seva')).map((x: any) => ({ id: x.id.slice(0, 40), scope: x.scope, label: plainText(x.label, LIMITS.custom) })).filter((x: any) => x.label),
    types: types.filter((x: any) => x && typeof x.id === 'string' && typeof x.label === 'string').map((x: any) => ({ id: x.id.slice(0, 40), label: plainText(x.label, LIMITS.custom) })).filter((x: any) => x.label),
  };
}
export type OwnName = { kind: 'category' | 'type'; scope: string; label: string };
export const OWN_MAX = 30;
const fold = (s: string) => s.normalize('NFC').toLowerCase();
export function parseOwnNames(v: unknown): OwnName[] {
  if (!Array.isArray(v)) return [];
  const out: OwnName[] = [];
  for (const x of v) {
    if (!x || typeof x !== 'object') continue;
    const e = x as Record<string, unknown>;
    const label = plainText(e.label, LIMITS.custom);
    if ((e.kind !== 'category' && e.kind !== 'type') || label.length < 2 || (e.kind === 'category' && e.scope !== 'work' && e.scope !== 'seva')) continue;
    if (out.some((o) => o.kind === e.kind && o.scope === (e.scope || '') && fold(o.label) === fold(label))) continue;
    out.push({ kind: e.kind, scope: e.kind === 'type' ? '' : String(e.scope), label });
  }
  return out.slice(0, OWN_MAX);
}
// Adds a name to the front of the phone's own list (once per kind and place, newest first, at most OWN_MAX).
export const addOwnName = (list: OwnName[], n: OwnName): OwnName[] => [n, ...list.filter((o) => !(o.kind === n.kind && o.scope === n.scope && fold(o.label) === fold(n.label)))].slice(0, OWN_MAX);
// The names to offer in a list: the server's approved ones and the phone's own, each name once, in A to Z order.
export function namesFor(kind: 'category' | 'type', scope: string, saved: SavedNames, own: OwnName[]): string[] {
  const all = [...(kind === 'type' ? saved.types.map((x) => x.label) : saved.categories.filter((x) => x.scope === scope).map((x) => x.label)), ...own.filter((o) => o.kind === kind && (kind === 'type' || o.scope === scope)).map((o) => o.label)];
  const seen = new Set<string>();
  return all.filter((l) => { const k = fold(l); if (seen.has(k)) return false; seen.add(k); return true; }).sort((a, b) => a.localeCompare(b));
}
// What is wrong with a name typed under Other, or null (the same rules as the form and the server).
export function ownNameProblem(s: string): string | null {
  const own = plainText(s, LIMITS.custom + 1);
  if (own.length < 2) return own ? 'Write at least 2 characters.' : 'Type a name first.';
  if (s.length > LIMITS.custom) return `This can be at most ${LIMITS.custom} characters.`;
  if (EMAIL_IN_TEXT.test(own) || PHONE_IN_TEXT.test(own)) return 'Write only a short name, with no phone number or email address.';
  return null;
}
// The place a category name belongs to: seva, or work (jobs, businesses, services, requests).
export const scopeOf = (type: string): string => (shapeOf(type) === 'seva' ? 'seva' : 'work');
// A search through a list of options: every word must be in the label, capitals and accents do not matter.
export function pickMatches<T extends { label: string }>(options: readonly T[], query: string): T[] {
  const words = fold(query).normalize('NFD').replace(/[̀-ͯ]/g, '').split(/\s+/).filter(Boolean);
  if (!words.length) return [...options];
  return options.filter((o) => { const hay = fold(o.label).normalize('NFD').replace(/[̀-ͯ]/g, ''); return words.every((w) => hay.includes(w)); });
}
export type FieldError = { field: FieldName; msg: string };

// A day and a time as people write them, in the form the server keeps: 15-01-2027 and 15/1/2027 are 2027-01-15; 6:30 pm,
// ਸ਼ਾਮ 6:30 and शाम 6:30 बजे are 18:30, 6pm is 18:00. Gurmukhi and Hindi digits count as digits. Anything else stays as typed,
// for draftError to answer.
export function dayTyped(v: string): string {
  const s = asciiDigits(v).trim(), m = /^(\d{1,2})[-/. ](\d{1,2})[-/. ](\d{4})$/.exec(s);
  return m ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : s;
}
// The part of the day said in words, before or after the time, and the hour on a 24-hour clock it makes of 1 to 12 (-1: not an hour of it).
const TIME_WORDS: [RegExp, (h: number) => number][] = [
  [/a\.?\s?m\.?|ਸਵੇਰੇ|ਸਵੇਰ|सुबह|सवेरे/i, (h) => h % 12],
  [/p\.?\s?m\.?/i, (h) => (h % 12) + 12],
  [/ਦੁਪਹਿਰੇ|ਦੁਪਹਿਰ|दोपहर/, (h) => (h >= 11 ? h : h <= 4 ? h + 12 : -1)],
  [/ਸ਼ਾਮ|ਸ਼ਾਮ|शाम/, (h) => (h >= 3 && h <= 9 ? h + 12 : -1)],
  [/ਰਾਤ|रात/, (h) => (h === 12 ? 0 : h >= 7 ? h + 12 : h <= 4 ? h : -1)],
];
export function timeTyped(v: string): string {
  const s = asciiDigits(v).trim();
  for (const [word, hour] of TIME_WORDS) {
    const m = /^\s*(\d{1,2})(?:[:.]([0-5]\d))?\s*(?:ਵਜੇ|बजे)?\s*$/.exec(s.replace(word, ' ')), h = Number(m?.[1]);
    if (word.test(s) && m && h >= 1 && h <= 12 && hour(h) >= 0) return `${String(hour(h)).padStart(2, '0')}:${m[2] ?? '00'}`;
  }
  return s;
}
// Phone numbers typed with the digits of the Punjabi or Hindi keys (੯੮੭੬) are the same numbers.
export const asTyped = (d: Draft): Draft => ({ ...d, startsOn: dayTyped(d.startsOn), startTime: timeTyped(d.startTime), phone: asciiDigits(d.phone), whatsapp: asciiDigits(d.whatsapp) });
// A kept day as the form shows it: 2027-01-15 is 15-01-2027.
export const dayShown = (iso: string) => iso.replace(/^(\d{4})-(\d{2})-(\d{2})$/, '$3-$2-$1');

const PHONE_CHARS = /^\+?[0-9 ()\-.]+$/;
export function phoneError(v: string, label: string): string | null {
  const s = v.trim();
  if (!s) return null;
  const digits = s.replace(/\D/g, '');
  if (s.length > LIMITS.phone) return `${label} can be at most ${LIMITS.phone} characters.`;
  if (!PHONE_CHARS.test(s) || digits.length < 7 || digits.length > 15) return `${label} should be a phone number with 7 to 15 digits, for example +1 604 555 0123.`;
  return null;
}
const EMAIL_RE = /^[A-Za-z0-9._%+\-]{1,64}@[A-Za-z0-9\-]+(\.[A-Za-z0-9\-]+)+$/;
export const emailError = (v: string): string | null => {
  const s = v.trim();
  if (!s) return null;
  if (s.length > LIMITS.email) return `The email address can be at most ${LIMITS.email} characters.`;
  return EMAIL_RE.test(s) ? null : 'That email address does not look right. It should be like name@example.com.';
};

// A real calendar day (year-month-day) as UTC midnight, or NaN.
const DAY_MS = 24 * 3600 * 1000;
export function dayOf(s: unknown): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(typeof s === 'string' ? s : '');
  if (!m) return NaN;
  const t = Date.UTC(+m[1], +m[2] - 1, +m[3]);
  const d = new Date(t);
  return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3] ? t : NaN;
}
export const SATSANG_AHEAD_DAYS = 366;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const NAME_RE = /^[\p{L}\p{M}][\p{L}\p{M}'’\-]*$/u;
const EMAIL_IN_TEXT = /[^\s@]+@[^\s@]+\.[^\s@]+/;
const PHONE_IN_TEXT = /(?:\d[\s\-().]*){7,}/;
// The date as the form types it, for example 2027-01-15, from a Date (local day).
export const dateText = (ms: number): string => { const d = new Date(ms); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

// The first thing wrong with a draft, for the screen to show next to its field, or null. Same rules as the backend.
export function draftError(d: Draft, now = Date.now()): FieldError | null {
  if (!isType(d.type) && d.type !== OTHER_KIND) return { field: 'type', msg: 'Choose what you want to post.' };
  if (d.type === OTHER_KIND) {
    const own = plainText(d.customType, LIMITS.custom + 1);
    if (own.length < 2) return { field: 'customType', msg: own ? 'Write at least 2 characters, for example Carpool.' : 'Type what you want to post, for example Carpool.' };
    if (d.customType.length > LIMITS.custom) return { field: 'customType', msg: `This can be at most ${LIMITS.custom} characters.` };
    if (EMAIL_IN_TEXT.test(own) || PHONE_IN_TEXT.test(own)) return { field: 'customType', msg: 'Write only a short name, with no phone number or email address.' };
  }
  const shape = shapeOf(d.type);
  const title = plainText(d.title, LIMITS.title + 1);
  if (title.length < LIMITS.titleMin) return { field: 'title', msg: title ? `The title needs at least ${LIMITS.titleMin} characters.` : 'Write a title.' };
  if (d.title.length > LIMITS.title) return { field: 'title', msg: `The title can be at most ${LIMITS.title} characters.` };
  const desc = plainText(d.description, LIMITS.description + 1, true);
  if (desc.length < LIMITS.descriptionMin) return { field: 'description', msg: desc ? `Say a little more: at least ${LIMITS.descriptionMin} characters.` : 'Write a description.' };
  if (d.description.length > LIMITS.description) return { field: 'description', msg: `The description can be at most ${LIMITS.description} characters.` };
  if (shape === 'ardas') {
    let first = '';
    if (!d.anonymous) {
      first = plainText(d.firstName, LIMITS.firstName + 1);
      if (!first) return { field: 'firstName', msg: 'Write your first name, or choose to post without a name.' };
      if (first.length < 2) return { field: 'firstName', msg: 'Your first name needs at least 2 characters.' };
      if (d.firstName.length > LIMITS.firstName) return { field: 'firstName', msg: `Your first name can be at most ${LIMITS.firstName} characters.` };
      if (!NAME_RE.test(first)) return { field: 'firstName', msg: 'Write your first name only: letters, with no spaces, digits or symbols. Or choose to post without a name.' };
    }
    if ([title, desc].some((s) => EMAIL_IN_TEXT.test(s) || PHONE_IN_TEXT.test(s))) return { field: 'description', msg: 'Please leave phone numbers and email addresses out of an ardas request. Anyone using Kirat can read it.' };
    if (d.consent !== true) return { field: 'consent', msg: 'Please tick the box to agree that this request, and your first name if you gave it, can be seen by anyone using Kirat.' };
    return null;
  }
  if (shape !== 'satsang' && !categoriesOf(d.type).some((c) => c.id === d.category)) return { field: 'category', msg: 'Choose a category.' };
  // The form always asks for the name when Other is chosen; a post made before that (plain Other) can still be sent as it is.
  if (shape !== 'satsang' && d.category === OTHER_CATEGORY && d.customCategory.trim()) {
    const own = plainText(d.customCategory, LIMITS.custom + 1);
    if (own.length < 2) return { field: 'customCategory', msg: 'Write at least 2 characters.' };
    if (d.customCategory.length > LIMITS.custom) return { field: 'customCategory', msg: `The category can be at most ${LIMITS.custom} characters.` };
    if (EMAIL_IN_TEXT.test(own) || PHONE_IN_TEXT.test(own)) return { field: 'customCategory', msg: 'Write only the name of the category, with no phone number or email address.' };
  }
  if (d.videoUrl.trim() && !parseVideo(d.videoUrl)) return { field: 'videoUrl', msg: 'Paste a YouTube or Vimeo link, for example https://www.youtube.com/watch?v=... Or leave it empty.' };
  if (d.photos.length > LIMITS.photos) return { field: 'photos', msg: `You can add at most ${LIMITS.photos} photos.` };
  if (shape === 'satsang') {
    const venue = plainText(d.venue, LIMITS.venue + 1);
    if (venue.length < 3) return { field: 'venue', msg: venue ? 'The venue needs at least 3 characters.' : 'Write the venue.' };
    if (d.venue.length > LIMITS.venue) return { field: 'venue', msg: `The venue can be at most ${LIMITS.venue} characters.` };
    const day = dayOf(d.startsOn);
    if (Number.isNaN(day)) return { field: 'startsOn', msg: 'Write the day, month and year, for example 15-01-2027.' };
    if (day < Math.floor(now / DAY_MS) * DAY_MS - DAY_MS || day > now + SATSANG_AHEAD_DAYS * DAY_MS) return { field: 'startsOn', msg: day < now ? 'That date has already passed.' : `The date can be at most ${SATSANG_AHEAD_DAYS} days ahead.` };
    if (d.startTime && !TIME_RE.test(d.startTime)) return { field: 'startTime', msg: 'Write the time with am or pm, for example 6:30 pm, or leave it empty.' };
  }
  const city = plainText(d.city, LIMITS.city + 1);
  if (city.length < 2) return { field: 'city', msg: 'Write the city.' };
  if (d.city.length > LIMITS.city) return { field: 'city', msg: `The city can be at most ${LIMITS.city} characters.` };
  const country = plainText(d.country, LIMITS.country + 1);
  if (country.length < 2) return { field: 'country', msg: 'Write the country.' };
  if (d.country.length > LIMITS.country) return { field: 'country', msg: `The country can be at most ${LIMITS.country} characters.` };
  if (d.contactName.length > LIMITS.contactName) return { field: 'contactName', msg: `The name can be at most ${LIMITS.contactName} characters.` };
  const p = phoneError(d.phone, 'The phone number'); if (p) return { field: 'phone', msg: p };
  const w = phoneError(d.whatsapp, 'The WhatsApp number'); if (w) return { field: 'whatsapp', msg: w };
  const e = emailError(d.email); if (e) return { field: 'email', msg: e };
  if (!d.phone.trim() && !d.whatsapp.trim() && !d.email.trim()) return { field: 'phone', msg: 'Give at least one way to reach you: a phone number, a WhatsApp number or an email address.' };
  if (d.consent !== true) return { field: 'consent', msg: 'Please tick the box to agree that anyone using Kirat can see your contact details.' };
  return null;
}

// The exact body sent to POST /api/kirat/posts. Nothing else is added.
export function buildPayload(d: Draft) {
  const shape = shapeOf(d.type);
  const words = { type: realType(d.type), title: plainText(d.title, LIMITS.title), description: plainText(d.description, LIMITS.description, true) };
  if (shape === 'ardas') return { ...words, firstName: d.anonymous ? '' : plainText(d.firstName, LIMITS.firstName), anonymous: d.anonymous === true, consent: d.consent === true };
  // Only what the person gave: their own names, the photos and the video link are left out when empty.
  const extra: { customType?: string; customCategory?: string; photos?: string[]; videoUrl?: string } = {};
  if (d.type === OTHER_KIND) extra.customType = plainText(d.customType, LIMITS.custom);
  if (shape !== 'satsang' && d.category === OTHER_CATEGORY && plainText(d.customCategory, LIMITS.custom)) extra.customCategory = plainText(d.customCategory, LIMITS.custom);
  if (d.photos.length) extra.photos = d.photos.slice(0, LIMITS.photos);
  if (d.videoUrl.trim()) extra.videoUrl = parseVideo(d.videoUrl) || d.videoUrl.trim();
  if (shape === 'satsang') {
    return {
      ...words, venue: plainText(d.venue, LIMITS.venue), startsOn: d.startsOn.trim(), startTime: d.startTime.trim(), city: plainText(d.city, LIMITS.city), country: plainText(d.country, LIMITS.country),
      contactName: plainText(d.contactName, LIMITS.contactName), phone: d.phone.trim(), whatsapp: d.whatsapp.trim(), email: d.email.trim().toLowerCase(), consent: d.consent === true, ...extra,
    };
  }
  return {
    type: realType(d.type), title: plainText(d.title, LIMITS.title), description: plainText(d.description, LIMITS.description, true), category: d.category,
    city: plainText(d.city, LIMITS.city), country: plainText(d.country, LIMITS.country), contactName: plainText(d.contactName, LIMITS.contactName),
    phone: d.phone.trim(), whatsapp: d.whatsapp.trim(), email: d.email.trim().toLowerCase(), consent: d.consent === true, ...extra,
  };
}

// How long a kind of post stays, as the form says it (the same rule as expiryFor in backend/kirat.js).
export const TIMED_TYPES: readonly string[] = ['hiring', 'seeking', 'seva-offer', 'seva-request', 'ardas-request'];
export function endsNoteFor(type: string): string {
  if (type === 'satsang') return TEXT.endsWithDate;
  return TIMED_TYPES.includes(type) ? TEXT.endsIn45 : TEXT.staysUntilDeleted;
}

// ---------- the author's own posts (no account: a key kept on this phone) ----------
// What the phone keeps for each post it sent: the post's id and the owner key the server gave once, with its title to
// show while offline. Kept by src/kirat/mine.ts; nothing here is ever sent anywhere but back to the Kirat server.
export type MineEntry = { id: string; key: string; title: string; type: string; sentAt: number };
export const MINE_MAX = 30;
const KEY_RE = /^[0-9a-f]{48}$/;
const ID_RE = /^[A-Za-z0-9_-]{1,40}$/;
export function parseMineEntries(v: unknown): MineEntry[] {
  if (!Array.isArray(v)) return [];
  const seen = new Set<string>();
  const out: MineEntry[] = [];
  for (const x of v) {
    if (!x || typeof x !== 'object') continue;
    const e = x as Record<string, unknown>;
    if (typeof e.id !== 'string' || !ID_RE.test(e.id) || typeof e.key !== 'string' || !KEY_RE.test(e.key) || seen.has(e.id)) continue;
    seen.add(e.id);
    out.push({ id: e.id, key: e.key, title: plainText(e.title, LIMITS.title), type: isType(e.type) ? e.type : '', sentAt: typeof e.sentAt === 'number' && Number.isFinite(e.sentAt) ? e.sentAt : 0 });
  }
  return out.slice(0, MINE_MAX);
}
// The answer to a new post: its id and owner key, or null if the server did not give them (an older server).
export function parseSent(j: any): { id: string; key: string } | null {
  return j && typeof j.id === 'string' && ID_RE.test(j.id) && typeof j.ownerKey === 'string' && KEY_RE.test(j.ownerKey) ? { id: j.id, key: j.ownerKey } : null;
}
// Adds a sent post to the front of the kept list (newest first, at most MINE_MAX).
export const addEntry = (list: MineEntry[], e: MineEntry): MineEntry[] => [e, ...list.filter((x) => x.id !== e.id)].slice(0, MINE_MAX);

export type MineState = 'waiting' | 'public' | 'ended' | 'not-approved' | 'gone';
const MINE_STATES: readonly MineState[] = ['waiting', 'public', 'ended', 'not-approved', 'gone'];
export type MineItem = { id: string; state: MineState; post: Post | null };
// The server's answer to POST /api/kirat/mine, for the ids asked about. An id the server did not answer for is left out.
export function parseMineReply(j: any, asked: string[]): MineItem[] {
  const items = Array.isArray(j?.items) ? j.items : [];
  const out: MineItem[] = [];
  for (const id of asked) {
    const x = items.find((i: any) => i && i.id === id);
    if (!x || !MINE_STATES.includes(x.state)) continue;
    const post = x.state === 'gone' ? null : parsePost(x.post);
    out.push({ id, state: post || x.state === 'gone' ? x.state : 'gone', post });
  }
  return out;
}
export const stateText = (s: MineState): string => TEXT.mineStates[s];
// What My posts, and the form changing a post, say when the server did not answer as hoped. The author's own reads, edits
// and deletes share a small hourly limit per address (backend/kirat.js OWNER_PER_HOUR); hitting it is not a connection fault.
export const ownerFailText = (status: number, fallback: string): string => (status === 429 ? TEXT.mineLimited : fallback);
// A post's words back in the form, to change them. The consent box starts empty: it is ticked again for the new words.
export function draftFromPost(p: Post): Draft {
  return { ...emptyDraft(p.customType ? OTHER_KIND : p.type), title: p.title, description: p.description, category: p.category, city: p.city, country: p.country, contactName: p.contactName, phone: p.phone, whatsapp: p.whatsapp, email: p.email, venue: p.venue, startsOn: p.startsOn, startTime: p.startTime, firstName: p.firstName, anonymous: p.anonymous, customCategory: p.customCategory, customType: p.customType, videoUrl: p.videoUrl, photos: p.photos, consent: false };
}

// ---------- reading posts from the server ----------
export type Post = {
  id: string; type: TypeId; tab: TabId; title: string; description: string; category: string; city: string; country: string;
  contactName: string; phone: string; whatsapp: string; email: string; postedAt: number; expiresAt: number;
  venue: string; startsOn: string; startTime: string; firstName: string; anonymous: boolean;
  customCategory: string; customType: string; photos: string[]; videoUrl: string;
};
const str = (v: unknown, max: number) => (typeof v === 'string' ? plainText(v, max, true) : '');
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
// A post as the server sends it; anything that is not a well-formed post is dropped, never shown half-made.
export function parsePost(v: any): Post | null {
  if (!v || typeof v !== 'object' || typeof v.id !== 'string' || !v.id || !isType(v.type)) return null;
  const title = str(v.title, LIMITS.title);
  if (!title) return null;
  const anonymous = v.anonymous === true;
  const startsOn = typeof v.startsOn === 'string' && !Number.isNaN(dayOf(v.startsOn)) ? v.startsOn : '';
  if (v.type === 'satsang' && !startsOn) return null; // a satsang without a real date is not shown half-made
  // An ardas request has no contact, place or category, whatever the server sent: nothing but a first name is ever shown.
  const own = (x: unknown, max: number) => (v.type === 'ardas-request' ? '' : str(x, max));
  // Photos and a video are shown only as the server sent them: real photo ids, and a link it already made plain.
  const photos = v.type === 'ardas-request' || !Array.isArray(v.photos) ? [] : v.photos.filter((x: unknown) => typeof x === 'string' && /^[0-9a-f]{12}$/.test(x)).slice(0, LIMITS.photos) as string[];
  const category = own(v.category, 30);
  return {
    customCategory: category === OTHER_CATEGORY ? own(v.customCategory, LIMITS.custom) : '', customType: v.type === 'service' ? own(v.customType, LIMITS.custom) : '',
    photos, videoUrl: v.type === 'ardas-request' ? '' : parseVideo(v.videoUrl),
    venue: str(v.venue, LIMITS.venue), startsOn, startTime: typeof v.startTime === 'string' && TIME_RE.test(v.startTime) ? v.startTime : '',
    firstName: anonymous ? '' : str(v.firstName, LIMITS.firstName), anonymous,
    id: v.id.slice(0, 40), type: v.type, tab: tabOf(v.type), title, description: str(v.description, LIMITS.description), category,
    city: own(v.city, LIMITS.city), country: own(v.country, LIMITS.country), contactName: own(v.contactName, LIMITS.contactName),
    phone: own(v.phone, LIMITS.phone), whatsapp: own(v.whatsapp, LIMITS.phone), email: own(v.email, LIMITS.email), postedAt: num(v.postedAt), expiresAt: num(v.expiresAt),
  };
}
// next: where the following page starts on the server (its offset plus the items it sent). Counted from what the server
// sent, not from what is shown, so a post dropped here as not well formed never makes Show more ask for the same page again.
export type Listing = { items: Post[]; total: number; cities: { name: string; count: number }[]; next: number };
export function parseListing(j: any): Listing {
  const raw = Array.isArray(j?.items) ? j.items : [];
  const items = raw.map(parsePost).filter(Boolean) as Post[];
  const cities = Array.isArray(j?.cities) ? j.cities.filter((c: any) => c && typeof c.name === 'string').map((c: any) => ({ name: plainText(c.name, LIMITS.city), count: num(c.count) })) : [];
  return { items, total: num(j?.total), cities, next: Math.max(0, num(j?.offset)) + raw.length };
}

export type Filters = { tab: TabId; type?: string; category?: string; custom?: string; city?: string; q?: string; offset?: number; limit?: number };
// The category filter is one value: a listed category's id, or "custom:" and a name someone typed (the server's category is then Other).
export const CUSTOM_PREFIX = 'custom:';
export const customFilter = (id: string) => `${CUSTOM_PREFIX}${id}`;
export function filterFromCategory(value: string): { category?: string; custom?: string } {
  if (value.startsWith(CUSTOM_PREFIX)) return { category: OTHER_CATEGORY, custom: value.slice(CUSTOM_PREFIX.length) };
  return value ? { category: value } : {};
}
export function listPath(f: Filters): string {
  const q = new URLSearchParams({ tab: f.tab });
  if (f.type) q.set('type', f.type);
  if (f.category) q.set('category', f.category);
  if (f.custom) q.set('custom', f.custom.slice(0, LIMITS.custom));
  if (f.city) q.set('city', f.city);
  const text = (f.q || '').trim().slice(0, 100);
  if (text) q.set('q', text);
  if (f.offset) q.set('offset', String(f.offset));
  q.set('limit', String(f.limit || PAGE));
  return `/api/kirat/posts?${q.toString()}`;
}

// ---------- showing a post ----------
const DAY = 24 * 3600 * 1000;
export function postedText(at: number, now = Date.now()): string {
  if (!at) return '';
  const days = Math.floor((now - at) / DAY);
  return days <= 0 ? 'Posted today' : days === 1 ? 'Posted yesterday' : `Posted ${days} days ago`;
}
// "Ends in 12 days" for a job post (those that end), else ''.
export function endsText(expiresAt: number, now = Date.now()): string {
  if (!expiresAt) return '';
  const days = Math.ceil((expiresAt - now) / DAY);
  if (days <= 0) return 'Ends today';
  return days === 1 ? 'Ends tomorrow' : `Ends in ${days} days`;
}
export const placeText = (p: { city: string; country: string }) => [p.city, p.country].filter(Boolean).join(', ');
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
// The app language and its translator (useSaid) for the lines below that are put together; plain English without them. Only the
// app's own words are turned: what people wrote (titles, names, places, their own category) is shown as they wrote it.
export type Words = { lang: string; say: (s: string) => string };
const PLAIN: Words = { lang: 'en', say: (s) => s };
// A satsang's day and time in words: "15 January 2027, 18:30".
export function satsangWhen(p: { startsOn: string; startTime: string }, w: Words = PLAIN): string {
  const t = dayOf(p.startsOn);
  if (Number.isNaN(t)) return '';
  const d = new Date(t);
  if (w.lang !== 'en') return `${dateIn({ y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() }, `${w.lang}-IN`, { year: true })}${p.startTime ? `, ${p.startTime}` : ''}`;
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}${p.startTime ? `, ${p.startTime}` : ''}`;
}
// The day and the time being typed, read back in words before the post is sent ('' while there is no whole day).
export function whenTyped(d: Draft, w: Words = PLAIN): string {
  const t = asTyped(d);
  return satsangWhen({ startsOn: t.startsOn, startTime: TIME_RE.test(t.startTime) ? t.startTime : '' }, w);
}
// The line under a post: when a satsang is (and "Today"), else when it was posted and when it ends.
export function whenText(p: Pick<Post, 'type' | 'startsOn' | 'startTime' | 'postedAt' | 'expiresAt'>, now = Date.now(), w: Words = PLAIN): string {
  if (p.type === 'satsang') {
    const t = dayOf(p.startsOn); const today = dayOf(dateText(now));
    const rel = t === today ? `${w.say('Today')} · ` : t === today + DAY ? `${w.say('Tomorrow')} · ` : '';
    return rel + satsangWhen(p, w);
  }
  return [postedText(p.postedAt, now), endsText(p.expiresAt, now)].filter(Boolean).map(w.say).join(' · ');
}
// What a post says about who and where, for the card: an ardas request has a first name or "Anonymous"; a satsang its venue.
export function whoText(p: Pick<Post, 'type' | 'category' | 'city' | 'country' | 'venue' | 'firstName' | 'anonymous'> & { customCategory?: string }, w: Words = PLAIN): string {
  if (p.type === 'ardas-request') return p.anonymous || !p.firstName ? w.say('Anonymous') : p.firstName;
  if (p.type === 'satsang') return [p.venue, placeText(p)].filter(Boolean).join(' · ');
  return [categoryText(p, w.say), placeText(p)].filter(Boolean).join(' · ');
}

// The ways to reach the author, only those given. Each one is copied, never dialled or opened: Sangat Saathi does not open
// other apps (docs/KIRAT.md).
export type ContactKind = 'phone' | 'whatsapp' | 'email';
export function contactRows(p: Pick<Post, 'phone' | 'whatsapp' | 'email'>): { kind: ContactKind; label: string; value: string; button: string; done: string }[] {
  const rows: { kind: ContactKind; label: string; value: string; button: string; done: string }[] = [];
  if (p.phone) rows.push({ kind: 'phone', label: 'Phone', value: p.phone, button: 'Copy number to call', done: 'The phone number is copied. Paste it in your phone app to call.' });
  if (p.whatsapp) rows.push({ kind: 'whatsapp', label: 'WhatsApp', value: p.whatsapp, button: 'Copy WhatsApp number', done: 'The WhatsApp number is copied. Paste it in WhatsApp to message.' });
  if (p.email) rows.push({ kind: 'email', label: 'Email', value: p.email, button: 'Copy email address', done: 'The email address is copied. Paste it in your email app.' });
  return rows;
}

// What an empty list says (critique M52): that no post matches is only true of a tab that has posts. `total` is how many the tab
// held with no filter; unknown (undefined) while that answer has not come.
export const emptyKind = (filtered: boolean, total: number | undefined): 'none' | 'filtered' => (filtered && total !== 0 ? 'filtered' : 'none');

// The words shared from a post (the contact is what its author agreed to show everyone).
export function shareMessage(p: Post, w: Words = PLAIN): string {
  const head = p.type === 'ardas-request' ? `${w.say(typeLabel(p.type))} · ${whoText(p, w)}` : p.type === 'satsang' ? `${w.say(typeLabel(p.type))} · ${satsangWhen(p, w)} · ${whoText(p, w)}` : `${kindLabel(p, w.say)} · ${categoryText(p, w.say)} · ${placeText(p)}`;
  const lines = [p.title, head, '', p.description, ''];
  for (const r of contactRows(p)) lines.push(`${w.say(r.label)}: ${r.value}`);
  if (p.videoUrl) lines.push(`${w.say('Video')}: ${p.videoUrl}`);
  lines.push('', w.say('Shared from Kirat in Sangat Saathi'));
  return lines.join('\n').replace(/\n{3,}/g, '\n\n');
}

export const TEXT = {
  title: NAME,
  intro: 'Find work or workers, a service, seva or a satsang.',
  about: 'Every post is read before it is shown. There is no money in Kirat: no donations, payments or bookings.',
  off: 'Kirat is not available yet.',
  noServer: 'Kirat needs the app to be connected to its server, which this build is not.',
  searchPlaceholder: 'Search posts',
  allCities: 'All cities',
  allCategories: 'All categories',
  allKinds: 'All',
  city: 'City',
  category: 'Category',
  board: 'What to see',
  narrow: 'Choose the city or kind',
  narrowCity: 'Choose the city',
  kindShown: 'Show',
  post: 'Post to Kirat',
  loading: 'Loading posts…',
  failed: 'The posts could not be loaded. Check the internet and try again.',
  retry: 'Try again',
  more: 'Show more',
  emptyTitle: 'No posts yet',
  noMatchTitle: 'No post matches',
  emptyFor: (tab: string) => tab === 'jobs' ? 'No jobs are listed yet. Be the first to post one: you can say you are hiring, or that you are looking for work.'
    : tab === 'business' ? 'No businesses or services are listed yet. Be the first to list yours.'
    : tab === 'seva' ? 'No seva is listed yet. You can offer your time, or ask for a helping hand. Seva here is always free.'
    : tab === 'satsang' ? 'No satsang is announced yet. If your sangat is gathering, tell people the day, the time and the place.'
    : tab === 'ardas' ? 'No ardas requests yet. If you would like the sangat to join in an ardas for you or your family, you can ask here.'
    : 'No requests yet. If you need a service, ask for it here.',
  titleHintFor: (shape: string) => shape === 'seva' ? 'For example: Lifts to the gurdwara on Sundays, Help needed with langar.' : shape === 'satsang' ? 'For example: Weekly satsang, Akhand path, Kirtan darbar.' : shape === 'ardas' ? 'For example: Ardas for my mother’s health.' : 'For example: Cook needed, Truck driver looking for work, Tailoring and alterations.',
  // What each kind of work post is asked for: someone who gives work and someone who wants it write different things.
  workHints: {
    hiring: { title: 'For example: Cook needed, Truck driver needed.', description: 'What the work is, the hours, the pay, and what the person should know.' },
    request: { title: 'For example: Plumber needed, Suits to be stitched.', description: 'What you need done, where, and by when.' },
    seeking: { title: 'For example: Cook looking for work, Truck driver looking for work.', description: 'What work you can do, how long you have done it, and the hours you can work.' },
    service: { title: 'For example: Tailoring and alterations, Home tuition.', description: 'What you do, your charges if you like, and when people can reach you.' },
    business: { title: 'For example: Tiffin service, Grocery shop.', description: 'What you sell or do, where you are, and when you are open.' },
  } as Record<string, { title: string; description: string }>,
  descriptionHintFor: (shape: string) => shape === 'seva' ? 'What help is offered or needed, when, and where. Seva is free: no payment.' : shape === 'satsang' ? 'What is happening, who is welcome, and anything people should know.' : shape === 'ardas' ? 'What you would like the sangat to join in an ardas for. Keep it short and kind.' : 'What the work or service is, hours, pay if you like, and anything people should know.',
  sevaNote: 'Seva is given freely. Kirat is not a place to ask for or send money.',
  satsangNote: 'Sangat Saathi does not book places or take payments. Contact the host to ask about the gathering.',
  ardasNote: 'Only a first name, or no name at all, is shown. Do not put phone numbers or email addresses in your request.',
  ardasShownAs: 'Asked by',
  anonymousName: 'Anonymous',
  firstName: 'Your first name',
  firstNameHint: 'First name only, no surname.',
  anonymous: 'Post without my name (anonymous)',
  consentArdas: 'I agree that this request, and my first name if I gave it, can be seen by anyone using Kirat.',
  venue: 'Venue',
  venueHint: 'The gurdwara, hall or address where the satsang is held.',
  startsOn: 'Date',
  startsOnHint: 'Day, month and year, for example 15-01-2027.',
  startTime: 'Time (optional)',
  startTimeHint: 'For example 6:30 pm.',
  endsWithDate: 'This post is shown until the day of the satsang has passed.',
  endsIn45: 'This post is shown for 45 days from its approval.',
  staysUntilDeleted: 'This post stays until you delete it in My posts, or until it is taken down.',
  // The author's own posts
  mine: 'My posts',
  mineIntro: 'Posts sent from this phone. You can change or delete them here. A changed post is read again before it is shown.',
  mineEmpty: 'Posts you send from this phone show here, so you can change or delete them later.',
  mineLoading: 'Loading your posts…',
  mineFailed: 'Your posts could not be loaded. Please check your connection and try again.',
  mineLimited: 'You have opened or changed your posts many times in a short time. Please try again a little later.',
  mineKeyNote: 'You can change or delete a post only from the phone that sent it. If you remove the app or clear its data, open the post and use Report to ask for it to be taken down.',
  mineStates: { waiting: 'Waiting for approval', public: 'Public', ended: 'Ended', 'not-approved': 'Not approved', gone: 'No longer on Kirat' },
  mineStateNote: { waiting: 'It is read by a person before it is shown.', public: 'Anyone using Kirat can see it.', ended: 'It is no longer shown. Change it to send it again for approval.', 'not-approved': 'It was not approved, so it is not shown. You can change it and send it again.', gone: 'It has been deleted or has ended long ago.' },
  open: 'Open',
  change: 'Change',
  remove: 'Remove from this list',
  delete: 'Delete',
  deleteAsk: 'Delete this post for good? This cannot be undone.',
  deleteYes: 'Yes, delete it',
  cancel: 'Cancel',
  deleting: 'Deleting…',
  deleted: 'Your post has been deleted.',
  deleteFailed: 'The post could not be deleted. Please check your connection and try again.',
  editTitle: 'Change your post',
  editIntro: 'Your changes are read by a person before the post is shown again. Until then it is hidden.',
  editLoading: 'Loading your post…',
  editFailed: 'Your post could not be loaded. Please check your connection and try again.',
  editGone: 'This post is not there any more, so it cannot be changed.',
  editSend: 'Send changes for approval',
  editedTitle: 'Changes sent',
  editedBody: 'Your changes have been received. The post is hidden until it has been read and approved again.',
  viewsLimited: 'You have opened a lot of posts in a short time. Please try again a little later.',
  moreFailed: 'More posts could not be loaded. Please check your connection and try again.',
  emptyFiltered: 'Try other words, or show all posts.',
  clear: 'Show all posts',
  count: (n: number, shown: number) => (n === shown ? (n === 1 ? '1 post' : `${n} posts`) : `Showing ${shown} of ${n} posts`),
  // The post form
  formTitle: 'Post to Kirat',
  formIntro: 'Your post is read by a person before it is shown, usually within a few days. Do not send money to anyone you do not know.',
  kind: 'What do you want to post?',
  lookingFor: 'What are you looking for?',
  lookingForLine: 'I am looking for',
  titleLabel: 'Title',
  titleHint: 'For example: Cook needed, Truck driver looking for work, Tailoring and alterations.',
  descriptionLabel: 'Description',
  descriptionHint: 'What the work or service is, hours, pay if you like, and anything people should know.',
  cityLabel: 'City',
  countryLabel: 'Country',
  contactHeading: 'How can people reach you?',
  contactIntro: 'One of these is enough: phone, WhatsApp or email. Anyone who opens your post can see it.',
  samePhone: 'Same as my phone number',
  contactName: 'Your name (optional)',
  phone: 'Phone number',
  whatsapp: 'WhatsApp number',
  email: 'Email address',
  consent: 'I agree that anyone using Kirat can see the contact details above.',
  send: 'Send for approval',
  sending: 'Sending…',
  sentTitle: 'Thank you',
  sentBody: 'Your post has been received. It will show in Kirat once it has been read and approved.',
  another: 'Post another',
  done: 'Done',
  failedSend: 'The post could not be sent. Please check your connection and try again.',
  limited: 'You have sent a lot of posts in a short time. Please try again a little later.',
  busy: 'Kirat is very busy just now. Please try again in a day or two.',
  // The post screen
  gone: 'This post is not there any more. It may have ended or been taken down.',
  contactTitle: 'Contact',
  contactNote: 'Copy the number here, then paste it in your phone or WhatsApp.',
  share: 'Share',
  report: 'Report this post',
  reportTitle: 'Why are you reporting this post?',
  reportNote: 'Add a note (optional)',
  reportSend: 'Send report',
  reportSent: 'Thank you. Your report has been sent and will be looked at.',
  reportFailed: 'The report could not be sent. Please check your connection and try again.',
  reportChoose: 'Choose why you are reporting this post.',
  safety: 'Sangat Saathi does not check the people or businesses here. Meet in a public place, and never send money before you are sure.',
  copyFailed: 'It could not be copied. You can select the text above and copy it yourself.',
  // The searchable lists (one line that opens a list, like a city picker)
  pickerSearch: 'Search this list',
  pickerHint: 'Opens a list you can search',
  pickerNone: 'Nothing in the list matches.',
  pickerClose: 'Close',
  pickerChoose: 'Choose',
  otherLabel: 'Other',
  otherUse: (s: string) => `Use "${s}"`,
  otherTypeKind: 'Type what you want to post',
  otherKindHint: 'For example: Carpool, Rental room, Lost and found.',
  otherTypeCategory: 'Type your own category',
  otherCategoryHint: 'For example: Bee keeping, Pottery, Translation.',
  otherSave: 'Save',
  otherRemembered: 'It is kept on this phone and offered next time. Others see it after your post is approved.',
  otherBack: 'Back to the list',
  kindLine: 'I want to post',
  categoryLine: 'Category',
  cityLine: 'City',
  yourOwn: (s: string) => `${s} (your own)`,
  // Photos and a video link
  photosFold: 'Add photos or a video (optional)',
  photosNote: 'Up to 4 photos, at most 3 MB each. They are shown once your post is approved. The place where a photo was taken is removed from it.',
  photoAdd: 'Add a photo',
  photoAddMore: 'Add another photo',
  photoRemove: 'Remove photo',
  photoRemoveN: (n: number) => `Remove photo ${n}`,
  photoN: (n: number) => `Photo ${n}`,
  photoUploading: 'Adding the photo…',
  photoBadType: 'Choose a JPEG, PNG or WebP picture.',
  photoTooBig: 'That photo is larger than 3 MB. Choose a smaller one.',
  photoFailed: 'The photo could not be added. Please check your connection and try again.',
  photoDenied: 'Sangat Saathi needs your permission to choose a photo. You can allow it in your phone settings.',
  photoLimit: 'You can add at most 4 photos.',
  photoMissing: 'This photo is waiting for approval.',
  videoLabel: 'Video link (optional)',
  videoHint: 'A YouTube or Vimeo link. It opens inside the app.',
  videoTitle: 'Video',
  videoWatch: 'Watch the video',
  videoCopy: 'Copy video link',
  videoCopied: 'The video link is copied.',
} as const;
