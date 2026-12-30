// Status share cards (feat_status_cards): a plain picture of one Gurbani line with its Ang, for a status or a message.
// Pure functions, no network and no React, so the tests run them in Node (logic.test.mjs).
//   - occasions(): which cards to offer, taken from the Calendar events (Gurpurab, Shaheedi) plus the fixed ones.
//   - pickLine(): one line out of a bani (BaniDB's text, unchanged), the same line for the same day.
//   - cardSvg(): the picture as SVG text; sharecard/share.ts-style code turns it into a PNG.
// Original design: one flat colour, a thin rule, large Gurmukhi. No gradient, no emoji, no Khanda or Ik Onkar, and no
// photo or name ever sits behind or over the Gurbani: the photo has its own space above it, the name its own line below.
import { wrap, esc, cardFont, cardMeaning, GURBANI_FONT, isIndic, APP_NAME, CARD_W, CARD_H } from '../sharecard/logic.ts';
import { joinClosingMarks } from '../reader/closing.ts';
import { headingFrom, aidsFor, type Lang, type HukamLine } from '../dailyhukamnama/logic.ts';
import { NO_RULE, aloneLines, type Rule } from '../dailyquote/alone.ts';
import { type CalEvent, type Category, eventTitle, upcoming } from '../calendar/logic.ts';

export const FLAG = 'status_cards';
export const NAME_KEY = 'sangat-saathi:status-cards:v1';
export { CARD_W, CARD_H };

// ---------- which cards ----------

export type CardKind = 'today' | 'gurpurab' | 'shaheedi' | 'shukrana' | 'sukh' | 'dukhbhanjan';
export const KINDS: readonly CardKind[] = ['today', 'gurpurab', 'shaheedi', 'shukrana', 'sukh', 'dukhbhanjan'];

// Where each card's line comes from. 'hukamnama' is today's Hukamnama (the same day as the Hukamnama screens). A bani is
// one BaniDB bani, by the id checked in src/data/nitnem.ts; only lines that have an Ang of Guru Granth Sahib Ji are used.
// The pairing of an occasion with a bani is the app's choice and is for a granthi to review (WORKER-REPORT.md): each card
// says plainly which bani its line is from, so it never claims more than that.
export type Source = { type: 'hukamnama' } | { type: 'bani'; id: number; name: string };
export const SOURCES: Record<CardKind, Source> = {
  today: { type: 'hukamnama' },
  gurpurab: { type: 'bani', id: 2, name: 'Japji Sahib' },
  shaheedi: { type: 'bani', id: 23, name: 'Kirtan Sohila' },
  shukrana: { type: 'bani', id: 21, name: 'Rehras Sahib' },
  sukh: { type: 'bani', id: 10, name: 'Anand Sahib' },
  dukhbhanjan: { type: 'bani', id: 2, name: 'Japji Sahib' },
};

type Words = Record<Lang, string>;
export const KIND_WORDS: Record<CardKind, Words> = {
  today: { pa: 'ਅੱਜ', en: 'Today', hi: 'आज' },
  gurpurab: { pa: 'ਗੁਰਪੁਰਬ', en: 'Gurpurab', hi: 'गुरपुरब' },
  shaheedi: { pa: 'ਸ਼ਹੀਦੀ ਦਿਹਾੜਾ', en: 'Shaheedi Diwas', hi: 'शहीदी दिवस' },
  shukrana: { pa: 'ਸ਼ੁਕਰਾਨਾ', en: 'Shukrana', hi: 'शुकराना' },
  sukh: { pa: 'ਸੁਖ', en: 'Sukh', hi: 'सुख' },
  dukhbhanjan: { pa: 'ਦੁਖ ਭੰਜਨ', en: 'Dukh Bhanjan', hi: 'दुख भंजन' },
};

// The Calendar category each event-based card follows.
const FOLLOWS: Partial<Record<CardKind, Category>> = { gurpurab: 'Gurpurab', shaheedi: 'Shaheedi' };
export const EVENT_WINDOW_DAYS = 10;

export type Occasion = {
  key: string; // stable, for the screen's list
  kind: CardKind;
  title: string; // the event's own title for a Calendar card, else the kind's words in English
  gurmukhi: string; // the event's title in Gurmukhi when the Calendar has one
  days: number | null; // days until the event (0 today), null for the fixed cards
  eventId: string | null;
};

