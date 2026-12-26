// Which of the official recordings we list (src/data/seed/paath_links.json, SikhLive.com and SikhNet Play pages) are of which
// text. Written by hand from the titles and checked by src/readaudio/logic.test.mjs: a row stands under a bani only when
// its own title names that bani and no other. Left out on purpose:
//   - "Shabad Hazare" with nothing after it (there are two), "Savaiye" and "Sawaiyae" (there are several),
//   - "Ramkali Ki Vaar" for banis 99, 100 and 101 (the title does not say which of the three; it stays on their Angs),
//   - "Chandi Di Vaar" for bani 13 (the owner's rule in backend/baniaudio.test.js; it is in the Dasam list below),
//   - whole Nitnem collections, santhya (lessons) and simran, which are not one bani's paath.
// Nothing is copied: each opens on its own page inside the app.
const P = 'paath-sikhlive-';
const of = (...ids: string[]) => ids.map((x) => P + x);

export const BANI_LINKS: Record<number, string[]> = {
  2: of('jap-ji-sahib', 'jap-ji-sahib-giani-ram-singh-ji', 'jap-ji-sahib-harbans-singh-jagadhari-wale', 'jap-ji-sahib-bhai-jarnail-singh-damdami-taksal-nitnem', 'japuji-sahib', 'japji-sahib-gyani-nahar-singh-jee', 'jap-ji-sahib-bhai-tarlochan-singh-jee', 'jap-ji-sahib-nihang-giani-ran-singh-taruna-dal'),
  4: of('jaap-sahib', 'jaap-sahib-giani-ram-singh-ji', 'jaap-sahib-bhai-jarnail-singh-damdami-taksal-nitnem', 'jaap-sahib-bhai-jarnail-singh-damdami-taksal-wale', 'jaap-sahib-gyani-nahar-singh-jee', 'jaap-sahib-mehtab-singh-bamboi-wale', 'jaap-sahib-nihang-giani-ran-singh-taruna-dal'),
  5: of('shabad-hazare-patsahi10', 'shabad-hazaray-patshahi-10'),
  6: of('tav-prasad-savaiye', 'tav-prasad-savaiye-giani-ram-singh-ji', 'tav-prasad-savaiye-harbans-singh-jagadhari-wale', 'twaprasad-swayai', 'tva-prasaad-savaiye'),
  7: of('tva-prasad-svaiye-deenan'),
  9: of('benti-choupai', 'chaupai-sahib', 'chaupai-sahib-giani-ram-singh-ji', 'chaupai-pathshahi', 'kabio-bach-benti-chapui', 'choupaee-sahib', 'choupai-sahib', 'choupai-sahib-longversion', 'choupai-sahib-shortversion'),
  10: of('anand-sahib', 'anand-sahib-baba-baljeet-singh-dadu-sahib-wale', 'aanad-sahib', 'anand-sahib-harbans-singh-jagadhari-wale', 'anand-sahib-bhai-jarnail-singh-damdami-taksal-nitnem', 'anand-sahib-bhai-jarnail-singh-damdami-taksal-wale', 'anand-sahib-gyani-nahar-singh-jee', 'anand-sahib-nihang-giani-ran-singh-taruna-dal'),
  21: of('rehraas-sahib', 'rehraas-sahib-harbans-singh-jagadhari-wale', 'sampuran-rehiraas-sahib', 'rehraas-sahib-bhai-jarnail-singh-damdami-taksal-wale', 'rehras-sahib', 'rehras-sahib-classical-gurbani-kirtan'),
  23: of('sohila-sahib', 'kirtan-sohela', 'kirtan-sohelia', 'keertan-sohila-sahib', 'keertan-sohila-sahib-bhai-jarnail-singh-damdami-taksal-wale'),
  27: of('baareh-maah-maajh'),
  29: of('akaal-ustat'),
  31: of('sukhmani-sahib', 'sukhmani-sahib-bhai-jarnail-singh-damdami-taksal-wale', 'sukhmani-sahib-bhai-tarlochan-singh-jee', 'sukhmani-sahib-pishora-singh-damdami-taksal-wale', 'sukhmani-keertan'),
  33: of('bavan-akhri'),
  34: of('sidh-gosht', 'sidh-gost'),
  35: of('dakhnhi-oankar', 'dakhni-onkar'),
  38: of('ragmala', 'raagmala', 'raagmala-pishora-singh-damdami-taksal-wale'),
  77: of('salok-bhagat-kabir-ji'),
  78: of('salok-sheikh-farid-ke'),
  90: of('asa-di-war', 'bakshish-singh-patiala-wale-asa-di-war', 'balbir-singh-classical-asa-di-var', 'asa-di-war-gurmail-singh-hazoori-ragi-sri-darbar-sahib-amritsar', 'asa-di-vaar'),
  96: of('jaitsri-ki-vaari'),
  104: of('basant-ki-vaar', 'basant-ki-vaar-gyani-nahar-singh-jee', 'basant-ki-vaar-nihang-giani-ran-singh-taruna-dal'),
};

// Where those banis stand in Sri Guru Granth Sahib (the printed 1430 Angs), so an Ang offers them too. `ids` are for
// texts BaniDB has no bani of, or whose recording does not say which of its banis it is.
export type AngRange = { name: string; first: number; last: number; bani?: number; ids?: string[] };
export const ANG_AUDIO: AngRange[] = [
  { name: 'Japji Sahib', first: 1, last: 8, bani: 2 },
  { name: 'Sohila Sahib', first: 12, last: 13, bani: 23 },
  { name: 'Baareh Maah (Maajh)', first: 133, last: 136, bani: 27 },
  { name: 'Bavan Akhri', first: 250, last: 262, bani: 33 },
  { name: 'Sukhmani Sahib', first: 262, last: 296, bani: 31 },
  { name: 'Asa Di Vaar', first: 462, last: 475, bani: 90 },
  { name: 'Jaitsri Ki Vaar', first: 705, last: 710, bani: 96 },
  { name: 'Anand Sahib', first: 917, last: 922, bani: 10 },
  { name: 'Dakhni Oankar', first: 929, last: 938, bani: 35 },
  { name: 'Sidh Gosht', first: 938, last: 946, bani: 34 },
  { name: 'Ramkali Ki Vaar', first: 947, last: 968, ids: of('ramkali-ki-vaar', 'ramkali-di-vaar') },
  { name: 'Baareh Maah (Tukhari)', first: 1107, last: 1110, ids: of('baareh-maah-tukhari') },
  { name: 'Basant Ki Vaar', first: 1193, last: 1193, bani: 104 },
  { name: 'Salok Bhagat Kabir Ji', first: 1364, last: 1377, bani: 77 },
  { name: 'Salok Sheikh Farid Ke', first: 1377, last: 1384, bani: 78 },
  { name: 'Raagmala', first: 1429, last: 1430, bani: 38 },
];

// Whole Dasam banis, for a Dasam page or a Dasam bani with no recording of its own: said to be that, never as this page.
export const DASAM_AUDIO: string[] = of('dasam-banis', 'akaal-ustat', 'bachittar-natak', 'chandi-charittar', 'chandi-di-vaar', 'savaiye-nehaklank-avtar', 'shabad-hazaray-patshahi-10');
