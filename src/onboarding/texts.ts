// The built-in words (backend/onboarding-texts.json is the one source; the dashboard edits a copy per language).
import data from '../../backend/onboarding-texts.json';
import type { AllTexts } from './logic.ts';

export const BUILT_IN = data.texts as unknown as AllTexts;
export const TEXT_KEYS: string[] = data.keys.map((k) => k.key);
