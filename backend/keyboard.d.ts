// Types for backend/keyboard.js, which the app imports too (src/keyboard) so the phone and the dashboard type alike.
export type Lang = 'en' | 'hi' | 'pa';
export type Page = 'base' | 'shift' | 'symbols';
export type Mode = 'device' | 'app';
export type Prefs = { lang: Lang; phonetic: boolean };
export type EditState = { text: string; start: number; end: number; roman: string };
export type BoxKind = 'text' | 'latin' | 'number';

export const LANGS: Lang[];
export const LANG_LABEL: Record<Lang, string>;
export const LANG_NAME: Record<Lang, string>;
export const PAGES: Page[];
export const MODES: Mode[];
export const LAYOUTS: Record<Lang, Record<Page, string[][]>>;

export function keysFor(lang: Lang, page: Page, phonetic: boolean): string[][];
export function keyFace(key: string): string;
export function isMark(key: string): boolean;
export function nextLang(lang: Lang): Lang;
export function transliterate(roman: string, lang: Lang): string;
export function isPhoneticKey(key: string): boolean;

export function state(text: string | null | undefined, start?: number, end?: number, roman?: string): EditState;
export function insert(st: EditState, s: string, maxLength?: number): EditState;
export function backspace(st: EditState, lang: Lang): EditState;
export function typeKey(st: EditState, key: string, opts: { lang: Lang; phonetic: boolean; maxLength?: number }): EditState;

export function cleanPrefs(raw: unknown): Prefs;
export function cleanMode(v: unknown): Mode;
export function startFor(prefs: unknown, kind: BoxKind): { lang: Lang; page: Page; phonetic: boolean };
export function scriptOf(text: unknown): '' | 'hi' | 'pa';
