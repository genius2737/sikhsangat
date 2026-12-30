// Types for backend/points.js, which the app imports too (src/points) so guest points on the phone follow the same rules.
export type PointsConfig = {
  x: number; y: number; z: number; defaultWeight: number; weights: Record<string, number>; minSeconds: Record<string, number>;
  minSecondsPerWeight: number; minMalaSeconds: number;
  amritvela: { on: boolean; startMinute: number; endMinute: number; mode: 'multiplier' | 'flat'; multiplier: number; flat: number };
  caps: { paathPerBani: number; malasPerDay: number };
  streak: { bonusCapDays: number; graceDay: boolean };
};
export type PointsEvent = { id: string; type: 'paath' | 'mala'; baniId?: number; ts: number; durationSec: number; tz: string; tzOffsetMin: number };
export type Ledger = { ts: number; day: string; kind: 'paath' | 'mala' | 'streak'; points: number; amritvela?: boolean; bonus?: number };
export type Streak = { current: number; longest: number; activeDays: number; lastDay: string | null };
export type Result = { ledger: Ledger[]; total: number; today: number; streak: Streak; day: string; done: Record<string, { paath: number; mala: number }> };
export type Breakdown = { paath: number; mala: number; streak: number; amritvela: number; total: number };
export type Overview = { day: string; streak: Streak; today: { points: number; paath: number; mala: number }; breakdown: { week: Breakdown; month: Breakdown; all: Breakdown }; days: string[] };
export function breakdown(ledger: Ledger[], from?: number): Breakdown;
export function overview(result: Result): Overview;
export function onDay(o: Overview, day: string): Overview;
export const DEFAULT_CONFIG: PointsConfig;
export function cleanConfig(input: unknown): PointsConfig;
export function cleanEvent(raw: unknown, cfg: PointsConfig, now?: number): PointsEvent | { id?: string; reject: string };
export function compute(events: PointsEvent[], cfg: PointsConfig, opts?: { now?: number; tz?: string; tzOffsetMin?: number }): Result;
export function pointsBetween(ledger: Ledger[], from: number, to: number): number;
export function weekStart(now: number): number;
export function monthStart(now: number): number;
