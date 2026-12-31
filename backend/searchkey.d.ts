// Types for backend/searchkey.js, which the app imports too (src/search).
export type Key = { key: string; tokens: string[]; skels: string[]; skel: string };
export function devanagariToGurmukhi(s: string): string;
export function gurmukhiToRoman(s: string): string;
export function fold(s: string): string;
export function phonetic(s: string): string;
export function skeleton(s: string): string;
export function hasGurmukhiText(s: string): boolean;
export function hasDevanagari(s: string): boolean;
export function keyOf(s: string): Key;
export function distance(a: string, b: string, max?: number): number;
export function matchScore(q: Key, f: Key): number;
export function soundScore(query: string | Key, text: string | null | undefined): number;
/** near: no row holds the words typed; these are only spelled like them. */
export function findRows<T>(rows: T[], query: string, textOf: (row: T) => string, writtenOf?: (row: T) => string): { rows: T[]; near: boolean };
export function filterRows<T>(rows: T[], query: string, textOf: (row: T) => string, writtenOf?: (row: T) => string): T[];
/** Text in Punjabi or Hindi, searched only as it is written: each word typed begins a word there. */
export function asWritten(query: string, text: string | null | undefined): boolean;
export function closestFirst<T>(rows: T[], query: string, textOf: (row: T) => string): T[];
