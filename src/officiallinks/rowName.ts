// The name of a row that is no one's name but plain words ("Live Recordings", "Kirtan artists: A"), said in the app language; and
// a bani's recording by the bani's own name ("Jap Ji Sahib"). The words are in src/chrome/pageStrings.ts. A ragi, a jatha, an album,
// a video and the first line of a Shabad stay as their source writes them: a line of Gurbani is never spelled here.
// Plain TypeScript with no imports, so Node tests can load it.
type Say = (en: string, vars?: Record<string, string>) => string;

const PLAIN = new Set([
  // Katha, Dhadi, Speeches, Videos
  'Katha', 'English Katha', 'Podcasts', 'Audio Books', 'Single Tracks', 'Remix Albums', 'SikhLive Katha (all artists)', 'Manji Sahib Kathavachaks', 'SikhLive Dhadi Vaaran',
  'Speech at the Dharam Yudh Morcha, September 1982', 'Dharam Yudh Morcha', 'Historic Moments: Rare Speeches', 'A Walk Through Harmandir Sahib', 'Harmandir Sahib in Timelapse', 'Revealed: The Golden Temple',
  // Kirtan: SikhNet Play's folders (also the tiles of its own page) and SikhLive.com's
  'Your 2025 Replay', 'Gurbani Jukebox', 'Live Recordings', 'Surprise Me - Gurbani Keertan Collection', 'Harmandir Sahib', 'Shabad Gurbani Keertan Studio Recordings', 'Top Gurbani Charts',
  'Khalsa Sajna Diwas (Vaisakhi)', '400 Prakash Purab - Guru Teg Bahadur Ji', 'O Guru, Save us!', 'Simran', 'Sadhana Chants', 'Morning / Wakeup', 'Sleep', 'Classical / Raag', 'Western / Non-Traditional',
  'Yesteryear Classics', 'Mainstream', 'In honor of', 'Energetic/Up Beat', 'Devotional', 'Relaxation', 'Instrumental', 'SikhNet Artists Directory', 'SikhLive Kirtan (all artists)', 'Single Tracks & All Albums',
  'Harmandir Sahib Hukamnama', 'Hukamnama English Translations', 'Hazoori Ragis',
  // The Kirtan library's own links
  'Dhur ki Bani in Raag Keertan', 'SikhNet Play: ragis and jathas', 'SGPC Kirtan portal', 'SGPC kirtan recordings by ragi', 'SGPC kirtan recordings by date', 'SGPC Puratan Kirtan',
  // Paath
  'Artist Nitnem', 'Sampuran Rehiraas Sahib', 'Banis', 'Gurbani Paath', 'SikhLive Paath', 'Nitnem', 'Nitnem Banis', 'Dasam Banis', 'Akhand Path', 'Nitnem 7 Banis', 'Morning Nitnem in Kirtan Style', 'Fast Ucharan', 'Santheya Ucharan',
  // Meditative Gurbani: the app's own names
  'Mool Mantar', 'Naam Simran', 'Simran Abhyas', 'Simran Sadhna', 'Waheguru simran', 'Satnam Waheguru simran', 'Satnam Ji Waheguru Ji simran', 'Waheguru Satnam Waheguru simran', 'Waheguru Wahe Jio simran', 'Satnam Sri Waheguru',
]);

// The spellings of the banis in the Paath links, by BaniDB's number. Only a name that is the bani's and nothing else.
const BANIS: Record<string, number> = {};
for (const [id, names] of [
  [2, 'jap ji sahib, japji sahib, japuji sahib'], [3, 'shabad hazare, shabad hazaray'], [4, 'jaap sahib'], [5, 'shabad hazare patsahi10, shabad hazaray patshahi 10'],
  [6, 'tav prasad savaiye, twaprasad swayai, tva prasaad savaiye'], [7, 'tva prasad svaiye(deenan)'], [9, 'benti choupai, chaupai sahib, choupai sahib, choupaee sahib, chaupai pathshahi, kabio bach benti chapui'],
  [10, 'anand sahib, aanad sahib'], [13, 'chandi di vaar'], [21, 'rehraas sahib, rehras sahib'], [23, 'sohila sahib, kirtan sohela, kirtan sohelia, keertan sohila sahib'],
  [27, 'baareh maah maajh'], [29, 'akaal ustat'], [31, 'sukhmani sahib'], [33, 'bavan akhri'], [34, 'sidh gost, sidh gosht'], [35, 'dakhnhi oankar, dakhni onkar'], [38, 'ragmala, raagmala'],
  [77, 'salok bhagat kabir ji'], [78, 'salok sheikh farid ke'], [90, 'asa di war, asa di vaar'], [96, 'jaitsri ki vaari'], [104, 'basant ki vaar'],
] as [number, string][]) for (const n of names.split(', ')) BANIS[n] = id;

