// Status share cards (feat_status_cards): a plain picture of one to four Gurbani lines with their Ang, for a status or a message.
// Pure functions, no network and no React, so the tests run them in Node (logic.test.mjs).
//   - occasions(): which cards to offer, taken from the Calendar events (Gurpurab, Shaheedi) plus the fixed ones.
//   - closing.ts: the closing lines of the Hukamnama, which its card starts with, and the choice of other lines.
//   - pickLine(): one line out of a bani (BaniDB's text, unchanged), the same line for the same day.
//   - cardSvg(): the picture as SVG text; sharecard/share.ts-style code turns it into a PNG.
// Original design: one flat colour, a thin rule, large Gurmukhi. No gradient, no emoji, no Khanda or Ik Onkar, and no
// photo or name ever sits behind or over the Gurbani: the photo has its own space above it, the name its own line below.
import { esc, cardFont, cardMeaning, GURBANI_FONT, isIndic, APP_NAME, CARD_W, CARD_H } from '../sharecard/logic.ts';
import { rowsFor } from '../sharecard/measure.ts';
import { joinClosingMarks } from '../reader/closing.ts';
import { headingFrom, hukamOf, isLang, type Lang, type HukamLine } from '../dailyhukamnama/logic.ts';
import { closingLines, type TextLine } from './closing.ts';
import { pageLocale } from '../chrome/dates.ts';
import { NO_RULE, aloneLines, heldBack, type Rule } from '../dailyquote/alone.ts';
import { type CalEvent, type Category, eventTitle, upcoming } from '../calendar/logic.ts';

export const FLAG = 'status_cards';
export const NAME_KEY = 'sangat-saathi:status-cards:v1';
export { CARD_W, CARD_H };

// ---------- which cards ----------

// 'day' (an earlier day's Hukamnama) and 'own' (lines sent here from a page of Gurbani, handoff.ts) are there only when a page asks for them.
export type CardKind = 'today' | 'day' | 'own' | 'gurpurab' | 'shaheedi' | 'shukrana' | 'sukh' | 'dukhbhanjan';
export const KINDS: readonly CardKind[] = ['today', 'day', 'own', 'gurpurab', 'shaheedi', 'shukrana', 'sukh', 'dukhbhanjan'];

// Where each card's line comes from. 'hukamnama' is today's Hukamnama (the same day as the Hukamnama screens). A bani is
// one BaniDB bani, by the id checked in src/data/nitnem.ts; only lines that have an Ang of Guru Granth Sahib Ji are used.
// The pairing of an occasion with a bani is the app's choice and is for a granthi to review (WORKER-REPORT.md): each card
// says plainly which bani its line is from, so it never claims more than that.
export type Source = { type: 'hukamnama' } | { type: 'own' } | { type: 'bani'; id: number; name: string };
export const SOURCES: Record<CardKind, Source> = {
  today: { type: 'hukamnama' },
  day: { type: 'hukamnama' },
  own: { type: 'own' },
  gurpurab: { type: 'bani', id: 2, name: 'Japji Sahib' },
  shaheedi: { type: 'bani', id: 23, name: 'Kirtan Sohila' },
  shukrana: { type: 'bani', id: 21, name: 'Rehras Sahib' },
  sukh: { type: 'bani', id: 10, name: 'Anand Sahib' },
  dukhbhanjan: { type: 'bani', id: 2, name: 'Japji Sahib' },
};

type Words = Record<Lang, string>;
export const KIND_WORDS: Record<CardKind, Words> = {
  today: { pa: 'ਅੱਜ ਦਾ ਹੁਕਮਨਾਮਾ', en: 'Today’s Hukamnama', hi: 'आज का हुकमनामा' },
  day: { pa: 'ਹੁਕਮਨਾਮਾ', en: 'Hukamnama', hi: 'हुकमनामा' },
  own: { pa: 'ਤੁਹਾਡੀ ਚੁਣੀ ਪੰਗਤੀ', en: 'The line you chose', hi: 'आपकी चुनी पंक्ति' },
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
  date?: string; // an earlier day's Hukamnama: its date
};
const only = (kind: CardKind, more: Partial<Occasion> = {}): Occasion => ({ key: kind, kind, title: KIND_WORDS[kind].en, gurmukhi: '', days: null, eventId: null, ...more });
export const OWN: Occasion = only('own');
export const dayOccasion = (date: string): Occasion => only('day', { key: `day:${date}`, date });

