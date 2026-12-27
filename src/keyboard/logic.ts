// In-app keyboard (feat_keyboard, off by default): pure helpers. No React Native imports, so
// `npm run test:keyboard` runs them directly. The layouts, Phonetic typing and the edits themselves live in
// backend/keyboard.js, the one copy the phone and the admin dashboard share.
export {
  LANGS, LANG_LABEL, LANG_NAME, PAGES, LAYOUTS, keysFor, keyFace, isMark, nextLang, transliterate, isPhoneticKey,
  state, insert, backspace, typeKey, cleanPrefs, cleanMode, startFor, scriptOf, SWITCHER, SWITCH_LABEL, LETTER_ROWS, toGurmukhi, asciiDigits,
} from '../../backend/keyboard.js';
export type { BoxKind, EditState, Lang, Mode, Page, Prefs } from '../../backend/keyboard.js';
import type { BoxKind, Lang } from '../../backend/keyboard.js';
import { toGurmukhi } from '../../backend/keyboard.js';

// A search typed in Hindi against data that holds Gurmukhi (feat_keypads): the words as typed first, so Hindi data is
// still found, then their Gurmukhi spelling.
export function searchAny<T>(three: boolean, query: string, find: (q: string) => T[]): T[] {
  const found = find(query);
  const pa = three ? toGurmukhi(query) : query;
  return found.length || pa === query ? found : find(pa);
}

// The height of a one-line box on Android. The phone's own padding (about 10 above and below) left less room than Android 16
// gives a line of text; the box then counted as one that scrolls inside, and a thumb that started on it could not move the
// page (seen on an emulator, 27 December 2026). So the room above and below is height, not padding: it looks the same.
type BoxStyle = { height?: unknown; minHeight?: unknown; lineHeight?: unknown; fontSize?: unknown; padding?: unknown; paddingVertical?: unknown; paddingTop?: unknown; paddingBottom?: unknown };
export function oneLineRoom(flat: BoxStyle, least: number): { minHeight?: number; paddingTop: 0; paddingBottom: 0; paddingVertical: 0 } {
  const n = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
  const both = n(flat.paddingVertical) ?? n(flat.padding) ?? 0;
  const line = n(flat.lineHeight) ?? Math.ceil((n(flat.fontSize) ?? 16) * 1.4);
  const room = { paddingTop: 0, paddingBottom: 0, paddingVertical: 0 } as const;
  if (flat.height != null) return room;
  return { ...room, minHeight: Math.max(n(flat.minHeight) ?? least, line + (n(flat.paddingTop) ?? both) + (n(flat.paddingBottom) ?? both)) };
}

// What a box is for, from its own props: numbers open on the symbols page; email, web address, user name and password
// boxes open on English (the language chosen for everything else is not changed).
export function boxKind(p: { keyboardType?: string; inputMode?: string; secureTextEntry?: boolean; autoComplete?: string; textContentType?: string; autoCapitalize?: string }): BoxKind {
  const kb = p.keyboardType || '';
  const mode = p.inputMode || '';
  if (/^(numeric|number-pad|decimal-pad|phone-pad|numbers-and-punctuation)$/.test(kb) || /^(numeric|decimal|tel)$/.test(mode)) return 'number';
  if (p.secureTextEntry || p.autoCapitalize === 'characters') return 'latin'; // capitals only: a code (TV code)
  if (/^(email-address|url|ascii-capable|visible-password)$/.test(kb) || /^(email|url)$/.test(mode)) return 'latin';
  if (/^(email|username|password|new-password|current-password|url)$/.test(p.autoComplete || '')) return 'latin';
  if (/^(emailAddress|username|password|newPassword|URL)$/.test(p.textContentType || '')) return 'latin';
  return 'text';
}

// The preview line in the panel: a password shows dots, anything long shows its end (where the cursor usually is).
export function previewOf(text: string, secure: boolean, max = 60): string {
  const s = String(text ?? '');
  if (secure) return '•'.repeat(Math.min([...s].length, max));
  const one = s.replace(/\s*\n\s*/g, ' ⏎ ');
  const cps = [...one];
  return cps.length > max ? '…' + cps.slice(cps.length - max + 1).join('') : one;
}

// Under a box that takes any of the three languages (feat_keypads).
export const LANG_HINT = ['Type in ', 'ਪੰਜਾਬੀ', ', English or ', 'हिन्दी'] as const;
// The same line in Punjabi and Hindi, with what follows the last name: new drafts (24 Dec 2026), not read by a native speaker.
export const LANG_HINT_IN: Record<Lang, readonly [string, string, string, string, string]> = {
  en: [...LANG_HINT, ''],
  pa: ['', LANG_HINT[1], ', ਅੰਗਰੇਜ਼ੀ ਜਾਂ ', LANG_HINT[3], ' ਵਿੱਚ ਲਿਖੋ'],
  hi: ['', LANG_HINT[1], ', अंग्रेज़ी या ', LANG_HINT[3], ' में लिखें'],
};

// The three languages by one plain English word, for src/chrome/pageStrings.ts.
export const LANG_WORD = { en: 'English', hi: 'Hindi', pa: 'Punjabi' } as const;

// Words on the panel. English here; the screen shows them in the app language (src/chrome/pageStrings.ts).
export const KB_TEXT = {
  hide: 'Hide keyboard',
  shift: 'Shift',
  backspace: 'Delete',
  space: 'Space',
  enter: 'Enter',
  newline: 'New line',
  symbols: 'Numbers and symbols',
  letters: 'Letters',
  phoneticOn: 'Phonetic typing is on: type in English letters',
  phoneticOff: 'Phonetic typing is off',
  globe: 'In-app keyboard: English, Hindi and Punjabi',
  globeClose: 'Close the in-app keyboard',
};
