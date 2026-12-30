// Artist and author tests: the automatic rules, the dashboard's edits, bulk paste, the public views, export and import.
// Run: npm run test:artists (also part of `npm test --prefix backend`). Starts the server on a temporary data folder;
// nothing touches backend/data/. Links are placeholder paths on the real host; nothing is fetched.
const { pickPort } = require('./testport.js');
const { spawn } = require('child_process');
const fs = require('fs'); const os = require('os'); const path = require('path');
const A = require('./artists');
const L = require('./library');

let fail = false;
const ok = (c, msg) => { if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };
const throwsField = (fn, field) => { try { fn(); return false; } catch (e) { return e.field === field; } };

const enc = (s) => s.split('/').map(encodeURIComponent).join('/');
const url = (p) => `https://sikhlive.com/${enc(p)}`;
const track = (p, extra = {}) => L.cleanTrack({ id: L.trackId(url(p)), heading: 'Kirtan and Shabads', artist: 'Harjinder Singh', album: '', title: 'T', url: url(p), page: '', credit: 'Source: SikhLive.com', license: 'Written permission (test)', approved: true, ...extra });
const TRACKS = [
  track('Kirtan/Harjinder Singh/a.mp3', { title: 'Tati Vao Na Lagai' }), // 0 a person in the listing
  track('Kirtan/Joginder Singh Riar/Aaisi Marni Jo Mare/01 - Joginder Singh Riar - Aaisi Marni Jo Mare -Sikhlive.Com.mp3', { artist: 'Aaisi Marni Jo Mare', title: 'Aaisi Marni Jo Mare' }), // 1 album in the listing, name in the file and the link
  track('Kirtan/Anand Kaaraj/01 - Harjinder Singh - Laavan.mp3', { artist: 'Anand Kaaraj', title: 'Laavan' }), // 2 album in the listing, a known artist in the file
  track('Kirtan/Dya Singh/03 - Mool Mantr - Sloka.mp3', { artist: 'Dya Singh (Australia)', title: 'Sloka' }), // 3 person listed; the file's middle part is a title
  track('Kirtan/Mixes/04 - Some Title - Other Words.mp3', { artist: 'Mixes', title: 'Other Words' }), // 4 file middle part is not a name
  track('Dharmik song/artist/d/daler mehndi/300 Saal/Track01(SIKHLIVE.COM).mp3', { heading: 'Sikh Songs', artist: 'Various', title: 'Track01' }), // 5 link folder
  track('Kirtan/favorite shabad/Part-1/01-Dhan_ramdas_guru.mp3', { artist: 'Part', title: 'Dhan Ramdas Guru' }), // 6 placeholder, nothing stated
  track('Dharmik song/x/Special/mix/05 - Lil Sikhsta - Basanti Chola - Harjinder Singh - x.mp3', { heading: 'Sikh Songs', artist: 'Lil Sikhsta', title: 'Basanti Chola - Harjinder Singh' }), // 7 remix credit in the title
  track('Kirtan/Various/k.mp3', { artist: 'Various', title: 'Jo Mange Thakur Apne Te - Harjinder Singh' }), // 8 placeholder; known name after a dash
  track('Kirtan/Various/l.mp3', { artist: 'Various', title: 'Bhai Sahib Bhai Gurdev Singh Ji - Asa Di Vaar' }), // 9 Bhai Sahib prefix
  track('Kirtan/Various/m.mp3', { artist: 'Various', title: 'Shabad - Unknown Person' }), // 10 placeholder; unknown non-person after a dash
  track('Kirtan/Hans Raj Hans/n.mp3', { artist: 'Hans Raj Hans', title: 'Song' }), // 11 a real name the person test can't see: listing kept
];

