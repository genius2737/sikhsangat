// Every picture shown in the app, with where it came from (job 121). The Credits page (app/credits.tsx) lists all of
// them. A picture is added here only when its licence is clear: Public Domain, CC0, CC BY or CC BY-SA from Wikimedia
// Commons, the owner's own photo, or artwork we commissioned. Anything doubtful is left out and listed in
// notes/121-design-polish.md for the owner.

export type ImageRecord = {
  id: string;
  title: string;
  author: string;
  licence: string;
  licenceUrl: string;
  source: string; // the page the picture came from
  checked: string; // date the licence was checked (YYYY-MM-DD)
  note: string; // what was changed, if anything
};

// Photographs of Darbar Sahib and other gurdwaras (shown on the Home hero when Design polish is on).
export const PHOTOS: ImageRecord[] = [
  {
    id: 'darbar-sahib-01',
    title: 'Golden Temple, Amritsar 01',
    author: 'Bernard Gagnon',
    licence: 'CC BY-SA 4.0',
    licenceUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    source: 'https://commons.wikimedia.org/wiki/File:Golden_Temple,_Amritsar_01.jpg',
    checked: '2026-12-14',
    note: 'Resized to 1280 px wide by Wikimedia Commons; shown cropped to a wide band. Shared under the same licence.',
  },
];

// The old paintings of the Gurus are not listed here: they come from the dashboard's Pictures list, each approved by the
// owner by eye, and the Credits page adds the approved ones from there (toPictures). Never edit a face, never put one
// behind text, a button, an advert or anything stepped on, never in the affirmation overlay.

// ---------- Credits page rows (job 122, feat_credits_page) ----------
// Everything the Credits page lists comes from here, so adding a row to a list adds a line on the page. A row with an
// empty field is never shown (cleanRows): no dummy lines.

export type SourceRow = { id: string; title: string; by: string; licence: string; link: string; checked?: string; note?: string };

// The drawing of the Khanda in Home and Guru pages (src/art/Symbols.tsx).
export const KHANDA_CREDIT = 'Khanda, public domain (CC0), freesvg.org/sikh-emblem, originally published to Wikimedia by Fred the Oyster, 2014.';

// Gurbani text. BaniDB asks for a credit; the owner has not yet confirmed BaniDB's terms for their logo, so only the
// credit line is shown and the logo waits.
export const BANIDB_CREDIT = 'Gurbani text and translations courtesy of BaniDB (banidb.com), shown as given.';

// Maps, and the names, addresses and places of the Gurdwara finder and My Gurdwaras. OpenStreetMap asks for this credit
// wherever its data is shown (openstreetmap.org/copyright).
export const OSM_CREDIT = 'Maps and Gurdwara details © OpenStreetMap contributors, under the Open Database Licence (openstreetmap.org/copyright).';

// The one place, with the Privacy policy, that says where the videos come from; the rows and players name only the channel.
export const VIDEO_CREDIT = 'Videos play from their YouTube channels, in YouTube’s own player inside the app. Each channel is named beside its video. We are not affiliated with YouTube or the channels.';

// Google's own map on the Gurdwara map screen (feat_gurdwara_google_map): Google's frame, with Google's own credit inside it.
export const GOOGLE_MAP_CREDIT = 'The Google map is Google’s own, shown in Google’s frame with Google’s credit. Nothing from it is copied or kept in the app.';

// Fonts bundled in assets/fonts, each under the SIL Open Font Licence 1.1. Fraunces, DM Sans and Noto Sans Gurmukhi
// are named in the design brief but are not in the app yet; they are added here when their files are.
export const FONTS: SourceRow[] = [
  { id: 'tiro-gurmukhi', title: 'Tiro Gurmukhi', by: 'Tiro Typeworks, Indigo Project', licence: 'SIL Open Font Licence 1.1', link: 'https://github.com/TiroTypeworks/Indigo', note: 'Headings and Gurbani text.' },
  { id: 'tiro-devanagari-hindi', title: 'Tiro Devanagari Hindi', by: 'Tiro Typeworks, Indigo Project', licence: 'SIL Open Font Licence 1.1', link: 'https://github.com/TiroTypeworks/Indigo', note: 'Hindi text.' },
  { id: 'mukta-mahee', title: 'Mukta Mahee', by: 'Ek Type', licence: 'SIL Open Font Licence 1.1', link: 'https://fonts.google.com/specimen/Mukta+Mahee', note: 'Buttons, labels and Punjabi and English body text.' },
  { id: 'mukta', title: 'Mukta', by: 'Ek Type', licence: 'SIL Open Font Licence 1.1', link: 'https://fonts.google.com/specimen/Mukta', note: 'Hindi body text.' },
];

