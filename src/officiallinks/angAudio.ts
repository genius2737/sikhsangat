// Which official recordings (the Paath list, src/data/seed/paath_links.json) go with a page of a Granth, by Ang.
// Only recordings we already list are used: each opens from its own site inside the app, nothing is copied. The Ang
// ranges are the printed Guru Granth Sahib (1430 Angs). A page outside every range has no recording row.
// Dasam pages (src D) show the Dasam recordings, because the list names them by bani, not by page.

export type AngRange = { name: string; first: number; last: number; ids: string[] };

const SUKHMANI = [
  'paath-sikhlive-sukhmani-sahib', 'paath-sikhlive-sukhmani-sahib-bhai-jarnail-singh-damdami-taksal-wale',
  'paath-sikhlive-sukhmani-sahib-pishora-singh-damdami-taksal-wale', 'paath-sikhlive-sukhmani-sahib-bhai-tarlochan-singh-jee',
];

export const ANG_AUDIO: AngRange[] = [
  { name: 'Japji Sahib', first: 1, last: 8, ids: ['paath-sikhlive-jap-ji-sahib', 'paath-sikhlive-japuji-sahib', 'paath-sikhlive-japji-sahib-gyani-nahar-singh-jee'] },
  { name: 'Sohila Sahib', first: 12, last: 13, ids: ['paath-sikhlive-sohila-sahib', 'paath-sikhlive-keertan-sohila-sahib', 'paath-sikhlive-kirtan-sohelia'] },
  { name: 'Baareh Maah (Maajh)', first: 133, last: 136, ids: ['paath-sikhlive-baareh-maah-maajh'] },
  { name: 'Bavan Akhri', first: 250, last: 262, ids: ['paath-sikhlive-bavan-akhri'] },
  { name: 'Sukhmani Sahib', first: 262, last: 296, ids: SUKHMANI },
  { name: 'Asa Di Vaar', first: 462, last: 475, ids: ['paath-sikhlive-asa-di-war', 'paath-sikhlive-asa-di-vaar'] },
  { name: 'Jaitsri Ki Vaar', first: 705, last: 710, ids: ['paath-sikhlive-jaitsri-ki-vaari'] },
  { name: 'Anand Sahib', first: 917, last: 922, ids: ['paath-sikhlive-anand-sahib', 'paath-sikhlive-aanad-sahib'] },
  { name: 'Dakhni Oankar', first: 929, last: 938, ids: ['paath-sikhlive-dakhnhi-oankar', 'paath-sikhlive-dakhni-onkar'] },
  { name: 'Sidh Gosht', first: 938, last: 946, ids: ['paath-sikhlive-sidh-gosht', 'paath-sikhlive-sidh-gost'] },
  { name: 'Ramkali Ki Vaar', first: 947, last: 968, ids: ['paath-sikhlive-ramkali-ki-vaar', 'paath-sikhlive-ramkali-di-vaar'] },
  { name: 'Baareh Maah (Tukhari)', first: 1107, last: 1110, ids: ['paath-sikhlive-baareh-maah-tukhari'] },
  { name: 'Basant Ki Vaar', first: 1193, last: 1193, ids: ['paath-sikhlive-basant-ki-vaar', 'paath-sikhlive-basant-ki-vaar-gyani-nahar-singh-jee'] },
  { name: 'Salok Bhagat Kabir Ji', first: 1364, last: 1377, ids: ['paath-sikhlive-salok-bhagat-kabir-ji'] },
  { name: 'Salok Sheikh Farid Ke', first: 1377, last: 1384, ids: ['paath-sikhlive-salok-sheikh-farid-ke'] },
  { name: 'Raagmala', first: 1429, last: 1430, ids: ['paath-sikhlive-ragmala', 'paath-sikhlive-raagmala', 'paath-sikhlive-raagmala-pishora-singh-damdami-taksal-wale'] },
];

export const DASAM_AUDIO: string[] = [
  'paath-sikhlive-dasam-banis', 'paath-sikhlive-akaal-ustat', 'paath-sikhlive-bachittar-natak', 'paath-sikhlive-chandi-charittar',
  'paath-sikhlive-chandi-di-vaar', 'paath-sikhlive-savaiye-nehaklank-avtar', 'paath-sikhlive-shabad-hazaray-patshahi-10',
];

// The recording ids for an Ang, and the name of what they record. Two ranges can meet on one Ang (938): both are used.
export function audioForAng(ang: number): { names: string[]; ids: string[] } {
  const hit = ANG_AUDIO.filter((r) => ang >= r.first && ang <= r.last);
  return { names: hit.map((r) => r.name), ids: [...new Set(hit.flatMap((r) => r.ids))] };
}