// Today, then the next checked Gurpurab and the next checked Shaheedi day inside the window (when the Calendar has one),
// then Shukrana, Sukh and Dukh Bhanjan. An unchecked starter date is never offered as a real occasion.
export function occasions(events: CalEvent[], now: Date, windowDays = EVENT_WINDOW_DAYS): Occasion[] {
  const out: Occasion[] = [{ key: 'today', kind: 'today', title: KIND_WORDS.today.en, gurmukhi: '', days: null, eventId: null }];
  const soon = upcoming(events.filter((e) => e.checked), now, 400).filter((o) => o.days <= windowDays);
  for (const kind of ['gurpurab', 'shaheedi'] as const) {
    const o = soon.find((x) => x.event.category === FOLLOWS[kind]);
    if (o) out.push({ key: `${kind}:${o.event.id}`, kind, title: o.event.title, gurmukhi: o.event.gurmukhi, days: o.days, eventId: o.event.id });
  }
  for (const kind of ['shukrana', 'sukh', 'dukhbhanjan'] as const) out.push({ key: kind, kind, title: KIND_WORDS[kind].en, gurmukhi: '', days: null, eventId: null });
  return out;
}

// ---------- one line ----------

export const MAX_GURMUKHI = 110; // longer lines do not fit at a readable size, so they are not chosen
export type BaniLine = { gurmukhi: string; ang?: number; line?: number; header?: number; english?: string; punjabi?: string; hindi?: string };
export type Picked = { gurmukhi: string; meaning: string; ang: number | null; of: number }; // of: how many lines there are to choose from

const seedOf = (s: string) => [...s].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);

// An Ang of Guru Granth Sahib Ji: BaniDB's Dasam Granth lines carry other page and line numbers, so they never qualify.
export const hasSggsAng = (l: { ang?: number; line?: number }) =>
  Number.isInteger(l.ang) && Number.isInteger(l.line) && (l.ang as number) >= 1 && (l.ang as number) <= 1430 && (l.line as number) >= 1 && (l.line as number) <= 30;

export function fitsCard(gurmukhi: string): boolean {
  const g = gurmukhi.trim();
  return g.length > 0 && g.length <= MAX_GURMUKHI && layoutFor(joinClosingMarks(g), 'centre', false) !== null;
}

const meaningOf = (l: BaniLine, lang: Lang) => (lang === 'pa' ? l.punjabi : lang === 'hi' ? l.hindi : l.english) || l.english || '';

// The line for a card, the same for the same seed; `variant` asks for another. null when the bani has no usable line.
// Both pickers offer only lines that may stand alone: the granthi's list, else the block (src/dailyquote/alone.ts).
export function pickLine(lines: BaniLine[], seed: string, lang: Lang, variant = 0, rule: Rule = NO_RULE): Picked | null {
  const ok = aloneLines(lines.filter((l) => !headingFrom({ ...l, meant: l.punjabi ? true : null }) && hasSggsAng(l) && fitsCard(l.gurmukhi)), rule);
  if (!ok.length) return null;
  const l = ok[(seedOf(seed) + Math.max(0, Math.floor(variant))) % ok.length];
  return { gurmukhi: l.gurmukhi, meaning: meaningOf(l, lang), ang: l.ang ?? null, of: ok.length };
}

// The same for the lines of today's Hukamnama (the shape src/dailyhukamnama uses).
export function pickHukamLine(lines: HukamLine[], day: string, ang: number | null, lang: Lang, variant = 0, rule: Rule = NO_RULE): Picked | null {
  const ok = aloneLines(lines.filter((l) => !l.heading && fitsCard(l.gurmukhi)), rule);
  if (!ok.length) return null;
  const l = ok[(seedOf('today:' + day) + Math.max(0, Math.floor(variant))) % ok.length];
  return { gurmukhi: l.gurmukhi, meaning: aidsFor(l, lang).meaning, ang: l.ang ?? ang, of: ok.length };
}

// ---------- looks ----------

