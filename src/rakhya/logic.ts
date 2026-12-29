// Rakhiya de Shabad (feat_rakhya; owner, 29 Dec 2026): the shabads and saloks of Sri Guru Granth Sahib that ask for Waheguru's protection,
// as one page of their own with their recordings. Only BaniDB's numbers are kept here: every word of Gurbani and every meaning
// is fetched from BaniDB. The set and its order were compared on 29 Dec 2026 in two published gutkas of Rakhiya de Shabad
// (dekho-ji.com gives all six; gurbanischool.com the last four); docs/RAKHYA.md. A granthi has not checked the list.
// The recordings are the dashboard list "Rakhiya de Shabad: recordings" (rakhya_links, backend/officiallinks.js), by BaniDB's shabad number.
export const ALL = 'All together';
export type RakhyaShabad = { id: number; ang: number; longer: boolean };
// longer: read first in the longer set, left out of the shorter one.
export const SHABADS: RakhyaShabad[] = [
  { id: 4951, ang: 1358, longer: true },
  { id: 4920, ang: 1355, longer: true },
  { id: 2367, ang: 626, longer: false },
  { id: 3085, ang: 819, longer: false },
  { id: 820, ang: 256, longer: false },
  { id: 1958, ang: 519, longer: false },
];
export const TITLE = 'Rakhiya de Shabad';
export const HOME_TITLE = 'Sankat Mochan Shabad';
export const HOME_DETAIL = 'Shabads for every need, with vidhi and audio';
export const ONE = 'One shabad'; // the other section of the recordings list
export const TEXT = {
  detail: 'Shabads for protection, with audio',
  intro: 'Shabads that ask Waheguru for protection. Read them at any time; many people read them at night with Kirtan Sohila.',
  all: 'Listen to all together',
  read: 'Read and listen',
  longer: 'Read first in the longer set',
  failed: 'Could not load this Shabad. Check your connection and try again.',
  open: 'Open in the Shabad reader',
  off: 'Sankat Mochan Shabad is not switched on in this version of the app.',
  home: 'Gurbani that people turn to in a need. Choose the need, read the shabad with its meaning, and do its paath along with the audio.',
  how: 'How to do the paath',
  how1: 'Bathe or wash, cover your head, and sit in a clean and quiet place. Amritvela is best.',
  how2: 'Say Ardas first, read slowly with your mind in the words, and do not talk in between.',
  how3: 'Read at the same time and place each day. Earn honestly, share, and wish no one harm.',
  how4: 'Say Ardas again at the end, and accept what Waheguru gives.',
  note: 'The need and the count written with each shabad are a tradition from old gutkas, not a promise. Gurbani is a prayer to Waheguru. In illness keep your doctor and medicine, and in a court case keep your lawyer.',
  needs: 'Choose by need',
  sets: 'Collections',
  mine: 'My paath',
  saved: 'Saved',
  search: 'Search a need, a line or an Ang',
  found: '{n} found',
  nothing: 'Nothing found. Try another word, or an Ang number.',
  count: '{n} shabads',
  done: 'Done today',
  left: 'Still to do',
  timesN: '{n} times',
  timeOne: '1 time',
  dayOf: 'Day {d} of {total}',
  day: 'Day {d}',
  doneToday: 'Today is complete',
  play: 'Repeat {n} times',
  stop: 'Stop',
  one: 'I read it once',
  undo: 'Undo',
  times: 'How many times',
  own: 'Its vidhi: {n}',
  other: 'Or your number',
  hear: 'Repeat with',
  paath: 'Paath',
  kirtan: 'Kirtan',
  speed: 'Speed',
  howLong: 'Time to hear it {n} times, at each speed',
  min: '{m} min',
  minSec: '{m}:{s} min',
  hourMin: '{h} h {m} min',
  recordings: 'Kirtan of this shabad',
  noSound: 'No recording can play here just now. You can still read and count.',
  vidhi: 'Vidhi, as the old gutka gives it',
  practice: 'Do the paath',
  remind: 'Remind me',
  remindOn: 'Every day at {time}',
  remindDay: 'Every {day} at {time}',
  remindWeb: 'Reminders work in the phone app.',
  remindBody: 'Time for your paath: {need}',
  remindNo: 'The phone does not allow notifications for this app. Allow them in the phone settings, then turn this on again.',
  text: 'Shabad and meaning',
  whole: 'Read all 34 together',
  sakhi: 'Sakhi: Bibi Rajni and Dukh Bhanjani Beri',
  save: 'Save',
  isSaved: 'Saved',
  words: 'Words used here',
} as const;
export const WORDS: [string, string][] = [
  ['Mahatam', 'What a shabad is read for.'],
  ['Vidhi', 'The way of reading: how many times, for how many days, and when.'],
  ['Amritvela', 'The last hours of the night, before dawn.'],
  ['Mala', '108 times.'],
  ['Ang', 'A page of Sri Guru Granth Sahib Ji.'],
  ['Pauri', 'A stanza, as in Japji Sahib.'],
  ['Ardas', 'The standing prayer before and after.'],
];

// Kirtan the owner took off its shabad (29 Dec 2026, by ear): "Ja Tu Mere Val Hai", and both of "Sunahu Binanti Thakur Mere". Only the paath stays.
export const LEFT_OUT = new Set(['rakhya-ja-tu-mere-wal-hai-ta-kiya-mauchhanda', 'rakhya-sunahu-binantee-thaakur-mere', 'rakhya-suno-benantee-takur-mere']);