// ---------- the rules ----------
const tidy = (s) => s.replace(/(^|[\s(\-&/])([a-z])/g, (_, a, b) => a + b.toUpperCase());
const known = A.knownArtists(TRACKS);
const auto = TRACKS.map((t) => A.autoArtist(t, known, tidy));
ok(auto[0].artist === 'Harjinder Singh' && auto[0].source === A.SOURCES.listing, 'a person in the listing is kept, noted as the listing');
ok(auto[1].artist === 'Joginder Singh Riar' && auto[1].source === A.SOURCES.file, 'an album in the listing gives way to the name in the file, when the link has the same folder');
ok(auto[2].artist === 'Harjinder Singh' && auto[2].source === A.SOURCES.file, 'an album in the listing gives way to a known artist named in the file');
ok(auto[3].artist === 'Dya Singh (Australia)', 'a person in the listing is never replaced by the file name');
ok(auto[4].artist === 'Mixes' && auto[4].source === A.SOURCES.listing, 'a file middle part that is not a name is ignored');
ok(auto[5].artist === 'Daler Mehndi' && auto[5].source === A.SOURCES.link, '"Various" filled from the .../artist/<letter>/<name>/ folder in the link');
ok(auto[6].artist === '' && auto[6].source === '', 'a placeholder with nothing stated stays unknown (never invented)');
ok(auto[7].artist === 'Lil Sikhsta', 'a name after a dash never replaces the listing (it can be a remix credit)');
ok(auto[8].artist === 'Harjinder Singh' && auto[8].source === A.SOURCES.title, 'a placeholder filled from a known artist after a dash in the title');
ok(auto[9].artist === 'Bhai Gurdev Singh Ji' && auto[9].source === A.SOURCES.title, '"Bhai Sahib ... Singh Ji" prefix names the singer');
ok(auto[10].artist === '', 'an unknown name after a dash is not trusted');
ok(auto[11].artist === 'Hans Raj Hans', 'a listing name that is not a placeholder is kept as listed');
ok(A.fileArtist(url('a/01 - Harjinder Singh - Dhan Guru - SikhLive.Com.mp3')) === 'Harjinder Singh' && A.fileArtist(url('a/01.mp3')) === '' && A.fileArtist('nope') === '', 'file name rule reads only "number - name - title"');
// The name last in the file, and the same person's folder (30 Dec 2026: 13 recordings of Joginder Singh Riar stood under Unknown ragi).
const last = (folder, file) => A.autoArtist(track(`Kirtan/${folder}/Album/${file}`, { artist: 'Various', title: 'x' }), known, tidy).artist;
ok(last('Joginder Singh Riar', '03 - Poota Mata Ki Asees - Bhai Joginder Singh Riar - SikhLive.Com.mp3') === 'Joginder Singh Riar' && last('Joginder Singh Riar', '01 - Gur Ka Darshan - Bhai Joginder Singh - SikhLive.Com.mp3') === 'Joginder Singh Riar', 'the name at the end of the file counts when its folder is the same person');
ok(last('Favourites', '01 - Gur Ka Darshan - Bhai Somebody Singh.mp3') === '' && last('Joginder Singh Riar', '01 - Gur Ka Darshan - Sandhu Singh.mp3') === '', 'another name, or no such folder: still unknown');
// The title shown: whole albums had the ragi's name as every title (30 Dec 2026); the file name holds the Shabad's.
const shownAs = (title, p) => L.titleShown({ title, url: url(p) });
ok(shownAs('Bhai Jasbir Singh', 'Kirtan/J/Bhai Jasbir Singh (Paonta Sahib)/Holi Kini Sant Sev/02 - Ram Rang Kade Utar Na Jaai - Bhai Jasbir Singh - SikhLive.Com.mp3') === 'Ram Rang Kade Utar Na Jaai', 'a title that is only the ragi gives way to the title in the file name');
ok(shownAs('Bhai Nirmal Singh Khalsa - GurmatChanan.com', 'Kirtan/N/Nirmal Singh Khalsa (Hazoori Ragi Amritsar)/EK NOOR/05 - Baajigar Dank Bajayee - Bhai Nirmal Singh Khalsa - GurmatChanan.com.mp3') === 'Baajigar Dank Bajayee' && shownAs('Sakhi Aao Sakhi - SikhSangeet.Com', 'Kirtan/a.mp3') === 'Sakhi Aao Sakhi', "another site's mark leaves the title");
for (const [title, p] of [['Gobind Singh Aayo Hai', 'Kirtan/A/Amarjit Singh Taan/Gobind Singh Aayo Hai/01 - Amarjeet Singh Taan - Gobind Singh Aayo Hai - SikhLive.Com.mp3'], ['Badshah Darvesh Gur Govind Singh', 'Kirtan/H/Harbans Singh (Jagadhari Wale)/Badshah Darvesh Gur Govind Singh/01 - Bhai Harbans Singh - Badshah Darvesh Gur Govind Singh - SikhLive.Com.mp3'],
  ['Dhur Ki Baani Aai - Ravinder Singh', 'Kirtan/Hazoori Ragis/01 - Hazoori Ragis - Dhur Ki Baani Aai - Ravinder Singh.mp3'], ['Part 02', 'Kirtan/P/Professor X Singh/Divan 1/Part 02.mp3'], ['Bhai Jasbir Singh', 'Kirtan/J/Bhai Jasbir Singh/01 - Bhai Jasbir Singh.mp3']])
  ok(shownAs(title, p) === title, `the title "${title}" stays as it is`);
{ const t = track('Kirtan/J/Bhai Jasbir Singh (Paonta Sahib)/Holi/02 - Ram Rang Kade Utar Na Jaai - Bhai Jasbir Singh - SikhLive.Com.mp3', { artist: 'Bhai Jasbir Singh', title: 'Bhai Jasbir Singh' }), ix = L.buildIndex(L.makeLibrary([t]));
  ok(ix.track(t.id).title === 'Ram Rang Kade Utar Na Jaai' && ix.tracks({ q: 'ram rang' }).total === 1 && ix.track(t.id).artist === 'Bhai Jasbir Singh', 'the app is given that title, and the search finds it'); }
ok(A.linkArtist(url('Dharmik song/artist/h/hans raj hans/x/01.mp3')) === 'hans raj hans' && A.linkArtist(url('Kirtan/H/Y/01.mp3')) === '', 'link rule needs the artist/<letter>/ folders');
ok(A.isPlaceholder('Various') && A.isPlaceholder('Path sahib') && A.isPlaceholder('') && !A.isPlaceholder('Harjinder Singh'), 'placeholders recognised');
ok(A.SGGS_WRITERS.length === 35 && A.SGGS_WRITERS.includes('Guru Arjan Dev Ji') && A.SGGS_WRITERS.includes('Bhagat Kabir Ji') && !A.SGGS_WRITERS.some((w) => /Gobind/.test(w)), 'author list: the writers of Guru Granth Sahib only');

// ---------- edits ----------
const id1 = TRACKS[6].id, id2 = TRACKS[1].id;
let c = A.setCredit({}, { id: id1, artist: '  Bhai  Harjinder Singh Ji ', artistGurmukhi: 'ਭਾਈ ਹਰਜਿੰਦਰ ਸਿੰਘ ਜੀ', author: 'guru arjan dev ji', note: 'Owner listened' });
ok(c.tracks[id1].artist === 'Bhai Harjinder Singh Ji' && c.tracks[id1].author === 'Guru Arjan Dev Ji' && c.tracks[id1].note === 'Owner listened', 'an edit is tidied; author takes the canonical spelling');
ok(throwsField(() => A.setCredit({}, { id: id1, artist: 'ਹਰਜਿੰਦਰ' }), 'artist'), 'artist must be Roman letters');
ok(throwsField(() => A.setCredit({}, { id: id1, artistGurmukhi: 'Harjinder' }), 'artistGurmukhi'), 'the Gurmukhi spelling must be Gurmukhi');
ok(throwsField(() => A.setCredit({}, { id: id1, author: 'Bhai Harjinder Singh' }), 'author'), 'author must be a writer of Guru Granth Sahib (no guesses)');
ok(throwsField(() => A.setCredit({}, { id: 'nope', artist: 'X Singh' }), 'id') && throwsField(() => A.setCredit({}, { id: id1, artist: 5 }), 'artist'), 'bad id or value refused');
ok(throwsField(() => A.setCredit({}, { id: id1, artist: 'x'.repeat(121) }), 'artist'), 'artist at most 120 characters');
const blank = A.setCredit({}, { id: id2, artist: '' });
ok(blank.tracks[id2].artist === '', 'an empty artist is kept: it marks a wrong automatic name as not known');
ok(!(id1 in A.setCredit(c, { id: id1, artist: null, artistGurmukhi: null, author: null, note: null }).tracks), 'null on every field puts the track back to automatic');
const shown = A.resolveAll(TRACKS, A.cleanCredits({ tracks: { ...c.tracks, ...blank.tracks } }), { tidy });
ok(shown[6].artist === 'Bhai Harjinder Singh Ji' && shown[6].artistSource === `${A.SOURCES.dashboard}: Owner listened` && shown[6].artistGurmukhi && shown[6].author === 'Guru Arjan Dev Ji' && shown[6].edited, 'a dashboard edit wins, with its source note');
ok(shown[1].artist === '' && shown[1].artistSource === '' && shown[1].artistGurmukhi === '', 'an edit to "not known" hides the automatic name');
const sum = A.summary(shown);
ok(sum.total === 12 && sum.withArtist + sum.withoutArtist === 12 && sum.withoutArtist === 2 && sum.authors === 1 && sum.bySource[A.SOURCES.dashboard] === 1, 'summary counts tracks with and without an artist, by source');
ok(Object.keys(A.cleanCredits({ tracks: { nope: { artist: 'X' }, [id1]: { artist: 'ਹ' }, [id2]: { artist: 'Ok Singh' } } }).tracks).join() === id2, 'reading the stored file drops bad entries');
let threw = ''; try { A.cleanCredits({ tracks: { [id1]: { author: 'Nobody' } } }, { strict: true }); } catch (e) { threw = e.message; }
ok(/author|writer/i.test(threw), 'an import refuses a bad entry and names it');

// ---------- bulk ----------
const ids = new Set(TRACKS.map((t) => t.id));
let b = A.parseBulk(`# a comment\n\n${id1} | Bhai Gurdev Singh Ji | ਭਾਈ ਗੁਰਦੇਵ ਸਿੰਘ ਜੀ\n${id2}\tJoginder Singh Riar\n${TRACKS[5].id}, Daler Mehndi\n${TRACKS[4].id} | `, ids);
ok(b.errors.length === 0 && b.changes.length === 3 && b.changes[0].artistGurmukhi === 'ਭਾਈ ਗੁਰਦੇਵ ਸਿੰਘ ਜੀ' && b.changes[1].artist === 'Joginder Singh Riar' && b.changes[2].artist === 'Daler Mehndi', 'bulk: | or tab or a comma after the id; comments and empty names skipped');
b = A.parseBulk(`${id1} | Ok Singh\nnot an id | X\n${'f'.repeat(12)} | X\n${id1} | Twice Singh\n${id2} | ਗੁਰਮੁਖੀ`, ids);
ok(b.errors.map((e) => e.line).join() === '2,3,4,5', 'bulk: every bad line is reported with its number (no id, unknown id, twice, not Roman)');
ok(A.applyBulk({}, [{ id: id1, artist: 'A Singh' }, { id: id2, artist: 'B Singh' }]).tracks[id2].artist === 'B Singh', 'bulk changes applied together');

// ---------- the index ----------
{
  const idx = L.buildIndex(L.makeLibrary(TRACKS), {}, { tracks: { [id1]: { artist: 'Bhai Gurdev Singh Ji', artistGurmukhi: 'ਭਾਈ ਗੁਰਦੇਵ ਸਿੰਘ ਜੀ' } } });
  const all = idx.artists();
  ok(all[all.length - 1].id === A.UNKNOWN_ID && all[all.length - 1].name === '' && all.slice(0, -1).every((a) => a.name), 'artists list: Unknown artist (id unknown-artist) last');
  ok(all.find((a) => a.name === 'Bhai Gurdev Singh Ji').gurmukhi === 'ਭਾਈ ਗੁਰਦੇਵ ਸਿੰਘ ਜੀ' && all.find((a) => a.name === 'Harjinder Singh').count === 3, 'artists list: counts and the Gurmukhi spelling');
  const unk = idx.tracks({ artist: A.UNKNOWN_ID });
  ok(unk.total === 1 && unk.tracks.every((t) => t.artist === '' && t.artistId === A.UNKNOWN_ID), 'tracks with no artist open under Unknown artist, never hidden');
  const t = idx.track(id1);
  ok(t.artist === 'Bhai Gurdev Singh Ji' && t.artistGurmukhi && t.artistSource === A.SOURCES.dashboard && t.author === '' && t.credit === 'Source: SikhLive.com', 'a track carries artist, Gurmukhi, source note and author, and keeps its source credit');
  ok(idx.tracks({ q: 'aaisi marni' }).tracks[0].artist === 'Joginder Singh Riar' && idx.tracks({ q: 'joginder' }).total === 1, 'search finds the shown artist');
  ok(idx.tracks({ q: 'anand kaaraj' }).total === 1, 'search still finds the SikhLive listing name');
  const off = L.buildIndex(L.makeLibrary(TRACKS), { artists: { 'Anand Kaaraj': false } });
  ok(!off.track(TRACKS[2].id), 'an artist switch saved under the old listing name still works');
  const adm = idx.admin();
  ok(adm.unknownArtist === 1 && !adm.artists.some((a) => !a.name), 'admin: unknown count, no nameless switch row');
  const cr = idx.credits();
  ok(cr.total === 12 && cr.withoutArtist === 1 && cr.tracks.every((x) => 'listedAs' in x && 'artistSource' in x) && cr.writers.length === 35, 'admin credits view: every track with its listing name and source');
}

// ---------- the server ----------
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-artists-'));
fs.writeFileSync(path.join(dir, 'library.json'), JSON.stringify(L.makeLibrary(TRACKS)));
const port = pickPort(4800, 90);
const base = `http://localhost:${port}`;
const srv = spawn(process.execPath, ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'testpw' }, stdio: ['ignore', 'pipe', 'pipe'] });
let logs = ''; srv.stdout.on('data', (d) => logs += d); srv.stderr.on('data', (d) => logs += d);
const j = async (m, p, body, t) => { const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: body ? JSON.stringify(body) : undefined }); return { s: r.status, j: await r.json().catch(() => ({})) }; };
const wait = () => new Promise((r) => setTimeout(r, 30)); // file times must differ for the server to reload

