// Types for backend/progress.js, which the app imports too (src/accounts) so the phone and the server merge alike.
export type Section = 'harmonium' | 'harmonium_misses' | 'learn' | 'learn_course' | 'learn_adapt' | 'learn_coach' | 'gurmukhi' | 'affirm_lists' | 'saved' | 'simran';
export type Progress = Partial<Record<Section, Record<string, unknown>>>;
export type Summary = { harmoniumLessons: number; harmoniumSteps: number; punjabiLevel: number; punjabiSteps: number; items: number };
export const SECTIONS: Record<Section, string>;
export const MAX_BYTES: number;
export const SECTION_MAX_BYTES: { saved: number; simran: number };
export function clean(progress: unknown): Progress;
export function merge(remote: unknown, local: unknown, base: unknown): Progress;
export function summary(progress: unknown): Summary;
export function simranTotals(section: unknown): Record<string, number>;