export type ThemeId = 'paper' | 'night' | 'sage' | 'dusk' | 'sand';
export type Theme = { id: ThemeId; name: Words; bg: string; ink: string; sub: string; accent: string };
// Flat colours only. ink and sub are 4.5:1 or better on bg, accent 3:1 (logic.test.mjs checks every one).
export const THEMES: readonly Theme[] = [
  { id: 'paper', name: { pa: 'ਕਾਗਜ਼', en: 'Paper', hi: 'कागज़' }, bg: '#F5EFE4', ink: '#172A3D', sub: '#44546A', accent: '#8A5F00' },
  { id: 'night', name: { pa: 'ਰਾਤ', en: 'Night', hi: 'रात' }, bg: '#172A3D', ink: '#F5EFE4', sub: '#CFC8B8', accent: '#E3C06E' },
  { id: 'sage', name: { pa: 'ਹਰਾ', en: 'Sage', hi: 'हरा' }, bg: '#E6ECDD', ink: '#1E3A2B', sub: '#3F5A48', accent: '#4F6B25' },
  { id: 'dusk', name: { pa: 'ਸ਼ਾਮ', en: 'Dusk', hi: 'शाम' }, bg: '#2E3F5C', ink: '#F4EFE3', sub: '#D5D0C3', accent: '#E3C06E' },
  { id: 'sand', name: { pa: 'ਰੇਤ', en: 'Sand', hi: 'रेत' }, bg: '#F1DFD0', ink: '#3E2418', sub: '#5E3F30', accent: '#9A4A30' },
];
export const themeOf = (id: unknown): Theme => THEMES.find((t) => t.id === id) ?? THEMES[0];

export type LayoutId = 'centre' | 'side' | 'frame';
export const LAYOUTS: readonly { id: LayoutId; name: Words }[] = [
  { id: 'centre', name: { pa: 'ਵਿਚਕਾਰ', en: 'Centred', hi: 'बीच में' } },
  { id: 'side', name: { pa: 'ਇੱਕ ਪਾਸੇ', en: 'Side', hi: 'एक ओर' } },
  { id: 'frame', name: { pa: 'ਚੌਖਟਾ', en: 'Frame', hi: 'चौखटा' } },
];
export const isLayout = (v: unknown): v is LayoutId => LAYOUTS.some((l) => l.id === v);

// ---------- the person's own name and photo ----------

export const MAX_NAME = 40;
// A name for the card: control characters out, spaces tidied, at most MAX_NAME characters. '' means no name line.
export const cleanName = (v: unknown): string =>
  typeof v === 'string' ? [...v.replace(/[\p{Cc}\p{Zl}\p{Zp}]/gu, ' ').replace(/\s+/g, ' ').trim()].slice(0, MAX_NAME).join('').trim() : '';

export const MAX_PHOTO_CHARS = 3_000_000; // the picture written as text; a bigger photo is refused (the picker already saves it small)
const PHOTO = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/;
// The photo the person picked, as a data address, or null. Only an image data address passes, so nothing else can reach the SVG.
export const cleanPhoto = (v: unknown): string | null => (typeof v === 'string' && v.length <= MAX_PHOTO_CHARS && PHOTO.test(v) ? v : null);
export const photoUri = (base64: string, mime?: string | null) =>
  `data:${mime === 'image/png' || mime === 'image/webp' ? mime : 'image/jpeg'};base64,${base64.replace(/\s+/g, '')}`;

export type Who = { name: string; photo: string | null };

// ---------- the picture ----------

const SIZES = [104, 92, 82, 72, 64, 56]; // Gurmukhi sizes tried, biggest first; the line height is always 1.95 times the size
const LH = 1.95;
const MARGIN = 96;

type Area = { left: number; right: number; top: number; bottom: number };
type Fit = { size: number; rows: string[]; gap: number };

function area(layout: LayoutId, photo: boolean): Area {
  const side = layout === 'side';
  const left = side ? 150 : MARGIN, right = CARD_W - MARGIN;
  const top = photo ? 560 : 330;
  return { left, right, top, bottom: 1050 };
}

// The biggest size at which the whole line fits the area; never cut (null when even the smallest does not fit).
// `under`: the height kept free below it for the meaning.
function layoutFor(text: string, layout: LayoutId, photo: boolean, under = 0): (Fit & { area: Area }) | null {
  const a = area(layout, photo);
  const room = a.bottom - a.top - under;
  const width = a.right - a.left - (layout === 'frame' ? 60 : 0);
  for (const size of SIZES) {
    const rows = wrap(text, Math.max(6, Math.floor(width / (size * 0.52))));
    if (rows.length * size * LH <= room) return { size, rows, gap: Math.round(size * LH), area: a };
  }
  return null;
}