const KEY = new Map([...PLAIN].map((x) => [x.toLowerCase(), x]));

// What stands after the name in our own names: "Mool Mantar, short", "Tirath naava (pauri 6)", "Rare Speeches, part 1".
const AFTER: Record<string, string> = {
  short: 'short version', chanting: 'chanted', 'early morning': 'early morning', live: 'live recording', 'closing salok': 'closing salok', 'sikhnet playlist': 'SikhNet playlist',
  slow: 'slow', longer: 'longer', 'a favourite': 'a favourite', blessings: 'Blessings', joy: 'Joy', 'expressing love': 'Expressing love', 'classical gurbani kirtan': 'Classical Gurbani Kirtan',
  'full film, english': 'full film, in English', 'short, english': 'short film, in English', sehaj: 'at a slow pace',
};
type Names = { bani?: (id: number, en: string) => string; date?: (s: string) => string };

/** `bani`: a bani's name in the app language by BaniDB's number (src/nitnem/baniIn.ts); `date`: "15 Oct 2015" in the app language. */
export function rowName(title: string, ct: Say, names: Names = {}): string {
  if (ct('Katha') === 'Katha') return title; // English: as it is written
  const by = /^(Katha|Kirtan) artists: (\S)$/.exec(title);
  if (by) return ct(`${by[1]} artists: {l}`, { l: by[2] });
  const low = title.toLowerCase(), plain = KEY.get(low), bani = BANIS[low];
  if (plain) return ct(plain);
  if (bani && names.bani) return names.bani(bani, title);
  const site = /^(.+) on SikhNet Play$/.exec(title);
  if (site) return ct('{name} on SikhNet Play', { name: site[1] });
  const after = (x: string): string => {
    const n = /^(part|pauri) (\d+)$/.exec(x), many = /^(\d+) (hours|times|times with music)$/.exec(x);
    return AFTER[x.toLowerCase()] ? ct(AFTER[x.toLowerCase()]) : n ? ct(`${n[1]} {n}`, { n: n[2] }) : many ? ct(`{n} ${many[2]}`, { n: many[1] })
      : /^\d{1,2} [A-Z][a-z]+ \d{4}$/.test(x) && names.date ? names.date(x) : rowName(x, ct, names);
  };
  const m = /^(.+?) \((.+)\)$/.exec(title); // "Har har mukande (Jaap Sahib)", "Jap Ji Sahib (Giani Ram Singh Ji)"
  // One pair of brackets, not the first of one and the last of another: "Simran (Joy), Bhai Niranjan Singh (Jawaddi Kalan)".
  let open = 0;
  if (m && [...m[2]].every((c) => (open += c === '(' ? 1 : c === ')' ? -1 : 0) >= 0)) return `${rowName(m[1], ct, names)} (${after(m[2])})`;
  const bits = title.split(', ');
  if (bits.length > 1) return [rowName(bits[0], ct, names), ...bits.slice(1).map(after)].join(', ');
  const speech = /^(.+) Full Speech$/.exec(title);
  if (speech) return `${speech[1]}, ${ct('full speech')}`;
  const size = /^(.+) (Long|Short)Version$/.exec(title), vol = /^(.+) vol-(\d+)$/.exec(title), number = /^(.+) (\d+)$/.exec(title); // "Naam Simran 5"
  if (size) return `${rowName(size[1], ct, names)} (${ct(size[2] === 'Long' ? 'long version' : 'short version')})`;
  if (vol) return `${rowName(vol[1], ct, names)}, ${ct('part {n}', { n: vol[2] })}`;
  return number && KEY.has(number[1].toLowerCase()) ? `${ct(KEY.get(number[1].toLowerCase())!)} ${number[2]}` : title;
}
