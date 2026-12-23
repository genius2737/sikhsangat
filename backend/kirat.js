// Kirat (ਕਿਰਤ, feat_kirat): a community board for work and honest livelihood. Jobs (hiring, or looking for work),
// Businesses and Services, and Requests (someone asks for a service). Subtitle: "Jobs, Businesses, Services".
// The app side is src/kirat/logic.ts (same types, categories and limits; everything is checked again here).
//
// Every post is hidden until an admin approves it in the dashboard (Kirat page). The public API never returns a pending
// or rejected post, nor one that has expired. A post holds the contact details its author chose to make public (a
// required consent box); nothing else about the author is kept: no address, device or account.
//
// More tabs (same switch, same approval, reports, rate limits and escaping): Seva (seva-offer, seva-request), Satsang (a
// satsang announcement with a date; public until its date has passed) and Ardas (an ardas-request: first name only, or
// anonymous, no contact details at all). Seva, ardas and job posts end 45 days after approval. No money moves through Kirat:
// no donations, payments, bookings or family directory.
//
// Public API (404 while feat_kirat is off):
//   GET  /api/kirat                          -> { on, tabs, types, categories, reasons, limits }
//   GET  /api/kirat/posts?tab=&type=&category=&city=&country=&q=&offset=&limit=
//                                            -> { items, total, offset, limit, cities: [{ name, count }] }   (approved, not expired)
//                                            A list item never holds the phone, WhatsApp or email: those are only in one post's
//                                            own answer below, which is rate limited per address, so the board cannot be
//                                            harvested for phone numbers a page of 50 at a time.
//   GET  /api/kirat/posts/:id                -> one approved post with its contact, else 404   (rate limited)
//   POST /api/kirat/posts                    { type, title, description, category, city, country, contactName?, phone?, whatsapp?,
//                                              email?, consent: true } -> 201 { ok, message, id, ownerKey }   (stored as pending; rate limited)
//   POST /api/kirat/posts/:id/report         { reason, note? } -> 201 { ok, message }   (rate limited, once per post per address)
// The author's own posts (no account: the ownerKey given once at creation, kept on the author's phone; only its SHA-256
// is stored, so the file alone cannot be used to change a post). A wrong key answers exactly like a post that is not there.
//   POST /api/kirat/mine                     { posts: [{ id, key }] } -> { items: [{ id, state: waiting|public|ended|not-approved|gone, post? }] }
//   PUT  /api/kirat/posts/:id                { key, ...the same fields as a new post, consent: true } -> the post waits for approval again
//   POST /api/kirat/posts/:id/delete         { key } -> the post and its reports are deleted for good
// Admin API (dashboard sign-in):
//   GET    /api/admin/kirat?status=pending|approved|rejected|expired|reported|all&type=&q=  -> { items (with reports), counts, ... }
//   PUT    /api/admin/kirat/:id               edit any field (checked by the same rules)
//   POST   /api/admin/kirat/:id/approve       -> goes public; a job post is then live for 45 days
//   POST   /api/admin/kirat/:id/reject        { reason? } -> hidden for good
//   POST   /api/admin/kirat/:id/clear-reports -> the reports are dismissed
//   DELETE /api/admin/kirat/:id               -> post and its reports are gone
// File in DATA_DIR (never committed): kirat.json { posts: [...], reports: [...] }.
// A rejected post, and a job post 30 days after it expired, are deleted for good, so contact details do not linger.
// Request bodies are never logged.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { plain } = require('./feedback');