// Whose meanings of Gurbani are shown (src/library/kirtanText.ts, src/pothi/logic.ts), all of them through BaniDB.
// Sankat Mochan Shabad: the two published books its list of shabads and their way of reading was read in, in our own words.
export const VIDHI_CREDIT = 'Sankat Mochan Shabad: the list and the vidhi were read in Sankat Mochan Shabad (Giani Narain Singh, Jeevan Publishers, Amritsar) and Gur Shabad Sidhi, Shardha Puran Granth (Sodhi Teja Singh, Bhai Chattar Singh Jiwan Singh, Amritsar), with one shabad from the gutka Shabad Sankat Mochan, scans by DiscoverSikhism on archive.org.';
export const MEANINGS_CREDIT = 'Meanings: Prof. Sahib Singh, Bhai Manmohan Singh, Dr. Sant Singh Khalsa and Faridkot Teeka, through BaniDB.';

// Everyone the app plays, links to or reads from, named once here and no more on the pages themselves (owner, 29 Dec 2026).
// Always there: the ones built into the app. The rest come from the lists the server sends, so a new source names itself.
export const ALWAYS_NAMED = ['SikhLive.com', 'SikhNet Play and SikhNet Radio (play.sikhnet.com)', 'Shiromani Gurdwara Parbandhak Committee (SGPC): Hukamnama and live kirtan', 'Amritvela Trust (YouTube, SoundCloud)', 'GurmatVeechar.com: Sehaj Paath, Giani Mehnga Singh',
  'Sikh-History.com: Sikh history', 'Meditative Mind (YouTube)', 'YouTube: Punjab De Hire, Jatha Har Sangat, Kanhaiya Ji, Sikh Parchar Worldwide, Sikh Farsi Adab, Giani Jass Singh, Sarbloh, Bhai Rajveer Singh Khalsa Ji'];
const NAMED_LISTS = ['radio', 'kirtan', 'bani_audio', 'vyakhya', 'harmonium_melodies'] as const;
const HAS = /sikhlive|sikhnet|amritvela|gurmatveechar\.com|\bsgpc\b/i; // said already in ALWAYS_NAMED
export function namedSources(content: Record<string, unknown>): string[] {
  const names = NAMED_LISTS.flatMap((k) => (Array.isArray(content[k]) ? (content[k] as { credit?: unknown; source?: unknown }[]) : []))
    .map((r) => String(r?.credit || r?.source || '').replace(/^Source:\s*/i, '').replace(/\.\s*$/, '').trim()).filter((s) => s && !HAS.test(s));
  return [...ALWAYS_NAMED, ...[...new Map(names.map((s) => [s.toLowerCase(), s])).values()].sort((a, b) => a.localeCompare(b))];
}

// Audio the app plays. Listed only when the owner holds a written Yes (writtenYes); a source without one is not shown.
export type AudioSource = SourceRow & { writtenYes: boolean };
export const AUDIO_SOURCES: AudioSource[] = [
  { id: 'sikhlive', title: 'SikhLive.com', by: 'SikhLive.com and the artists named under each track', licence: 'Streamed with permission from SikhLive.com; never copied into the app', link: 'https://www.sikhlive.com', writtenYes: true },
  { id: 'sgpc-hukamnama', title: 'SGPC, Sri Harmandir Sahib (Hukamnama audio)', by: 'SGPC', licence: 'Linked from SGPC; no written Yes on file', link: 'https://hs.sgpc.net/index.php', writtenYes: false },
];

// Keeps only rows that have every field filled; spaces count as empty.
export function cleanRows<T extends SourceRow>(rows: T[]): T[] {
  const full = (v: unknown) => typeof v === 'string' && v.trim().length > 0;
  return rows.filter((r) => full(r.id) && full(r.title) && full(r.by) && full(r.licence) && full(r.link));
}
export const audioShown = () => cleanRows(AUDIO_SOURCES.filter((a) => a.writtenYes));
export const fontsShown = () => cleanRows(FONTS);
export const photosShown = (): ImageRecord[] => PHOTOS.filter((r) => [r.title, r.author, r.licence, r.source, r.checked].every((v) => typeof v === 'string' && v.trim()));