// The meaning under the line, always whole: the sizes that leave the Gurmukhi biggest are taken. null when it does not fit
// even at the smallest; the card is then without it and the page says so.
type Meaning = { rows: string[]; size: number; gap: number; h: number };
const MEANING_SIZES = [36, 32, 28, 25];
function withMeaning(g: string, meaning: string, layout: LayoutId, photo: boolean) {
  let best: { fit: Fit & { area: Area }; m: Meaning } | null = null;
  const text = cardMeaning(meaning), a = area(layout, photo), width = a.right - a.left - (layout === 'frame' ? 60 : 0);
  for (const size of MEANING_SIZES) {
    const rows = wrap(text, Math.floor(width / (size * 0.56))), gap = Math.round(size * (isIndic(text) ? 1.9 : 1.6)), h = rows.length * gap + 40;
    const fit = layoutFor(g, layout, photo, h);
    if (fit && (!best || fit.size > best.fit.size)) best = { fit, m: { rows, size, gap, h } };
  }
  return best;
}
export const meaningFits = (c: Pick<CardContent, 'gurmukhi' | 'meaning'>, layout: LayoutId, photo: boolean) => !c.meaning || !!withMeaning(joinClosingMarks(c.gurmukhi), c.meaning, layout, photo);

export type CardContent = {
  gurmukhi: string;
  meaning: string; // '' for none
  ang: number | null;
  label: string; // the occasion line at the top (the event's title, or the kind's words)
  source: string; // 'Anand Sahib', "Today's Hukamnama"
  angWord: string; // 'Ang' in the card's language
  credit: string; // the BaniDB credit line
};

export const CREDIT = { pa: 'ਗੁਰਬਾਣੀ: BaniDB (api.banidb.com)', en: 'Gurbani: BaniDB (api.banidb.com)', hi: 'गुरबाणी: BaniDB (api.banidb.com)' } as const;

const text = (s: string, x: number, y: number, size: number, fill: string, anchor: string, strong = false, font = cardFont(s, strong)) =>
  `<text x="${x}" y="${y}" font-size="${size}" font-family="${font}" fill="${fill}" text-anchor="${anchor}">${esc(s)}</text>`;

// A line at the top or the foot stands in one row: a long day's name or a long name is written smaller, never past the edge.
const oneRow = (s: string, size: number, room: number, wide: number) => Math.min(size, Math.floor(room / (Math.max(1, [...s].length) * wide)));