// Today, then the next checked Gurpurab and the next checked Shaheedi day inside the window (when the Calendar has one),
// then Shukrana, Sukh and Dukh Bhanjan. An unchecked starter date is never offered as a real occasion.
export function occasions(events: CalEvent[], now: Date, windowDays = EVENT_WINDOW_DAYS): Occasion[] {
  const out: Occasion[] = [only('today')];
  const soon = upcoming(events.filter((e) => e.checked), now, 400).filter((o) => o.days <= windowDays);
  for (const kind of ['gurpurab', 'shaheedi'] as const) {
    const o = soon.find((x) => x.event.category === FOLLOWS[kind]);
    if (o) out.push({ key: `${kind}:${o.event.id}`, kind, title: o.event.title, gurmukhi: o.event.gurmukhi, days: o.days, eventId: o.event.id });
  }
  for (const kind of ['shukrana', 'sukh', 'dukhbhanjan'] as const) out.push(only(kind));
  return out;
}

// ---------- the lines ----------

// The whole text a card's lines are from, as the "Choose lines" list shows it. Every line is BaniDB's, unchanged.
export type CardLine = TextLine & { ang: number | null; english: string; punjabi: string; hindi: string };
export const fromHukam = (lines: readonly HukamLine[], ang: number | null): CardLine[] =>
  lines.map((l) => ({ gurmukhi: l.gurmukhi, heading: l.heading, ang: l.ang ?? ang, english: l.english, punjabi: l.punjabi, hindi: l.hindi }));
export const fromVerses = (lines: readonly BaniLine[]): CardLine[] => lines.map((l) => ({
  gurmukhi: l.gurmukhi, heading: headingFrom({ ...l, meant: l.punjabi ? true : null }), ang: l.ang ?? null, english: l.english ?? '', punjabi: l.punjabi ?? '', hindi: l.hindi ?? '',
}));

// What today's card starts with: the closing lines (closing.ts). Lines too long for one picture even so: the last two, then
// the last one. A line is never cut, and the page's list always has the others.
export function firstChoice(lines: readonly CardLine[]): number[] {
  const all = closingLines(lines);
  return [all, all.slice(-2), all.slice(-1)].find((c) => fits(c.map((i) => lines[i].gurmukhi), 'centre', false)) ?? [];
}

export const MAX_GURMUKHI = 110; // a longer line is not chosen by the app to stand on a card alone
export type BaniLine = { gurmukhi: string; ang?: number; line?: number; header?: number; english?: string; punjabi?: string; hindi?: string };
export type Picked = { at: number; gurmukhi: string; ang: number | null; of: number }; // at: its place in the text; of: how many lines there are to choose from

const seedOf = (s: string) => [...s].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);

// An Ang of Guru Granth Sahib Ji: BaniDB's Dasam Granth lines carry other page and line numbers, so they never qualify.
export const hasSggsAng = (l: { ang?: number; line?: number }) =>
  Number.isInteger(l.ang) && Number.isInteger(l.line) && (l.ang as number) >= 1 && (l.ang as number) <= 1430 && (l.line as number) >= 1 && (l.line as number) <= 30;

export function fitsCard(gurmukhi: string): boolean {
  const g = gurmukhi.trim();
  return g.length > 0 && g.length <= MAX_GURMUKHI && !!gurbaniFit([g], 'centre', false, CARD_H, LARGE);
}

// The line of a bani for a card, the same for the same seed; `variant` asks for another. null when the bani has no usable line.
// Only lines that may stand alone are offered: the granthi's list, else the block (src/dailyquote/alone.ts).
export function pickLine(lines: BaniLine[], seed: string, variant = 0, rule: Rule = NO_RULE): Picked | null {
  const ok = aloneLines(lines.filter((l) => !headingFrom({ ...l, meant: l.punjabi ? true : null }) && hasSggsAng(l) && fitsCard(l.gurmukhi)), rule);
  if (!ok.length) return null;
  const l = ok[(seedOf(seed) + Math.max(0, Math.floor(variant))) % ok.length];
  return { at: lines.indexOf(l), gurmukhi: l.gurmukhi, ang: l.ang ?? null, of: ok.length };
}
// One line chosen by itself that the granthi's list holds back: the page then asks for a line beside it. Lines that stand
// together are read in their own verse, so the list, which is about a line alone, does not touch them.
export const mayNotStandAlone = (lines: readonly CardLine[], chosen: readonly number[], rule: Rule): boolean =>
  chosen.length === 1 && !!lines[chosen[0]] && heldBack(lines[chosen[0]], rule) === 'list';