const TABS = [
  { id: 'jobs', label: 'Jobs' },
  { id: 'business', label: 'Businesses and Services' },
  { id: 'requests', label: 'Requests' },
  { id: 'seva', label: 'Seva' },
  { id: 'satsang', label: 'Satsang' },
  { id: 'ardas', label: 'Ardas' },
];
const TYPES = [
  { id: 'hiring', tab: 'jobs', label: 'Hiring', pick: 'I am hiring' },
  { id: 'seeking', tab: 'jobs', label: 'Looking for work', pick: 'I am looking for work' },
  { id: 'business', tab: 'business', label: 'Business', pick: 'I run a business' },
  { id: 'service', tab: 'business', label: 'Service', pick: 'I offer a service' },
  { id: 'request', tab: 'requests', label: 'Request', pick: 'I am asking for a service' },
  { id: 'seva-offer', tab: 'seva', label: 'Seva offered', pick: 'I can offer seva' },
  { id: 'seva-request', tab: 'seva', label: 'Seva needed', pick: 'I need help with seva' },
  { id: 'satsang', tab: 'satsang', label: 'Satsang', pick: 'I am announcing a satsang' },
  { id: 'ardas-request', tab: 'ardas', label: 'Ardas request', pick: 'I would like an ardas said' },
];
const CATEGORIES = [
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
];
const SEVA_CATEGORIES = [
  { id: 'langar', label: 'Langar and kitchen' },
  { id: 'upkeep', label: 'Cleaning and upkeep' },
  { id: 'driving', label: 'Driving and lifts' },
  { id: 'visiting', label: 'Visiting and company' },
  { id: 'errands', label: 'Shopping and errands' },
  { id: 'teaching', label: 'Teaching and reading' },
  { id: 'repairs', label: 'Repairs and building' },
  { id: 'care', label: 'Care and health support' },
  { id: 'other', label: 'Other' },
];
const REASONS = [
  { id: 'spam', label: 'Spam or a scam' },
  { id: 'wrong', label: 'Wrong or out of date' },
  { id: 'offensive', label: 'Offensive or unsafe' },
  { id: 'other', label: 'Something else' },
];
const TYPE_IDS = TYPES.map((x) => x.id), TAB_IDS = TABS.map((x) => x.id), CATEGORY_IDS = CATEGORIES.map((x) => x.id), REASON_IDS = REASONS.map((x) => x.id);
const SEVA_CATEGORY_IDS = SEVA_CATEGORIES.map((x) => x.id);
// What a post holds depends on its kind: 'work' (jobs, businesses, services, requests), 'seva', 'satsang' or 'ardas'.
const SHAPE = { hiring: 'work', seeking: 'work', business: 'work', service: 'work', request: 'work', 'seva-offer': 'seva', 'seva-request': 'seva', satsang: 'satsang', 'ardas-request': 'ardas' };
const shapeOf = (type) => SHAPE[type] || 'work';
// These end 45 days after approval (a satsang ends after its date instead; businesses, services and requests do not end).
const TIMED_TYPES = ['hiring', 'seeking', 'seva-offer', 'seva-request', 'ardas-request'];
const categoriesOf = (type) => (shapeOf(type) === 'seva' ? SEVA_CATEGORIES : shapeOf(type) === 'work' ? CATEGORIES : []);
const categoryLabel = (type, id) => (categoriesOf(type).find((c) => c.id === id) || {}).label || '';
const tabOf = (type) => (TYPES.find((x) => x.id === type) || {}).tab || 'jobs';

const LIMITS = { title: 100, titleMin: 3, description: 1500, descriptionMin: 10, city: 60, country: 60, contactName: 80, email: 120, phone: 25, note: 300, reason: 200, venue: 120, firstName: 30 };
const MAX_BODY = 14_000; // bytes; 1500 Gurmukhi letters (3 bytes each) and the other fields still fit
const DAY = 24 * 3600 * 1000, HOUR = 3600 * 1000;
const JOB_DAYS = 45; // a job post (hiring or looking for work) is public for 45 days from its approval
const KEEP_AFTER_DAYS = 30; // rejected posts, and job posts this long after they expired, are deleted
const ATTEMPTS_PER_HOUR = 40, SUBMIT_PER_HOUR = 5, SUBMIT_PER_DAY = 12, REPORT_PER_HOUR = 15, REPORT_PER_DAY = 40;
const VIEWS_PER_HOUR = 120; // one post's own answer (with its contact) per address an hour: plenty to browse, slow to harvest
const OWNER_PER_HOUR = 30; // edits and deletes by an author, per address an hour
const MINE_MAX = 30; // posts one "My posts" request may ask about
const PRUNE_EVERY = HOUR; // ended and rejected posts are looked for this often while the server runs, not only at start
const KEY_RE = /^[0-9a-f]{48}$/;
const hashKey = (k) => crypto.createHash('sha256').update(String(k)).digest('hex');
const MAX_PENDING = 300, MAX_POSTS = 5000, MAX_REPORTS_PER_POST = 50;
const PAGE = 20, MAX_PAGE = 50;
const THANKS = 'Thank you. Your post has been received. It will show in Kirat once it has been read and approved.';
const REPORTED = 'Thank you. Your report has been sent and will be looked at.';
const EDITED = 'Your changes have been received. The post is hidden until it has been read and approved again.';
const DELETED = 'Your post has been deleted.';

const fieldError = (field, msg) => Object.assign(new Error(msg), { field });
const fold = (s) => String(s || '').normalize('NFC').toLowerCase();

