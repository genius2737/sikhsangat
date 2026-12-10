// The bridge to the permission explainer (feat_onboarding). Code that asks the phone for a permission calls
// explainFirst() just before; while the switch is off nothing is registered, so it answers yes at once and nothing changes.
// src/onboarding/store.tsx registers the sheet.
import type { Permission } from './logic.ts';

type Host = (p: Permission) => Promise<boolean>;
let host: Host | null = null;
export const setExplainHost = (h: Host | null) => { host = h; };
// true: go on to the phone's own prompt. false: the person chose Not now, so do not ask.
export const explainFirst = (p: Permission): Promise<boolean> => (host ? host(p) : Promise.resolve(true));
