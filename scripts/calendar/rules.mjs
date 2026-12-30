// The Sikh calendar rules: which days we show, how each date is worked out, and the words people read.
// Dates come from our own sun and moon code (src/calendar/astro.ts). Nothing here is copied from a printed calendar;
// published calendars were only used to check the results (see docs/CALENDAR.md).
//
// Two named rules:
//   PRIMARY "Nanakshahi (2003)": the original Nanakshahi solar calendar for its fixed days. Days it keeps lunar
//     (Guru Nanak Dev Ji's Prakash Purab, Bandi Chhor Divas, Hola Mohalla) and the monthly days are computed.
//   ALT "SGPC jantri (Bikrami)": the lunar tithi or Bikrami solar date most Gurdwaras in Punjab follow today.
// When the two give different days for a Gurpurab or other fixed day, the row uses PRIMARY, names the ALT date in its
// note and is marked "needs review", so a granthi can confirm which day the sangat keeps. Sangrand is different: the
// Nanakshahi and Bikrami months start on different days by design, so its row names the Bikrami day without a review.
// A row is `checked: yes` only when the published jantri days kept in scripts/calendar/jantri.mjs give that same day
// and nothing else about it needs review; every other row stays "Date to be verified" until the owner confirms it.

import { LUNAR_DAYS, MONTHLY as JANTRI_MONTHLY, SGPC_DAYS } from './jantri.mjs';
import { monthLabel, monthLabelGurmukhi } from '../../src/review/sangrand.ts';
import { MONTHS, MONTHS_GURMUKHI, addDays, buildDays, dayNumber, elongation, findLunar, findSolar, lunarOfTithi, nanakshahiDate, sunrise, sunset, ymdKey } from '../../src/calendar/astro.ts';

export const PRIMARY = 'Nanakshahi (2003)';
export const ALT = 'SGPC jantri (Bikrami)';

// Date rules. month: 0 Chet .. 11 Phagun.
const ns = (month, day) => ({ type: 'ns', month, day });
const lunar = (month, paksh, tithi) => ({ type: 'lunar', month, paksh, tithi });
const solar = (month, day) => ({ type: 'solar', month, day });
const gregorian = (m, d) => ({ type: 'gregorian', m, d });
const DIWALI = { type: 'diwali' }; // the evening of Katak masya

const [CHET, VAISAKH, JETH, HARH, SAWAN, BHADON, ASSU, KATAK, MAGHAR, POH, MAGH, PHAGUN] = MONTHS.map((_, i) => i);

const G = {
  nanak: ['Guru Nanak Dev Ji', 'ਸ੍ਰੀ ਗੁਰੂ ਨਾਨਕ ਦੇਵ ਜੀ'],
  angad: ['Guru Angad Dev Ji', 'ਸ੍ਰੀ ਗੁਰੂ ਅੰਗਦ ਦੇਵ ਜੀ'],
  amardas: ['Guru Amar Das Ji', 'ਸ੍ਰੀ ਗੁਰੂ ਅਮਰ ਦਾਸ ਜੀ'],
  ramdas: ['Guru Ram Das Ji', 'ਸ੍ਰੀ ਗੁਰੂ ਰਾਮ ਦਾਸ ਜੀ'],
  arjan: ['Guru Arjan Dev Ji', 'ਸ੍ਰੀ ਗੁਰੂ ਅਰਜਨ ਦੇਵ ਜੀ'],
  hargobind: ['Guru Hargobind Sahib Ji', 'ਸ੍ਰੀ ਗੁਰੂ ਹਰਿਗੋਬਿੰਦ ਸਾਹਿਬ ਜੀ'],
  harrai: ['Guru Har Rai Sahib Ji', 'ਸ੍ਰੀ ਗੁਰੂ ਹਰਿ ਰਾਇ ਸਾਹਿਬ ਜੀ'],
  harkrishan: ['Guru Har Krishan Sahib Ji', 'ਸ੍ਰੀ ਗੁਰੂ ਹਰਿਕ੍ਰਿਸ਼ਨ ਸਾਹਿਬ ਜੀ'],
  teghbahadur: ['Guru Tegh Bahadur Sahib Ji', 'ਸ੍ਰੀ ਗੁਰੂ ਤੇਗ ਬਹਾਦਰ ਸਾਹਿਬ ਜੀ'],
  gobind: ['Guru Gobind Singh Ji', 'ਸ੍ਰੀ ਗੁਰੂ ਗੋਬਿੰਦ ਸਿੰਘ ਜੀ'],
  granth: ['Guru Granth Sahib Ji', 'ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ'],
};
const prakash = (g) => [`Prakash Purab: ${G[g][0]}`, `ਪ੍ਰਕਾਸ਼ ਪੁਰਬ ${G[g][1]}`];
const jotiJot = (g) => [`Jyoti Jot: ${G[g][0]}`, `ਜੋਤੀ ਜੋਤਿ ਦਿਵਸ ${G[g][1]}`];
const gurgaddi = (g) => [`Gurgaddi: ${G[g][0]}`, `ਗੁਰਗੱਦੀ ਦਿਵਸ ${G[g][1]}`];

