// Facts about the Gurus, pictures, common questions and the journeys of Guru Nanak Dev Ji: each a list from the dashboard
// behind its own switch, waiting for the owner until approved (backend/review.js). No React Native imports, so Node can test it.
import { sourcesList, type Lang } from '../review/logic.ts';

const str = (v: unknown) => (v == null ? '' : String(v).trim());
export type Three = Record<Lang, string>;
const three = (o: Record<string, unknown>, k: string): Three => ({ en: str(o[k]), pa: str(o[k + 'Pa']), hi: str(o[k + 'Hi']) });
/** The words of one language, else the English. */
export const said = (t: Three, lang: string): string => (lang === 'pa' && t.pa) || (lang === 'hi' && t.hi) || t.en;

// Rows that are objects with an id not seen before.
function clean(rows: unknown): Record<string, unknown>[] {
  const seen = new Set<string>();
  return (Array.isArray(rows) ? rows : []).filter((r) => {
    const id = r && typeof r === 'object' ? str((r as Record<string, unknown>).id) : '';
    if (!id || seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}

// ---------- facts about one Guru ----------
export const FACTS = [
  { key: 'father', label: 'Father', icon: 'person-outline' }, { key: 'mother', label: 'Mother', icon: 'person-outline' },
  { key: 'wife', label: 'Married to', icon: 'heart-outline' }, { key: 'children', label: 'Sons and daughters', icon: 'people-outline' },
  { key: 'towns', label: 'Towns and places', icon: 'location-outline' }, { key: 'bani', label: 'Bani', icon: 'book-outline' },
  { key: 'jotiJot', label: 'Joti jot', icon: 'time-outline' },
] as const;
export type Fact = { key: string; label: string; icon: (typeof FACTS)[number]['icon']; text: Three };
export function factsOf(rows: unknown, guruId: string): { facts: Fact[]; sources: string[] } {
  const r = clean(rows).find((x) => str(x.guru) === guruId);
  if (!r) return { facts: [], sources: [] };
  return { facts: FACTS.map((f) => ({ ...f, text: three(r, f.key) })).filter((f) => f.text.en), sources: sourcesList(r.sources) };
}

// ---------- pictures ----------
export type Crop = { x: number; y: number; w: number; h: number; ratio: number };
export type Picture = { id: string; kind: string; guru: string; gurdwara: string; title: Three; crop: Crop | null; file: string; page: string; maker: string; date: string; licence: string; note: string };
// "left,top,width,height" as parts of the whole picture, and the whole picture's size: the part, and its own shape.
export function cropOf(crop: unknown, size: unknown): Crop | null {
  const n = str(crop).split(',').map((x) => (x.trim() ? Number(x) : NaN)), s = /^(\d+)x(\d+)$/.exec(str(size));
  if (n.length !== 4 || !s || !n.every((v) => v >= 0 && v <= 1)) return null;
  const [x, y, w, h] = n;
  if (!w || !h || x + w > 1.001 || y + h > 1.001) return null;
  return { x, y, w, h, ratio: (w * Number(s[1])) / (h * Number(s[2])) };
}
// `file`: the row the picture file is asked for by. Rows cut from one sheet (nine of the Gurus' paintings) name the same one,
// so a phone fetches the sheet once, not nine times.
export function toPictures(rows: unknown): Picture[] {
  const first = new Map<string, string>();
  const fileOf = (id: string, image: string) => { if (!image) return id; if (!first.has(image)) first.set(image, id); return first.get(image)!; };
  return clean(rows).map((o) => ({
    id: str(o.id), file: fileOf(str(o.id), str(o.image)), kind: str(o.kind), guru: str(o.guru), gurdwara: str(o.gurdwara), title: three(o, 'title'), crop: cropOf(o.crop, o.size),
    page: str(o.page), maker: str(o.maker), date: str(o.date), licence: str(o.licence), note: str(o.note),
  })).filter((p) => p.title.en && p.maker && p.licence); // no picture without who made it and its licence
}
export const pictureOfGuru = (list: Picture[], guruId: string): Picture | undefined => list.find((p) => p.guru === guruId);
export const pictureOfPlace = (list: Picture[], id: string): Picture | undefined => list.find((p) => p.gurdwara === id);
/** Where the server sends the picture from (backend/pictures.js). */
export const pictureSrc = (api: string, id: string, small = false): string => `${api}/api/pictures/${encodeURIComponent(id)}${small ? '?size=small' : ''}`;
/** The largest box of a shape (width / height) that fits inside another, whole. */
export const fitIn = (ratio: number, width: number, height: number) => (width / height > ratio ? { width: height * ratio, height } : { width, height: width / ratio });
/** Where the whole sheet lies behind a window of this size, so that only the part named by the crop is seen. */
export const sheetBehind = (c: Crop, width: number, height: number) => ({ width: width / c.w, height: height / c.h, left: -(c.x / c.w) * width, top: -(c.y / c.h) * height });
/** One frame for all ten Gurus: its shape, and its width in the list (phone, wide window) and on his own page. */
export const GURU_FRAME = { ratio: 5 / 6, list: 76, listWide: 104, page: 240 };
/** Who made it, when and under which licence, as one line. */
export const pictureCredit = (p: Picture, tr: (en: string) => string = (en) => en): string => [p.maker, p.date, p.licence].filter(Boolean).map((x) => tr(x)).join(' · ');

// ---------- common questions ----------
export type Question = { id: string; topic: string; question: Three; answer: Three; sources: string[] };
export function toQuestions(rows: unknown): Question[] {
  return clean(rows).map((o) => ({ id: str(o.id), topic: str(o.topic), question: three(o, 'question'), answer: three(o, 'answer'), sources: sourcesList(o.sources) }))
    .filter((q) => q.question.en && q.answer.en);
}
export function filterQuestions(list: Question[], q: string): Question[] {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  return list.filter((x) => { const hay = [...Object.values(x.question), ...Object.values(x.answer), x.topic].join(' ').toLowerCase(); return words.every((w) => hay.includes(w)); });
}
/** The questions under their topics, topics in the order they first come. */
export function byTopic(list: Question[]): { topic: string; items: Question[] }[] {
  return [...new Set(list.map((q) => q.topic))].map((topic) => ({ topic, items: list.filter((q) => q.topic === topic) }));
}

// ---------- the journeys of Guru Nanak Dev Ji ----------
export type Stop = { id: string; n: number; part: string; place: Three; lat: number | null; lon: number | null; story: Three; sources: string[] };
const coord = (v: unknown, max: number) => { const n = Number(str(v)); return str(v) && Number.isFinite(n) && Math.abs(n) <= max ? n : null; };
export function toStops(rows: unknown): Stop[] {
  return clean(rows).map((o) => ({ id: str(o.id), part: str(o.part), place: three(o, 'place'), lat: coord(o.lat, 90), lon: coord(o.lon, 180), story: three(o, 'story'), sources: sourcesList(o.sources) }))
    .filter((s) => s.place.en && s.story.en).map((s, i) => ({ ...s, n: i + 1 }));
}
export const PART_TITLE: Record<string, string> = {
  Start: 'The beginning', East: 'To the east', South: 'To the south', North: 'To the north', West: 'To the west', Home: 'Home again',
};
export function byPart(list: Stop[]): { part: string; title: string; stops: Stop[] }[] {
  return [...new Set(list.map((s) => s.part))].map((part) => ({ part, title: PART_TITLE[part] ?? part, stops: list.filter((s) => s.part === part) }));
}
