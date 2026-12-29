// How a ragi, reciter or jatha name is shown (20 Dec 2026, owner: "it is not giving a clear sense about their names").
// Zero dependencies; used by server.js for every screen (Kirtan library, Library, the bani page's recordings, the
// player) and tested in backend/ragidisplay.test.js. Only the shown name changes: library.json, kirtan.json, the
// dashboard's own moves and merges, audio and source links are never written.
//
// One style everywhere: the title as people say it (Bhai, Giani, Prof., Sant, Baba, Dhadi, Kavishar), the name, and
// in brackets the place or the post, ending in "Wale" for a place: "Giani Thakur Singh",
// "Bhai Harjinder Singh (Sri Nagar Wale)", "Ravinder Singh (Hazoori Ragi, Sri Darbar Sahib Amritsar)".
// Nothing is invented: no title is added and no surname is changed. What was sung (a bani, "Nitnem", "Asa Di War"),
// a series word ("Santhya", "2nd") and "Ji" after a name are left out of the name. A shabad's title standing where
// the singer's name should be is shown as no name (the app then says the singer is not known).
//
// 1. NAMES: every listing name in the SikhLive.com library and the Kirtan library as of 20 Dec 2026, checked against
//    the folder names in each track's SikhLive.com link (the source the tracks come from).
// 2. tidy(): the same rules for a name not in the list (a new import, the owner's own downloads), done carefully:
//    a name it is not sure about is shown as it came.
// The owner's own choices win: a name he picked in the dashboard (a merge's main name or a "Move to ragi" name) is
// never changed here.
'use strict';