(async () => {
  // Wait up to 60 s for the server to start (it can take over 20 s on a busy machine, as in kirat.test.js).
  for (let i = 0; i < 400; i++) { try { await fetch(base + '/api/version'); break; } catch { await new Promise((r) => setTimeout(r, 150)); } }
  let r = await j('POST', '/api/admin/login', { password: 'testpw' }); const t = r.j.token;
  r = await j('GET', '/api/admin/config', null, t); await j('PUT', '/api/admin/config', { ...r.j, feat_library: 'on' }, t);

  r = await j('GET', '/api/library/track/' + id2);
  ok(r.s === 200 && r.j.artist === 'Joginder Singh Riar' && r.j.artistSource === A.SOURCES.file && r.j.credit === 'Source: SikhLive.com', 'app: a track carries the checked artist with its source note and the source credit');
  r = await j('GET', '/api/library/artists');
  ok(r.j.artists.at(-1).id === A.UNKNOWN_ID && r.j.artists.at(-1).count === 2, 'app: the artists list (all headings) ends with Unknown artist');
  r = await j('GET', '/api/library/tracks?artist=' + A.UNKNOWN_ID); ok(r.j.total === 2 && r.j.tracks.some((x) => x.id === id1), 'app: Unknown artist opens its tracks');
  r = await j('GET', '/api/library/albums?artist=' + A.UNKNOWN_ID); ok(r.s === 200 && r.j.artist === '' && r.j.albums.length === 1, 'app: Unknown artist has albums like any other');

  r = await j('GET', '/api/admin/library/credits'); ok(r.s === 401, 'credits need a sign-in');
  r = await j('PUT', '/api/admin/library/credits', { id: id1, artist: 'X Singh' }); ok(r.s === 401, 'credit edits need a sign-in');
  r = await j('GET', '/api/admin/library/credits', null, t);
  ok(r.s === 200 && r.j.total === 12 && r.j.withoutArtist === 2 && r.j.shownWithoutArtist === 2 && r.j.tracks.length === 12, 'dashboard: counts with and without an artist, and every track');
  await wait();
  r = await j('PUT', '/api/admin/library/credits', { id: id1, artist: 'Bhai Gurdev Singh Ji', artistGurmukhi: 'ਭਾਈ ਗੁਰਦੇਵ ਸਿੰਘ ਜੀ', author: 'Guru Ram Das Ji' }, t);
  ok(r.s === 200 && r.j.withoutArtist === 1 && r.j.authors === 1, 'dashboard: one quick edit');
  ok(fs.existsSync(path.join(dir, 'library-credits.json')) && !JSON.parse(fs.readFileSync(path.join(dir, 'library.json'), 'utf8')).tracks.some((x) => 'author' in x), 'edits live in library-credits.json, library.json is untouched');
  r = await j('GET', '/api/library/track/' + id1);
  ok(r.j.artist === 'Bhai Gurdev Singh Ji' && r.j.artistGurmukhi === 'ਭਾਈ ਗੁਰਦੇਵ ਸਿੰਘ ਜੀ' && r.j.author === 'Guru Ram Das Ji' && r.j.artistSource === A.SOURCES.dashboard, 'app sees the edit');
  r = await j('PUT', '/api/admin/library/credits', { id: id1, author: 'Someone' }, t); ok(r.s === 400 && r.j.field === 'author', 'a bad author is refused with its field');
  r = await j('PUT', '/api/admin/library/credits', { id: 'ffffffffffff', artist: 'X Singh' }, t); ok(r.s === 404 && r.j.field === 'id', 'an unknown track is refused');

  await wait();
  r = await j('POST', '/api/admin/library/credits/bulk', { text: `${id2} | Ok Singh\nbad line` }, t);
  ok(r.s === 400 && r.j.errors.length === 1 && r.j.errors[0].line === 2, 'bulk: a bad line is reported and nothing changes');
  r = await j('GET', '/api/library/track/' + id2); ok(r.j.artist === 'Joginder Singh Riar', 'bulk: really nothing changed');
  r = await j('POST', '/api/admin/library/credits/bulk', { text: `# fill\n${id2} | Bhai Joginder Singh Riar | ਭਾਈ ਜੋਗਿੰਦਰ ਸਿੰਘ ਰਿਆੜ\n${TRACKS[4].id} |` }, t);
  ok(r.s === 200 && r.j.updated === 1 && r.j.tracks.find((x) => x.id === id2).artist === 'Bhai Joginder Singh Riar', 'bulk: the pasted list is applied');
  r = await j('POST', '/api/admin/library/credits/bulk', { text: '# nothing\n' }, t); ok(r.s === 400 && r.j.field === 'text', 'bulk: an empty list is refused');

  // export and import carry the edits
  r = await j('GET', '/api/admin/export', null, t);
  const exp = r.j;
  ok(exp.libraryCredits && exp.libraryCredits.format === A.FORMAT && exp.libraryCredits.tracks[id1].author === 'Guru Ram Das Ji', 'export includes the library artist and author edits');
  await wait();
  r = await j('POST', '/api/admin/import', { format: 'sangat-saathi-content', collections: {}, libraryCredits: { tracks: { [id1]: { author: 'Nobody' } } } }, t);
  ok(r.s === 400, 'import refuses bad library edits');
  r = await j('GET', '/api/library/track/' + id1); ok(r.j.author === 'Guru Ram Das Ji', 'a refused import changes nothing');
  r = await j('PUT', '/api/admin/library/credits', { id: id1, artist: null, artistGurmukhi: null, author: null }, t);
  ok(r.j.withoutArtist === 2 && r.j.tracks.find((x) => x.id === id1).artist === '', 'reset to automatic');
  await wait();
  r = await j('POST', '/api/admin/import', { format: 'sangat-saathi-content', collections: {}, libraryCredits: exp.libraryCredits }, t);
  ok(r.s === 200 && r.j.libraryCredits === 2, 'import puts the exported edits back');
  r = await j('GET', '/api/library/track/' + id1); ok(r.j.author === 'Guru Ram Das Ji', 'the app sees the imported edits');
  r = await j('POST', '/api/admin/import', { format: 'sangat-saathi-content', collections: {} }, t);
  r = await j('GET', '/api/library/track/' + id1); ok(r.j.author === 'Guru Ram Das Ji', 'an import without the block leaves the edits alone');

  // The dashboard page still parses and has the Artists card.
  const html = fs.readFileSync(path.join(__dirname, 'admin.html'), 'utf8');
  const script = html.slice(html.indexOf('<script>') + 8, html.lastIndexOf('</script>'));
  let parses = true; try { new Function(script); } catch (e) { parses = false; console.error(e.message); }
  ok(parses, 'admin.html script parses');
  ok(/function artistsCard/.test(script) && /\/admin\/library\/credits\/bulk/.test(script) && /Without artist/.test(script), 'admin.html has the Artists card with the missing list and bulk paste');

  srv.kill();
  if (fail) { console.error(logs); process.exit(1); }
  console.log('\nok  : all artist backend tests passed');
})().catch((e) => { console.error(e); srv.kill(); process.exit(1); });