// ---------- checking one post ----------
const PHONE_CHARS = /^\+?[0-9 ()\-.]+$/;
function cleanPhone(v, field, label) {
  if (v == null || v === '') return '';
  if (typeof v !== 'string' || v.length > LIMITS.phone) throw fieldError(field, `${label} can be at most ${LIMITS.phone} characters.`);
  const s = v.normalize('NFC').replace(/\s+/g, ' ').trim();
  const digits = s.replace(/\D/g, '');
  if (!s) return '';
  if (!PHONE_CHARS.test(s) || digits.length < 7 || digits.length > 15) throw fieldError(field, `${label} should be a phone number with 7 to 15 digits, for example +1 604 555 0123.`);
  return s;
}
const EMAIL_RE = /^[A-Za-z0-9._%+\-]{1,64}@[A-Za-z0-9\-]+(\.[A-Za-z0-9\-]+)+$/;
function cleanEmail(v) {
  if (v == null || v === '') return '';
  if (typeof v !== 'string' || v.length > LIMITS.email) throw fieldError('email', `The email address can be at most ${LIMITS.email} characters.`);
  const s = v.trim().toLowerCase();
  if (!s) return '';
  if (!EMAIL_RE.test(s)) throw fieldError('email', 'That email address does not look right. It should be like name@example.com.');
  return s;
}
function text(v, field, label, { min = 0, max, multiline = false, required = true } = {}) {
  if (v != null && typeof v !== 'string') throw fieldError(field, `${label} must be text.`);
  if (typeof v === 'string' && v.length > max) throw fieldError(field, `${label} can be at most ${max} characters.`);
  const s = plain(v, max, multiline);
  if (!s) { if (required) throw fieldError(field, `${label} is required.`); return ''; }
  if (s.length < min) throw fieldError(field, `${label} needs at least ${min} characters.`);
  return s;
}

// The fields of a post as the author or the admin gives them. Unknown fields are dropped; too-long text is refused, not cut.
// requireConsent is true for a new post (the author must tick the box); the admin editing a post keeps its stored consent.
// The fields a kind of post has depend on its shape (see SHAPE): an ardas request has no contact, no place and no category;
// a satsang has a date, a venue and no category. Fields that do not belong to the kind are dropped, never stored.
const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const NAME_RE = /^[\p{L}\p{M}][\p{L}\p{M}'’\-]*$/u;
const EMAIL_IN_TEXT = /[^\s@]+@[^\s@]+\.[^\s@]+/;
const PHONE_IN_TEXT = /(?:\d[\s\-().]*){7,}/;
// The day a satsang falls on as UTC midnight, or NaN if it is not a real calendar date.
function dayOf(s) {
  const m = DATE_RE.exec(typeof s === 'string' ? s : '');
  if (!m) return NaN;
  const t = Date.UTC(+m[1], +m[2] - 1, +m[3]);
  const d = new Date(t);
  return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3] ? t : NaN;
}
const SATSANG_AHEAD_DAYS = 366;
function cleanPost(input, { requireConsent = true, now = Date.now() } = {}) {
  const v = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
  if (!TYPE_IDS.includes(v.type)) throw fieldError('type', 'Choose what you want to post.');
  const shape = shapeOf(v.type);
  const title = text(v.title, 'title', 'The title', { min: LIMITS.titleMin, max: LIMITS.title });
  const description = text(v.description, 'description', 'The description', { min: LIMITS.descriptionMin, max: LIMITS.description, multiline: true });

  if (shape === 'ardas') {
    // Shown to everyone: only a first name (or none), never a way to reach the person.
    if (v.anonymous != null && typeof v.anonymous !== 'boolean') throw fieldError('anonymous', 'Choose whether to post without your name.');
    const anonymous = v.anonymous === true;
    let firstName = '';
    if (!anonymous) {
      firstName = text(v.firstName, 'firstName', 'Your first name', { min: 2, max: LIMITS.firstName, required: false });
      if (!firstName) throw fieldError('firstName', 'Write your first name, or choose to post without a name.');
      if (!NAME_RE.test(firstName)) throw fieldError('firstName', 'Write your first name only: letters, with no spaces, digits or symbols. Or choose to post without a name.');
    }
    if ([title, description].some((s) => EMAIL_IN_TEXT.test(s) || PHONE_IN_TEXT.test(s))) throw fieldError('description', 'Please leave phone numbers and email addresses out of an ardas request. Anyone using Kirat can read it.');
    if (requireConsent && v.consent !== true) throw fieldError('consent', 'Please tick the box to agree that this request, and your first name if you gave it, can be seen by anyone using Kirat.');
    return { type: v.type, title, description, firstName, anonymous };
  }

  let category = '';
  if (shape === 'work' || shape === 'seva') {
    if (!(shape === 'seva' ? SEVA_CATEGORY_IDS : CATEGORY_IDS).includes(v.category)) throw fieldError('category', 'Choose a category.');
    category = v.category;
  }
  let satsang = null;
  if (shape === 'satsang') {
    const venue = text(v.venue, 'venue', 'The venue', { min: 3, max: LIMITS.venue });
    const day = dayOf(v.startsOn);
    if (Number.isNaN(day)) throw fieldError('startsOn', 'Write the date as year-month-day, for example 2027-01-15.');
    if (requireConsent && (day < Math.floor(now / DAY) * DAY - DAY || day > now + SATSANG_AHEAD_DAYS * DAY)) throw fieldError('startsOn', day < now ? 'That date has already passed.' : `The date can be at most ${SATSANG_AHEAD_DAYS} days ahead.`);
    const startTime = v.startTime == null || v.startTime === '' ? '' : v.startTime;
    if (startTime && (typeof startTime !== 'string' || !TIME_RE.test(startTime))) throw fieldError('startTime', 'Write the time as hours:minutes on a 24-hour clock, for example 18:30, or leave it empty.');
    satsang = { venue, startsOn: v.startsOn, startTime };
  }
  const city = text(v.city, 'city', 'The city', { min: 2, max: LIMITS.city });
  const country = text(v.country, 'country', 'The country', { min: 2, max: LIMITS.country });
  const contactName = text(v.contactName, 'contactName', 'The contact name', { max: LIMITS.contactName, required: false });
  const phone = cleanPhone(v.phone, 'phone', 'The phone number');
  const whatsapp = cleanPhone(v.whatsapp, 'whatsapp', 'The WhatsApp number');
  const email = cleanEmail(v.email);
  if (!phone && !whatsapp && !email) throw fieldError('phone', 'Give at least one way to reach you: a phone number, a WhatsApp number or an email address.');
  if (requireConsent && v.consent !== true) throw fieldError('consent', 'Please tick the box to agree that anyone using Kirat can see your contact details.');
  if (satsang) return { type: v.type, title, description, ...satsang, city, country, contactName, phone, whatsapp, email };
  return { type: v.type, title, description, category, city, country, contactName, phone, whatsapp, email };
}
const EDITABLE = ['type', 'title', 'description', 'category', 'city', 'country', 'contactName', 'phone', 'whatsapp', 'email', 'venue', 'startsOn', 'startTime', 'firstName', 'anonymous'];

