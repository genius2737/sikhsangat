// Kirat (feat_kirat): jobs, businesses, services and requests posted by the sangat. Pure helpers with no imports, so
// `npm run test:kirat` can run them directly. The backend (backend/kirat.js) checks everything again with the same
// types, categories and limits, and keeps every post hidden until an admin approves it.
//
// Name: Kirat, in Gurmukhi the four letters U+0A15 U+0A3F U+0A30 U+0A24. Subtitle: "Jobs, Businesses, Services".

export const NAME = 'Kirat';
export const NAME_GURMUKHI = 'ਕਿਰਤ';
export const SUBTITLE = 'Jobs, Businesses, Services';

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

export const LIMITS = { title: 100, titleMin: 3, description: 1500, descriptionMin: 10, city: 60, country: 60, contactName: 80, email: 120, phone: 25, note: 300, venue: 120, firstName: 30 } as const;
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
export const hasPlace = (type: string) => shapeOf(type) !== 'ardas';
export const typesOf = (tab: string) => TYPES.filter((x) => x.tab === tab);
// The kind a tab's Post button starts with.
export const defaultType = (tab: string): TypeId => (typesOf(tab)[0]?.id ?? 'hiring') as TypeId;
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
};
export const emptyDraft = (type: string = 'hiring'): Draft => ({ type, title: '', description: '', category: '', city: '', country: '', contactName: '', phone: '', whatsapp: '', email: '', consent: false, venue: '', startsOn: '', startTime: '', firstName: '', anonymous: false });
export type FieldName = 'type' | 'title' | 'description' | 'category' | 'city' | 'country' | 'contactName' | 'phone' | 'whatsapp' | 'email' | 'consent' | 'venue' | 'startsOn' | 'startTime' | 'firstName' | 'anonymous';
export type FieldError = { field: FieldName; msg: string };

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
  if (!isType(d.type)) return { field: 'type', msg: 'Choose what you want to post.' };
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
  if (shape === 'satsang') {
    const venue = plainText(d.venue, LIMITS.venue + 1);
    if (venue.length < 3) return { field: 'venue', msg: venue ? 'The venue needs at least 3 characters.' : 'Write the venue.' };
    if (d.venue.length > LIMITS.venue) return { field: 'venue', msg: `The venue can be at most ${LIMITS.venue} characters.` };
    const day = dayOf(d.startsOn);
    if (Number.isNaN(day)) return { field: 'startsOn', msg: 'Write the date as year-month-day, for example 2027-01-15.' };
    if (day < Math.floor(now / DAY_MS) * DAY_MS - DAY_MS || day > now + SATSANG_AHEAD_DAYS * DAY_MS) return { field: 'startsOn', msg: day < now ? 'That date has already passed.' : `The date can be at most ${SATSANG_AHEAD_DAYS} days ahead.` };
    if (d.startTime && !TIME_RE.test(d.startTime)) return { field: 'startTime', msg: 'Write the time as hours:minutes on a 24-hour clock, for example 18:30, or leave it empty.' };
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
  const words = { type: d.type, title: plainText(d.title, LIMITS.title), description: plainText(d.description, LIMITS.description, true) };
  if (shape === 'ardas') return { ...words, firstName: d.anonymous ? '' : plainText(d.firstName, LIMITS.firstName), anonymous: d.anonymous === true, consent: d.consent === true };
  if (shape === 'satsang') {
    return {
      ...words, venue: plainText(d.venue, LIMITS.venue), startsOn: d.startsOn.trim(), startTime: d.startTime.trim(), city: plainText(d.city, LIMITS.city), country: plainText(d.country, LIMITS.country),
      contactName: plainText(d.contactName, LIMITS.contactName), phone: d.phone.trim(), whatsapp: d.whatsapp.trim(), email: d.email.trim().toLowerCase(), consent: d.consent === true,
    };
  }
  return {
    type: d.type, title: plainText(d.title, LIMITS.title), description: plainText(d.description, LIMITS.description, true), category: d.category,
    city: plainText(d.city, LIMITS.city), country: plainText(d.country, LIMITS.country), contactName: plainText(d.contactName, LIMITS.contactName),
    phone: d.phone.trim(), whatsapp: d.whatsapp.trim(), email: d.email.trim().toLowerCase(), consent: d.consent === true,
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
  return { ...emptyDraft(p.type), title: p.title, description: p.description, category: p.category, city: p.city, country: p.country, contactName: p.contactName, phone: p.phone, whatsapp: p.whatsapp, email: p.email, venue: p.venue, startsOn: p.startsOn, startTime: p.startTime, firstName: p.firstName, anonymous: p.anonymous, consent: false };
}

// ---------- reading posts from the server ----------
export type Post = {
  id: string; type: TypeId; tab: TabId; title: string; description: string; category: string; city: string; country: string;
  contactName: string; phone: string; whatsapp: string; email: string; postedAt: number; expiresAt: number;
  venue: string; startsOn: string; startTime: string; firstName: string; anonymous: boolean;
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
  return {
    venue: str(v.venue, LIMITS.venue), startsOn, startTime: typeof v.startTime === 'string' && TIME_RE.test(v.startTime) ? v.startTime : '',
    firstName: anonymous ? '' : str(v.firstName, LIMITS.firstName), anonymous,
    id: v.id.slice(0, 40), type: v.type, tab: tabOf(v.type), title, description: str(v.description, LIMITS.description), category: own(v.category, 30),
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

export type Filters = { tab: TabId; type?: string; category?: string; city?: string; q?: string; offset?: number; limit?: number };
export function listPath(f: Filters): string {
  const q = new URLSearchParams({ tab: f.tab });
  if (f.type) q.set('type', f.type);
  if (f.category) q.set('category', f.category);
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
// A satsang's day and time in words: "15 January 2027, 18:30".
export function satsangWhen(p: { startsOn: string; startTime: string }): string {
  const t = dayOf(p.startsOn);
  if (Number.isNaN(t)) return '';
  const d = new Date(t);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}${p.startTime ? `, ${p.startTime}` : ''}`;
}
// The line under a post: when a satsang is (and "Today"), else when it was posted and when it ends.
export function whenText(p: Pick<Post, 'type' | 'startsOn' | 'startTime' | 'postedAt' | 'expiresAt'>, now = Date.now()): string {
  if (p.type === 'satsang') {
    const t = dayOf(p.startsOn); const today = dayOf(dateText(now));
    const rel = t === today ? 'Today · ' : t === today + DAY ? 'Tomorrow · ' : '';
    return rel + satsangWhen(p);
  }
  return [postedText(p.postedAt, now), endsText(p.expiresAt, now)].filter(Boolean).join(' · ');
}
// What a post says about who and where, for the card: an ardas request has a first name or "Anonymous"; a satsang its venue.
export function whoText(p: Pick<Post, 'type' | 'category' | 'city' | 'country' | 'venue' | 'firstName' | 'anonymous'>): string {
  if (p.type === 'ardas-request') return p.anonymous || !p.firstName ? 'Anonymous' : p.firstName;
  if (p.type === 'satsang') return [p.venue, placeText(p)].filter(Boolean).join(' · ');
  return [categoryLabel(p.category, p.type), placeText(p)].filter(Boolean).join(' · ');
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

// The words shared from a post (the contact is what its author agreed to show everyone).
export function shareMessage(p: Post): string {
  const head = p.type === 'ardas-request' ? `${typeLabel(p.type)} · ${whoText(p)}` : p.type === 'satsang' ? `${typeLabel(p.type)} · ${satsangWhen(p)} · ${whoText(p)}` : `${typeLabel(p.type)} · ${categoryLabel(p.category, p.type)} · ${placeText(p)}`;
  const lines = [p.title, head, '', p.description, ''];
  for (const r of contactRows(p)) lines.push(`${r.label}: ${r.value}`);
  lines.push('', 'Shared from Kirat in Sangat Saathi');
  return lines.join('\n').replace(/\n{3,}/g, '\n\n');
}

export const TEXT = {
  title: NAME,
  intro: 'Find work, hire, list a business or a service, or ask for one. Offer or ask for seva, announce a satsang, or ask the sangat to join in an ardas. Every post is read before it is shown. There is no money in Kirat: no donations, payments or bookings.',
  off: 'Kirat is not available yet.',
  noServer: 'Kirat needs the app to be connected to its server, which this build is not.',
  searchPlaceholder: 'Search posts',
  allCities: 'All cities',
  allCategories: 'All categories',
  allKinds: 'All',
  city: 'City',
  category: 'Category',
  post: 'Post to Kirat',
  loading: 'Loading posts…',
  failed: 'The posts could not be loaded. Please check your connection and try again.',
  retry: 'Try again',
  more: 'Show more',
  emptyTitle: 'Nothing here yet',
  emptyFor: (tab: string) => tab === 'jobs' ? 'No jobs are listed yet. Be the first to post one: you can say you are hiring, or that you are looking for work.'
    : tab === 'business' ? 'No businesses or services are listed yet. Be the first to list yours.'
    : tab === 'seva' ? 'No seva is listed yet. You can offer your time, or ask for a helping hand. Seva here is always free.'
    : tab === 'satsang' ? 'No satsang is announced yet. If your sangat is gathering, tell people the day, the time and the place.'
    : tab === 'ardas' ? 'No ardas requests yet. If you would like the sangat to join in an ardas for you or your family, you can ask here.'
    : 'No requests yet. If you need a service, ask for it here.',
  titleHintFor: (shape: string) => shape === 'seva' ? 'For example: Lifts to the gurdwara on Sundays, Help needed with langar.' : shape === 'satsang' ? 'For example: Weekly satsang, Akhand path, Kirtan darbar.' : shape === 'ardas' ? 'For example: Ardas for my mother’s health.' : 'For example: Cook needed, Truck driver looking for work, Tailoring and alterations.',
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
  startsOnHint: 'Year-month-day, for example 2027-01-15.',
  startTime: 'Time (optional)',
  startTimeHint: 'On a 24-hour clock, for example 18:30.',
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
  mineKeyNote: 'This phone keeps a private key for each post you send. If you remove the app or clear its data, you can no longer change or delete those posts here; use Report on the post to ask for it to be taken down.',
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
  emptyFiltered: 'No post matches. Try other words, or clear the city and category.',
  clear: 'Clear filters',
  count: (n: number, shown: number) => (n === shown ? (n === 1 ? '1 post' : `${n} posts`) : `Showing ${shown} of ${n} posts`),
  // The post form
  formTitle: 'Post to Kirat',
  formIntro: 'Your post is read by a person before it is shown, usually within a few days. Do not send money to anyone you do not know.',
  kind: 'What do you want to post?',
  titleLabel: 'Title',
  titleHint: 'For example: Cook needed, Truck driver looking for work, Tailoring and alterations.',
  descriptionLabel: 'Description',
  descriptionHint: 'What the work or service is, hours, pay if you like, and anything people should know.',
  cityLabel: 'City',
  countryLabel: 'Country',
  contactHeading: 'How can people reach you?',
  contactIntro: 'Give at least one. Anyone who opens your post can see these details.',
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
  contactNote: 'Sangat Saathi does not open your phone, WhatsApp or email app. Copy the detail and use it there.',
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
} as const;