export function cardSvg(c: CardContent, themeId: ThemeId, layout: LayoutId, who: Who): string {
  const th = themeOf(themeId);
  const photo = cleanPhoto(who.photo);
  const name = cleanName(who.name);
  const g = joinClosingMarks(c.gurmukhi);
  const both = c.meaning ? withMeaning(g, c.meaning, layout, !!photo) : null;
  const meaning = both?.m;
  let fit = both?.fit ?? layoutFor(g, layout, !!photo);
  if (!fit) fit = { size: SIZES[SIZES.length - 1], rows: wrap(g, 14), gap: Math.round(SIZES[SIZES.length - 1] * LH), area: area(layout, !!photo) };
  const { area: a } = fit;
  const anchor = layout === 'side' ? 'start' : 'middle';
  const x = layout === 'side' ? a.left : CARD_W / 2;
  const blockH = fit.rows.length * fit.gap;
  // Centre the block in the room between the top of the area and the meaning rows.
  const room = a.bottom - a.top - (meaning?.h ?? 0);
  const y0 = a.top + Math.max(0, Math.round((room - blockH) / 2)) + Math.round(fit.size * 1.15);
  const across = a.right - a.left;
  const foot = layout === 'frame' ? 1290 : 1318; // inside the frame's line, which stands at 1306
  const parts: string[] = [];
  parts.push(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${CARD_W}" height="${CARD_H}" viewBox="0 0 ${CARD_W} ${CARD_H}">`);
  parts.push(`<rect width="${CARD_W}" height="${CARD_H}" fill="${th.bg}"/>`);
  if (layout === 'frame') parts.push(`<rect x="44" y="44" width="${CARD_W - 88}" height="${CARD_H - 88}" fill="none" stroke="${th.accent}" stroke-width="4"/>`);
  if (layout === 'side') parts.push(`<rect x="96" y="${a.top}" width="8" height="${a.bottom - a.top}" fill="${th.accent}"/>`);
  // Top: the occasion, and the person's photo in a space of its own above the Gurbani.
  const labelX = layout === 'side' ? a.left : CARD_W / 2;
  parts.push(text(c.label, labelX, 150, oneRow(c.label, 48, across, 0.5), th.sub, anchor, true));
  if (photo) {
    const cx = layout === 'side' ? a.left + 130 : CARD_W / 2, cy = 360, r = 130;
    parts.push(`<defs><clipPath id="ph"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath></defs>`);
    parts.push(`<image href="${photo}" xlink:href="${photo}" x="${cx - r}" y="${cy - r}" width="${r * 2}" height="${r * 2}" preserveAspectRatio="xMidYMid slice" clip-path="url(#ph)"/>`);
    parts.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${th.accent}" stroke-width="5"/>`);
  } else if (layout !== 'side') {
    parts.push(`<rect x="${CARD_W / 2 - 100}" y="205" width="200" height="6" fill="${th.accent}"/>`);
  }
  // Middle: the Gurbani, exactly as BaniDB gives it (only joined at its closing marks and XML-escaped), never cut.
  fit.rows.forEach((row, i) => parts.push(text(row, x, y0 + i * fit.gap, fit.size, th.ink, anchor, false, GURBANI_FONT)));
  if (meaning) {
    const my = a.bottom - (meaning.rows.length - 1) * meaning.gap - 6;
    meaning.rows.forEach((row, i) => parts.push(text(row, x, my + i * meaning.gap, meaning.size, th.sub, anchor)));
  }
  // Foot: the Ang and the bani, the person's name, then the credits.
  const ref = [c.ang ? `${c.angWord} ${c.ang}` : '', c.source].filter(Boolean).join('  ·  ');
  parts.push(`<rect x="${layout === 'side' ? a.left : CARD_W / 2 - 60}" y="1086" width="120" height="4" fill="${th.accent}"/>`);
  parts.push(text(ref, labelX, 1150, 40, th.ink, anchor, true));
  if (name) parts.push(text(name, labelX, layout === 'frame' ? 1206 : 1214, oneRow(name, 38, across, 0.62), th.sub, anchor));
  parts.push(text(c.credit, labelX, foot - 38, 28, th.sub, anchor));
  parts.push(text(APP_NAME, CARD_W - MARGIN, foot, 24, th.sub, 'end'));
  parts.push('</svg>');
  return parts.join('');
}

export const cardFile = (kind: CardKind, when = new Date()) =>
  `sangat-saathi-${kind}-${when.getFullYear()}${String(when.getMonth() + 1).padStart(2, '0')}${String(when.getDate()).padStart(2, '0')}`;

// ---------- saved choices ----------

// own: the language was chosen on this page; without it the page follows the app language, whatever else is saved.
export type Prefs = { lang: Lang; own: boolean; theme: ThemeId; layout: LayoutId; name: string; meaning: boolean };
export const DEFAULT_PREFS: Prefs = { lang: 'en', own: false, theme: 'paper', layout: 'centre', name: '', meaning: false };
export function cleanPrefs(raw: unknown): Prefs {
  let r: any = raw;
  if (typeof raw === 'string') { try { r = JSON.parse(raw); } catch { r = null; } }
  return {
    lang: r?.lang === 'pa' || r?.lang === 'hi' || r?.lang === 'en' ? r.lang : DEFAULT_PREFS.lang,
    own: r?.own === true && (r?.lang === 'pa' || r?.lang === 'hi' || r?.lang === 'en'),
    theme: themeOf(r?.theme).id,
    layout: isLayout(r?.layout) ? r.layout : DEFAULT_PREFS.layout,
    name: cleanName(r?.name),
    meaning: r?.meaning === true,
  };
}

// ---------- words on the screen ----------

export const TEXT = {
  title: { pa: 'ਸਟੇਟਸ ਕਾਰਡ', en: 'Status cards', hi: 'स्टेटस कार्ड' },
  intro: { pa: 'ਗੁਰਬਾਣੀ ਦੀ ਇੱਕ ਪੰਗਤੀ ਦਾ ਸਾਦਾ ਕਾਰਡ, ਅੰਗ ਸਮੇਤ, ਸਟੇਟਸ ਜਾਂ ਸੁਨੇਹੇ ਲਈ।', en: 'A plain card with one line of Gurbani and its Ang, for a status or a message.', hi: 'गुरबाणी की एक पंक्ति का सादा कार्ड, अंग सहित, स्टेटस या संदेश के लिए।' },
  language: { pa: 'ਭਾਸ਼ਾ', en: 'Language', hi: 'भाषा' },
  occasion: { pa: 'ਕਾਰਡ', en: 'Card', hi: 'कार्ड' },
  colour: { pa: 'ਰੰਗ', en: 'Colour', hi: 'रंग' },
  layout: { pa: 'ਬਣਤਰ', en: 'Layout', hi: 'बनावट' },
  meaning: { pa: 'ਕਾਰਡ ਉੱਤੇ ਅਰਥ', en: 'Meaning on the card', hi: 'कार्ड पर अर्थ' },
  another: { pa: 'ਹੋਰ ਪੰਗਤੀ', en: 'Another line', hi: 'दूसरी पंक्ति' },
  yourName: { pa: 'ਤੁਹਾਡਾ ਨਾਂ (ਜੇ ਚਾਹੋ)', en: 'Your name (optional)', hi: 'आपका नाम (ज़रूरी नहीं)' },
  namePlaceholder: { pa: 'ਨਾਂ', en: 'Name', hi: 'नाम' },
  photo: { pa: 'ਤੁਹਾਡੀ ਫੋਟੋ (ਜੇ ਚਾਹੋ)', en: 'Your photo (optional)', hi: 'आपकी फ़ोटो (ज़रूरी नहीं)' },
  photoPick: { pa: 'ਫੋਟੋ ਚੁਣੋ', en: 'Choose a photo', hi: 'फ़ोटो चुनें' },
  photoRemove: { pa: 'ਫੋਟੋ ਹਟਾਓ', en: 'Remove photo', hi: 'फ़ोटो हटाएँ' },
  photoNote: { pa: 'ਫੋਟੋ ਗੁਰਬਾਣੀ ਤੋਂ ਉੱਪਰ ਆਪਣੀ ਥਾਂ ਵਿੱਚ ਆਉਂਦੀ ਹੈ, ਗੁਰਬਾਣੀ ਉੱਤੇ ਜਾਂ ਪਿੱਛੇ ਕਦੇ ਨਹੀਂ। ਇਹ ਇਸ ਫ਼ੋਨ ਉੱਤੇ ਹੀ ਰਹਿੰਦੀ ਹੈ ਅਤੇ ਸੰਭਾਲੀ ਨਹੀਂ ਜਾਂਦੀ।', en: 'The photo goes in its own space above the Gurbani, never over or behind it. It stays on this phone and is not saved.', hi: 'फ़ोटो गुरबाणी के ऊपर अपनी अलग जगह में आती है, गुरबाणी के ऊपर या पीछे कभी नहीं। यह इसी फ़ोन पर रहती है और सहेजी नहीं जाती।' },
  photoBad: { pa: 'ਇਹ ਫੋਟੋ ਨਹੀਂ ਵਰਤੀ ਜਾ ਸਕੀ। ਕੋਈ ਹੋਰ ਚੁਣੋ।', en: 'That photo could not be used. Please choose another.', hi: 'यह फ़ोटो इस्तेमाल नहीं हो सकी। कोई और चुनें।' },
  share: { pa: 'ਸਾਂਝਾ ਕਰੋ', en: 'Share', hi: 'साझा करें' },
  save: { pa: 'ਤਸਵੀਰ ਸੰਭਾਲੋ', en: 'Save picture', hi: 'तस्वीर सहेजें' },
  saveFolder: { pa: 'ਫੋਲਡਰ ਵਿੱਚ ਸੰਭਾਲੋ', en: 'Save to a folder', hi: 'फ़ोल्डर में सहेजें' },
  saved: { pa: 'ਤਸਵੀਰ ਸੰਭਾਲ ਲਈ ਗਈ।', en: 'The picture was saved.', hi: 'तस्वीर सहेज ली गई।' },
  saveFailed: { pa: 'ਤਸਵੀਰ ਸੰਭਾਲੀ ਨਹੀਂ ਜਾ ਸਕੀ।', en: 'The picture could not be saved.', hi: 'तस्वीर सहेजी नहीं जा सकी।' },
  imageFailed: { pa: 'ਤਸਵੀਰ ਨਹੀਂ ਬਣ ਸਕੀ।', en: 'Could not make the picture.', hi: 'तस्वीर नहीं बन सकी।' },
  loading: { pa: 'ਪੰਗਤੀ ਆ ਰਹੀ ਹੈ…', en: 'Loading the line…', hi: 'पंक्ति आ रही है…' },
  failed: { pa: 'ਪੰਗਤੀ ਨਹੀਂ ਆ ਸਕੀ। ਇੰਟਰਨੈੱਟ ਵੇਖੋ।', en: 'The line could not be loaded. Please check the internet.', hi: 'पंक्ति नहीं आ सकी। इंटरनेट देखें।' },
  retry: { pa: 'ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ', en: 'Try again', hi: 'फिर से कोशिश करें' },
  empty: { pa: 'ਇਸ ਕਾਰਡ ਲਈ ਕੋਈ ਪੰਗਤੀ ਨਹੀਂ ਮਿਲੀ।', en: 'No line could be chosen for this card.', hi: 'इस कार्ड के लिए कोई पंक्ति नहीं मिली।' },
  // DRAFT for a native reader (Punjabi, Hindi), 24 Dec 2026: the link under every card.
  fullShabad: { pa: 'ਪੂਰਾ ਸ਼ਬਦ ਪੜ੍ਹੋ', en: 'Read the full shabad', hi: 'पूरा शबद पढ़ें' },
  fullBani: { pa: 'ਪੂਰੀ ਬਾਣੀ ਪੜ੍ਹੋ', en: 'Read the full bani', hi: 'पूरी बाणी पढ़ें' },
  // DRAFT for a native reader (Punjabi, Hindi), 30 Dec 2026: "Meaning on the card" is on, but it is too long to stand there whole.
  meaningLong: { pa: 'ਇਸ ਪੰਗਤੀ ਦਾ ਅਰਥ ਲੰਮਾ ਹੈ, ਇਸ ਲਈ ਕਾਰਡ ਉੱਤੇ ਪੂਰਾ ਨਹੀਂ ਆਉਂਦਾ।', en: 'The meaning of this line is too long to stand whole on the card, so it is left out.', hi: 'इस पंक्ति का अर्थ लंबा है, इसलिए कार्ड पर पूरा नहीं आता।' },
  dayNote: { pa: 'ਪਿਛਲੇ ਦਿਨ ਦੇ ਹੁਕਮਨਾਮੇ ਵਿੱਚੋਂ ਹੈ।', en: 'From an earlier day’s Hukamnama.', hi: 'पिछले दिन के हुकमनामे से।' },
  hukamSource: { pa: 'ਅੱਜ ਦਾ ਹੁਕਮਨਾਮਾ', en: 'Today’s Hukamnama', hi: 'आज का हुकमनामा' },
  today: { pa: 'ਅੱਜ', en: 'today', hi: 'आज' },
  tomorrow: { pa: 'ਭਲਕੇ', en: 'tomorrow', hi: 'कल' },
  inDays: { pa: 'ਦਿਨਾਂ ਵਿੱਚ', en: 'days', hi: 'दिन में' },
  off: { pa: 'ਸਟੇਟਸ ਕਾਰਡ ਹਾਲੇ ਚਾਲੂ ਨਹੀਂ ਹਨ।', en: 'Status cards are not switched on.', hi: 'स्टेटस कार्ड अभी चालू नहीं हैं।' },
  care: { pa: 'ਗੁਰਬਾਣੀ ਦਾ ਸਤਿਕਾਰ ਰੱਖੋ: ਕਾਰਡ ਸਾਫ਼ ਥਾਂ ਉੱਤੇ ਹੀ ਸਾਂਝਾ ਕਰੋ।', en: 'Share with care: Gurbani deserves a clean, respectful place.', hi: 'गुरबाणी का सत्कार रखें: कार्ड साफ़, सम्मानजनक जगह पर ही साझा करें।' },
} as const;
export type TextKey = keyof typeof TEXT;
export const tr = (k: TextKey, lang: Lang) => TEXT[k][lang];

// "today", "tomorrow" or "in 5 days" for an event card.
export function whenWords(days: number, lang: Lang): string {
  if (days <= 0) return TEXT.today[lang];
  if (days === 1) return TEXT.tomorrow[lang];
  return lang === 'en' ? `in ${days} days` : lang === 'pa' ? `${days} ${TEXT.inDays[lang]}` : `${days} ${TEXT.inDays[lang]}`;
}

// The occasion line printed on the card: an event's title as the Calendar shows it in the card's language, else the kind's words.
export function labelFor(o: Occasion, lang: Lang): string {
  if (o.eventId) return eventTitle(o, lang);
  return KIND_WORDS[o.kind][lang];
}