// ---------- states ----------
const isExpired = (p, now = Date.now()) => p.status === 'approved' && p.expiresAt > 0 && p.expiresAt <= now;
const isVisible = (p, now = Date.now()) => p.status === 'approved' && !isExpired(p, now);
// A job, seva or ardas post is live JOB_DAYS from its approval. A satsang ends after its day: 36 hours after UTC midnight of
// that date, so it is still shown on the day itself anywhere in the world. Businesses, services and requests do not end.
const SATSANG_END_HOURS = 36;
function expiryFor(type, approvedAt, post) {
  if (TIMED_TYPES.includes(type)) return approvedAt + JOB_DAYS * DAY;
  if (type === 'satsang') { const day = dayOf(post && post.startsOn); return Number.isNaN(day) ? approvedAt + JOB_DAYS * DAY : day + SATSANG_END_HOURS * HOUR; }
  return 0;
}

// What anyone may see of an approved post: what the author chose to publish, and nothing else.
// Plain text again on the way out, so a hand-edited file can never put markup into the app.
function publicPost(p) {
  const s = (v, max, multi) => plain(v, max, multi);
  const base = { id: String(p.id), type: p.type, tab: tabOf(p.type), title: s(p.title, LIMITS.title), description: s(p.description, LIMITS.description, true) };
  const times = { postedAt: p.approvedAt, expiresAt: p.expiresAt || 0 };
  const shape = shapeOf(p.type);
  if (shape === 'ardas') { const anonymous = p.anonymous === true; return { ...base, firstName: anonymous ? '' : s(p.firstName, LIMITS.firstName), anonymous, ...times }; }
  const place = { city: s(p.city, LIMITS.city), country: s(p.country, LIMITS.country), contactName: s(p.contactName, LIMITS.contactName), phone: s(p.phone, LIMITS.phone), whatsapp: s(p.whatsapp, LIMITS.phone), email: s(p.email, LIMITS.email) };
  if (shape === 'satsang') return { ...base, venue: s(p.venue, LIMITS.venue), startsOn: Number.isNaN(dayOf(p.startsOn)) ? '' : p.startsOn, startTime: TIME_RE.test(p.startTime || '') ? p.startTime : '', ...place, ...times };
  return { ...base, category: p.category, ...place, ...times };
}
// A post as it shows in a list: everything public except the ways to reach its author (those come with the post itself).
function listItem(p) {
  const x = publicPost(p);
  delete x.phone; delete x.whatsapp; delete x.email;
  return x;
}
// Where a post stands, as its author is told (the admin's reason for not approving it is the admin's own note, not shown).
const ownerState = (p, now = Date.now()) => (p.status === 'pending' ? 'waiting' : p.status === 'rejected' ? 'not-approved' : isExpired(p, now) ? 'ended' : 'public');
// True when key is the owner key this post was created with. Compared on hashes, in constant time.
function isOwner(p, key) {
  if (!p || typeof p.ownerHash !== 'string' || p.ownerHash.length !== 64 || typeof key !== 'string' || !KEY_RE.test(key)) return false;
  return crypto.timingSafeEqual(Buffer.from(hashKey(key), 'hex'), Buffer.from(p.ownerHash, 'hex'));
}

