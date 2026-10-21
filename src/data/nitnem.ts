// BaniDB bani ids, verified against GET https://api.banidb.com/v2/banis on 2026-10-21 (see scripts/samples/banis.json).
// `token` is BaniDB's own slug for the bani; scripts/check-banidb.js uses it to re-check the ids.
export const NITNEM = [
  { id: 2, token: 'japji', title: 'Japji Sahib', when: 'Morning' },
  { id: 4, token: 'jaap', title: 'Jaap Sahib', when: 'Morning' },
  { id: 6, token: 'svaiye', title: 'Tav-Prasad Savaiye', when: 'Morning' },
  { id: 9, token: 'chaupai', title: 'Chaupai Sahib', when: 'Morning' },
  { id: 10, token: 'anand', title: 'Anand Sahib', when: 'Morning' },
  { id: 21, token: 'rehras', title: 'Rehras Sahib', when: 'Evening' },
  { id: 23, token: 'sohila', title: 'Kirtan Sohila', when: 'Night' },
];
