// "How this works" (feat_howto): the slides of each page, written in src/howto/pages/. This file is the shape they are written in.
// No app imports, so Node can test them (src/howto/howto.test.mjs). A slide shows one thing a person can press or do on the page:
//   s('Listen live', { k: 'button', icon: 'play' }, w('Press here to …', 'ਇੱਥੇ ਦਬਾਓ …', 'यहाँ दबाएँ …'))
// The title is the word that stands on the button in the app, as the code has it: the app's own tables say it in Punjabi and
// Hindi, so the slide and the button always read the same. A title those tables do not have is given in three languages, w(…).
// The pictures are drawn by src/howto/Picture.tsx in the app's own colours: no picture file, a few bytes each.
export type Words = { en: string; pa: string; hi: string };
export type Say = string | Words;
export const w = (en: string, pa: string, hi: string): Words => ({ en, pa, hi });

/** What happens after the press, in a small line under the drawing. */
type Then = { then?: Words; icon2?: string };
export type Pic =
  | ({ k: 'button'; icon?: string; label?: Say; tone?: 'accent' | 'primary' | 'ghost' } & Then) // a button with words; `label` when it is not the title
  | ({ k: 'icon'; icon: string; after?: string; bar?: Say } & Then) // a button of one icon; `after`: the icon it turns into; `bar`: it stands in the top bar beside this page name
  | ({ k: 'tiles'; items: [icon: string, label: Say][]; pick?: number } & Then) // up to 6 tiles
  | ({ k: 'rows'; items: Say[]; pick?: number; right?: 'play' | 'chevron-forward' | 'chevron-down' | 'heart-outline' | 'download' | 'none'; icon?: string; detail?: Say; numbers?: true } & Then) // up to 4 rows of a list
  | ({ k: 'pills'; items: Say[]; pick?: number } & Then) // chips: the choice moves from the first to `pick`
  | ({ k: 'switch'; label?: Say; off?: true } & Then) // turns on (off: turns off)
  | ({ k: 'search'; hint?: Say; typed: string; found: Say[] } & Then) // words are typed and rows are found
  | ({ k: 'dropdown'; label?: Say; items: Say[]; pick?: number } & Then) // a box that opens its list
  | ({ k: 'slider'; icon?: string; label?: Say; from?: number; to?: number } & Then) // 0 to 1
  | ({ k: 'stepper'; label?: Say; from: string; to: string } & Then) // minus, a value, plus
  | ({ k: 'player'; title: Say; press?: 'play' | 'back' | 'next' | 'repeat' | 'bar' | 'speed' | 'sleep' | 'close' } & Then) // the sound player and the control that is pressed
  | ({ k: 'count'; from: number; to: number; of?: number } & Then) // the simran circle
  | ({ k: 'reading'; does: 'bigger' | 'follow' | 'scroll' | 'meaning' | 'join' | 'jump' | 'mark' | 'colour'; by?: string } & Then) // lines of a text, drawn as plain bars: never Gurbani; `by`: the icon of the button that does it
  | ({ k: 'page'; icon: string; lines?: Say[] } & Then) // what the page is for: its icon, and up to 3 things it holds
  | ({ k: 'month'; day: number } & Then) // the calendar
  | ({ k: 'map'; label?: Say } & Then)
  | ({ k: 'keys'; press: number[] } & Then) // harmonium keys, 0 is the first white key; they light one after another
  | ({ k: 'letters'; items: string[]; pick?: number } & Then) // big letters
  | ({ k: 'talk'; ask: Words; answer: Words } & Then) // a question and its answer
  | ({ k: 'bars'; label?: Say } & Then) // moving sound bars
  | ({ k: 'form'; fields: Say[]; send?: Say } & Then) // boxes to fill in and a button
  | ({ k: 'tree' } & Then)
  | ({ k: 'record'; label?: Say } & Then); // a microphone that listens

/** Where on the page it stands: a small mark on a small page beside the drawing. */
export type Where = 'bar' | 'top' | 'middle' | 'end' | 'foot';
/** `on`: the switches (without feat_) that must be on for this thing to be on the page; `off`: must be off; `only`: just the
 *  phone app or just the website. */
export type When = { at?: Where; on?: string[]; off?: string[]; only?: 'phone' | 'web' };
export type Slide = { title: Say; pic: Pic; text: Words } & When;
export const s = (title: Say, pic: Pic, text: Words, when: When = {}): Slide => ({ title, pic, text, ...when });

/** `at`: the pages it belongs to, by their file in app/ without (tabs) and /index: 'radio', 'bani/[id]', 'learn', 'home'. With
 *  ?name=value it is only for that one ('settings?page=reading'). The first is its name. `about`: what the page is for, slide 1. */
export type Guide = { at: string[]; name: Say; icon: string; about: Words; holds?: Say[]; slides: Slide[] };
export const guide = (at: string | string[], name: Say, icon: string, about: Words, slides: Slide[], holds?: Say[]): Guide =>
  ({ at: Array.isArray(at) ? at : [at], name, icon, about, slides, ...(holds ? { holds } : {}) });