// The words of a search, matched against what is shown (not against anything private).
function matchesQuery(p, q) {
  const words = fold(q).split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const hay = fold([p.title, p.description, p.city, p.country, p.contactName, categoryLabel(p.type, p.category), p.venue, p.anonymous === true ? '' : p.firstName].join(' '));
  return words.every((w) => hay.includes(w));
}
// Approved, live posts for a tab and the person's filters, newest first (a satsang list: the soonest date first).
function listPosts(posts, f = {}, now = Date.now()) {
  const city = fold(f.city), country = fold(f.country);
  const out = posts.filter((p) => isVisible(p, now)
    && (!f.tab || tabOf(p.type) === f.tab) && (!f.type || p.type === f.type) && (!f.category || p.category === f.category)
    && (!city || fold(p.city) === city) && (!country || fold(p.country) === country) && matchesQuery(p, f.q));
  return f.tab === 'satsang'
    ? out.sort((a, b) => String(a.startsOn + (a.startTime || '')).localeCompare(String(b.startsOn + (b.startTime || ''))) || b.approvedAt - a.approvedAt)
    : out.sort((a, b) => b.approvedAt - a.approvedAt);
}
// The cities that have a live post in a tab, most posts first, for the city filter.
function citiesOf(posts, tab, now = Date.now()) {
  const m = new Map();
  for (const p of posts) {
    if (!isVisible(p, now) || (tab && tabOf(p.type) !== tab) || !p.city) continue;
    const k = fold(p.city); const e = m.get(k) || { name: p.city, count: 0 }; e.count++; m.set(k, e);
  }
  return [...m.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)).slice(0, 60);
}

// Posts that should be gone for good: rejected ones, and job posts long after they expired.
function prune(state, now = Date.now()) {
  const cut = now - KEEP_AFTER_DAYS * DAY;
  const before = state.posts.length;
  state.posts = state.posts.filter((p) => !(p.status === 'rejected' && p.updatedAt < cut) && !(p.status === 'approved' && p.expiresAt > 0 && p.expiresAt < cut));
  const ids = new Set(state.posts.map((p) => p.id));
  state.reports = state.reports.filter((r) => ids.has(r.postId));
  return before !== state.posts.length;
}

function limiter(max, windowMs) {
  const seen = new Map();
  return {
    take(k) {
      const now = Date.now();
      if (seen.size > 10000) for (const [x, v] of seen) if (!v.some((t) => now - t < windowMs)) seen.delete(x);
      const a = (seen.get(k) || []).filter((t) => now - t < windowMs);
      if (a.length >= max) { seen.set(k, a); return false; }
      a.push(now); seen.set(k, a); return true;
    },
  };
}