const HAZOORI = 'Hazoori Ragi, Sri Darbar Sahib Amritsar';
const NAMES = {
  'Amarjit Singh Taan': 'Amarjit Singh Taan',
  'Amrik Singh Zakhmi': 'Amrik Singh Zakhmi',
  'Anoop Singh (Una Sahib Wale)': 'Anoop Singh (Una Sahib Wale)',
  'Asa Di War (Amrik Singh Zakhmi)': 'Amrik Singh Zakhmi',
  'Avtar Singh (Badni Kalan Wale)': 'Avtar Singh (Badni Kalan Wale)',
  'Baba Baljeet Singh (Dadu Sahib Wale)': 'Baba Baljeet Singh (Dadu Sahib Wale)',
  'Baddowal Walian Bibian Da Dhadi Jatha': 'Baddowal Walian Bibian Da Dhadi Jatha',
  'Bakshish Singh (Patiala Wale) ASA DI WAR': 'Bakshish Singh (Patiala Wale)',
  'Balbir Singh (Classical Asa Di Var)': 'Balbir Singh',
  'Baldev Singh (Hazoori Raagi Darbar Sahib,Amritsar)': `Baldev Singh (${HAZOORI})`,
  'Bhai Balwinder Singh Rangila (Chandigarh Wale)': 'Bhai Balwinder Singh Rangila (Chandigarh Wale)',
  'Bhai Guriqbal Singh Ji (Mata Kaulan Ji, Amritsar)': 'Bhai Guriqbal Singh (Mata Kaulan Ji, Amritsar)',
  'Bhai Harjinder Singh (Sri Nagar Wale)': 'Bhai Harjinder Singh (Sri Nagar Wale)',
  'Bhai Jarnail Singh (Damdami Taksal Wale) 2nd': 'Bhai Jarnail Singh (Damdami Taksal Wale)',
  'Bhai Jasbir Singh (Paonta Sahib)': 'Bhai Jasbir Singh (Paonta Sahib Wale)',
  'Bhai Manjinder Singh Ji (Srinagar Wale)': 'Bhai Manjinder Singh (Sri Nagar Wale)',
  'Bhai Niranjan Singh Jee Jawaddi Kalan Valeh': 'Bhai Niranjan Singh (Jawaddi Kalan Wale)',
  'Bhai Sahib Bhai Jasbir Singh Khalsa (Khane Wale)': 'Bhai Jasbir Singh Khalsa (Khanne Wale)',
  'Bhai Tarlochan Singh Jee': 'Bhai Tarlochan Singh',
  'Bhai Tejinder Singh KhanneWale': 'Bhai Tejinder Singh (Khanne Wale)',
  'Bhindran Taksal Santhya': 'Damdami Taksal (Bhindran)',
  'Brahm Giani Sadh Jeeve': '',
  'Charan Singh Alamgir Dhadi Jatha': 'Charan Singh Alamgir Dhadi Jatha',
  'Darshan Singh (Dhakki Sahib Wale) Taksali Nitnem': 'Darshan Singh (Dhakki Sahib Wale)',
  'Daya Singh Dilbar Dhadi Jatha': 'Daya Singh Dilbar Dhadi Jatha',
  'Deen Deyaal Bharossey Tere': '',
  'Dhadi Kulwant Singh B.A': 'Dhadi Kulwant Singh B.A.',
  'Dhadi Teja Singh Toofan': 'Dhadi Teja Singh Toofan',
  'Dukh Parhar Sukh Ghar Lai Jaaye': '',
  'Dya Singh (Australia) Sukhmani Simren': 'Dya Singh (Australia)',
  'Gaini Thakur Singh Ji': 'Giani Thakur Singh',
  'Ghar Sukh Vaseya Bahar Sukh Paaya': '',
  'Giani Krishan Singh': 'Giani Krishan Singh',
  'Giani Lakhwinder Singh (Ferozpur Wale)': 'Giani Lakhwinder Singh (Ferozpur Wale)',
  'Giani Ram Singh Ji': 'Giani Ram Singh',
  'Giani Thakur Singh Ji': 'Giani Thakur Singh',
  'Gopal Singh': 'Gopal Singh',
  'Gurbakhash Singh Albela Dhadi Jatha': 'Gurbakhash Singh Albela Dhadi Jatha',
  'Gurcharan Singh (Delhi Wale)': 'Gurcharan Singh (Delhi Wale)',
  'Gurdial Singh Paras-Sukhmani Sahib': 'Gurdial Singh Paras',
  'Gurleen Kaur': 'Gurleen Kaur',
  'Gurmail Singh (Hazoori Ragi Sri Darbar Sahib Amritsar) Asa Di War': `Gurmail Singh (${HAZOORI})`,
  'Gurmat Gian Group': 'Gurmat Gian Group',
  'Gurpreet Singh (Shimla Wale)': 'Gurpreet Singh (Shimla Wale)',
  'Gyani Nahar Singh Jee': 'Giani Nahar Singh',
  'Hans Raj Hans': 'Hans Raj Hans',
  'Harbans Singh (Jagadhari Wale)': 'Harbans Singh (Jagadhari Wale)',
  'Harminder Pal Singh & Mona-Morning Nitnem In Kirtan Style': 'Harminder Pal Singh and Mona',
  'Harnam Singh (Sri Nagar Wale)': 'Harnam Singh (Sri Nagar Wale)',
  'Hazoori Ragis': 'Hazoori Ragis (Sri Darbar Sahib Amritsar)',
  'Inderjit Singh (Bombay Wale)': 'Inderjit Singh (Bombay Wale)',
  'International Kirtan Council': 'International Kirtan Council',
  'Jagjit Singh': 'Jagjit Singh',
  'Jarnail Singh-Damdami Taksal Nitnem': 'Jarnail Singh (Damdami Taksal Wale)',
  'Jaspal Singh (USA Wale)': 'Jaspal Singh (USA Wale)',
  'Jasvinder Singh (Texla TV Wale)': 'Jasvinder Singh (Texla TV Wale)',
  'Jaswant Singh Parwana': 'Jaswant Singh Parwana',
  'Joga Singh Jogi': 'Joga Singh Jogi',
  'Joginder Singh Riar': 'Joginder Singh Riar',
  'Joginder Singh Riar (Ludhiane Wale)': 'Joginder Singh Riar',
  'Karam Singh Jee Banoor Valeh': 'Karam Singh (Banoor Wale)',
  'Kavishr Baldev Singh Sabhra': 'Kavishar Baldev Singh Sabhra',
  'Kavishr Bhai Dalbir Singh Gil': 'Kavishar Bhai Dalbir Singh Gil',
  'Kavishr Jagir Singh Mast': 'Kavishar Jagir Singh Mast',
  'Kavishr Jarnail Singh Sabhrawa': 'Kavishar Jarnail Singh Sabhrawa',
  'Kavishr Joga Singh Bhagowal': 'Kavishar Joga Singh Bhagowal',
  'Kavishr Kewal Singh Mehta': 'Kavishar Kewal Singh Mehta',
  'Kavishr Lakhvir Singh Mast': 'Kavishar Lakhvir Singh Mast',
  'Kavishr Mandeep Singh & Sarabjeet Singh': 'Kavishar Mandeep Singh and Sarabjeet Singh',
  'Kavishr Nishan Singh Jhabal': 'Kavishar Nishan Singh Jhabal',
  'Kavishr Satnam Singh Arshi': 'Kavishar Satnam Singh Arshi',
  'Kavishr Sucha Singh': 'Kavishar Sucha Singh',
  'Kavishr Sulakhan Singh Kalla': 'Kavishar Sulakhan Singh Kalla',
  'Khehra Dhadi': 'Khehra Dhadi Jatha',
  'Kuljeet Singh (Nairobi Wale)': 'Kuljeet Singh (Nairobi Wale)',
  'Lakhvinder Singh (Chandigarh Wale)': 'Lakhvinder Singh (Chandigarh Wale)',
  'Maninder Singh (Sri Nagar Wale)': 'Maninder Singh (Sri Nagar Wale)',
  'Mehtab Singh (Bamboi Wale)': 'Mehtab Singh (Bamboi Wale)',
  'Nihang Giani Ran Singh (Taruna Dal)': 'Nihang Giani Ran Singh (Taruna Dal)',
  'Nirmal Singh Khalsa (Hazoori Ragi Amritsar)': `Nirmal Singh Khalsa (${HAZOORI})`,
  'Pishora Singh (Damdami Taksal Wale)': 'Pishora Singh (Damdami Taksal Wale)',
  'Pritpal Singh Bains Dhadi Jatha': 'Pritpal Singh Bains Dhadi Jatha',
  'Prof. Darshan Singh Jee': 'Prof. Darshan Singh',
  'Professor Zorawar Singh Jee': 'Prof. Zorawar Singh',
  'Ranjeet Singh Ji Chandan': 'Ranjeet Singh Chandan',
  'Ravinder Singh (Hazoori Ragi Sri Darbar Sahib Amritsar)': `Ravinder Singh (${HAZOORI})`,
  'Sant Singh Paras Dhadi Jatha': 'Sant Singh Paras Dhadi Jatha',
  'Sarabjit Singh': 'Sarabjit Singh',
  'Saroop Singh Kadiana': 'Saroop Singh Kadiana',
  'Surinder Singh JodhPuri': 'Surinder Singh Jodhpuri',
  // One person under two names, certain from the files (29 Dec 2026): the reciters of the owner's own paath recordings and the library's ragis.
  // Joginder Singh Riar above: the owner's own choice of name, and both sit in one SikhLive.com folder. Not joined, for the owner to say:
  // Bhai Lakhwinder Singh, Manpreet Singh, Bhai Jarnail Singh, Bhai Ravinder Singh, Bhai Satvinder Singh.
  'Bhai Harbans Singh Jagadhri': 'Harbans Singh (Jagadhari Wale)',
  'Bhai Niranjan Singh Jawaddi Kalan': 'Bhai Niranjan Singh (Jawaddi Kalan Wale)',
  'Bhai Guriqbal Singh': 'Bhai Guriqbal Singh (Mata Kaulan Ji, Amritsar)',
  'Bhai Nirmal Singh Khalsa': `Nirmal Singh Khalsa (${HAZOORI})`,
  'Tarlochan Singh Bhumadhi Dhadi Jatha': 'Tarlochan Singh Bhumadhi Dhadi Jatha',
  'Tarsem Singh Moranwali Dhadi Jatha': 'Tarsem Singh Moranwali Dhadi Jatha',
};

