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
//   GET  /api/kirat                          -> { on, tabs, types, forms, categories, reasons, limits }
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
// A post may also hold (all optional, only shown once the post is approved):
//   category 'other' + customCategory (2 to 40 characters)   the person's own category; offered to everyone once a post using it is approved
//   type 'service' + customType (2 to 40 characters)         the person's own kind of post, listed under Businesses and Services
//   photos: [id, ...] (at most 4)    ids from POST /api/kirat/photos; videoUrl: a YouTube or Vimeo link, kept in one plain form
//   POST /api/kirat/photos           the picture's own bytes, Content-Type image/jpeg|png|webp, at most 3 MB -> 201 { ok, id }
//                                    (checked by its bytes, rewritten without its hidden location data, 20 an hour per address;
//                                    deleted after 2 hours if no post lists it)
//   GET  /api/kirat/photos/:id       the image, only while its post is public (the author may add X-Kirat-Key to see their own)
//   GET /api/kirat also answers saved: { categories: [{ id, scope, label }], types: [{ id, label }] }; GET posts takes custom=<name>.
// Admin API (dashboard sign-in):
//   GET    /api/admin/kirat/saved             the saved names, with how many posts use each;  DELETE /api/admin/kirat/saved/:id removes one
//   GET    /api/admin/kirat/photos/:id        a photo whatever state its post is in
//   GET    /api/admin/kirat?status=pending|approved|rejected|expired|reported|all&type=&form=&q=  -> { items (with reports), counts, ... }
//   PUT    /api/admin/kirat/:id               edit any field (checked by the same rules)
//   POST   /api/admin/kirat/:id/approve       -> goes public; a job post is then live for 45 days
//   POST   /api/admin/kirat/:id/reject        { reason? } -> hidden for good
//   POST   /api/admin/kirat/:id/clear-reports -> the reports are dismissed
//   DELETE /api/admin/kirat/:id               -> post and its reports are gone; Undo (Changes) can put them back for 24 hours,
//                                                ?forever=1 keeps no copy
// File in DATA_DIR (never committed): kirat.json { posts: [...], reports: [...] }.
// A rejected post, and a job post 30 days after it expired, are deleted for good, so contact details do not linger.
// Request bodies are never logged.
const fs = require('fs');
const path = require('path');
const { limiter, viewLimiter } = require('./clientip');
const { readStore, writeAtomic } = require('./atomicjson');
const crypto = require('crypto');
const zlib = require('zlib');
const { plain } = require('./feedback');
const { NO_LOG, rowSteps } = require('./changelog');
const { KEEP_MS } = require('./undostore');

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
// The forms of Post to Kirat (owner, 31 Dec 2026): someone who gives work, someone who wants work, and the sangat's own posts.
// Each has its own page, question and kinds; every kind is in exactly one form.
const FORMS = [
  { id: 'hiring', title: 'I am hiring', line: 'You need a worker, or someone to do a job for you.', kinds: [{ id: 'hiring', label: 'A worker for a job' }, { id: 'request', label: 'Someone to do a service for me' }] },
  { id: 'work', title: 'I am looking for work', line: 'You want a job, or customers for your service or business.', kinds: [{ id: 'seeking', label: 'A job' }, { id: 'service', label: 'Customers for my service' }, { id: 'business', label: 'Customers for my business' }] },
  { id: 'sangat', title: 'Seva, satsang or ardas', line: 'Offer or ask for seva, tell of a satsang, or ask for an ardas.', kinds: [{ id: 'seva-offer', label: 'I can offer seva' }, { id: 'seva-request', label: 'I need help with seva' }, { id: 'satsang', label: 'I am announcing a satsang' }, { id: 'ardas-request', label: 'I would like an ardas said' }] },
];
const FORM_IDS = FORMS.map((f) => f.id);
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

const LIMITS = { title: 100, titleMin: 3, description: 1500, descriptionMin: 10, city: 60, country: 60, contactName: 80, email: 120, phone: 25, note: 300, reason: 200, venue: 120, firstName: 30, custom: 40, photos: 4, video: 300 };
const MAX_BODY = 14_000; // bytes; 1500 Gurmukhi letters (3 bytes each) and the other fields still fit
const DAY = 24 * 3600 * 1000, HOUR = 3600 * 1000;
const JOB_DAYS = 45; // a job post (hiring or looking for work) is public for 45 days from its approval
const UNUSED_PHOTO_MS = 2 * HOUR; // a photo uploaded but never put in a post is deleted after this
const PHOTO_PER_HOUR = 20, PHOTO_PER_DAY = 60, PHOTO_VIEWS_PER_HOUR = 1500, MAX_UNUSED_PHOTOS = 200, MAX_PHOTOS = 6000;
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
// A video link: only YouTube or Vimeo, kept in one plain form (https, no tracking or playlist parts). Anything else is refused,
// so a post can never hold a link to some other site.
const YT_ID = /^[A-Za-z0-9_-]{11}$/;
function parseVideo(raw) {
  if (typeof raw !== 'string') return '';
  const s = raw.trim();
  if (!s || s.length > LIMITS.video || /\s/.test(s)) return '';
  let u;
  try { u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(s) ? s : 'https://' + s); } catch { return ''; }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return '';
  if (u.username || u.password || (u.port && u.port !== '443' && u.port !== '80')) return '';
  const host = u.hostname.toLowerCase().replace(/^www\./, '');
  const seg = u.pathname.split('/').filter(Boolean);
  let yt = '';
  if (host === 'youtu.be') yt = seg[0] || '';
  else if (['youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtube-nocookie.com'].includes(host)) yt = seg[0] === 'watch' ? u.searchParams.get('v') || '' : ['shorts', 'embed', 'live', 'v'].includes(seg[0]) ? seg[1] || '' : '';
  if (yt) return YT_ID.test(yt) ? `https://www.youtube.com/watch?v=${yt}` : '';
  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const m = /^\/(?:video\/)?(\d{6,12})\/?$/.exec(u.pathname);
    return m ? `https://vimeo.com/${m[1]}` : '';
  }
  return '';
}
const PHOTO_ID = /^[0-9a-f]{12}$/;
function cleanPhotoIds(v) {
  if (v == null || (Array.isArray(v) && !v.length)) return [];
  if (!Array.isArray(v)) throw fieldError('photos', 'The photos must be a list.');
  if (v.length > LIMITS.photos) throw fieldError('photos', `A post can have at most ${LIMITS.photos} photos.`);
  const out = [];
  for (const id of v) {
    if (typeof id !== 'string' || !PHOTO_ID.test(id)) throw fieldError('photos', 'One of the photos is not valid. Add it again.');
    if (!out.includes(id)) out.push(id);
  }
  return out;
}

