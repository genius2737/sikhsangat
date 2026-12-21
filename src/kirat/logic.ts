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
] as const;
export type TabId = (typeof TABS)[number]['id'];

export const TYPES = [
  { id: 'hiring', tab: 'jobs', label: 'Hiring', pick: 'I am hiring' },
  { id: 'seeking', tab: 'jobs', label: 'Looking for work', pick: 'I am looking for work' },
  { id: 'business', tab: 'business', label: 'Business', pick: 'I run a business' },
  { id: 'service', tab: 'business', label: 'Service', pick: 'I offer a service' },
  { id: 'request', tab: 'requests', label: 'Request', pick: 'I am asking for a service' },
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

export const REASONS = [
  { id: 'spam', label: 'Spam or a scam' },
  { id: 'wrong', label: 'Wrong or out of date' },
  { id: 'offensive', label: 'Offensive or unsafe' },
  { id: 'other', label: 'Something else' },
] as const;
export type ReasonId = (typeof REASONS)[number]['id'];

export const LIMITS = { title: 100, titleMin: 3, description: 1500, descriptionMin: 10, city: 60, country: 60, contactName: 80, email: 120, phone: 25, note: 300 } as const;
export const JOB_DAYS = 45;
export const PAGE = 20;

export const tabOf = (type: string): TabId => (TYPES.find((x) => x.id === type)?.tab ?? 'jobs') as TabId;
export const typeLabel = (id: string) => TYPES.find((x) => x.id === id)?.label ?? '';
export const categoryLabel = (id: string) => CATEGORIES.find((x) => x.id === id)?.label ?? '';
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
};
export const emptyDraft = (type: string = 'hiring'): Draft => ({ type, title: '', description: '', category: '', city: '', country: '', contactName: '', phone: '', whatsapp: '', email: '', consent: false });
export type FieldName = 'type' | 'title' | 'description' | 'category' | 'city' | 'country' | 'contactName' | 'phone' | 'whatsapp' | 'email' | 'consent';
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

// The first thing wrong with a draft, for the screen to show next to its field, or null. Same rules as the backend.
export function draftError(d: Draft): FieldError | null {
  if (!isType(d.type)) return { field: 'type', msg: 'Choose what you want to post.' };
  const title = plainText(d.title, LIMITS.title + 1);
  if (title.length < LIMITS.titleMin) return { field: 'title', msg: title ? `The title needs at least ${LIMITS.titleMin} characters.` : 'Write a title.' };
  if (d.title.length > LIMITS.title) return { field: 'title', msg: `The title can be at most ${LIMITS.title} characters.` };
  const desc = plainText(d.description, LIMITS.description + 1, true);
  if (desc.length < LIMITS.descriptionMin) return { field: 'description', msg: desc ? `Say a little more: at least ${LIMITS.descriptionMin} characters.` : 'Write a description.' };
  if (d.description.length > LIMITS.description) return { field: 'description', msg: `The description can be at most ${LIMITS.description} characters.` };
  if (!CATEGORIES.some((c) => c.id === d.category)) return { field: 'category', msg: 'Choose a category.' };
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
  return {
    type: d.type, title: plainText(d.title, LIMITS.title), description: plainText(d.description, LIMITS.description, true), category: d.category,
    city: plainText(d.city, LIMITS.city), country: plainText(d.country, LIMITS.country), contactName: plainText(d.contactName, LIMITS.contactName),
    phone: d.phone.trim(), whatsapp: d.whatsapp.trim(), email: d.email.trim().toLowerCase(), consent: d.consent === true,
  };
}

// ---------- reading posts from the server ----------
export type Post = {
  id: string; type: TypeId; tab: TabId; title: string; description: string; category: string; city: string; country: string;
  contactName: string; phone: string; whatsapp: string; email: string; postedAt: number; expiresAt: number;
};
const str = (v: unknown, max: number) => (typeof v === 'string' ? plainText(v, max, true) : '');
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
// A post as the server sends it; anything that is not a well-formed post is dropped, never shown half-made.
export function parsePost(v: any): Post | null {
  if (!v || typeof v !== 'object' || typeof v.id !== 'string' || !v.id || !isType(v.type)) return null;
  const title = str(v.title, LIMITS.title);
  if (!title) return null;
  return {
    id: v.id.slice(0, 40), type: v.type, tab: tabOf(v.type), title, description: str(v.description, LIMITS.description), category: str(v.category, 30),
    city: str(v.city, LIMITS.city), country: str(v.country, LIMITS.country), contactName: str(v.contactName, LIMITS.contactName),
    phone: str(v.phone, LIMITS.phone), whatsapp: str(v.whatsapp, LIMITS.phone), email: str(v.email, LIMITS.email), postedAt: num(v.postedAt), expiresAt: num(v.expiresAt),
  };
}
export type Listing = { items: Post[]; total: number; cities: { name: string; count: number }[] };
export function parseListing(j: any): Listing {
  const items = Array.isArray(j?.items) ? (j.items.map(parsePost).filter(Boolean) as Post[]) : [];
  const cities = Array.isArray(j?.cities) ? j.cities.filter((c: any) => c && typeof c.name === 'string').map((c: any) => ({ name: plainText(c.name, LIMITS.city), count: num(c.count) })) : [];
  return { items, total: num(j?.total), cities };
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
  const lines = [p.title, `${typeLabel(p.type)} · ${categoryLabel(p.category)} · ${placeText(p)}`, '', p.description, ''];
  for (const r of contactRows(p)) lines.push(`${r.label}: ${r.value}`);
  lines.push('', 'Shared from Kirat in Sangat Saathi');
  return lines.join('\n').replace(/\n{3,}/g, '\n\n');
}

export const TEXT = {
  title: NAME,
  intro: 'Find work, hire, list a business or a service, or ask for one. Every post is read before it is shown.',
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
  emptyFor: (tab: string) => tab === 'jobs' ? 'No jobs are listed yet. Be the first to post one: you can say you are hiring, or that you are looking for work.' : tab === 'business' ? 'No businesses or services are listed yet. Be the first to list yours.' : 'No requests yet. If you need a service, ask for it here.',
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