const squash = (v) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim();
const TITLES = [[/^(gaini|gyani|giani|gianee)\b\.?/i, 'Giani'], [/^(professor|prof)\b\.?/i, 'Prof.'], [/^kavish(e)?r\b/i, 'Kavishar'], [/^bhai sahib bhai\b/i, 'Bhai'],
  [/^bhai\b/i, 'Bhai'], [/^sant\b/i, 'Sant'], [/^baba\b/i, 'Baba'], [/^dhadi\b/i, 'Dhadi'], [/^bibi\b/i, 'Bibi'], [/^dr\b\.?/i, 'Dr.']];
// What was sung or a series word: never part of a name.
const SERIES = '(?:t[ae]v|tva)[\\s-]*pr?asa+d[\\s-]*sa?[wv]a?[iy]+[aey]?e?|(?:taksali\\s+)?nitnem(?:\\s+in\\s+kirtan\\s+style)?|santhya|asa\\s+di\\s+(?:war|var|vaar)|sukhmani(?:\\s+(?:sahib|simren|simran))?|japji(?:\\s+sahib)?|jaap(?:\\s+sahib)?|rehras(?:\\s+sahib)?|\\d+(?:st|nd|rd|th)|part\\s*\\d+';
const TRAIL = new RegExp(`(?:\\s*[-–—]\\s*|\\s+)(?:morning\\s+)?(?:${SERIES})\\s*$`, 'i');
const BANI_ONLY = /^(?:sri\s+)?(?:japji|jap\s*ji|jaap|tav[\s-]*prasad|tva[\s-]*prasad|indira\s+prasad|chaupai|chaupaee|anand|rehras|rehraas|sohila|kirtan\s+sohila|sukhmani|asa\s+di\s+(?:war|var|vaar)|nitnem|savaiye|sawaiye|sawaiya|savaiya|swaiye)\b/i;
const PERSON = /\b(singh|kaur|bhai|bibi|giani|gyani|gaini|sant|baba|ragi|raagi|ragis|jatha|khalsa|prof|professor|dhadi|kavishr|kavishar|council|group)\b/i;

