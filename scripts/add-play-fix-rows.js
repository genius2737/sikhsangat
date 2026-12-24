// Adds official SikhNet Play recordings of Bhai Gurdas Ji Vaaran, Bhai Nand Lal Ji, Bachittar Natak and other Dasam
// banis to src/data/seed/paath_links.json as "needs review" rows: kept for the owner, left out of the app until the
// owner sets them to shown. Each page is really read first (backend/pageaudio.js, the app's own reader) and a row is
// added only when the page answers with recordings. Nothing is downloaded. Safe to run again: existing ids are kept.
//   node scripts/add-play-fix-rows.js
const fs = require('fs');
const path = require('path');
const pa = require('../backend/pageaudio');
// RETIRED 24 Dec 2026: starter link lists may not hold /track/ links (backend/officiallinks.test.js), so these rows now
// live in bani_audio.json and docs/bani-audio-missing.md. Running this would put them back and fail that test.
if (require.main === module) { console.error('add-play-fix-rows.js is retired, see docs/bani-audio-missing.md'); process.exit(1); }
const FILE = path.join(__dirname, '..', 'src', 'data', 'seed', 'paath_links.json');

const GROUP = 'SikhNet Play: Vaaran, Bhai Nand Lal Ji and Dasam Bani';
// [track page slug, title as the row shows it]
const WANT = [
  ['vaara-bhai-gurdas-ji-0', 'Bhai Gurdas Ji Vaaran (Bhai Gurcharan Singh Fakar)'],
  ['vaara-bhai-gurdas-ji-pauri-19-20', 'Bhai Gurdas Ji Vaaran, Pauri 19 and 20 (Bhai Gurcharan Singh Fakar)'],
  ['bhai-nand-lal-ji-full-recording', 'Bhai Nand Lal Ji, full recording (Sant Sujan Singh)'],
  ['deen-duniya-gazal-bhai-nand-lal-ji', 'Bhai Nand Lal Ji, Deen Duniya (Bhai Manpreet Singh Mehatpur Wale)'],
  ['ghazal-dil-agar-bhai-nand-lal-goya-diwan-e-goya', 'Bhai Nand Lal Ji, Dil Agar, Diwan-e-Goya (Parminder Singh, Australia)'],
  ['bachittar-natak', 'Bachittar Natak (Giani Bhai Mehtab Singh)'],
  ['bachitarnatak-318-dussehra-path-mahatam', 'Bachittar Natak, Dussehra Path Mahatam 3 of 18 (Giani Partap Singh)'],
  ['3-selections-sri-bachittar-natak-dussehra-mahattam-paath-2019', 'Selections from Bachittar Natak, Dussehra Mahattam Paath 2019 (Nihung Santhia)'],
  ['chandi-di-vaar', 'Chandi Di Vaar (Giani Bhai Mehtab Singh)'],
  ['chandi-di-vaar-part-1', 'Chandi Di Vaar, part 1 (Bhai Balbir Singh)'],
  ['chandi-di-vaar-part-2', 'Chandi Di Vaar, part 2 (Bhai Balbir Singh)'],
  ['akaal-ustat-0', 'Akaal Ustat (Giani Bhai Mehtab Singh)'],
  ['akaal-ustat', 'Akaal Ustat (Giani Parwinderpal Singh Buttar)'],
  ['1-jaap-sahib-dussehra-mahattam-paath-2019', 'Jaap Sahib, Dussehra Mahattam Paath 2019 (Nihung Santhia)'],
  ['7-selections-giaan-parbodh-dussehra-mahattam-paath-2019', 'Selections from Giaan Parbodh, Dussehra Mahattam Paath 2019 (Nihung Santhia)'],
  ['8-selections-chaubis-avtar-dussehra-mahattam-paath-2019', 'Selections from Chaubis Avtar, Dussehra Mahattam Paath 2019 (Nihung Santhia)'],
  ['9-selections-raam-avtar-dussehra-mahattam-paath-2019', 'Selections from Raam Avtar, Dussehra Mahattam Paath 2019 (Nihung Santhia)'],
];

(async () => {
  const rows = JSON.parse(fs.readFileSync(FILE, 'utf8'));
  const have = new Set(rows.map((r) => r.id));
  const urls = new Set(rows.map((r) => r.url));
  const today = new Date().toISOString().slice(0, 10);
  const reader = pa.create();
  let added = 0;
  for (const [slug, title] of WANT) {
    const url = `https://play.sikhnet.com/track/${slug}`;
    const id = `paath-sikhnet-${slug}`.slice(0, 80).replace(/-+$/, '');
    if (have.has(id) || urls.has(url)) { console.log('kept   ', slug); continue; }
    const r = await reader.read(url, { fresh: true });
    const ok = r.status === 200 && r.body.tracks.some((t) => t.page === url || t.title);
    console.log(ok ? 'read ok' : `SKIPPED ${r.status}`, slug, ok ? `${r.body.tracks.length} recordings` : JSON.stringify(r.body));
    if (!ok) continue;
    rows.push({ id, title, section: 'Paath', group: GROUP, site: 'SikhNet', url, credit: 'SikhNet (play.sikhnet.com)', opens: 'official page',
      status: 'needs review', license: 'owner to ask', checked: 'HTTP 200 (read by the app\'s own recordings reader)', checkedOn: today });
    added++;
  }
  fs.writeFileSync(FILE, JSON.stringify(rows, null, 2) + '\n');
  console.log('added', added, 'rows, all needs review');
})();
