// Radio (feat_radio): a list of plain station names that send the person to the station's own home.
// SikhNet and live Gurdwara rows open the SikhNet radio website in the phone's browser. The Amritvela
// row opens the Amritvela screen in this app (/amritvela), where the trust's YouTube channel plays in
// YouTube's official player: the screen passes in the ready-made group and screen address exported
// from src/amritvela/logic.ts, so they are never retyped here.
// Radio itself uses no stream address. Nothing is scraped, embedded, proxied, downloaded or stored here,
// and no text, logo or photo is copied: the names below are plain station names, the other words are our own.
// Plain TypeScript with no React Native imports, so `npm run test:radio` can load it in Node.

import type { RadioLinkRow } from '../amritvela/logic';

// What the screen hands in from src/amritvela/logic.ts (RADIO_GROUP and SCREEN_HREF).
export type AmritvelaParts = {
  group: { title: string; rows: RadioLinkRow[] };
  href: string;
};

// The one web address this feature opens. It is SikhNet's own radio page, not a stream.
export const SIKHNET_RADIO_URL = 'https://play.sikhnet.com/radio';

export type RadioTarget = 'sikhnet' | 'amritvela';
export type RadioRow = { id: string; label: string; detail: string; note: string; target: RadioTarget; accessibilityLabel: string };
export type RadioGroup = { id: string; title: string; rows: RadioRow[] };

// All words are our own, apart from the station names.
export const TEXT = {
  title: 'Radio',
  intro: 'Gurbani kirtan, katha and live Gurdwara channels. Tap a station to listen where it is shared.',
  sikhnetNote: 'Plays on the SikhNet website.',
  sikhnetDetail: 'Opens SikhNet radio',
  continue: 'Continue',
  cancel: 'Not now',
  credit: 'Radio is provided by SikhNet and Amritvela Trust. We are not affiliated with them.',
  failedSikhnet: 'The browser could not be opened on this device. You can visit play.sikhnet.com/radio yourself.',
  off: 'Radio is not switched on in this version of the app.',
} as const;

export const SIKHNET_CHANNELS = [
  'All Gurbani Styles',
  'Western - Non Traditional',
  'Classical Raag',
  'Simran',
  'Sri Akhand Paath Sahib',
  'Siri Guru Granth Sahib in English',
  'The Classics',
  'Gurbani Katha - Punjabi',
  'Gurbani Katha - English',
  'Stories',
] as const;

export const GURDWARA_CHANNELS = [
  'Sri Harimandir Sahib',
  'Gurdwara Dukh Niwaran Sahib (Ludhiana)',
  'Takhat Sachkhand Sri Hazur Sahib',
  'Gurudwara Gupatsar Sahib',
  'Gurdwara Bangla Sahib',
  'Gurdwara Sis Ganj Sahib',
  'Dasmesh Darbar',
  'Dukh Nivaran Sahib (Surrey)',
  'Fremont',
  'Dashmesh Culture Center',
  'Guru Nanak Sikh Gurdwara',
  'Gurdwara San Jose',
  'Western Singh Sabha',
  'Sukh Sagar',
  'Hacienda De Guru Ram Das',
  'Singh Sabha Washington',
  'Singh Sabha Surrey',
  'Siri Guru Singh Sabha',
  'Ontario Khalsa Darbar',
  'Nanak Naam Jahaj',
  'El Sobrante',
  'Stockton Sikh Temple',
  'Sri Guru Singh Sabha Malton',
  'Guru Nanak Dwara',
  'Gurdwara Sahib West Sacramento',
  'Gurdwara Sahib Glenwood',
  'Sikh Community Gurdwara',
  'Gurdwara Singh Sabha',
  'Khalsa Care Foundation',
  'Sikh Temple Riverside',
  'Sikh DharamSal of San Antonio',
] as const;

// "Gurdwara Bangla Sahib" -> "gurdwara-bangla-sahib", for React keys.
export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const sikhnetRow = (prefix: string, label: string): RadioRow => ({
  id: `${prefix}-${slug(label)}`,
  label,
  detail: TEXT.sikhnetDetail,
  note: TEXT.sikhnetNote,
  target: 'sikhnet',
  accessibilityLabel: `${label}. ${TEXT.sikhnetNote}`,
});

export const SIKHNET_GROUPS: RadioGroup[] = [
  { id: 'sikhnet', title: 'SikhNet channels', rows: SIKHNET_CHANNELS.map((n) => sikhnetRow('sikhnet', n)) },
  { id: 'gurdwara', title: 'Live Gurdwara channels', rows: GURDWARA_CHANNELS.map((n) => sikhnetRow('gurdwara', n)) },
];

// The third group, built from the Amritvela ready-made group.
export const amritvelaGroup = (a: AmritvelaParts): RadioGroup => ({
  id: 'amritvela',
  title: a.group.title,
  rows: a.group.rows.map((r) => ({ ...r, target: 'amritvela' as const })),
});

// The groups to show, in order. The Amritvela group also follows its own switch, feat_amritvela.
export function visibleGroups(a: AmritvelaParts, amritvelaOn: boolean): RadioGroup[] {
  return amritvelaOn ? [...SIKHNET_GROUPS, amritvelaGroup(a)] : SIKHNET_GROUPS;
}

// Where a tap goes. The Amritvela row goes straight to the in-app Amritvela screen (no note: the
// person stays in this app). Other rows first show their note, then open the SikhNet website.
export function rowAction(row: RadioRow, a: AmritvelaParts): { screen: string } | { note: string } {
  return row.target === 'amritvela' ? { screen: a.href } : { note: row.note };
}

export const failedText = (_target: RadioTarget) => TEXT.failedSikhnet;

// Opens a SikhNet or Gurdwara row. `open` is Linking.openURL in the app and a fake in the tests.
// Returns the link that opened, or null if none did (the screen then shows failedText). The
// Amritvela row is never opened as a link: it goes to the Amritvela screen (rowAction).
export async function openRow(row: RadioRow, open: (url: string) => Promise<unknown>): Promise<string | null> {
  if (row.target === 'amritvela') return null;
  try {
    await open(SIKHNET_RADIO_URL);
    return SIKHNET_RADIO_URL;
  } catch {
    return null;
  }
}