// The meaning of the chosen lines, one entry a line, in one language only. When BaniDB explains fewer of them in that
// language than in English, all of them are in English, and `lang` says so for the page to tell.
export type MeaningPick = 'none' | Lang;
const inLang = (l: CardLine, lang: Lang) => (lang === 'pa' ? l.punjabi : lang === 'hi' ? l.hindi : l.english);
export function meaningsOf(lines: readonly CardLine[], pick: MeaningPick): { text: string[]; lang: Lang } {
  if (pick === 'none') return { text: [], lang: 'en' };
  const of = (lang: Lang) => lines.map((l) => inLang(l, lang).trim()).filter(Boolean);
  const own = of(pick), english = of('en');
  return english.length > own.length ? { text: english, lang: 'en' } : { text: own, lang: pick };
}
// "693", or "473-474" when the lines run over to the next Ang.
export function angsOf(lines: readonly CardLine[]): string {
  const a = [...new Set(lines.map((l) => l.ang).filter((x): x is number => !!x))];
  return a.length > 1 ? `${Math.min(...a)}-${Math.max(...a)}` : a.length ? String(a[0]) : '';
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
// The card is as wide as a status and 1350 high. When its lines, or their meaning, would stand too small there, it is made
// 1920 high, the whole height of a phone's status, before anything is left out.

export const TALL_H = 1920;
const LARGE = 56, SMALLEST = 44, BIGGEST = 116; // Gurmukhi sizes: at least LARGE on the ordinary card, SMALLEST on the tall one
const LH = 1.95; // the Gurmukhi line height, always (docs/DESIGN-RULES.md: at least 1.9)
const BETWEEN = 0.3; // the extra room between two lines of Gurbani, so a line that takes two rows is still seen as one
const MARGIN = 96;
const MEANING_SIZES = [42, 38, 34, 30, 28]; // under 34 only on the tall card: an elder should be able to read it on a phone

type Area = { left: number; right: number; top: number; bottom: number };
type Block = { size: number; gap: number; rows: { text: string; y: number }[]; h: number }; // y: from the top of the block to the row's baseline
type Page = { height: number; area: Area; gurbani: Block; meaning: Block | null };

const area = (layout: LayoutId, photo: boolean, height: number): Area =>
  ({ left: layout === 'side' ? 150 : MARGIN, right: CARD_W - MARGIN, top: photo ? 540 : 270, bottom: height - 300 });
const roomFor = (a: Area, layout: LayoutId) => a.right - a.left - (layout === 'frame' ? 40 : 0);

// Whole lines, each starting a row of its own. null when a word is wider than the card.
function block(lines: readonly string[], width: number, size: number, lead: number, between: number, face: 'gurbani' | 'plain' | 'hindi'): Block | null {
  const gap = Math.round(size * lead), rows: Block['rows'] = [];
  let y = 0;
  for (const [i, l] of lines.entries()) {
    const r = rowsFor(l, width, size, face);
    if (!r) return null;
    if (i) y += Math.round(size * between);
    for (const text of r) { rows.push({ text, y: y + Math.round((gap - size) / 2 + size * 0.82) }); y += gap; }
  }
  return { size, gap, rows, h: y };
}
// The biggest size, down to `least`, at which every line stands whole in the room; `under` is kept free for the meaning.
function gurbaniFit(lines: readonly string[], layout: LayoutId, photo: boolean, height: number, least: number, under = 0): Block | null {
  const a = area(layout, photo, height), g = lines.map((l) => joinClosingMarks(l.trim()));
  for (let size = BIGGEST; size >= least; size -= 4) {
    const b = block(g, roomFor(a, layout), size, LH, BETWEEN, 'gurbani');
    if (b && b.h <= a.bottom - a.top - under) return b;
  }
  return null;
}
const MEANING_GAP = 34;
// The meaning is read, not looked at from afar: it is as big as it can be while the Gurbani keeps most of its size.
function withMeaning(lines: readonly string[], meaning: readonly string[], layout: LayoutId, photo: boolean, height: number, least: number): Page | null {
  const a = area(layout, photo, height), said = meaning.map(cardMeaning);
  const face = said.some((m) => /[\u0904-\u0939]/.test(m)) ? 'hindi' : 'plain', lead = said.some(isIndic) ? 1.9 : 1.6;
  const all = MEANING_SIZES.filter((size) => size >= 34 || height > CARD_H).flatMap((size) => {
    const m = block(said, roomFor(a, layout), size, lead, 0.25, face);
    const g = m && gurbaniFit(lines, layout, photo, height, least, m.h + MEANING_GAP);
    return m && g ? [{ height, area: a, gurbani: g, meaning: m }] : [];
  });
  const most = Math.max(0, ...all.map((p) => p.gurbani.size));
  return all.find((p) => p.gurbani.size >= most * 0.85) ?? null;
}
function pageFor(lines: readonly string[], meaning: readonly string[], layout: LayoutId, photo: boolean): Page | null {
  if (!lines.length) return null;
  const heights = [[CARD_H, LARGE], [TALL_H, SMALLEST]] as const;
  if (meaning.length) for (const [h, least] of heights) { const p = withMeaning(lines, meaning, layout, photo, h, least); if (p) return p; }
  for (const [h, least] of heights) { const g = gurbaniFit(lines, layout, photo, h, least); if (g) return { height: h, area: area(layout, photo, h), gurbani: g, meaning: null }; }
  return null;
}
// Whether the lines stand whole on a picture, and whether their meaning does with them. The page says what does not.
export const fits = (lines: readonly string[], layout: LayoutId, photo: boolean) => !!pageFor(lines, [], layout, photo);
export const meaningFits = (c: Pick<CardContent, 'lines' | 'meaning'>, layout: LayoutId, photo: boolean) => !c.meaning.length || !!pageFor(c.lines, c.meaning, layout, photo)?.meaning;

export type CardContent = {
  lines: string[]; // one to four whole lines of Gurbani, in their own order
  meaning: string[]; // the meaning of each, [] for none
  ang: string; // '' for none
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

// The height of a card already drawn (1350, or 1920 for much text): the picture on the page and the PNG are made from it.
export const heightOf = (svg: string): number => Number(/^<svg [^>]*height="(\d+)"/.exec(svg)?.[1]) || CARD_H;

// '' when the lines do not stand whole even on the tall card: there is then no picture, never one with a part of a line.
export function cardSvg(c: CardContent, themeId: ThemeId, layout: LayoutId, who: Who): string {
  const th = themeOf(themeId);
  const photo = cleanPhoto(who.photo);
  const name = cleanName(who.name);
  const page = pageFor(c.lines, c.meaning, layout, !!photo);
  if (!page) return '';
  const { height: H, area: a, gurbani: g, meaning: m } = page;
  const anchor = layout === 'side' ? 'start' : 'middle';
  const x = layout === 'side' ? a.left : CARD_W / 2;
  const across = a.right - a.left;
  // The Gurbani and its meaning stand as one group in the middle of their room.
  const y0 = a.top + Math.max(0, Math.round((a.bottom - a.top - g.h - (m ? m.h + MEANING_GAP : 0)) / 2));
  const foot = layout === 'frame' ? H - 60 : H - 32; // inside the frame's line, which stands at H - 44
  const parts: string[] = [];
  parts.push(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${CARD_W}" height="${H}" viewBox="0 0 ${CARD_W} ${H}">`);
  parts.push(`<rect width="${CARD_W}" height="${H}" fill="${th.bg}"/>`);
  if (layout === 'frame') parts.push(`<rect x="44" y="44" width="${CARD_W - 88}" height="${H - 88}" fill="none" stroke="${th.accent}" stroke-width="4"/>`);
  if (layout === 'side') parts.push(`<rect x="96" y="${a.top}" width="8" height="${a.bottom - a.top}" fill="${th.accent}"/>`);
  // Top: the occasion, and the person's photo in a space of its own above the Gurbani.
  parts.push(text(c.label, x, 150, oneRow(c.label, 48, across, 0.5), th.sub, anchor, true));
  if (photo) {
    const cx = layout === 'side' ? a.left + 130 : CARD_W / 2, cy = 350, r = 130;
    parts.push(`<defs><clipPath id="ph"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath></defs>`);
    parts.push(`<image href="${photo}" xlink:href="${photo}" x="${cx - r}" y="${cy - r}" width="${r * 2}" height="${r * 2}" preserveAspectRatio="xMidYMid slice" clip-path="url(#ph)"/>`);
    parts.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${th.accent}" stroke-width="5"/>`);
  } else if (layout !== 'side') {
    parts.push(`<rect x="${CARD_W / 2 - 100}" y="205" width="200" height="6" fill="${th.accent}"/>`);
  }
  // Middle: the Gurbani, exactly as BaniDB gives it (only joined at its closing marks and XML-escaped), never cut.
  for (const r of g.rows) parts.push(text(r.text, x, y0 + r.y, g.size, th.ink, anchor, false, GURBANI_FONT));
  if (m) for (const r of m.rows) parts.push(text(r.text, x, y0 + g.h + MEANING_GAP + r.y, m.size, th.sub, anchor));
  // Foot: the Ang and the bani, the person's name, then the credits.
  const ref = [c.ang ? `${c.angWord} ${c.ang}` : '', c.source].filter(Boolean).join('  ·  ');
  parts.push(`<rect x="${layout === 'side' ? a.left : CARD_W / 2 - 60}" y="${H - 264}" width="120" height="4" fill="${th.accent}"/>`);
  if (ref) parts.push(text(ref, x, H - 200, oneRow(ref, 40, across, 0.5), th.ink, anchor, true));
  if (name) parts.push(text(name, x, layout === 'frame' ? H - 144 : H - 136, oneRow(name, 38, across, 0.62), th.sub, anchor));
  parts.push(text(c.credit, x, foot - 38, 28, th.sub, anchor));
  parts.push(text(APP_NAME, CARD_W - MARGIN, foot, 24, th.sub, 'end'));
  parts.push('</svg>');
  return parts.join('');
}

export const cardFile = (kind: CardKind, when = new Date()) =>
  `sangat-saathi-${kind}-${when.getFullYear()}${String(when.getMonth() + 1).padStart(2, '0')}${String(when.getDate()).padStart(2, '0')}`;

// ---------- saved choices ----------

// own: the language was chosen on this page; without it the page follows the app language, whatever else is saved.
export type Prefs = { lang: Lang; own: boolean; theme: ThemeId; layout: LayoutId; name: string; meaning: MeaningPick };
export const DEFAULT_PREFS: Prefs = { lang: 'en', own: false, theme: 'paper', layout: 'centre', name: '', meaning: 'none' };
export function cleanPrefs(raw: unknown): Prefs {
  let r: any = raw;
  if (typeof raw === 'string') { try { r = JSON.parse(raw); } catch { r = null; } }
  const lang: Lang = isLang(r?.lang) ? r.lang : DEFAULT_PREFS.lang;
  return {
    lang,
    own: r?.own === true && isLang(r?.lang),
    theme: themeOf(r?.theme).id,
    layout: isLayout(r?.layout) ? r.layout : DEFAULT_PREFS.layout,
    name: cleanName(r?.name),
    meaning: r?.meaning === true ? lang : isLang(r?.meaning) ? r.meaning : 'none', // true: saved before the meaning had a language of its own
  };
}

// ---------- words on the screen ----------

export const TEXT = {
  title: { pa: 'ਸਟੇਟਸ ਕਾਰਡ', en: 'Status cards', hi: 'स्टेटस कार्ड' },
  // DRAFT for a native reader (Punjabi, Hindi), 31 Dec 2026: these, down to noLines.
  intro: { pa: 'ਗੁਰਬਾਣੀ ਦੀ ਤਸਵੀਰ ਬਣਾਓ, ਸਟੇਟਸ ਜਾਂ ਸੁਨੇਹੇ ਲਈ। ਇਹ ਮੁਫ਼ਤ ਹੈ।', en: 'Make a picture of Gurbani for your status or a message. It is free.', hi: 'गुरबाणी की तस्वीर बनाएँ, स्टेटस या संदेश के लिए। यह मुफ़्त है।' },
  closing: { pa: 'ਇਹ ਹੁਕਮਨਾਮੇ ਦੀਆਂ ਆਖ਼ਰੀ ਪੰਗਤੀਆਂ ਹਨ।', en: 'These are the closing lines of the Hukamnama.', hi: 'ये हुकमनामे की आख़िरी पंक्तियाँ हैं।' },
  choose: { pa: 'ਪੰਗਤੀਆਂ ਚੁਣੋ', en: 'Choose lines', hi: 'पंक्तियाँ चुनें' },
  chooseHow: { pa: 'ਨਾਲ-ਨਾਲ ਦੀਆਂ ਚਾਰ ਪੰਗਤੀਆਂ ਤੱਕ ਚੁਣੋ।', en: 'Choose up to four lines that stand together.', hi: 'साथ-साथ की चार पंक्तियों तक चुनें।' },
  chooseFull: { pa: 'ਇੱਕ ਤਸਵੀਰ ਵਿੱਚ ਚਾਰ ਪੰਗਤੀਆਂ ਹੀ ਆਉਂਦੀਆਂ ਹਨ। ਪਹਿਲਾਂ ਕੋਈ ਇੱਕ ਹਟਾਓ।', en: 'One picture holds four lines. Take one off first.', hi: 'एक तस्वीर में चार ही पंक्तियाँ आती हैं। पहले कोई एक हटाएँ।' },
  backClosing: { pa: 'ਮੁੜ ਆਖ਼ਰੀ ਪੰਗਤੀਆਂ', en: 'Back to the closing lines', hi: 'फिर से आख़िरी पंक्तियाँ' },
  done: { pa: 'ਠੀਕ ਹੈ', en: 'Done', hi: 'ठीक है' },
  tooLong: { pa: 'ਇਹ ਪੰਗਤੀਆਂ ਇੱਕ ਤਸਵੀਰ ਲਈ ਲੰਮੀਆਂ ਹਨ। ਘੱਟ ਪੰਗਤੀਆਂ ਚੁਣੋ।', en: 'These lines are too long for one picture. Choose fewer lines.', hi: 'ये पंक्तियाँ एक तस्वीर के लिए लंबी हैं। कम पंक्तियाँ चुनें।' },
  tooLongPhoto: { pa: 'ਫੋਟੋ ਨਾਲ ਇਹ ਪੰਗਤੀਆਂ ਪੂਰੀਆਂ ਨਹੀਂ ਆਉਂਦੀਆਂ। ਫੋਟੋ ਹਟਾਓ ਜਾਂ ਘੱਟ ਪੰਗਤੀਆਂ ਚੁਣੋ।', en: 'With the photo these lines do not fit whole. Remove the photo or choose fewer lines.', hi: 'फ़ोटो के साथ ये पंक्तियाँ पूरी नहीं आतीं। फ़ोटो हटाएँ या कम पंक्तियाँ चुनें।' },
  notAlone: { pa: 'ਇਹ ਪੰਗਤੀ ਇਕੱਲੀ ਨਹੀਂ ਲਗਾਈ ਜਾਂਦੀ। ਇਸ ਦੇ ਨਾਲ ਦੀ ਪੰਗਤੀ ਵੀ ਚੁਣੋ।', en: 'This line is not shown alone. Choose a line beside it too.', hi: 'यह पंक्ति अकेली नहीं लगाई जाती। इसके साथ की पंक्ति भी चुनें।' },
  noMeaning: { pa: 'ਕੋਈ ਨਹੀਂ', en: 'None', hi: 'कोई नहीं' },
  gurbani: { pa: 'ਗੁਰਬਾਣੀ', en: 'Gurbani', hi: 'गुरबाणी' },
  noLines: { pa: 'ਚੁਣੀ ਹੋਈ ਪੰਗਤੀ ਨਹੀਂ ਮਿਲੀ। ਉੱਪਰੋਂ ਹੋਰ ਕਾਰਡ ਚੁਣੋ।', en: 'The chosen line was not found. Choose another card above.', hi: 'चुनी हुई पंक्ति नहीं मिली। ऊपर से दूसरा कार्ड चुनें।' },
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
  meaningLong: { pa: 'ਅਰਥ ਲੰਮਾ ਹੈ ਅਤੇ ਕਾਰਡ ਉੱਤੇ ਪੂਰਾ ਨਹੀਂ ਆਉਂਦਾ, ਇਸ ਲਈ ਨਹੀਂ ਲਿਖਿਆ।', en: 'The meaning is too long to stand whole on the card, so it is left out.', hi: 'अर्थ लंबा है और कार्ड पर पूरा नहीं आता, इसलिए नहीं लिखा।' },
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
  if (o.date) return hukamOf(o.date, lang, pageLocale(lang));
  return KIND_WORDS[o.kind][lang];
}