// A name not in NAMES, tidied by the same rules; one it cannot read is returned as it came.
// ALL CAPITALS or all small letters: each word starts with a capital ("GIANI RAM SINGH" -> "Giani Ram Singh").
const cased = (s) => (/[a-z]/i.test(s) && (s === s.toUpperCase() || s === s.toLowerCase()) ? s.toLowerCase().replace(/(^|[\s(-])([a-z])/g, (m, a, b) => a + b.toUpperCase()) : s);
function tidy(raw) {
  let s = cased(squash(raw));
  if (!s) return '';
  if (BANI_ONLY.test(s) && !PERSON.test(s.replace(BANI_ONLY, ''))) return '';
  for (let i = 0; i < 3 && TRAIL.test(s); i++) s = s.replace(TRAIL, '').trim();
  s = s.replace(/\s+(?:ji|jee)\b(?=\s*(?:\(|$))/gi, '').replace(/\s+[Jj](?:i|ee)\s+(?=[A-Z])/g, ' ');
  for (const [re, show] of TITLES) if (re.test(s)) { s = s.replace(re, show); break; }
  // "Bhai Sahib Bhai X" and "Bhai Sahib X Singh" lose the courtesy; in "Bhai Sahib Singh" Sahib is the name itself.
  s = s.replace(/^Bhai Sahib\s+(?!(?:Singh|Kaur)\b)(?=\S)/i, 'Bhai ');
  // "Bhai sadha singh": a name takes capitals, whatever the source typed.
  if (/\b(?:singh|kaur)\b/.test(s)) s = s.replace(/(^|[\s(])(?!(?:and|of|di|da|de|te|ate)\b)([a-z])(?=[a-z])/g, (m, a, b) => a + b.toUpperCase());
  // "Tejinder Singh KhanneWale", "Niranjan Singh Jawaddi Kalan Valeh" -> "(Khanne Wale)", "(Jawaddi Kalan Wale)"
  s = s.replace(/(\S)(wale|vale|valeh)$/i, '$1 Wale');
  const m = /^(.*?\b(?:Singh|Kaur))\s+([^()]+?)\s+(?:wale|wala|vale|valeh|waley)$/i.exec(s);
  if (m) s = `${m[1]} (${m[2]} Wale)`;
  // "Jarnail Singh-Damdami Taksal": the part after the dash is where the person is from.
  const d = /^(.*?\b(?:Singh|Kaur))\s*[-–—]\s*([^()]+)$/i.exec(s);
  if (d && !PERSON.test(d[2])) s = `${d[1]} (${d[2].trim()})`;
  // One spelling for the words that say where a person serves: Hazoori Ragi, Taksal, Bhindran Wale.
  s = s.replace(/\bhaz(?:u|oo)ri\b/gi, 'Hazoori').replace(/\btaksaal\b/gi, 'Taksal').replace(/\bbhindranwal[ea]\b/gi, 'Bhindran Wale');
  s = s.replace(/\braagi\b/gi, 'Ragi').replace(/\((.+?)\s+(?:wala|vale|valeh|waley|wale)\)/i, '($1 Wale)').replace(/\s*&\s*/g, ' and ').replace(/,(?=\S)/g, ', ');
  // A title alone ("Giani Ji" -> "Giani") says less than the name as it came.
  // Not read as a person (an album or a shabad title standing in the name field): left exactly as it came.
  if (/^(Bhai|Giani|Prof\.|Sant|Baba|Dhadi|Kavishar|Bibi|Dr\.)$/.test(squash(s))) return squash(raw);
  return PERSON.test(s) ? squash(s) : squash(raw);
}

// owned: names the owner chose in the dashboard (never changed). Returns the name to show ('' = not known).
function shownName(raw, owned = new Set()) {
  const s = squash(raw);
  if (!s || owned.has(s)) return s;
  return Object.prototype.hasOwnProperty.call(NAMES, s) ? NAMES[s] : tidy(s);
}

// The names the owner chose: each merge's main name and every "Move to ragi" name (ragi-names.json), and every artist
// typed in the dashboard's Artists screen (library-credits.json).
function ownerChosen(data, credits) {
  const out = new Set();
  for (const e of Object.values((credits && credits.tracks) || {})) if (e && typeof e.artist === 'string' && e.artist) out.add(squash(e.artist));
  for (const k of Object.keys((data && data.merges) || {})) out.add(squash(k));
  for (const m of Object.values((data && data.moves) || {})) if (m && m.to) out.add(squash(m.to));
  return out;
}

module.exports = { NAMES, tidy, shownName, ownerChosen };