// ---------- photos ----------
// A photo is checked by its own bytes, not by its name or the type the phone said: JPEG, PNG or WebP only, a real picture
// (its size is read from the file), not animated, not huge. It is then rewritten without its hidden data (where it was
// taken, the camera, the time): the picture itself is kept as it is, only the orientation is kept so it is not turned.
const PHOTO_MAX = 3_000_000, PHOTO_MIN = 100, PHOTO_SIDE_MAX = 16000;
const PHOTO_TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
const PHOTO_MIME = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };
const badPhoto = (msg = 'That file is not a photo this app can use. Choose a JPEG, PNG or WebP picture.') => fieldError('photos', msg);
function jpegOrientation(app1) {
  try {
    if (app1.length < 14 || app1.toString('latin1', 0, 6) !== 'Exif\0\0') return 1;
    const t = app1.subarray(6), le = t.toString('latin1', 0, 2) === 'II';
    const u16 = (o) => (le ? t.readUInt16LE(o) : t.readUInt16BE(o)), u32 = (o) => (le ? t.readUInt32LE(o) : t.readUInt32BE(o));
    const ifd = u32(4), n = u16(ifd);
    for (let k = 0; k < Math.min(n, 64); k++) { const o = ifd + 2 + k * 12; if (u16(o) === 0x0112) { const v = u16(o + 8); return v >= 1 && v <= 8 ? v : 1; } }
  } catch { /* an unreadable block is simply dropped */ }
  return 1;
}
function stripJpeg(b) {
  const out = [b.subarray(0, 2)];
  let i = 2, w = 0, h = 0, orient = 1, sos = false;
  while (i + 4 <= b.length) {
    if (b[i] !== 0xff) return null;
    const m = b[i + 1];
    if (m === 0xff) { i++; continue; }
    if (m === 0xd9) { out.push(b.subarray(i, i + 2)); i += 2; break; }
    if (m === 0x01 || (m >= 0xd0 && m <= 0xd7)) { out.push(b.subarray(i, i + 2)); i += 2; continue; }
    const len = b.readUInt16BE(i + 2);
    if (len < 2 || i + 2 + len > b.length) return null;
    if (m === 0xda) { sos = true; out.push(b.subarray(i)); i = b.length; break; } // the picture data follows, up to the end marker
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) { if (len < 8) return null; h = b.readUInt16BE(i + 5); w = b.readUInt16BE(i + 7); }
    if (m === 0xe1) { const o = jpegOrientation(b.subarray(i + 4, i + 2 + len)); if (o > 1) orient = o; }
    const drop = m === 0xe1 || (m >= 0xe3 && m <= 0xed) || m === 0xfe; // EXIF and XMP, the other APP blocks, comments
    if (!drop) out.push(b.subarray(i, i + 2 + len));
    i += 2 + len;
  }
  if (!sos || !w || !h) return null;
  if (orient > 1) { const e = Buffer.alloc(36); e.set([0xff, 0xe1, 0, 34]); e.write('Exif\0\0', 4, 'latin1'); e.write('MM', 10, 'latin1'); e.writeUInt16BE(42, 12); e.writeUInt32BE(8, 14); e.writeUInt16BE(1, 18); e.writeUInt16BE(0x0112, 20); e.writeUInt16BE(3, 22); e.writeUInt32BE(1, 24); e.writeUInt16BE(orient, 28); out.splice(1, 0, e); }
  return { buf: Buffer.concat(out), w, h };
}
function stripPng(b) {
  const KEEP = new Set(['IHDR', 'PLTE', 'IDAT', 'IEND', 'tRNS', 'gAMA', 'cHRM', 'sRGB', 'iCCP', 'sBIT', 'pHYs']);
  const out = [b.subarray(0, 8)];
  let i = 8, w = 0, h = 0, first = true, idat = false, end = false;
  const data = [];
  while (i + 12 <= b.length) {
    const len = b.readUInt32BE(i), name = b.toString('latin1', i + 4, i + 8);
    if (i + 12 + len > b.length) return null;
    if (first) { if (name !== 'IHDR' || len !== 13) return null; w = b.readUInt32BE(i + 8); h = b.readUInt32BE(i + 12); first = false; }
    if (name === 'acTL' || name === 'fcTL' || name === 'fdAT') return null; // animated
    if (name === 'IDAT') { idat = true; data.push(b.subarray(i + 8, i + 8 + len)); }
    if (KEEP.has(name)) out.push(b.subarray(i, i + 12 + len));
    i += 12 + len;
    if (name === 'IEND') { end = true; break; }
  }
  if (!idat || !end || !w || !h) return null;
  try { zlib.inflateSync(Buffer.concat(data), { maxOutputLength: 200_000_000 }); } catch { return null; } // the picture data must be real
  return { buf: Buffer.concat(out), w, h };
}
function stripWebp(b) {
  if (b.length < 20 || b.readUInt32LE(4) + 8 > b.length) return null;
  const out = [];
  let i = 12, w = 0, h = 0, data = false;
  while (i + 8 <= b.length) {
    const tag = b.toString('latin1', i, i + 4), len = b.readUInt32LE(i + 4), total = 8 + len + (len & 1);
    if (i + 8 + len > b.length) return null;
    if (tag === 'ANIM' || tag === 'ANMF') return null; // animated
    let chunk = b.subarray(i, Math.min(i + total, b.length));
    if (tag === 'VP8X') {
      if (len < 10) return null;
      if (b[i + 8] & 0x02) return null; // animation flag
      chunk = Buffer.from(chunk); chunk[8] &= ~(0x08 | 0x04); // no EXIF or XMP is kept
      w = (b[i + 12] | (b[i + 13] << 8) | (b[i + 14] << 16)) + 1; h = (b[i + 15] | (b[i + 16] << 8) | (b[i + 17] << 16)) + 1;
    }
    if (tag === 'VP8 ' && len >= 10 && !w) { w = b.readUInt16LE(i + 14) & 0x3fff; h = b.readUInt16LE(i + 16) & 0x3fff; }
    if (tag === 'VP8L' && len >= 5 && !w) { const v = b.readUInt32LE(i + 9); w = (v & 0x3fff) + 1; h = ((v >> 14) & 0x3fff) + 1; }
    if (tag === 'VP8 ' || tag === 'VP8L') data = true;
    if (tag !== 'EXIF' && tag !== 'XMP ') out.push(chunk);
    i += total;
  }
  if (!data || !w || !h) return null;
  const body = Buffer.concat(out), head = Buffer.alloc(12);
  head.write('RIFF', 0, 'latin1'); head.writeUInt32LE(4 + body.length, 4); head.write('WEBP', 8, 'latin1');
  return { buf: Buffer.concat([head, body]), w, h };
}
// The bytes of an upload -> { ext, buf (cleaned), w, h }, or a refusal that names the photos field.
function checkImage(raw, claimedType) {
  if (!Buffer.isBuffer(raw) || raw.length < PHOTO_MIN) throw badPhoto();
  if (raw.length > PHOTO_MAX) throw Object.assign(badPhoto(`A photo can be at most ${PHOTO_MAX / 1_000_000} MB. Choose a smaller one.`), { status: 413 });
  let ext = '', r = null;
  if (raw[0] === 0xff && raw[1] === 0xd8 && raw[2] === 0xff) { ext = 'jpg'; r = stripJpeg(raw); }
  else if (raw.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) { ext = 'png'; r = stripPng(raw); }
  else if (raw.toString('latin1', 0, 4) === 'RIFF' && raw.toString('latin1', 8, 12) === 'WEBP') { ext = 'webp'; r = stripWebp(raw); }
  if (!ext || !r) throw badPhoto();
  if (claimedType && PHOTO_TYPES[claimedType] !== ext) throw badPhoto('The file is not the kind of picture it says it is.');
  if (r.w < 16 || r.h < 16 || r.w > PHOTO_SIDE_MAX || r.h > PHOTO_SIDE_MAX) throw badPhoto(r.w < 16 || r.h < 16 ? 'That picture is too small to be a photo.' : 'That picture is too large. Choose a smaller one.');
  return { ext, buf: r.buf, w: r.w, h: r.h };
}
// The raw bytes of a request, refused with 413 past the limit (what is still arriving is read and dropped).
function rawBody(req, limit) {
  return new Promise((resolve, reject) => {
    let n = 0, big = false; const chunks = [];
    req.on('data', (c) => {
      n += c.length;
      if (n > limit + 4_000_000) return req.destroy();
      if (n > limit) { chunks.length = 0; if (!big) { big = true; reject(Object.assign(fieldError('photos', `A photo can be at most ${limit / 1_000_000} MB. Choose a smaller one.`), { status: 413 })); } } else if (!big) chunks.push(c);
    });
    req.on('end', () => { if (!big) resolve(Buffer.concat(chunks)); });
    req.on('error', reject);
  });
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

  let category = '', customCategory = '', customType = '';
  if (shape === 'work' || shape === 'seva') {
    if (!(shape === 'seva' ? SEVA_CATEGORY_IDS : CATEGORY_IDS).includes(v.category)) throw fieldError('category', 'Choose a category.');
    category = v.category;
    // "Other" with the person's own words. A name that is already in the list is that listed category, not a new one.
    if (category === 'other' && v.customCategory != null && v.customCategory !== '') {
      const c = text(v.customCategory, 'customCategory', 'The category', { min: 2, max: LIMITS.custom, required: false });
      if (EMAIL_IN_TEXT.test(c) || PHONE_IN_TEXT.test(c)) throw fieldError('customCategory', 'Write only the name of the category, with no phone number or email address.');
      const hit = categoriesOf(v.type).find((x) => x.id !== 'other' && fold(x.label) === fold(c));
      if (hit) category = hit.id; else customCategory = c;
    }
  }
  // A kind of post the person names themselves is a service, listed under Businesses and Services.
  if (v.customType != null && v.customType !== '') {
    if (v.type !== 'service') throw fieldError('type', 'A kind of post you name yourself is listed as a service.');
    customType = text(v.customType, 'customType', 'What you want to post', { min: 2, max: LIMITS.custom, required: false });
    if (EMAIL_IN_TEXT.test(customType) || PHONE_IN_TEXT.test(customType)) throw fieldError('customType', 'Write only a short name, with no phone number or email address.');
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
  // Only what the person gave is kept: a post with no photo, video link or name of its own has none of these fields.
  const extra = {};
  if (customCategory) extra.customCategory = customCategory;
  if (customType) extra.customType = customType;
  const photos = cleanPhotoIds(v.photos);
  if (photos.length) extra.photos = photos;
  if (v.videoUrl != null && v.videoUrl !== '') {
    const video = parseVideo(v.videoUrl);
    if (!video) throw fieldError('videoUrl', 'Paste a YouTube or Vimeo link, for example https://www.youtube.com/watch?v=...');
    extra.videoUrl = video;
  }
  if (satsang) return { type: v.type, title, description, ...satsang, city, country, contactName, phone, whatsapp, email, ...extra };
  return { type: v.type, title, description, category, city, country, contactName, phone, whatsapp, email, ...extra };
}
const FIELD_NAMES = { type: 'kind of post', customCategory: 'own category', customType: 'own kind', videoUrl: 'video link', contactName: 'contact name', phone: 'phone number', whatsapp: 'WhatsApp number', email: 'email address', startsOn: 'date', startTime: 'time', firstName: 'first name', anonymous: 'without a name' };
const EDITABLE = ['type', 'title', 'description', 'category', 'customCategory', 'customType', 'photos', 'videoUrl', 'city', 'country', 'contactName', 'phone', 'whatsapp', 'email', 'venue', 'startsOn', 'startTime', 'firstName', 'anonymous'];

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
  // What the author added on top, only when there is something: a name of their own, photos, a video.
  const extra = {};
  if (p.customCategory && p.category === 'other') extra.customCategory = s(p.customCategory, LIMITS.custom);
  if (p.customType && p.type === 'service') extra.customType = s(p.customType, LIMITS.custom);
  const photos = Array.isArray(p.photos) ? p.photos.filter((id) => typeof id === 'string' && PHOTO_ID.test(id)).slice(0, LIMITS.photos) : [];
  if (photos.length) extra.photos = photos;
  const video = parseVideo(p.videoUrl);
  if (video) extra.videoUrl = video;
  if (shape === 'satsang') return { ...base, venue: s(p.venue, LIMITS.venue), startsOn: Number.isNaN(dayOf(p.startsOn)) ? '' : p.startsOn, startTime: TIME_RE.test(p.startTime || '') ? p.startTime : '', ...place, ...extra, ...times };
  return { ...base, category: p.category, ...place, ...extra, ...times };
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
  const hay = fold([p.title, p.description, p.city, p.country, p.contactName, categoryLabel(p.type, p.category), p.customCategory, p.customType, p.venue, p.anonymous === true ? '' : p.firstName].join(' '));
  return words.every((w) => hay.includes(w));
}
// Approved, live posts for a tab and the person's filters, newest first (a satsang list: the soonest date first).
function listPosts(posts, f = {}, now = Date.now()) {
  const city = fold(f.city), country = fold(f.country);
  const out = posts.filter((p) => isVisible(p, now)
    && (!f.tab || tabOf(p.type) === f.tab) && (!f.type || p.type === f.type) && (!f.category || p.category === f.category) && (!f.custom || fold(p.customCategory) === fold(f.custom))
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


// clock is Date.now; tests pass their own to move time on without waiting.
// changes: the dashboard's change log (backend/changelog.js), for Undo and History.
function routes({ dataDir, send, body, clientIp, config, clock = Date.now, changes = NO_LOG }) {
  const f = path.join(dataDir, 'kirat.json');
  const read = () => {
    try {
      const v = readStore(f);
      return {
        posts: Array.isArray(v.posts) ? v.posts.filter((p) => p && p.id) : [], reports: Array.isArray(v.reports) ? v.reports.filter((r) => r && r.id) : [],
        saved: Array.isArray(v.saved) ? v.saved.filter((x) => x && typeof x.id === 'string' && (x.kind === 'category' || x.kind === 'type') && plain(x.label, LIMITS.custom)) : [],
        photos: Array.isArray(v.photos) ? v.photos.filter((x) => x && typeof x.id === 'string' && PHOTO_ID.test(x.id) && PHOTO_MIME[x.ext]) : [],
      };
    } catch { return { posts: [], reports: [], saved: [], photos: [] }; }
  };
  const state = read();
  let rev = 0;
  // Photos are files beside kirat.json (never in the code folder); the list of them is in kirat.json.
  const photoDir = path.join(dataDir, 'kirat-photos');
  const photoFile = (x) => path.join(photoDir, `${x.id}.${x.ext}`);
  const dropFile = (x) => { try { fs.unlinkSync(photoFile(x)); } catch { /* already gone */ } };
  // A photo goes when its post is gone, when the post no longer lists it, or when it was uploaded and never used for 2 hours.
  const sweepPhotos = (now) => {
    const live = new Map(state.posts.map((p) => [p.id, p]));
    const keep = [];
    for (const x of state.photos) {
      const p = x.postId ? live.get(x.postId) : null;
      const used = p ? Array.isArray(p.photos) && p.photos.includes(x.id) : !x.postId && now - x.createdAt < UNUSED_PHOTO_MS;
      if (used) keep.push(x); else dropFile(x);
    }
    const changed = keep.length !== state.photos.length;
    state.photos = keep;
    return changed;
  };
  // Files in the photo folder that the list does not know (a crash between writing the file and the list) are removed at start.
  const sweepStrays = () => {
    try { const known = new Set(state.photos.map((x) => `${x.id}.${x.ext}`)); for (const n of fs.readdirSync(photoDir)) if (!known.has(n)) fs.unlinkSync(path.join(photoDir, n)); } catch { /* no folder yet */ }
  };
  // A post whose time to be kept is over is gone for good, with any copy of it kept for Undo.
  const pruned = (now) => {
    const was = state.posts;
    if (!prune(state, now)) return false;
    const left = new Set(state.posts.map((p) => p.id));
    for (const p of was) if (!left.has(p.id)) changes.forget('kirat:' + p.id);
    return true;
  };
  const save = () => {
    pruned(clock()); sweepPhotos(clock()); rev++;
    writeAtomic(f, JSON.stringify(state, null, 1), { mode: 0o600 });
  };
  sweepStrays();
  if (pruned(clock()) | sweepPhotos(clock())) save();
  // While the server runs, ended and rejected posts are deleted within the hour they are due, even if nothing else is saved.
  let prunedAt = clock();
  const pruneNow = () => { const now = clock(); if (now - prunedAt < PRUNE_EVERY) return; prunedAt = now; if (pruned(now) | sweepPhotos(now)) save(); };
  const attempts = limiter(ATTEMPTS_PER_HOUR, HOUR), submitHour = limiter(SUBMIT_PER_HOUR, HOUR), submitDay = limiter(SUBMIT_PER_DAY, DAY);
  const reportHour = limiter(REPORT_PER_HOUR, HOUR), reportDay = limiter(REPORT_PER_DAY, DAY), reportOnce = limiter(1, DAY);
  const views = viewLimiter(VIEWS_PER_HOUR, HOUR), ownerActs = limiter(OWNER_PER_HOUR, HOUR);
  const photoHour = limiter(PHOTO_PER_HOUR, HOUR), photoDay = limiter(PHOTO_PER_DAY, DAY), photoViews = limiter(PHOTO_VIEWS_PER_HOUR, HOUR);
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

  // The names people typed under "Other" that an admin approved in a post: offered to everyone next time. The admin can remove
  // any of them in the dashboard (a post that already uses one keeps its own words).
  const MAX_SAVED = 300;
  const savedShown = () => state.saved.map((x) => ({ id: x.id, kind: x.kind, scope: x.scope || '', label: plain(x.label, LIMITS.custom) })).sort((a, b) => a.label.localeCompare(b.label));
  const learn = (p, now) => {
    const add = (kind, scope, label) => {
      if (!label) return;
      const k = fold(label);
      if (state.saved.some((x) => x.kind === kind && (x.scope || '') === scope && fold(x.label) === k)) return;
      if (state.saved.length < MAX_SAVED) state.saved.push({ id: newId(), kind, scope, label: plain(label, LIMITS.custom), addedAt: now });
    };
    if (p.customCategory && p.category === 'other') add('category', shapeOf(p.type), p.customCategory);
    if (p.customType && p.type === 'service') add('type', '', p.customType);
  };
  const meta = () => {
    const s = savedShown();
    return { on: true, tabs: TABS, types: TYPES, forms: FORMS, categories: CATEGORIES, sevaCategories: SEVA_CATEGORIES, reasons: REASONS, limits: { ...LIMITS, jobDays: JOB_DAYS },
      saved: { categories: s.filter((x) => x.kind === 'category').map(({ id, scope, label }) => ({ id, scope, label })), types: s.filter((x) => x.kind === 'type').map(({ id, label }) => ({ id, label })) } };
  };

  // ---------- Undo for the dashboard's changes (backend/server.js undoDoc) ----------
  // Every step holds a post as it was, so none stands in the change log: it goes to a copy of its own (backend/undostore.js,
  // 24 hours at most, and never longer than the post itself would have been kept). The author's own change or deletion
  // takes that copy away at once (forgetPost), so no helper can put back what its author took down.
  const forgetPost = (id) => changes.forget('kirat:' + id);
  // When a post is deleted by itself (prune), or Infinity.
  const dueAt = (p) => (p.status === 'rejected' ? p.updatedAt + KEEP_AFTER_DAYS * DAY : p.status === 'approved' && p.expiresAt > 0 ? p.expiresAt + KEEP_AFTER_DAYS * DAY : Infinity);
  // Makes one change (which ends with save()) and remembers what was there: the post, its reports, the saved names and,
  // when withPhotos is set, the bytes of the photos that the change took away.
  function recorded(id, withPhotos, change) {
    const posts = state.posts.map((p) => (p.id === id ? JSON.parse(JSON.stringify(p)) : p)), reports = state.reports.slice(), saved = state.saved.slice();
    const photos = !withPhotos || !id ? [] : state.photos.map((x, at) => ({ x, at })).filter(({ x }) => x.postId === id).map(({ x, at }) => { let data = ''; try { data = fs.readFileSync(photoFile(x)).toString('base64'); } catch { /* the file was missing before this change too */ } return { ...x, data, at }; });
    change();
    const steps = [...rowSteps(['posts'], posts, state.posts, (p) => p.id === id), ...rowSteps(['reports'], reports, state.reports, (r) => r.postId === id), ...rowSteps(['saved'], saved, state.saved)];
    const lost = photos.filter((x) => !state.photos.some((y) => y.id === x.id));
    const was = posts.find((p) => p.id === id), is = state.posts.find((p) => p.id === id);
    const until = Math.min(Date.now() + KEEP_MS, was ? dueAt(was) : Infinity);
    changes.noteSteps('kirat', steps, { keep: { until, ...(id ? { subject: 'kirat:' + id } : {}) }, ...(lost.length ? { extra: { photos: lost } } : {}) });
    if (was && isVisible(was, clock()) && !(is && isVisible(is, clock()))) changes.warn('The post is public in the app again, as it was.');
  }
  const stepOf = (steps, list) => steps.find((s) => s.p[0] === list);
  const undoDoc = () => ({
    read: () => ({ posts: state.posts, reports: state.reports, saved: state.saved }),
    // A saved name that Approve added stays when another post uses it by now, and does not matter when it was removed since.
    trim: (steps) => {
      const s = stepOf(steps, 'posts');
      return steps.filter((x) => x.p[0] !== 'saved' || 'b' in x || !s || (state.saved.some((y) => y.id === x.id)
        && !state.posts.some((p) => p.id !== s.id && p.status === 'approved' && fold(x.a.kind === 'type' ? p.customType : p.customCategory) === fold(x.a.label))));
    },
    check: (v, steps) => {
      const s = stepOf(steps, 'posts'), now = clock();
      if (s && 'b' in s) {
        const p = v.posts.find((x) => x.id === s.id);
        if (dueAt(p) <= now) return 'This post ended or was rejected so long ago that it is deleted for good, so nothing was undone.';
        if (blocksRepost(p, now) && !(s.a && blocksRepost(s.a, now)) && v.posts.some((x) => x.id !== p.id && blocksRepost(x, now) && same(x, p))) return 'Its author has sent this post again since, so nothing was undone.';
        if (v.posts.length > MAX_POSTS) return 'Kirat is full just now, so nothing was undone.';
      }
      if (steps.some((x) => x.p[0] === 'reports' && x.b && !v.posts.some((p) => p.id === x.b.postId))) return 'That post is not there any more, so nothing was undone.';
      if (steps.some((x) => x.p[0] === 'saved' && 'b' in x && v.saved.some((y) => y.id !== x.id && y.kind === x.b.kind && (y.scope || '') === (x.b.scope || '') && fold(y.label) === fold(x.b.label)))) return 'That name is saved again already, so nothing was undone.';
      return '';
    },
    save: (v, steps, extra) => {
      const s = stepOf(steps, 'posts') || stepOf(steps, 'reports'), id = !s ? '' : s.p[0] === 'posts' ? s.id : (s.b || s.a).postId;
      recorded(id, true, () => {
        for (const { data, at, ...x } of (extra && extra.photos) || []) {
          if (state.photos.some((y) => y.id === x.id)) continue;
          if (data) { fs.mkdirSync(photoDir, { recursive: true }); fs.writeFileSync(photoFile(x), Buffer.from(data, 'base64'), { mode: 0o600 }); }
          state.photos.splice(Math.min(at, state.photos.length), 0, x);
        }
        Object.assign(state, { posts: v.posts, reports: v.reports, saved: v.saved });
        save();
      });
    },
  });

  // The photos a post lists must be ones that were uploaded and are free (or already this post's). Checked before anything is stored.
  const checkPhotos = (ids, postId) => {
    for (const id of ids || []) {
      const x = state.photos.find((y) => y.id === id);
      if (!x || (x.postId && x.postId !== postId)) throw fieldError('photos', 'One of the photos is not there any more. Add it again.');
    }
  };
  const bindPhotos = (ids, postId) => { for (const x of state.photos) if (ids && ids.includes(x.id)) x.postId = postId; };
  // A photo's bytes, as an image. Never cached by anything shared, and the browser is told not to run it as anything else.
  const sendPhoto = (res, x, cache) => {
    let buf;
    try { buf = fs.readFileSync(photoFile(x)); } catch { return reply(res, 404, { error: 'This photo is not there.' }); }
    res.writeHead(200, { 'Content-Type': PHOTO_MIME[x.ext], 'Content-Length': buf.length, 'Cache-Control': cache, 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'", 'Content-Disposition': 'inline', 'Access-Control-Allow-Origin': '*', 'Cross-Origin-Resource-Policy': 'cross-origin' });
    res.end(buf);
  };

  async function photoRoute(req, res, parts, now) {
    // Upload: the picture's own bytes, one photo a request. It waits unattached until a post lists it (then it is under that
    // post's approval); a photo nobody uses is deleted after 2 hours.
    if (!parts[3] && req.method === 'POST') {
      const ip = clientIp(req);
      const claimed = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
      if (!PHOTO_TYPES[claimed]) return reply(res, 415, { error: 'Photos can be JPEG, PNG or WebP pictures.', field: 'photos' });
      if (!photoHour.take(ip) || !photoDay.take(ip)) return reply(res, 429, { error: 'You have added a lot of photos in a short time. Please try again a little later.' });
      if (state.photos.filter((x) => !x.postId).length >= MAX_UNUSED_PHOTOS || state.photos.length >= MAX_PHOTOS) return reply(res, 503, { error: 'Kirat cannot take more photos just now. Please try again later.' });
      const img = checkImage(await rawBody(req, PHOTO_MAX), claimed);
      const x = { id: crypto.randomBytes(6).toString('hex'), ext: img.ext, bytes: img.buf.length, createdAt: now, postId: '' };
      fs.mkdirSync(photoDir, { recursive: true });
      fs.writeFileSync(photoFile(x), img.buf, { mode: 0o600 });
      state.photos.push(x);
      try { save(); } catch (e) { state.photos.pop(); dropFile(x); throw e; }
      return reply(res, 201, { ok: true, id: x.id, bytes: x.bytes });
    }
    // Show: only a photo of a post that is public now. The post's author may also see their own (their key in X-Kirat-Key),
    // so the change form can show them while the post waits for approval. Anything else answers like a photo that is not there.
    if (parts[3] && !parts[4] && req.method === 'GET') {
      if (!photoViews.take(clientIp(req))) return reply(res, 429, { error: 'Please try again a little later.' });
      const x = state.photos.find((y) => y.id === parts[3]);
      const p = x && x.postId ? state.posts.find((y) => y.id === x.postId) : null;
      const key = req.headers['x-kirat-key'];
      if (p && isVisible(p, now)) return sendPhoto(res, x, 'public, max-age=3600');
      if (p && key && isOwner(p, String(key))) return sendPhoto(res, x, 'private, no-store');
      return reply(res, 404, { error: 'This photo is not there.' });
    }
    return reply(res, 404, { error: 'not found' });
  }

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
    if (parts[2] === 'photos') return photoRoute(req, res, parts, now);
    if (parts[2] !== 'posts') return reply(res, 404, { error: 'not found' });

    if (!parts[3]) {
      if (req.method === 'GET') {
        const q = url.searchParams;
        const tab = String(q.get('tab') || ''), type = String(q.get('type') || ''), category = String(q.get('category') || '');
        if (tab && !TAB_IDS.includes(tab)) return reply(res, 400, { error: 'Unknown tab', field: 'tab' });
        if (type && !TYPE_IDS.includes(type)) return reply(res, 400, { error: 'Unknown type', field: 'type' });
        if (category && !CATEGORY_IDS.includes(category) && !SEVA_CATEGORY_IDS.includes(category)) return reply(res, 400, { error: 'Unknown category', field: 'category' });
        const limit = Math.min(MAX_PAGE, Math.max(1, parseInt(q.get('limit'), 10) || PAGE)), offset = Math.max(0, parseInt(q.get('offset'), 10) || 0);
        const all = listPosts(state.posts, { tab, type, category, custom: String(q.get('custom') || '').slice(0, LIMITS.custom), city: String(q.get('city') || '').slice(0, 80), country: String(q.get('country') || '').slice(0, 80), q: String(q.get('q') || '').slice(0, 100) }, now);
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
      checkPhotos(clean.photos, '');
      state.posts.push({ id, createdAt: now, updatedAt: now, ...clean, consent: true, status: 'pending', approvedAt: 0, expiresAt: 0, rejectReason: '', ownerHash: hashKey(ownerKey) });
      bindPhotos(clean.photos, id);
      save();
      return reply(res, 201, { ok: true, message: THANKS, id, ownerKey });
    }

    let post = state.posts.find((p) => p.id === parts[3]);
    // Found again once a body has arrived: the post may have been deleted (or ended) meanwhile.
    const again = () => (post = state.posts.find((p) => p.id === parts[3]));
    if (!parts[4] && req.method === 'GET') {
      if (!views.take(clientIp(req), post && isVisible(post, now) && post.id)) return reply(res, 429, { error: 'You have opened a lot of posts in a short time. Please try again a little later.' });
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
      checkPhotos(clean.photos, post.id);
      for (const k of EDITABLE) if (!(k in clean)) delete post[k];
      Object.assign(post, clean, { consent: true, status: 'pending', approvedAt: 0, expiresAt: 0, rejectReason: '', updatedAt: now });
      bindPhotos(clean.photos, post.id);
      forgetPost(post.id);
      save();
      return reply(res, 200, { ok: true, message: EDITED });
    }
    if (parts[4] === 'delete' && !parts[5] && req.method === 'POST') {
      if (!ownerActs.take(clientIp(req))) return reply(res, 429, { error: 'Please try again a little later.' });
      const v = await body(req, 2000);
      if (!isOwner(again(), v.key)) {
        // Deleted in the dashboard already, with a copy kept for Undo: its author's word takes that copy away too.
        if (!post && changes.copies('kirat:' + parts[3]).some((undo) => undo.some((u) => u.steps.some((s) => s.id === parts[3] && isOwner(s.b || s.a, v.key))))) forgetPost(parts[3]);
        return reply(res, 404, gone);
      }
      forgetPost(post.id);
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
      if (q.form && !(FORMS.find((f) => f.id === q.form) || { kinds: [] }).kinds.some((k) => k.id === p.type)) return false;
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
      const q = { status: String(url.searchParams.get('status') || 'pending'), type: String(url.searchParams.get('type') || ''), form: String(url.searchParams.get('form') || ''), q: String(url.searchParams.get('q') || '').slice(0, 100) };
      if (!['pending', 'approved', 'rejected', 'expired', 'reported', 'all'].includes(q.status)) return reply(res, 400, { error: 'Unknown status', field: 'status' });
      if (q.type && !TYPE_IDS.includes(q.type)) return reply(res, 400, { error: 'Unknown type', field: 'type' });
      return reply(res, 200, { items: adminList(q, now), counts: counts(now), on: isOn(), tabs: TABS, types: TYPES, forms: FORMS, categories: CATEGORIES, sevaCategories: SEVA_CATEGORIES, reasons: REASONS, limits: { ...LIMITS, jobDays: JOB_DAYS }, keepDays: KEEP_AFTER_DAYS });
    }
    // A photo as the admin sees it, whatever state its post is in (the dashboard fetches it with its sign-in).
    if (parts[3] === 'photos') {
      const x = req.method === 'GET' && parts[4] && !parts[5] ? state.photos.find((y) => y.id === parts[4]) : null;
      return x ? sendPhoto(res, x, 'private, no-store') : reply(res, 404, { error: 'This photo is not there.' });
    }
    // The saved names (typed under "Other"): the owner sees them and removes any.
    if (parts[3] === 'saved') {
      if (req.method === 'GET' && !parts[4]) return reply(res, 200, { items: savedShown().map((x) => ({ ...x, uses: state.posts.filter((p) => (x.kind === 'category' ? fold(p.customCategory) === fold(x.label) && shapeOf(p.type) === x.scope : fold(p.customType) === fold(x.label))).length })) });
      if (req.method === 'DELETE' && parts[4] && !parts[5]) {
        if (!state.saved.some((x) => x.id === parts[4])) return reply(res, 404, { error: 'That saved name is not there (it may have been removed).' });
        recorded('', false, () => { state.saved = state.saved.filter((x) => x.id !== parts[4]); save(); });
        changes.say('Kirat: a saved name removed');
        return reply(res, 200, { ok: true });
      }
      return reply(res, 404, { error: 'not found' });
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
      // The dashboard sends when the post it opened was last changed (_seen), so nobody's newer words are written over unasked.
      if (input._seen && input._seen !== p.updatedAt) return reply(res, 409, { error: 'Somebody else changed this post after you opened it. Nothing was saved.', now: { title: p.title, updatedAt: p.updatedAt } });
      const merged = Object.fromEntries(EDITABLE.map((k) => [k, k in input ? input[k] : p[k]]));
      const clean = cleanPost(merged, { requireConsent: false });
      checkPhotos(clean.photos, p.id);
      const changed = EDITABLE.filter((k) => JSON.stringify(clean[k] ?? '') !== JSON.stringify(p[k] ?? ''));
      recorded(p.id, true, () => {
        for (const k of EDITABLE) if (!(k in clean)) delete p[k]; // a field the kind does not have (a phone on an ardas request) is not kept
        Object.assign(p, clean, { updatedAt: now });
        bindPhotos(clean.photos, p.id);
        if (p.status === 'approved') p.expiresAt = expiryFor(p.type, p.approvedAt || now, p) || 0; // changing a post's kind or a satsang's date changes its end
        save();
      });
      changes.say(`Kirat ${p.id}: ${changed.length ? `changed (${changed.map((k) => FIELD_NAMES[k] || k).join(', ')})` : 'saved, no words were different'}`, p.id); // the names of the fields, never what they hold
      return reply(res, 200, adminItem(p, now));
    }
    if (req.method === 'POST' && action === 'approve') {
      // _seen: when the post on the screen was last changed. The author may have put other words in it since, which nobody has checked.
      const v = await body(req, 2000);
      if (!(p = find())) return reply(res, 404, missing);
      if (v && v._seen && v._seen !== p.updatedAt) return reply(res, 409, { error: 'The author has changed this post since you opened this page. Nothing was done. Please read it again.' });
      const expiresAt = expiryFor(p.type, now, p);
      if (expiresAt > 0 && expiresAt <= now) throw fieldError('startsOn', 'This satsang date has already passed, so it cannot be made public. Edit the date first.');
      recorded(p.id, false, () => { Object.assign(p, { status: 'approved', approvedAt: now, expiresAt, rejectReason: '', updatedAt: now }); learn(p, now); save(); });
      return reply(res, 200, adminItem(p, now));
    }
    if (req.method === 'POST' && action === 'reject') {
      const v = await body(req, 2000);
      if (v.reason != null && (typeof v.reason !== 'string' || v.reason.length > LIMITS.reason)) throw fieldError('reason', `The reason can be at most ${LIMITS.reason} characters.`);
      if (!(p = find())) return reply(res, 404, missing);
      recorded(p.id, false, () => { Object.assign(p, { status: 'rejected', approvedAt: 0, expiresAt: 0, rejectReason: plain(v.reason, LIMITS.reason), updatedAt: now }); save(); });
      return reply(res, 200, adminItem(p, now));
    }
    if (req.method === 'POST' && action === 'clear-reports') {
      recorded(p.id, false, () => { state.reports = state.reports.filter((r) => r.postId !== p.id); save(); });
      return reply(res, 200, adminItem(p, now));
    }
    if (req.method === 'DELETE' && !action) {
      const forever = url.searchParams.get('forever') === '1';
      changes.say(`Kirat ${p.id}: deleted${forever ? ' for good' : ''}`, p.id);
      recorded(p.id, !forever, () => { state.posts = state.posts.filter((x) => x.id !== p.id); save(); });
      if (forever) { changes.final('Deleted for good: nothing was kept to put back.'); forgetPost(p.id); }
      return reply(res, 200, { ok: true });
    }
    return reply(res, 404, { error: 'not found' });
  }

  return { publicRoute, adminRoute, undoDoc, counts, rows: () => ({ rev, posts: state.posts, reports: state.reports, photos: state.photos, saved: state.saved }) };
}

module.exports = {
  TABS, TYPES, FORMS, CATEGORIES, SEVA_CATEGORIES, REASONS, LIMITS, JOB_DAYS, KEEP_AFTER_DAYS, MAX_BODY, SUBMIT_PER_HOUR, SUBMIT_PER_DAY, REPORT_PER_HOUR, MAX_PENDING, THANKS, REPORTED,
  parseVideo, checkImage, PHOTO_MAX, PHOTO_PER_HOUR, UNUSED_PHOTO_MS,
  VIEWS_PER_HOUR, OWNER_PER_HOUR, EDITED, DELETED, cleanPost, publicPost, listItem, ownerState, isOwner, hashKey, listPosts, citiesOf, isExpired, isVisible, expiryFor, matchesQuery, prune, routes,
};