// clock is Date.now; tests pass their own to move time on without waiting.
function routes({ dataDir, send, body, clientIp, config, clock = Date.now }) {
  const f = path.join(dataDir, 'kirat.json');
  const read = () => {
    try {
      const v = JSON.parse(fs.readFileSync(f, 'utf8'));
      return { posts: Array.isArray(v.posts) ? v.posts.filter((p) => p && p.id) : [], reports: Array.isArray(v.reports) ? v.reports.filter((r) => r && r.id) : [] };
    } catch { return { posts: [], reports: [] }; }
  };
  const state = read();
  let rev = 0;
  const save = () => {
    prune(state, clock()); rev++;
    fs.writeFileSync(f + '.tmp', JSON.stringify(state, null, 1), { mode: 0o600 }); fs.renameSync(f + '.tmp', f);
  };
  if (prune(state, clock())) save();
  // While the server runs, ended and rejected posts are deleted within the hour they are due, even if nothing else is saved.
  let prunedAt = clock();
  const pruneNow = () => { const now = clock(); if (now - prunedAt < PRUNE_EVERY) return; prunedAt = now; if (prune(state, now)) save(); };
  const attempts = limiter(ATTEMPTS_PER_HOUR, HOUR), submitHour = limiter(SUBMIT_PER_HOUR, HOUR), submitDay = limiter(SUBMIT_PER_DAY, DAY);
  const reportHour = limiter(REPORT_PER_HOUR, HOUR), reportDay = limiter(REPORT_PER_DAY, DAY), reportOnce = limiter(1, DAY);
  const views = limiter(VIEWS_PER_HOUR, HOUR), ownerActs = limiter(OWNER_PER_HOUR, HOUR);
  const isOn = () => config().feat_kirat === 'on';
  const NO_STORE = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
  const reply = (res, code, obj) => send(res, code, obj, NO_STORE);
  const newId = () => crypto.randomBytes(6).toString('hex');
  const contactKey = (a) => fold([a.phone, a.whatsapp, a.email].map((x) => x || '').join('|'));
  // The same post sent twice: same kind and title, and the same contact (an ardas request has none, so its words; a satsang, its day).
  const same = (a, b) => fold(a.title) === fold(b.title) && a.type === b.type
    && (a.type === 'ardas-request' ? fold(a.description) === fold(b.description) : contactKey(a) === contactKey(b) && (a.type !== 'satsang' || a.startsOn === b.startsOn));
  // Only a waiting or live post counts as "already sent": a rejected one, or one that has ended (kept 30 days only so the
  // admin can renew it), does not stop its author posting it again.
  const blocksRepost = (p, now) => p.status === 'pending' || isVisible(p, now);

  const meta = () => ({ on: true, tabs: TABS, types: TYPES, categories: CATEGORIES, sevaCategories: SEVA_CATEGORIES, reasons: REASONS, limits: { ...LIMITS, jobDays: JOB_DAYS } });

  async function publicRoute(req, res, parts, url) {
    if (!isOn()) return reply(res, 404, { error: 'Kirat is turned off' });
    pruneNow();
    if (!parts[2]) return req.method === 'GET' ? reply(res, 200, meta()) : reply(res, 404, { error: 'not found' });
    const now = clock();
    const gone = { error: 'This post is not there. It may have ended.' };

    // The author's own posts, by the keys kept on their phone.
    if (parts[2] === 'mine' && !parts[3] && req.method === 'POST') {
      if (!ownerActs.take(clientIp(req))) return reply(res, 429, { error: 'Please try again a little later.' });
      const v = await body(req, 8000);
      const asked = Array.isArray(v.posts) ? v.posts.slice(0, MINE_MAX) : [];
      const items = asked.filter((x) => x && typeof x.id === 'string' && x.id.length <= 40).map((x) => {
        const p = state.posts.find((y) => y.id === x.id);
        if (!isOwner(p, x.key)) return { id: x.id, state: 'gone' };
        return { id: p.id, state: ownerState(p, now), post: { ...publicPost(p), postedAt: p.approvedAt || 0, sentAt: p.createdAt } };
      });
      return reply(res, 200, { items });
    }
    if (parts[2] !== 'posts') return reply(res, 404, { error: 'not found' });

    if (!parts[3]) {
      if (req.method === 'GET') {
        const q = url.searchParams;
        const tab = String(q.get('tab') || ''), type = String(q.get('type') || ''), category = String(q.get('category') || '');
        if (tab && !TAB_IDS.includes(tab)) return reply(res, 400, { error: 'Unknown tab', field: 'tab' });
        if (type && !TYPE_IDS.includes(type)) return reply(res, 400, { error: 'Unknown type', field: 'type' });
        if (category && !CATEGORY_IDS.includes(category) && !SEVA_CATEGORY_IDS.includes(category)) return reply(res, 400, { error: 'Unknown category', field: 'category' });
        const limit = Math.min(MAX_PAGE, Math.max(1, parseInt(q.get('limit'), 10) || PAGE)), offset = Math.max(0, parseInt(q.get('offset'), 10) || 0);
        const all = listPosts(state.posts, { tab, type, category, city: String(q.get('city') || '').slice(0, 80), country: String(q.get('country') || '').slice(0, 80), q: String(q.get('q') || '').slice(0, 100) }, now);
        return reply(res, 200, { items: all.slice(offset, offset + limit).map(listItem), total: all.length, offset, limit, cities: citiesOf(state.posts, tab, now) });
      }
      if (req.method !== 'POST') return reply(res, 404, { error: 'not found' });
      const ip = clientIp(req);
      const busy = { error: 'You have sent a lot of posts in a short time. Please try again a little later.' };
      // Every try counts a little (so mistakes can be corrected a few times, but nobody can hammer the form);
      // only a post that is really stored counts toward the small hourly and daily limit.
      if (!attempts.take(ip)) return reply(res, 429, busy);
      const clean = cleanPost(await body(req, MAX_BODY));
      if (state.posts.some((p) => blocksRepost(p, now) && same(p, clean))) return reply(res, 409, { error: 'This post has already been sent.', field: 'title' });
      if (!submitHour.take(ip) || !submitDay.take(ip)) return reply(res, 429, busy);
      if (state.posts.filter((p) => p.status === 'pending').length >= MAX_PENDING) return reply(res, 503, { error: 'Kirat is very busy just now. Please try again in a day or two.' });
      if (state.posts.length >= MAX_POSTS) return reply(res, 503, { error: 'Kirat is full just now. Please try again later.' });
      // The owner key is given once, here, and kept only on the author's phone; the server keeps its hash.
      const id = newId(), ownerKey = crypto.randomBytes(24).toString('hex');
      state.posts.push({ id, createdAt: now, updatedAt: now, ...clean, consent: true, status: 'pending', approvedAt: 0, expiresAt: 0, rejectReason: '', ownerHash: hashKey(ownerKey) });
      save();
      return reply(res, 201, { ok: true, message: THANKS, id, ownerKey });
    }

    let post = state.posts.find((p) => p.id === parts[3]);
    // Found again once a body has arrived: the post may have been deleted (or ended) meanwhile.
    const again = () => (post = state.posts.find((p) => p.id === parts[3]));
    if (!parts[4] && req.method === 'GET') {
      if (!views.take(clientIp(req))) return reply(res, 429, { error: 'You have opened a lot of posts in a short time. Please try again a little later.' });
      if (!post || !isVisible(post, now)) return reply(res, 404, gone);
      return reply(res, 200, publicPost(post));
    }
    // The author edits their post: checked like a new one, then it waits for approval again (nothing changed goes public unread).
    if (!parts[4] && req.method === 'PUT') {
      if (!ownerActs.take(clientIp(req)) || !attempts.take(clientIp(req))) return reply(res, 429, { error: 'You have made a lot of changes in a short time. Please try again a little later.' });
      const input = await body(req, MAX_BODY);
      if (!isOwner(again(), input.key)) return reply(res, 404, gone);
      const clean = cleanPost(input, { now });
      if (state.posts.some((p) => p.id !== post.id && blocksRepost(p, now) && same(p, clean))) return reply(res, 409, { error: 'This post has already been sent.', field: 'title' });
      for (const k of EDITABLE) if (!(k in clean)) delete post[k];
      Object.assign(post, clean, { consent: true, status: 'pending', approvedAt: 0, expiresAt: 0, rejectReason: '', updatedAt: now });
      save();
      return reply(res, 200, { ok: true, message: EDITED });
    }
    if (parts[4] === 'delete' && !parts[5] && req.method === 'POST') {
      if (!ownerActs.take(clientIp(req))) return reply(res, 429, { error: 'Please try again a little later.' });
      const v = await body(req, 2000);
      if (!isOwner(again(), v.key)) return reply(res, 404, gone);
      state.posts = state.posts.filter((x) => x.id !== post.id);
      save();
      return reply(res, 200, { ok: true, message: DELETED });
    }
    if (!parts[4]) return reply(res, 404, { error: 'not found' });
    if (parts[4] === 'report' && !parts[5] && req.method === 'POST') {
      const ip = clientIp(req);
      if (!reportHour.take(ip) || !reportDay.take(ip)) return reply(res, 429, { error: 'You have sent a lot of reports in a short time. Please try again a little later.' });
      const v = await body(req, 3000);
      if (!REASON_IDS.includes(v.reason)) throw fieldError('reason', 'Choose why you are reporting this post.');
      if (v.note != null && (typeof v.note !== 'string' || v.note.length > LIMITS.note)) throw fieldError('note', `The note can be at most ${LIMITS.note} characters.`);
      if (!again() || !isVisible(post, now)) return reply(res, 404, { error: 'This post is not there. It may have ended.' });
      if (!reportOnce.take(ip + '|' + post.id)) return reply(res, 200, { ok: true, message: REPORTED }); // the same person again: nothing more is stored
      if (state.reports.filter((r) => r.postId === post.id).length < MAX_REPORTS_PER_POST) {
        state.reports.push({ id: newId(), postId: post.id, createdAt: now, reason: v.reason, note: plain(v.note, LIMITS.note) });
        save();
      }
      return reply(res, 201, { ok: true, message: REPORTED });
    }
    return reply(res, 404, { error: 'not found' });
  }

  // ---------- admin ----------
  const reportsOf = (id) => state.reports.filter((r) => r.postId === id).sort((a, b) => b.createdAt - a.createdAt);
  const counts = (now = Date.now()) => {
    const c = { total: state.posts.length, pending: 0, approved: 0, rejected: 0, expired: 0, reported: 0 };
    const withReports = new Set(state.reports.map((r) => r.postId));
    for (const p of state.posts) {
      if (p.status === 'pending') c.pending++; else if (p.status === 'rejected') c.rejected++; else if (isExpired(p, now)) c.expired++; else c.approved++;
      if (withReports.has(p.id)) c.reported++;
    }
    return c;
  };
  // Everything about a post except the hash of its owner key (no use to the admin, and kept off every screen).
  const adminItem = (p, now = clock()) => { const { ownerHash, ...rest } = p; return { ...rest, tab: tabOf(p.type), expired: isExpired(p, now), reports: reportsOf(p.id) }; };
  const adminList = (q, now = Date.now()) => {
    const withReports = new Set(state.reports.map((r) => r.postId));
    return state.posts.filter((p) => {
      if (q.type && p.type !== q.type) return false;
      if (q.status === 'pending' && p.status !== 'pending') return false;
      if (q.status === 'rejected' && p.status !== 'rejected') return false;
      if (q.status === 'approved' && !isVisible(p, now)) return false;
      if (q.status === 'expired' && !isExpired(p, now)) return false;
      if (q.status === 'reported' && !withReports.has(p.id)) return false;
      return !q.q || matchesQuery(p, q.q) || fold([p.phone, p.whatsapp, p.email].join(' ')).includes(fold(q.q));
    }).sort((a, b) => (q.status === 'reported' ? reportsOf(b.id).length - reportsOf(a.id).length : 0) || b.createdAt - a.createdAt).map((p) => adminItem(p, now));
  };

  async function adminRoute(req, res, parts, url) {
    pruneNow();
    const now = clock();
    if (req.method === 'GET' && !parts[3]) {
      const q = { status: String(url.searchParams.get('status') || 'pending'), type: String(url.searchParams.get('type') || ''), q: String(url.searchParams.get('q') || '').slice(0, 100) };
      if (!['pending', 'approved', 'rejected', 'expired', 'reported', 'all'].includes(q.status)) return reply(res, 400, { error: 'Unknown status', field: 'status' });
      if (q.type && !TYPE_IDS.includes(q.type)) return reply(res, 400, { error: 'Unknown type', field: 'type' });
      return reply(res, 200, { items: adminList(q, now), counts: counts(now), on: isOn(), tabs: TABS, types: TYPES, categories: CATEGORIES, sevaCategories: SEVA_CATEGORIES, reasons: REASONS, limits: { ...LIMITS, jobDays: JOB_DAYS }, keepDays: KEEP_AFTER_DAYS });
    }
    const find = () => (parts[3] ? state.posts.find((x) => x.id === parts[3]) : null);
    const missing = { error: 'That post is not there (it may have been deleted).' };
    let p = find();
    if (!p) return reply(res, 404, missing);
    const action = parts[4] || '';
    if (parts[5]) return reply(res, 404, { error: 'not found' });
    if (req.method === 'PUT' && !action) {
      const input = await body(req, MAX_BODY);
      // Found again: the author may have deleted it while this body was arriving.
      if (!(p = find())) return reply(res, 404, missing);
      const merged = Object.fromEntries(EDITABLE.map((k) => [k, k in input ? input[k] : p[k]]));
      const clean = cleanPost(merged, { requireConsent: false });
      for (const k of EDITABLE) if (!(k in clean)) delete p[k]; // a field the kind does not have (a phone on an ardas request) is not kept
      Object.assign(p, clean, { updatedAt: now });
      if (p.status === 'approved') p.expiresAt = expiryFor(p.type, p.approvedAt || now, p) || 0; // changing a post's kind or a satsang's date changes its end
      save();
      return reply(res, 200, adminItem(p, now));
    }
    if (req.method === 'POST' && action === 'approve') {
      const expiresAt = expiryFor(p.type, now, p);
      if (expiresAt > 0 && expiresAt <= now) throw fieldError('startsOn', 'This satsang date has already passed, so it cannot be made public. Edit the date first.');
      Object.assign(p, { status: 'approved', approvedAt: now, expiresAt, rejectReason: '', updatedAt: now });
      save();
      return reply(res, 200, adminItem(p, now));
    }
    if (req.method === 'POST' && action === 'reject') {
      const v = await body(req, 2000);
      if (v.reason != null && (typeof v.reason !== 'string' || v.reason.length > LIMITS.reason)) throw fieldError('reason', `The reason can be at most ${LIMITS.reason} characters.`);
      if (!(p = find())) return reply(res, 404, missing);
      Object.assign(p, { status: 'rejected', approvedAt: 0, expiresAt: 0, rejectReason: plain(v.reason, LIMITS.reason), updatedAt: now });
      save();
      return reply(res, 200, adminItem(p, now));
    }
    if (req.method === 'POST' && action === 'clear-reports') {
      state.reports = state.reports.filter((r) => r.postId !== p.id);
      save();
      return reply(res, 200, adminItem(p, now));
    }
    if (req.method === 'DELETE' && !action) {
      state.posts = state.posts.filter((x) => x.id !== p.id);
      save();
      return reply(res, 200, { ok: true });
    }
    return reply(res, 404, { error: 'not found' });
  }

  return { publicRoute, adminRoute, counts, rows: () => ({ rev, posts: state.posts, reports: state.reports }) };
}

module.exports = {
  TABS, TYPES, CATEGORIES, SEVA_CATEGORIES, REASONS, LIMITS, JOB_DAYS, KEEP_AFTER_DAYS, MAX_BODY, SUBMIT_PER_HOUR, SUBMIT_PER_DAY, REPORT_PER_HOUR, MAX_PENDING, THANKS, REPORTED,
  VIEWS_PER_HOUR, OWNER_PER_HOUR, EDITED, DELETED, cleanPost, publicPost, listItem, ownerState, isOwner, hashKey, listPosts, citiesOf, isExpired, isVisible, expiryFor, matchesQuery, prune, routes,
};
