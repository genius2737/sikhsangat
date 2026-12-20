// deadOnWeb (src/links/plan.ts) for this platform: true for a link the website would end on its "cannot be shown here"
// card, so the caller leaves it out (owner, 20 Dec 2026). Always false in the phone app.
// A page the app keeps its own saved copy of is not dead: the work that saves such pages (SikhNet news, Gurmat Veechar,
// Guru Granth Darpan, sikh-history.com) registers its check once with setSavedCopyCheck, and every list that leaves dead
// rows out keeps those rows (their tap must then open the saved copy).
import { Platform } from 'react-native';
import { deadOnWeb } from './plan';

let savedCopy: (url: string) => boolean = () => false;
export function setSavedCopyCheck(check: (url: string) => boolean) { savedCopy = check; }

// Whether the app keeps its own saved copy of this page.
export const hasSavedCopy = (url: string | undefined | null) => { try { return !!url && savedCopy(url); } catch { return false; } };

export const isDeadHere = (url: string | undefined | null) => {
  if (!url || !deadOnWeb(Platform.OS, url)) return false;
  try { return !savedCopy(url); } catch { return true; }
};
