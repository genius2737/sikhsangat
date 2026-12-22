// Types for backend/titles.js, which the app imports too (src/titles).
export type TitleKind = 'track' | 'album' | 'folder' | 'ragi' | 'raag' | 'category';
export type TitleLang = 'en' | 'pa' | 'hi';
export type TitleEntry = { en?: string; pa?: string; hi?: string };
export type TitleMap = { format: string; entries: Record<string, TitleEntry> };
export type TitleState = 'owner' | 'machine' | 'english';

export const KINDS: TitleKind[];
export const SHOWN_KINDS: TitleKind[];
export const LANGS: TitleLang[];
export const LIMIT: { title: number; id: number; entries: number };
export function entryKey(kind: TitleKind, id: string): string;
export function parseKey(key: string): { kind: string; id: string } | null;
export function cleanMap(raw: unknown, opts?: { strict?: boolean }): TitleMap;
export function setTitle(map: TitleMap, change: { kind: string; id: string; en?: string | null; pa?: string | null; hi?: string | null }): TitleMap;
export function ownerChange(map: TitleMap, change: { kind: string; id: string; en?: string | null; pa?: string | null; hi?: string | null }): TitleMap;
export function suggest(roman: string, lang: TitleLang): string;
export function pick(entry: TitleEntry | undefined, english: string, lang: TitleLang): { text: string; state: TitleState };
export function spellings(entry: TitleEntry | undefined, english: string): string[];
export function matches(query: string, entry: TitleEntry | undefined, english: string): boolean;
export function publicMap(map: TitleMap, opts?: { machine?: boolean }): TitleMap & { machine?: true };
export function showsMachine(raw: unknown): boolean;