// key (stable, short), [title, gurmukhi], category, what the day is (our own words), primary rule, alt rule or null.
// A `review` text marks a day we could not settle from the sources; it is always shown for a granthi to check.
export const EVENTS = [
  // Prakash Purab of the ten Gurus
  { key: 'g1-prakash', t: prakash('nanak'), cat: 'Gurpurab', primary: lunar(KATAK, 'sudi', 15), alt: null,
    about: 'The birth of Guru Nanak Dev Ji, the first Guru, at Rai Bhoi di Talwandi (now Nankana Sahib) in 1469. Sangats hold Akhand Paths, Nagar Kirtans and kirtan through the night; it is kept on the full moon of Katak.' },
  { key: 'g2-prakash', t: prakash('angad'), cat: 'Gurpurab', primary: ns(VAISAKH, 5), alt: lunar(VAISAKH, 'sudi', 1),
    about: 'The birth of Guru Angad Dev Ji, the second Guru, in 1504. He gave the Gurmukhi script its settled form and kept the langar and the sangat growing at Khadur Sahib.' },
  { key: 'g3-prakash', t: prakash('amardas'), cat: 'Gurpurab', primary: ns(JETH, 9), alt: lunar(VAISAKH, 'sudi', 14),
    about: 'The birth of Guru Amar Das Ji, the third Guru, in 1479. At Goindval Sahib he asked everyone to eat together in the langar before meeting him, and he spoke against sati and purdah.' },
  { key: 'g4-prakash', t: prakash('ramdas'), cat: 'Gurpurab', primary: ns(ASSU, 25), alt: lunar(KATAK, 'vadi', 2),
    about: 'The birth of Guru Ram Das Ji, the fourth Guru, in Lahore in 1534. He founded the city of Amritsar (then Ramdaspur) and wrote the Laavan sung at every Anand Karaj.' },
  { key: 'g5-prakash', t: prakash('arjan'), cat: 'Gurpurab', primary: ns(VAISAKH, 19), alt: lunar(VAISAKH, 'vadi', 7),
    about: 'The birth of Guru Arjan Dev Ji, the fifth Guru, at Goindval Sahib in 1563. He built Sri Harmandir Sahib and gathered the Adi Granth.' },
  { key: 'g6-prakash', t: prakash('hargobind'), cat: 'Gurpurab', primary: ns(HARH, 21), alt: lunar(HARH, 'vadi', 1),
    about: 'The birth of Guru Hargobind Sahib Ji, the sixth Guru, at Guru ki Wadali in 1595. He wore two swords, of Miri and Piri, and built the Akal Takht.' },
  { key: 'g7-prakash', t: prakash('harrai'), cat: 'Gurpurab', primary: ns(MAGH, 19), alt: lunar(MAGH, 'sudi', 13),
    about: 'The birth of Guru Har Rai Sahib Ji, the seventh Guru, at Kiratpur Sahib in 1630. He is remembered for his gentleness, his herbal dispensary and his care for all living things.' },
  { key: 'g8-prakash', t: prakash('harkrishan'), cat: 'Gurpurab', primary: ns(SAWAN, 8), alt: lunar(SAWAN, 'vadi', 9),
    about: 'The birth of Guru Har Krishan Sahib Ji, the eighth Guru, at Kiratpur Sahib in 1656. Guru at five, he served the sick of Delhi during an epidemic; Gurdwara Bangla Sahib stands where he stayed.' },
  { key: 'g9-prakash', t: prakash('teghbahadur'), cat: 'Gurpurab', primary: ns(VAISAKH, 5), alt: lunar(VAISAKH, 'vadi', 5),
    about: 'The birth of Guru Tegh Bahadur Sahib Ji, the ninth Guru, in Amritsar in 1621. His bani in Guru Granth Sahib speaks of courage and of letting go of fear and attachment.' },
  { key: 'g10-prakash', t: prakash('gobind'), cat: 'Gurpurab', primary: ns(POH, 23), alt: lunar(POH, 'sudi', 7),
    about: 'The birth of Guru Gobind Singh Ji, the tenth Guru, at Patna Sahib in 1666. He created the Khalsa and passed the Guruship to Guru Granth Sahib Ji.' },

  // Jyoti Jot (the Gurus merging with the Divine Light)
  { key: 'g1-jotijot', t: jotiJot('nanak'), cat: 'Gurpurab', primary: ns(ASSU, 8), alt: lunar(ASSU, 'vadi', 10),
    about: 'Guru Nanak Dev Ji merged with the Divine Light at Kartarpur in 1539, after passing the Guruship to Guru Angad Dev Ji.' },
  { key: 'g2-jotijot', t: jotiJot('angad'), cat: 'Gurpurab', primary: ns(VAISAKH, 3), alt: lunar(CHET, 'sudi', 4),
    about: 'Guru Angad Dev Ji merged with the Divine Light at Khadur Sahib in 1552, having chosen Guru Amar Das Ji to follow him.' },
  { key: 'g3-jotijot', t: jotiJot('amardas'), cat: 'Gurpurab', primary: ns(ASSU, 2), alt: lunar(BHADON, 'sudi', 15),
    about: 'Guru Amar Das Ji merged with the Divine Light at Goindval Sahib in 1574, after naming Guru Ram Das Ji as the fourth Guru.' },
  { key: 'g4-jotijot', t: jotiJot('ramdas'), cat: 'Gurpurab', primary: ns(ASSU, 2), alt: lunar(BHADON, 'sudi', 3),
    about: 'Guru Ram Das Ji merged with the Divine Light at Goindval Sahib in 1581, with Guru Arjan Dev Ji as the fifth Guru.' },
  { key: 'g6-jotijot', t: jotiJot('hargobind'), cat: 'Gurpurab', primary: ns(CHET, 6), alt: lunar(CHET, 'sudi', 5),
    about: 'Guru Hargobind Sahib Ji merged with the Divine Light at Kiratpur Sahib in 1644, having named his grandson Guru Har Rai Sahib Ji as Guru.' },
  { key: 'g7-jotijot', t: jotiJot('harrai'), cat: 'Gurpurab', primary: ns(KATAK, 6), alt: lunar(KATAK, 'vadi', 9),
    about: 'Guru Har Rai Sahib Ji merged with the Divine Light at Kiratpur Sahib in 1661, naming his young son Guru Har Krishan Sahib Ji as Guru.' },
  { key: 'g8-jotijot', t: jotiJot('harkrishan'), cat: 'Gurpurab', primary: ns(VAISAKH, 3), alt: lunar(CHET, 'sudi', 14),
    about: 'Guru Har Krishan Sahib Ji merged with the Divine Light in Delhi in 1664, after caring for people struck by smallpox. His last words pointed to "Baba Bakale", where Guru Tegh Bahadur Sahib Ji was found.' },
  { key: 'g10-jotijot', t: jotiJot('gobind'), cat: 'Gurpurab', primary: ns(KATAK, 7), alt: lunar(KATAK, 'sudi', 5),
    about: 'Guru Gobind Singh Ji merged with the Divine Light at Hazur Sahib, Nanded, in 1708, after giving the Guruship to Guru Granth Sahib Ji.' },

  // Gurgaddi (taking up the Guruship)
  { key: 'g2-gurgaddi', t: gurgaddi('angad'), cat: 'Gurpurab', primary: ns(ASSU, 4), alt: lunar(ASSU, 'vadi', 5),
    about: 'Guru Nanak Dev Ji bowed before Bhai Lehna Ji, named him Angad (a part of himself) and made him the second Guru in 1539.' },
  { key: 'g3-gurgaddi', t: gurgaddi('amardas'), cat: 'Gurpurab', primary: ns(VAISAKH, 3), alt: lunar(CHET, 'sudi', 1),
    about: 'Guru Amar Das Ji became the third Guru in 1552, after years of humble service to Guru Angad Dev Ji.' },
  { key: 'g4-gurgaddi', t: gurgaddi('ramdas'), cat: 'Gurpurab', primary: ns(ASSU, 2), alt: lunar(BHADON, 'sudi', 13),
    about: 'Guru Ram Das Ji became the fourth Guru in 1574.' },
  { key: 'g5-gurgaddi', t: gurgaddi('arjan'), cat: 'Gurpurab', primary: ns(ASSU, 2), alt: lunar(BHADON, 'sudi', 2),
    about: 'Guru Arjan Dev Ji became the fifth Guru in 1581.' },
  { key: 'g6-gurgaddi', t: gurgaddi('hargobind'), cat: 'Gurpurab', primary: ns(JETH, 28), alt: lunar(JETH, 'vadi', 8),
    about: 'Guru Hargobind Sahib Ji became the sixth Guru in 1606, at eleven years of age, after the martyrdom of Guru Arjan Dev Ji.',
    review: 'Published calendars for 2026 put this day both in the regular and in the extra (adhik) month of Jeth.' },
  { key: 'g7-gurgaddi', t: gurgaddi('harrai'), cat: 'Gurpurab', primary: ns(CHET, 1), alt: lunar(CHET, 'vadi', 13),
    about: 'Guru Har Rai Sahib Ji became the seventh Guru in 1644. In the 2003 Nanakshahi calendar this is also the first day of the year.' },
  { key: 'g8-gurgaddi', t: gurgaddi('harkrishan'), cat: 'Gurpurab', primary: ns(KATAK, 6), alt: lunar(KATAK, 'vadi', 9),
    about: 'Guru Har Krishan Sahib Ji became the eighth Guru in 1661, at five years of age.' },
  { key: 'g9-gurgaddi', t: gurgaddi('teghbahadur'), cat: 'Gurpurab', primary: ns(VAISAKH, 3), alt: lunar(CHET, 'sudi', 14),
    about: 'Guru Tegh Bahadur Sahib Ji became the ninth Guru in 1664. Makhan Shah Lubana found him at Baba Bakala and called out "Guru ladho re".' },
  { key: 'g10-gurgaddi', t: gurgaddi('gobind'), cat: 'Gurpurab', primary: ns(MAGHAR, 11), alt: lunar(MAGHAR, 'sudi', 3),
    about: 'Guru Gobind Singh Ji became the tenth Guru in 1675, at nine years of age, when his father went to Delhi to give his life.' },
  { key: 'granth-gurgaddi', t: ['Gurta Gaddi: Guru Granth Sahib Ji', 'ਗੁਰਤਾ ਗੱਦੀ ਦਿਵਸ ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ'], cat: 'Gurpurab', primary: ns(KATAK, 6), alt: lunar(KATAK, 'sudi', 2),
    about: 'At Hazur Sahib in 1708 Guru Gobind Singh Ji gave the Guruship for ever to Guru Granth Sahib Ji. Since then the Sikhs have had no human Guru: the Guru is the Shabad.' },
  { key: 'granth-prakash', t: ['First Prakash: Guru Granth Sahib Ji', 'ਪਹਿਲਾ ਪ੍ਰਕਾਸ਼ ਪੁਰਬ ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ'], cat: 'Gurpurab', primary: ns(BHADON, 17), alt: lunar(BHADON, 'sudi', 1),
    about: 'In 1604 Guru Arjan Dev Ji installed the newly written Adi Granth at Sri Harmandir Sahib, with Baba Buddha Ji as the first granthi.' },

  // Khalsa, festivals and other days
  { key: 'vaisakhi', t: ['Vaisakhi: Khalsa Sajna Divas', 'ਵੈਸਾਖੀ: ਖ਼ਾਲਸਾ ਸਾਜਨਾ ਦਿਵਸ'], cat: 'Historical', primary: ns(VAISAKH, 1), alt: solar(VAISAKH, 1),
    about: 'At Anandpur Sahib in 1699 Guru Gobind Singh Ji asked who would give their head, gave Amrit to the Panj Pyare and created the Khalsa. It is also the harvest festival of Punjab.' },
  { key: 'hola-mohalla', t: ['Hola Mohalla', 'ਹੋਲਾ ਮਹੱਲਾ'], cat: 'Historical', primary: lunar(CHET, 'vadi', 1), alt: null,
    about: 'Begun by Guru Gobind Singh Ji at Anandpur Sahib in 1701, the day after Holi: mock battles, gatka, horse riding and kavi darbars, with the Nihang Singhs leading the procession.' },
  { key: 'bandi-chhor', t: ['Bandi Chhor Divas', 'ਬੰਦੀ ਛੋੜ ਦਿਵਸ'], cat: 'Historical', primary: DIWALI, alt: null,
    about: 'Guru Hargobind Sahib Ji came back to Amritsar from Gwalior fort, bringing 52 imprisoned kings out with him. Sri Harmandir Sahib is lit up and the sangat gathers on the evening of Diwali.' },
  { key: 'maghi', t: ['Maghi: Chali Mukte', 'ਮਾਘੀ: ਚਾਲੀ ਮੁਕਤੇ'], cat: 'Historical', primary: ns(MAGH, 1), alt: solar(MAGH, 1),
    about: 'Remembering the forty Singhs who had left Anandpur Sahib, came back with Mai Bhago Ji and gave their lives at Khidrana in 1705. Guru Gobind Singh Ji tore up their letter and called them the Chali Mukte; the place is now Sri Muktsar Sahib.' },

  // Shaheedi days
  { key: 'g5-shaheedi', t: ['Shaheedi: Guru Arjan Dev Ji', 'ਸ਼ਹੀਦੀ ਦਿਵਸ ਸ੍ਰੀ ਗੁਰੂ ਅਰਜਨ ਦੇਵ ਜੀ'], cat: 'Shaheedi', primary: ns(HARH, 2), alt: lunar(JETH, 'sudi', 4),
    about: 'Guru Arjan Dev Ji was tortured and martyred in Lahore in 1606, the first Sikh martyr. Sangats set up chhabeels and serve cold sweet water to everyone who passes.' },
  { key: 'g9-shaheedi', t: ['Shaheedi: Guru Tegh Bahadur Sahib Ji', 'ਸ਼ਹੀਦੀ ਦਿਵਸ ਸ੍ਰੀ ਗੁਰੂ ਤੇਗ ਬਹਾਦਰ ਸਾਹਿਬ ਜੀ'], cat: 'Shaheedi', primary: ns(MAGHAR, 11), alt: lunar(MAGHAR, 'sudi', 5),
    about: 'Guru Tegh Bahadur Sahib Ji gave his life in Delhi in 1675 for the freedom of others to follow their own faith. Gurdwara Sis Ganj Sahib marks the place.' },
  { key: 'vade-sahibzade', t: ['Shaheedi: Vade Sahibzade', 'ਸ਼ਹੀਦੀ ਦਿਵਸ ਵੱਡੇ ਸਾਹਿਬਜ਼ਾਦੇ'], cat: 'Shaheedi', primary: ns(POH, 8), alt: solar(POH, 8),
    about: 'Sahibzada Ajit Singh Ji and Sahibzada Jujhar Singh Ji, the elder sons of Guru Gobind Singh Ji, fell fighting at Chamkaur Sahib in 1704, aged 17 and 13.' },
  { key: 'chhote-sahibzade', t: ['Shaheedi: Chhote Sahibzade and Mata Gujri Ji', 'ਸ਼ਹੀਦੀ ਦਿਵਸ ਛੋਟੇ ਸਾਹਿਬਜ਼ਾਦੇ ਅਤੇ ਮਾਤਾ ਗੁਜਰੀ ਜੀ'], cat: 'Shaheedi', primary: ns(POH, 13), alt: solar(POH, 13),
    about: 'Sahibzada Zorawar Singh Ji (9) and Sahibzada Fateh Singh Ji (7) would not give up their faith and were bricked up alive at Sirhind in 1704; Mata Gujri Ji left the world the same day. Fatehgarh Sahib marks the place.' },
  { key: 'baba-deep-singh', t: ['Shaheedi: Baba Deep Singh Ji', 'ਸ਼ਹੀਦੀ ਦਿਵਸ ਬਾਬਾ ਦੀਪ ਸਿੰਘ ਜੀ'], cat: 'Shaheedi', primary: gregorian(11, 13), alt: null,
    about: 'Baba Deep Singh Ji, a scholar who wrote out copies of Guru Granth Sahib, fought his way to Amritsar in 1757 to free Sri Harmandir Sahib and gave his life at its parikrama.',
    review: 'This is the historical date (13 November 1757). We found no 2003 Nanakshahi date for it, and the SGPC marks it on a day that moves each year (15 November in 2026).' },
  { key: 'banda-singh', t: ['Shaheedi: Baba Banda Singh Bahadur', 'ਸ਼ਹੀਦੀ ਦਿਵਸ ਬਾਬਾ ਬੰਦਾ ਸਿੰਘ ਬਹਾਦਰ'], cat: 'Shaheedi', primary: solar(HARH, 11), alt: null,
    about: 'Baba Banda Singh Bahadur, sent to Punjab by Guru Gobind Singh Ji, ended the rule of Sirhind and gave land to those who worked it. He was martyred in Delhi in 1716 with his young son and hundreds of Singhs.',
    review: 'Kept on 11 Harh of the Bikrami solar month, as the SGPC observed it in 2024; we found no 2003 Nanakshahi date for it.' },

  // Bhagats whose bani is in Guru Granth Sahib (kept on lunar dates)
  { key: 'bhagat-ravidas', t: ['Bhagat Ravidas Ji Jayanti', 'ਭਗਤ ਰਵਿਦਾਸ ਜੀ ਜਨਮ ਦਿਹਾੜਾ'], cat: 'Bhagat', primary: lunar(MAGH, 'sudi', 15), alt: null,
    about: 'Bhagat Ravidas Ji of Banaras, whose 41 shabads are in Guru Granth Sahib, sang of a city without sorrow, Begumpura, where no one is held low by caste.' },
  { key: 'bhagat-dhanna', t: ['Bhagat Dhanna Ji Jayanti', 'ਭਗਤ ਧੰਨਾ ਜੀ ਜਨਮ ਦਿਹਾੜਾ'], cat: 'Bhagat', primary: lunar(VAISAKH, 'sudi', 5), alt: null,
    about: 'Bhagat Dhanna Ji, a farmer from Rajasthan, found the Divine through simple, loving devotion. Four of his shabads are in Guru Granth Sahib.' },
  { key: 'bhagat-kabir', t: ['Bhagat Kabir Ji Jayanti', 'ਭਗਤ ਕਬੀਰ ਜੀ ਜਨਮ ਦਿਹਾੜਾ'], cat: 'Bhagat', primary: lunar(JETH, 'sudi', 15), alt: null,
    about: 'Bhagat Kabir Ji, a weaver of Banaras, has more bani in Guru Granth Sahib than any other Bhagat. He spoke plainly against empty ritual and caste.' },
  { key: 'bhagat-namdev', t: ['Bhagat Namdev Ji Jayanti', 'ਭਗਤ ਨਾਮਦੇਵ ਜੀ ਜਨਮ ਦਿਹਾੜਾ'], cat: 'Bhagat', primary: lunar(KATAK, 'sudi', 11), alt: null,
    about: 'Bhagat Namdev Ji, a calico printer from Maharashtra, spent his last years in Punjab at Ghuman. Sixty-one of his shabads are in Guru Granth Sahib.' },
];

