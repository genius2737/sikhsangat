// Send feedback (feat_feedback, off by default): granthi ji and reviewers suggest changes from inside the app.
// Pure helpers with no app imports, so `npm run test:feedback` can run them directly. The backend checks everything
// again in backend/feedback.js (same categories, same limits).
//
// What is sent: the category, the message, an optional name or contact the person types, and three facts added by
// the app: the screen they came from, the app version and the phone's language (two letters, no country).
// Never sent: device identifiers, location, account details or anything else about the phone.
import { LINK } from './linkText.ts';

export const MAX_TEXT = 1000;
export const MAX_CONTACT = 120;

export const CATEGORY_LABELS = {
  gurbani: 'Gurbani or text mistake', audio: 'Kirtan or audio problem', translation: 'Translation or meaning', bug: 'App problem', idea: 'Idea',
};
export const CATEGORIES = (['gurbani', 'audio', 'translation', 'bug', 'idea'] as const).map((id) => ({ id, label: CATEGORY_LABELS[id] }));
export type CategoryId = (typeof CATEGORIES)[number]['id'];
export const isCategory = (v: unknown): v is CategoryId => CATEGORIES.some((c) => c.id === v);

// The screens with a Send feedback link. Only these names are sent; anything else becomes 'other'.
export const SCREENS: Record<string, string> = {
  home: 'Home', nitnem: 'Nitnem', bani: 'Bani reader', listen: 'Listen', simran: 'Simran', more: 'More',
  hukamnama: 'Hukamnama', sggs: 'Guru Granth Sahib', ang: 'Ang reader', sakhis: 'Sakhis', gurus: 'Gurus', other: 'Other',
};
export const screenName = (v: unknown): string => (typeof v === 'string' && Object.prototype.hasOwnProperty.call(SCREENS, v) ? v : 'other');

// "en-GB" -> "en". The language only: the country part is left out on purpose.
export function languageCode(locale: unknown): string {
  const m = typeof locale === 'string' ? /^([a-zA-Z]{2,3})(?:[-_]|$)/.exec(locale.trim()) : null;
  return m ? m[1].toLowerCase() : 'unknown';
}
// "1.0.0" style versions only; anything odd is sent as 'unknown'.
export const appVersion = (v: unknown): string => (typeof v === 'string' && /^[0-9A-Za-z.+-]{1,20}$/.test(v) ? v : 'unknown');

// Plain text only: tags and angle brackets are removed, so nothing is ever stored or shown as markup.
// Line breaks are kept in the message (multiline: true); every other control character becomes a space.
export function plainText(v: unknown, max: number, multiline = false): string {
  if (typeof v !== 'string') return '';
  let s = v.normalize('NFC').replace(/\r\n?/g, '\n').replace(/<\/?[a-zA-Z!][^<>]*>/g, ' ').replace(/[<>]/g, ' ')
    .replace(/[\u0000-\u0009\u000B-\u001F\u007F-\u009F\u200B-\u200F\u2028-\u202E\u2066-\u2069]/g, ' ');
  s = multiline ? s.replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n') : s.replace(/\s+/g, ' ');
  return s.trim().slice(0, max);
}

export type Draft = { category: string; text: string; contact: string };
export type Payload = { category: CategoryId; text: string; contact: string; screen: string; appVersion: string; language: string };

// What is wrong with a draft, for the screen to show next to the field, or null.
export function draftError(d: Draft): { field: 'category' | 'text' | 'contact'; msg: string } | null {
  if (!isCategory(d.category)) return { field: 'category', msg: 'Choose what your feedback is about.' };
  const text = plainText(d.text, MAX_TEXT + 1, true);
  if (!text) return { field: 'text', msg: 'Write a few words first.' };
  if (d.text.length > MAX_TEXT) return { field: 'text', msg: `At most ${MAX_TEXT} characters, please.` };
  if (d.contact.length > MAX_CONTACT) return { field: 'contact', msg: `At most ${MAX_CONTACT} characters, please.` };
  return null;
}

// The exact body sent to POST /api/feedback. Nothing else is added anywhere.
export function buildPayload(d: Draft, about: { screen: unknown; version: unknown; locale: unknown }): Payload {
  return {
    category: (isCategory(d.category) ? d.category : 'idea') as CategoryId,
    text: plainText(d.text, MAX_TEXT, true),
    contact: plainText(d.contact, MAX_CONTACT),
    screen: screenName(about.screen),
    appVersion: appVersion(about.version),
    language: languageCode(about.locale),
  };
}

export const TEXT = {
  title: 'Send feedback',
  intro: 'Spotted a mistake in Gurbani or a translation, a kirtan that does not play, or have an idea? Tell us here. Every message is read.',
  off: 'Send feedback is not available yet.',
  noServer: 'Send feedback needs the app to be connected to its server, which this build is not.',
  category: 'What is it about?',
  text: 'Your message',
  textHint: 'Please say which bani, Ang, shabad or line if it is about one.',
  contact: 'Your name or contact (optional)',
  contactHint: 'Only if you would like a reply. Leave it empty to stay anonymous.',
  send: 'Send feedback',
  sending: 'Sending…',
  thanks: 'Thank you. Your feedback has been sent, and it will be read with care.',
  again: 'Send another',
  failed: 'It could not be sent. Please check your connection and try again.',
  limited: 'You have sent a lot of feedback in a short time. Please try again a little later.',
  privacy: (screen: string, version: string, language: string) =>
    `What is sent: your choice above, your message and the name or contact you type (if any). The app adds only the screen you came from (${screen}), the app version (${version}) and your phone's language (${language}). No device identifiers, location or account details are sent, and your internet address is not stored with it.`,
  link: LINK.en,
} as const;
