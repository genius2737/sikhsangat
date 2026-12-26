#!/usr/bin/env node
// Takes the second copy of a recording off the lists (owner, 26 Dec 2026: "whatever duplicates are there, you can remove").
//
//   DATA_DIR=<data folder> node backend/scripts/remove-copies.js
//
// The 24 pairs below were found on the live list: the same reader, the same bani and the same length to a thousandth of a
// second, once in the reader's whole Nitnem and once by itself (docs/PAATH-AUDIO.md). The one in the whole set stays. No file is
// touched: it is the dashboard's own Delete (backend/kirtanremoved.js), so Kirtan library > Removed can restore each one.
// A copy goes only while the recording that stays is on the list, and one the owner restored is not taken again.
// Safe to run any number of times, with the server running or stopped.
const fs = require('fs');
const path = require('path');
const removed = require('../kirtanremoved');
const { writeAtomic } = require('../atomicjson');

// [stays, goes]
const PAIRS = [
  // Giani Nahar Singh: Japji, Jaap, Savaiye, Chaupai, Anand, Basant Ki Vaar
  ['710ac9a8ecca', '4054ff309eca'], ['6543c9a20f20', 'de6fac835e78'], ['a5ff0aca6965', 'e90845c0e9af'], ['4af9ba50edc6', '40cd59f02068'], ['bcc8188e74b7', 'e3380bbf436c'], ['3c4ca3712c72', 'a31d14dac46d'],
  // Harbans Singh (Jagadhari Wale): Savaiye, Chaupai, Anand (his two Japji and two Rehras are different readings and stay)
  ['d47702ba1cd6', 'edb534ac47b8'], ['716256b29371', 'a98574cd6a57'], ['a2064f48ea8e', '0fd8dce08f07'],
  // Damdami Taksal (Bhindran): Japji, Jaap, Savaiye, Chaupai, Anand, Rehras, Sohila
  ['ff725f29c707', 'a2ada1a19a39'], ['5740ed9e754f', '510e0ba644b9'], ['e7cf729db732', '8c38d53d10b0'], ['697ee4e8f673', '1e0da24a1b62'], ['7b82eaf12ba9', '3a9ac69ae2b5'], ['1e90ba463604', '49ea146f85b5'], ['1400b331fdcb', 'd862ccb3496d'],
  // Jarnail Singh (Damdami Taksal): the same seven
  ['1a258f97a505', 'f87f8ff35108'], ['519a08bc747f', 'ff170347c9f9'], ['cd34fab7486d', '49bbfed6ced9'], ['4c5da129d1b0', 'fa025285e445'], ['bc926ca7f787', '1925d51d4bfe'], ['8f28aa88d385', 'bdd7cd3d1e3c'], ['41de6a172cc7', '7d519e170b7b'],
  // Joginder Singh Riar: Rukhi Sukhi Khae Ke
  ['5538e9dcc934', 'd82ccfa594a9'],
];

function removeCopies(dir, log = () => {}) {
  const lib = JSON.parse(fs.readFileSync(path.join(dir, 'library.json'), 'utf8').replace(/^\uFEFF/, ''));
  const byId = new Map((lib.tracks || []).map((t) => [t.id, t]));
  const store = removed.create(dir, { log }), blocked = store.blocked();
  const doneFile = path.join(dir, 'copies-removed.json');
  let done = []; try { done = JSON.parse(fs.readFileSync(doneFile, 'utf8')); } catch { /* the first time */ }
  const go = PAIRS.filter(([stays, goes]) => byId.has(stays) && byId.has(goes) && !blocked.has(`library:${stays}`) && !blocked.has(`library:${goes}`) && !done.includes(goes)).map(([, goes]) => byId.get(goes));
  if (!go.length) return 0;
  const n = store.remove(go.map((t) => ({ id: `library:${t.id}`, title: t.title, ragi: t.artist })));
  writeAtomic(doneFile, JSON.stringify([...new Set([...done, ...go.map((t) => t.id)])]));
  return n;
}
module.exports = { removeCopies, PAIRS };

if (require.main === module) {
  try {
    if (!process.env.DATA_DIR) throw new Error('DATA_DIR is not set');
    const n = removeCopies(process.env.DATA_DIR);
    console.log(n ? `Copies taken off the lists: ${n}` : 'No copies were left to take off.');
  } catch (e) { console.error(`Copies not changed: ${e.message}`); process.exit(1); }
}