// ---- monthly days ----

const SANGRAND_ABOUT = (m) => `The first day of ${MONTHS[m]}. Sangats gather to hear the Barah Maha (the twelve months) for ${MONTHS[m]} and the Hukamnama for the new month.`;
const MONTHLY = {
  Puranmashi: ['ਪੂਰਨਮਾਸ਼ੀ', 'The full moon day. Many sangats hold a diwan or an Akhand Path, and many Gurdwaras keep it as a special day of kirtan.'],
  Masya: ['ਮੱਸਿਆ', 'The new moon day. Many sangats gather for kirtan, and large melas are held at places such as Sri Tarn Taran Sahib.'],
  Panchami: ['ਪੰਚਮੀ', 'The fifth day of the bright half of the month. Some Gurdwaras hold a special diwan on Panchami.'],
};

// ---- working out the dates ----

const SHORT = { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' };
const pretty = (ymd) => new Date(Date.UTC(ymd.y, ymd.m - 1, ymd.d)).toLocaleDateString('en-GB', SHORT);
const pakshName = (p) => (p === 'sudi' ? 'Sudi' : 'Vadi');
const NEAR = 0.25; // degrees of elongation, about 30 minutes of the Moon's motion against the Sun

export function describeRule(r) {
  if (r.type === 'ns') return `${r.day} ${MONTHS[r.month]} of the Nanakshahi (2003) calendar`;
  if (r.type === 'solar') return `${r.day} ${MONTHS[r.month]} of the Bikrami solar month`;
  if (r.type === 'lunar') return r.tithi === 15 ? `${r.paksh === 'sudi' ? 'Puranmashi' : 'Masya'} of ${MONTHS[r.month]}` : `${MONTHS[r.month]} ${pakshName(r.paksh)} ${r.tithi}`;
  if (r.type === 'gregorian') return 'the historical date';
  return 'the evening of Masya in Katak (Diwali)';
}

// The days in `days` a rule falls on, as Day objects (or plain dates for fixed rules).
function occurrences(rule, days, years) {
  if (rule.type === 'ns') return years.map((y) => nanakshahiDate(rule.month, rule.day, y));
  if (rule.type === 'gregorian') return years.map((y) => ({ y, m: rule.m, d: rule.d }));
  if (rule.type === 'solar') return findSolar(days, rule.month, rule.day);
  if (rule.type === 'lunar') return findLunar(days, rule.month, rule.paksh, rule.tithi);
  // Diwali: the first day of Katak whose sunset falls in Masya (or Vadi 14 when Masya has no sunset).
  const out = [];
  for (let i = 0; i < days.length; i++) {
    const d = days[i];
    if (d.lunar.month !== KATAK || d.lunar.paksh !== 'vadi' || d.lunar.adhik) continue;
    if (d.tithiAtSunset === 30 && !(i > 0 && days[i - 1].tithiAtSunset === 30)) out.push(d);
  }
  return out;
}

// True when a computed day sits within about half an hour of the line between two days, so a calendar using a
// different place or method could show the day next to it. Such rows are marked for review.
function closeCall(rule, day) {
  if (!day.rise) return false;
  if (rule.type === 'lunar' || rule.type === 'diwali') {
    const at = rule.type === 'diwali' ? sunset(day) : day.rise;
    const e = elongation(at) % 12;
    return e < NEAR || e > 12 - NEAR;
  }
  if (rule.type === 'solar' && day.sankranti != null) {
    const next = sunrise(addDays(day, 1));
    return Math.abs(day.sankranti - day.rise) < 1 / 48 || Math.abs(day.sankranti - next) < 1 / 48;
  }
  return false;
}

const inYear = (d, y) => d.y === y;
const rowId = (y, key) => `c${String(y).slice(2)}-${key}`;
const CHECKED = (y) => `Checked: the published SGPC jantri for ${y} gives this day.`;
const near = (a, b) => Math.abs(dayNumber(a) - dayNumber(b));

// All rows for the given Gregorian years, in the dashboard's event format.
export function generate(years) {
  const lo = Math.min(...years), hi = Math.max(...years);
  const days = buildDays({ y: lo - 1, m: 6, d: 1 }, { y: hi + 1, m: 6, d: 30 });
  const byKey = new Map(days.map((d) => [d.key, d]));
  const rows = [];
  const add = (y, key, row) => {
    const base = rowId(y, key);
    let id = base, n = 2;
    while (rows.some((r) => r.id === id)) id = `${base}-${n++}`;
    rows.push({ id, ...row });
  };

  for (const y of years) {
    for (const e of EVENTS) {
      const span = [y - 1, y, y + 1];
      const alts = e.alt ? occurrences(e.alt, days, span) : [];
      // A Nanakshahi year runs from March, so 23 Poh of the year that began in March y-1 falls in January of y.
      for (const p of occurrences(e.primary, days, span).filter((d) => inYear(d, y))) {
        const day = byKey.get(ymdKey(p)) ?? p;
        const lines = [e.about, '', `Date rule: ${describeRule(e.primary)}${['lunar', 'solar', 'diwali'].includes(e.primary.type) ? ', worked out by the app from the sun and moon' : ''}.`];
        let review = e.review ?? '';
        if (e.alt) {
          const a = alts.slice().sort((x, z) => near(x, p) - near(z, p))[0];
          if (a && near(a, p) > 0) {
            lines.push(`Other date: ${pretty(a)} in the ${ALT} (${describeRule(e.alt)}).`);
            review ||= 'The calendars differ on this day.';
          } else lines.push(`The ${ALT} gives the same day.`);
        }
        if (closeCall(e.primary, day)) review ||= 'The moment that sets this day is close to sunrise, so some calendars may show the day next to it.';
        if (review) lines.push(`Needs review: ${review} Please ask your Gurdwara or a granthi which day your sangat keeps.`);
        const id = rowId(y, e.key), date = ymdKey(p);
        const checked = !review && (LUNAR_DAYS[id] === date || SGPC_DAYS[id] === date);
        if (checked) lines.push(CHECKED(y));
        add(y, e.key, { date, title: e.t[0], gurmukhi: e.t[1], category: e.cat, note: lines.join('\n'), checked: checked ? 'yes' : 'no', review: review ? 'needs review' : '' });
      }
    }

    // Sangrand: the Nanakshahi (2003) month start, with the Bikrami solar Sangrand as the other date. The two months
    // start on different days by design (the Bikrami one moves with the Sun), so that alone is no reason for a review:
    // the note names both days, and the app shows both (src/calendar/logic.ts calendarOf). The row is checked when the
    // jantri's Bikrami Sangrand is the Bikrami day we give; its own day is the fixed 2003 month start.
    for (let m = 0; m < 12; m++) {
      const p = nanakshahiDate(m, 1, y);
      const a = findSolar(days, m, 1).sort((x, z) => near(x, p) - near(z, p))[0];
      const differs = a && near(a, p) > 0;
      const lines = [SANGRAND_ABOUT(m), '', `Date rule: 1 ${MONTHS[m]} of the ${PRIMARY} calendar.`,
        differs ? `Other date: ${pretty(a)} in the ${ALT}, when the sun enters the next sign of the zodiac.` : `The ${ALT} gives the same day.`];
      const checked = !!a && JANTRI_MONTHLY.Sangrand.includes(ymdKey(a));
      if (checked) lines.push(`Checked: the published SGPC jantri for ${a.y} gives the same Bikrami Sangrand.`);
      add(y, `sangrand-${String(m + 1).padStart(2, '0')}`, { date: ymdKey(p), title: `Sangrand of ${monthLabel(m, 'nanakshahi')}`, gurmukhi: `${monthLabelGurmukhi(m, 'nanakshahi')} ਦੀ ਸੰਗਰਾਂਦ`, category: 'Sangrand', note: lines.join('\n'), checked: checked ? 'yes' : 'no', review: '' });
    }

    // Puranmashi, Masya and Panchami of every lunar month (sunrise rule), named with the purnimanta month.
    for (const [cat, paksh, tithi] of [['Puranmashi', 'sudi', 15], ['Masya', 'vadi', 15], ['Panchami', 'sudi', 5]]) {
      const want = paksh === 'sudi' ? tithi : tithi + 15;
      for (let i = 0; i < days.length; i++) {
        const d = days[i];
        if (!inYear(d, y)) continue;
        const hit = (d.tithi === want && !(days[i - 1] && days[i - 1].tithi === want)) || d.skipped.includes(want);
        if (!hit) continue;
        const ln = lunarOfTithi(days, i, want);
        const month = ln.month;
        // "Maghar (lunar month)": the lunar month is named with its calendar, so it is never read as the Nanakshahi
        // month of the same day (src/review/sangrand.ts monthLabel).
        const label = monthLabel(month, 'lunar', undefined, 'en', ln.adhik);
        const close = closeCall({ type: 'lunar' }, d);
        const lines = [MONTHLY[cat][1], '', `Date rule: ${cat} of ${label}, the day that begins with the ${cat === 'Panchami' ? 'fifth tithi' : cat === 'Masya' ? 'new moon tithi' : 'full moon tithi'} at sunrise in Amritsar (worked out by the app from the sun and moon).`];
        if (close) lines.push('Needs review: The tithi changes close to sunrise, so some calendars may show the day next to it.');
        const checked = !close && JANTRI_MONTHLY[cat].includes(d.key);
        if (checked) lines.push(CHECKED(y));
        add(y, `${cat.toLowerCase().slice(0, 5)}-${ln.adhik ? 'a' : ''}${String(month + 1).padStart(2, '0')}`, {
          date: d.key, title: `${cat} of ${label}`, gurmukhi: `${monthLabelGurmukhi(month, 'lunar', ln.adhik)} ਦੀ ${MONTHLY[cat][0]}`, category: cat,
          note: lines.join('\n'), checked: checked ? 'yes' : 'no', review: close ? 'needs review' : '' });
      }
    }
  }
  const order = ['Gurpurab', 'Shaheedi', 'Historical', 'Bhagat', 'Sangrand', 'Puranmashi', 'Masya', 'Panchami'];
  return rows.sort((a, b) => a.date.localeCompare(b.date) || order.indexOf(a.category) - order.indexOf(b.category) || a.id.localeCompare(b.id));
}
