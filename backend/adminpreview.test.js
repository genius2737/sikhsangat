// Preview and Feature check in the dashboard (backend/adminpreview.js): the copies of app values match the app's own
// files, the affirmation preview keeps the safety limits (3 flashes a second, soft fades, capped volume), the harmonium
// sound is the app's own (sample for sample), every item preview escapes what it shows, every feat_ switch has a check,
// and the admin-only endpoint GET /api/admin/preview/affirmations. Nothing is downloaded, stored or proxied.
// Run: npm run test:admin-preview (also part of `npm test --prefix backend`). Needs Node 22.18+ (imports the app's .ts).
// Starts the server on a temporary data folder; nothing touches backend/data/.
const { pickPort } = require('./testport.js');
const { spawn } = require('child_process');
const fs = require('fs'); const os = require('os'); const path = require('path');
const { pathToFileURL } = require('url');
const V = require('./adminpreview');

const ROOT = path.join(__dirname, '..');
const app = (rel) => import(pathToFileURL(path.join(ROOT, rel)).href);
let fail = false;
const ok = (c, msg) => { if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

(async () => {
  // ---------- copies of app values ----------
  const { NITNEM, ARDAS } = await app('src/data/nitnem.ts');
  ok(same(V.NITNEM, NITNEM.map((b) => ({ id: b.id, title: b.title, gurmukhi: b.gurmukhi, when: b.when }))), 'Nitnem banis match src/data/nitnem.ts');
  ok(same(V.nitnemList({ feat_nitnem_ardas: 'on' }), [...NITNEM, ARDAS].map((b) => ({ id: b.id, title: b.title, gurmukhi: b.gurmukhi, when: b.when }))) && V.nitnemList({ feat_nitnem_ardas: 'off' }).length === NITNEM.length, 'L19: the preview lists 8 banis with Ardas last, as the app does, and 7 with Ardas switched off');

  const H = await app('src/harmonium/logic.ts');
  const inputs = ['S R G M P D N S\'', 'S:2 - R:0.5 _ G+P | M# ||', "N, S r g M# d n S''", 'S - - -', '- S', 'X', 'S:0', 'm', "S',", '_', 'S+S+G', ''];
  ok(inputs.every((t) => same(V.parseSargam(t), H.parseSargam(t))), 'sargam notation is read exactly as parseSargam in src/harmonium/logic.ts');
  ok(V.beatMs(80) === H.beatMs(80) && V.clampBpm(500) === H.clampBpm(500) && V.BASE_MIDI === H.BASE_MIDI && V.MIDDLE_SA === H.MIDDLE_SA, 'tempo and pitch base match the app');
  let plan = V.harmoniumPlan('S R:2 _ S+G', '60');
  ok(plan.notes.length === 4 && plan.notes[0].midis[0] === 60 && plan.notes[1].start === 1000 && plan.notes[1].dur === 2000 && plan.notes[2].rest && same(plan.notes[3].midis, [60, 64]) && plan.ms === 5000, 'harmonium plan: middle Sa is C4, beats become ms, rests and chords kept');
  ok(V.harmoniumPlan('S Q', '60').errors.length === 1 && V.harmoniumPlan('S Q', '60').notes.length === 0, 'bad notation plays nothing and says why');
  const audioTs = fs.readFileSync(path.join(ROOT, 'src/harmonium/audio.ts'), 'utf8');
  const num = (name) => Number((new RegExp(`const ${name} = ([\\d.]+)`).exec(audioTs) || [])[1]);
  ok(num('ATTACK_MS') === V.SOUND.ATTACK_MS && num('RELEASE_MS') === V.SOUND.RELEASE_MS && num('VOICE_GAIN') === V.SOUND.VOICE_GAIN, 'soft attack, release and gain match src/harmonium/audio.ts');
  // The browser's notes are the app's bundled files, sample for sample (the files are 16-bit, so compare after rounding).
  const NAMES = ['C', 'Cs', 'D', 'Ds', 'E', 'F', 'Fs', 'G', 'Gs', 'A', 'As', 'B'];
  const wavSamples = (f) => { const b = fs.readFileSync(f); const n = (b.length - 44) / 2; const out = new Int16Array(n); for (let i = 0; i < n; i++) out[i] = b.readInt16LE(44 + i * 2); return out; };
  let soundOk = true;
  for (const m of [43, 55, 60, 61, 69, 78, 90]) {
    const want = wavSamples(path.join(ROOT, 'assets/harmonium', `${NAMES[m % 12]}${Math.floor(m / 12) - 1}.wav`));
    const got = V.renderNote(m);
    if (!got || got.length !== want.length || got.some((v, i) => Math.max(-32768, Math.min(32767, Math.round(v * 32767))) !== want[i])) { soundOk = false; console.error('  note differs:', m); }
  }
  ok(soundOk, 'harmonium notes are the same sound as assets/harmonium/*.wav (G2, G3, C4, C#4, A4, F#5, F#6)');
  ok(V.renderNote(42) === null && V.renderNote(91) === null && V.HARMONIUM_MAX_VOLUME <= 0.8, 'no note outside the app range; preview volume capped');

  const A = await app('src/affirmations/logic.ts');
  const S = await app('src/affirmations/strings.ts');
  // Completely silent ('still') is made by the phone itself from its own voice, which a browser does not hand over: the dashboard's
  // preview has every other mode of the app, and must not offer that one.
  const MODES = A.MODES.filter((m) => m !== 'still');
  ok(MODES.length === A.MODES.length - 1 && !V.PHONE.MODES.includes('still') && !('still' in V.MODE_TEXT.phone), 'the preview does not offer the mode it cannot play');
  ok(same(V.PHONE.SPEEDS, A.SPEEDS) && V.PHONE.FADE_MS === A.FADE_MS && V.PHONE.FLASH_MS === A.FLASH_MS && V.PHONE.MIN_FLASH_GAP_MS === A.MIN_FLASH_GAP_MS
    && V.PHONE.SAFE_MAX === A.SAFE_MAX && V.PHONE.SILENT_VOICE === A.SILENT_VOICE && V.PHONE.NOISE_BED === A.NOISE_BED && V.PHONE.WHISPER_MIN === A.WHISPER_MIN
    && V.PHONE.WHISPER_RATIO === A.WHISPER_RATIO && V.PHONE.VOICE_VOLUME === A.DEFAULT_PREFS.voiceVolume && same(V.PHONE.MODES, MODES) && same(V.PHONE.THEMES, [...A.THEMES]),
  'phone affirmation timing and volume values match src/affirmations/logic.ts');
  const sample = ['Calm.', 'My breath is slow and steady.', 'I keep going, one small step at a time, and I rest when I need to rest today.'];
  let timingOk = true;
  for (const speed of Object.keys(A.SPEEDS)) for (const t of sample) {
    const d = A.durationFor(t, speed); if (V.durationFor(t, speed) !== d) timingOk = false;
    for (const mode of MODES) for (const still of [false, true]) for (let into = -10; into < d + 10; into += 97) if (V.flashOpacity(mode, into, d, still) !== A.flashOpacity(mode, into, d, still)) timingOk = false;
  }
  ok(timingOk, 'phone line times and fades are the app\'s (durationFor, flashOpacity)');
  const appMix = (mode, voice) => { const m = A.mix({ mode, silentUnlocked: true, bg: null, voice, voiceVolume: A.DEFAULT_PREFS.voiceVolume, bgVolume: A.DEFAULT_PREFS.bgVolume }); return { voice: m.voice, noise: m.noise }; };
  ok(MODES.every((m) => same(V.phoneMix(m, true), appMix(m, 'phone')) && same(V.phoneMix(m, false), appMix(m, A.voiceIn(m, 'off')) )),
    'phone volumes match the app mix (no background track), Silent always has its quiet voice');
  const wav = A.noiseBedWav(2, 11025, 1), bed = V.noiseBed(2, 11025, 1), dv = new DataView(wav.buffer);
  ok(bed.length === (wav.length - 44) / 2 && bed.every((v, i) => Math.round(v * 32767) === dv.getInt16(44 + i * 2, true)), 'the Silent noise bed is the app\'s own (noiseBedWav)');
  ok(same(V.MODE_TEXT.phone, Object.fromEntries(MODES.map((m) => [m, S.MODE_TEXT[m]]))), 'phone mode names and notes match src/affirmations/strings.ts');

  const T = require('../tv/app/js/logic.js');
  ok(same(V.TV.SPEEDS, T.SPEEDS) && V.TV.MIN_INTERVAL_MS === T.MIN_INTERVAL_MS && V.TV.FADE_MS === T.FADE_MS && V.TV.HOLD_MS === T.HOLD_MS && V.TV.MAX_OPACITY === T.MAX_OPACITY && V.TV.SAFE_MAX === T.SAFE_MAX
    && V.TV.VIS === T.DEFAULTS.vis && V.TV.VOICE === T.DEFAULTS.voice && V.TV.VOICE_MAX === T.VOICE_MAX
    && V.TV.BED_LOWPASS_HZ === T.BED_LOWPASS_HZ && same(V.TV.MODES, T.MODES) && V.MAX_FLASHES_PER_SECOND === T.MAX_FLASHES_PER_SECOND,
  'TV timing and volume values match tv/app/js/logic.js');
  let tvOk = true;
  for (const speed of Object.keys(T.SPEEDS)) { const p = T.flashPlan(T.SPEEDS[speed]); if (!same(V.tvFlashPlan(T.SPEEDS[speed]), p)) tvOk = false; for (let into = 0; into < p.interval; into += 37) if (V.tvOpacityAt(into, p) !== T.opacityAt(into, p) || V.tvOpacityAt(into, p, T.DEFAULTS.vis) !== T.opacityAt(into, p, T.DEFAULTS.vis)) tvOk = false; }
  ok(tvOk && same(V.tvFlashPlan(10), T.flashPlan(10)), 'TV fades are the TV app\'s (flashPlan, opacityAt), and too-fast speeds are slowed the same way');
  ok(T.MODES.every((m) => { const a = V.tvMix(m), b = T.mixFor(m); return a.voice === b.voice && a.noise === b.bed; }), 'TV volumes match mixFor');
  ok(T.MODES.every((m) => V.MODE_TEXT.tv[m].label === T.MODE_TEXT[m].label && V.MODE_TEXT.tv[m].detail === T.MODE_TEXT[m].about), 'TV mode names and notes match the TV app');
  ok(same(V.tvLines({ lines: 'One\n\n  Two \nWaheguru ji\nਸਤਿ ਨਾਮੁ\nThree' }), ['One', 'Two', 'Three']), 'TV lines: blank lines and Gurbani-looking lines are left out, as the TV does');

  const { build } = require('./scripts/make-preview-affirmations');
  ok((await build()) === fs.readFileSync(path.join(__dirname, 'preview-affirmations.json'), 'utf8').replace(/\r\n/g, '\n'), 'backend/preview-affirmations.json is up to date with src/affirmations (run backend/scripts/make-preview-affirmations.js)');

  const G = await app('src/gurdwaras/logic.ts');
  ok(V.LOCATION_NOTICE === G.LOCATION_NOTICE && V.OVERPASS === G.OVERPASS[0] && V.overpassQuery({ lat: 31.62, lon: 74.877 }, 5) === G.overpassQuery({ lat: 31.62, lon: 74.877 }, 5), 'Gurdwara finder notice and search match src/gurdwaras/logic.ts');
  ok(JSON.stringify(V.overpassPlaces({ elements: [{ lat: 31.62, lon: 74.877, tags: { name: 'A', religion: 'sikh' } }, { lat: 31.63, lon: 74.877, tags: { name: 'Gurdwara Road Masjid', religion: 'muslim' } }, { lat: 31.64, lon: 74.877, tags: { name: 'Gurdwara B' } }] }, { lat: 31.62, lon: 74.877 }).map((p) => p.name)) === '["A","Gurdwara B"]',
    'Gurdwara finder preview: a place named as a Gurdwara but tagged with another religion is left out');
  const GU = await app('src/gurus/logic.ts'), SK = await app('src/sakhis/logic.ts'), CA = await app('src/calendar/logic.ts'), NA = await app('src/names/logic.ts');
  const g = { years: '1469 – 1539', gurgaddi: '1469' }, g2 = { years: '1621 – 1675', gurgaddi: '1664' }, g3 = { years: '', gurgaddi: 'unknown' };
  ok([g, g2, g3].every((x) => V.gurushipLabel(x) === GU.gurushipLabel({ id: 'x', name: 'x', born: '', place: '', essence: '', summary: '', teachings: '', ...x })), 'Guruship label matches src/gurus/logic.ts');
  const body = 'One\nline.\n\nTwo.\n  \nThree';
  ok(same(V.paragraphs(body), SK.paragraphs(body)) && same(V.teachingsList('- a\n2) b\n\n• c'), GU.teachingsList('- a\n2) b\n\n• c')), 'paragraphs and teaching lists split as the app splits them');
  ok(same(V.CATEGORY_COLOR, CA.CATEGORY_COLOR) && V.publicNote('Starter date: verify before publishing. Note') === CA.publicNote('Starter date: verify before publishing. Note') && ['M', 'F', 'U'].every((x) => V.genderLabel(x) === NA.genderLabel(x)), 'calendar colours, notes and name genders match the app');

  // BaniDB lines, read from the trimmed live samples the app's own mappers were checked against.
  const sampleJson = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/samples', f), 'utf8'));
  const bani = V.baniVerses(sampleJson('banis-2.json')), huk = V.hukamVerses(sampleJson('hukamnamas-today.json'));
  ok(bani.length > 0 && bani.every((v) => v.gurmukhi && v.id) && huk.length > 0 && huk.every((v) => v.gurmukhi), 'Nitnem and Hukamnama lines read from BaniDB samples');

  // ---------- safety: the affirmation preview never flashes more than 3 times a second ----------
  let worst = 0, opacityOk = true;
  const cases = [];
  for (const speed of Object.keys(V.PHONE.SPEEDS)) for (const mode of V.PHONE.MODES) cases.push(['phone', speed, mode]);
  for (const speed of Object.keys(V.TV.SPEEDS)) for (const mode of V.TV.MODES) cases.push(['tv', speed, mode]);
  const lines = ['Hi', 'A', 'Yes', 'I can', 'Calm'];
  for (const [which, speed, mode] of cases) {
    const starts = []; let last = null;
    for (let t = 0; t < 60000; t += 5) {
      const f = V.affirmationFrame(which, lines, { speed, mode, elapsed: t });
      if (f.done) break;
      if (f.opacity < 0 || f.opacity > 1) opacityOk = false;
      if (t === 0 && f.opacity > 0.01) opacityOk = false; // every line fades in from nothing
      if (f.flash !== last) { starts.push(t); last = f.flash; }
    }
    for (let i = 0; i < starts.length; i++) worst = Math.max(worst, starts.filter((x) => x >= starts[i] && x < starts[i] + 1000).length);
  }
  ok(worst <= 3, `never more than 3 new lines in any second, at any speed and mode (most seen: ${worst})`);
  ok(opacityOk, 'opacity stays between 0 and 1 and every run starts faded out');
  ok([1, 10, 100, 333, 0, -5].every((ms) => V.tvFlashPlan(ms).interval >= 334), 'a TV speed faster than 3 a second is slowed to one line every 334 ms');
  const lim = V.flashLimiter();
  ok(lim.allow(0) && lim.allow(10) && lim.allow(20) && !lim.allow(30) && lim.allow(1001), 'the second-line limiter allows 3 a second, then waits');
  ok(V.affirmationFrame('tv', lines, { elapsed: V.PREVIEW_MAX_MS }).done && V.affirmationFrame('phone', lines, { speed: 'quick', mode: 'normal', elapsed: 1e6 }).done, 'the preview stops by itself (phone after one pass, both after the time limit)');
  let capOk = true;
  for (const m of V.PHONE.MODES) for (const v of [true, false]) { const x = V.phoneMix(m, v); if (x.voice > V.PHONE.SAFE_MAX || x.noise > V.PHONE.SAFE_MAX) capOk = false; }
  for (const m of V.TV.MODES) { const x = V.tvMix(m); if (x.voice > V.TV.SAFE_MAX || x.noise > V.TV.SAFE_MAX) capOk = false; }
  ok(capOk && V.phoneMix('silent').voice === 0.06 && V.tvMix('silent').voice === 0 && V.tvMix('silent').noise === 0, 'every preview volume stays under the app cap (phone 80%, TV 50%); phone Silent is quiet; TV Silent is silent');
  const html = fs.readFileSync(path.join(__dirname, 'admin.html'), 'utf8');
  // Affirmations: a choice changed while the lines run (the language above all) takes effect at once.
  ok(/const again = \(\) => \{ if \(run\) \$\('#pvPlay'\)\.click\(\); \};/.test(html) && /'#pvSpeed', '#pvLang', '#pvVoice', '#pvVol'\]\) \{ const el = \$\(id\); if \(el\) el\.onchange = again;/.test(html), 'the affirmation preview starts again when its language, mode, speed, voice or volume is changed');
  ok(/Before the first run/.test(html) && /class="stop" id="pvStop"/.test(html) && /e\.key === 'Escape'/.test(html) && /flashLimiter\(\)/.test(html), 'the dashboard warns before the first run, always shows Stop, stops on Esc and limits flashes again');

  // ---------- item previews ----------
  const evil = '<img src=x onerror=alert(1)>';
  const kinds = ['sakhis', 'gurus', 'events', 'names', 'learn_words', 'learn_sentences', 'learn_passages', 'announcements', 'harmonium_lessons', 'harmonium_exercises', 'harmonium_melodies',
    'vyakhya', 'sources', 'radio', 'kirtan', 'library', 'amritvela', 'tv_lists', 'affirmations', 'unknown'];
  const row = { id: 'x', title: evil, name: evil, guru: evil, body: evil, summary: evil, lesson: evil, years: evil, teachings: evil, note: evil, gurmukhi: evil, english: evil, roman: evil,
    meaning: evil, titleEnglish: evil, glossary: `${evil} = ${evil}`, notation: evil, about: evil, speaker: evil, source: evil, artist: evil, lines: `${evil}\nfine`, heading: evil, credit: evil, date: evil };
  ok(kinds.every((k) => { const h = V.previewHtml(k, k === 'affirmations' ? { title: evil, lines: [{ en: evil, pa: evil }] } : row); return !h.includes('<img') && h.includes('&lt;img'); }), 'every item preview escapes what it shows');
  // Play and Preview on Library (SikhLive), Kirtan Pothi tracks and Amritvela (YouTube), green dots in the sidebar.
  ok(V.previewHtml('amritvela', { id: 'live', title: 'Live stream', detail: 'On air' }).includes('YouTube\'s official player') && V.previewHtml('library', { title: 'T', lines: 'A' }).includes('Karaoke')
    && !V.previewHtml('library', { title: 'T', lines: 'C' }).includes('Karaoke'), 'Amritvela previews as the app shows it; a Library track with grade A or B lines says Karaoke');
  ok(/id="pothiDot"/.test(html) && /id="avDot"/.test(html) && /\['#pothiDot', 'feat_pothi'\], \['#avDot', 'feat_amritvela'\]/.test(html) && /id="libDot"/.test(html), 'green dots for Library, Kirtan Pothi tracks and Amritvela in the sidebar');
  const pothiPage = html.slice(html.indexOf('function renderPothi'), html.indexOf('function renderPothi') + 12000);
  ok(/playBtn\('library', x/.test(pothiPage) && /data-pothipv/.test(pothiPage) && /playRow\('library', x\)/.test(pothiPage) && /openPreview\('library'/.test(pothiPage), 'Kirtan Pothi tracks: Play and Preview on every track row');
  ok(/data-avpv/.test(html) && /amritvela: audioExtra\('amritvela'\)/.test(html) && /data-pvt=/.test(html), 'Amritvela and Library tracks: Play and Preview');
  ok(/id="klKaraoke"/.test(html) && /Karaoke &middot;/.test(html), 'Kirtan library by raga: a Karaoke filter and badge');
  ok(['feat_library', 'feat_pothi', 'feat_amritvela'].every((f) => V.FEATURES.find((x) => x.flag === f).works.some((w) => /Play and Preview/.test(w))), 'the Feature check lists Play and Preview for the three pages');
  let h = V.previewHtml('sakhis', { title: 'T', guru: 'Guru Nanak Dev Ji', body: 'a b c\n\nd', lesson: 'L', summary: 'S' });
  ok(h.includes('GURU NANAK DEV JI') && h.includes('1 min read') && h.includes('WHAT IT TEACHES') && (h.match(/<p>/g) || []).length === 2, 'a sakhi shows its Guru, title, reading time, paragraphs and lesson as the app does');
  h = V.previewHtml('events', { title: 'Gurpurab', date: '01-05', category: 'Gurpurab', checked: 'no' }, { now: new Date(2026, 0, 3) });
  ok(h.includes('In 2 days') && h.includes('Every year') && h.includes('verify this date') && h.includes('#9A6B00') /* Gurpurab colour, as src/calendar/logic.ts */, 'a calendar event shows its next date, countdown, repeat and verify note');
  ok(V.previewHtml('events', { title: 'x', date: '2020-01-01' }, { now: new Date(2026, 0, 1) }).includes('has passed'), 'a past one-year date says the app no longer shows it');
  h = V.previewHtml('events', { title: 'Sangrand (Magh)', gurmukhi: 'ਸੰਗਰਾਂਦ (ਮਾਘ)', date: '2026-01-14', category: 'Sangrand', review: 'needs review', checked: 'no' }, { now: new Date(2026, 0, 3) });
  ok(h.includes('ਸੰਗਰਾਂਦ (ਮਾਘ)') && h.includes('#3E86B8') && h.includes('Day to be confirmed') && !h.includes('verify this date'), 'a generated calendar day shows its Gurmukhi title, its type colour and the review note the app shows');
  ok(V.previewHtml('events', { title: 'x', date: '01-01', category: 'Nonsense' }).includes('>Other<'), 'an unknown type previews as Other, as the app shows it');
  h = V.previewHtml('harmonium_melodies', { title: 'T', notation: 'S R | G - M', tempo: '90' });
  ok((h.match(/data-note=/g) || []).length === 4 && h.includes('class="pv-note pv-bar"') && h.includes('90 beats a minute') && h.includes('5 beats'), 'a melody shows its notation note by note (bar lines and holds kept), tempo and beats');
  ok(V.previewHtml('announcements', { title: 'A', active: 'no' }).includes('Not shown in the app') && V.previewHtml('names', { name: 'Harpreet', gender: 'F', review: '' }).includes('Needs review'), 'hidden announcements and unreviewed names say so');

  // ---------- Feature check ----------
  const serverJs = fs.readFileSync(path.join(__dirname, 'server.js'), 'utf8');
  const flags = [...serverJs.matchAll(/key: '(feat_[a-z0-9_]+)'/g)].map((m) => m[1]);
  flags.push(...require('./review').KEYS); const covered = new Set(V.FEATURES.map((f) => f.flag)); // the sections with three values too
  ok(flags.length >= 20 && flags.every((f) => covered.has(f)), `every switch in server.js has a Feature check row (${flags.length} switches)`);
  ok(V.FEATURES.every((f) => f.works && f.works.length && (f.tv || f.open || f.admin)), 'every row lists what should work and where it opens in the app (or that it is in this dashboard)');
  const f = (flag) => V.FEATURES.find((x) => x.flag === flag);
  ok(V.checkResult(f('feat_sakhis'), 200, [{}, {}]).state === 'ok' && V.checkResult(f('feat_sakhis'), 200, [{}, {}]).count === 2, 'a list with items is OK, with its count');
  ok(V.checkResult(f('feat_sakhis'), 200, []).state === 'empty', 'an empty list is Empty');
  ok(V.checkResult(f('feat_topics'), 200, [], { on: false }).state === 'off' && V.checkResult(f('feat_topics'), 200, []).state === 'empty', 'a section that waits for review is Off, not Empty; switched on with nothing approved it is Empty');
  ok(V.checkResult(f('feat_sakhis'), 500, { error: 'boom' }).state === 'error' && V.checkResult(f('feat_sakhis'), 500, { error: 'boom' }).note.includes('HTTP 500: boom'), 'a failing API is Error with its HTTP status');
  ok(V.checkResult(f('feat_hukamnama'), 0, null).state === 'error' && V.checkResult(f('feat_hukamnama'), 0, null).note.includes('BaniDB'), 'no answer at all is Error, naming the outside service');
  ok(V.checkResult(f('feat_library'), 404, {}, { on: false }).state === 'off' && V.checkResult(f('feat_library'), 404, {}, { on: true }).state === 'error', 'a switched-off Library answering 404 is Off; switched on, it is an Error');
  ok(V.checkResult(f('feat_radio'), 0, null).note.includes('SikhNet') && V.checkResult(f('feat_amritvela'), 0, null).note.includes('YouTube'), 'Radio and Amritvela say where they play instead');
  ok(V.checkResult(f('feat_gurdwaras'), 200, { elements: [] }).state === 'ok' && f('feat_gurdwaras').api.url.startsWith(V.OVERPASS + '?data='), 'the Gurdwara check asks the same Overpass service the finder uses');
  ok(f('feat_gurdwaras').api.fallbacks.length === 1 && f('feat_gurdwaras').api.fallbacks[0].startsWith(V.OVERPASS_MIRROR + '?data=') && V.OVERPASS_MIRROR === G.OVERPASS[1], 'the Gurdwara check falls back to the same mirror the finder uses');
  ok(V.checkResult(f('feat_accounts'), 401, {}).state === 'ok' && V.checkResult(f('feat_simran'), 0, null).state === 'none', 'Save my progress answering 401 counts as reachable; features without an API say so');
  ok(V.checkResult(f('feat_hukamnama'), 200, sampleJson('hukamnamas-today.json')).state === 'ok' && V.checkResult(f('feat_nitnem'), 200, sampleJson('banis-2.json')).count > 0 && V.checkResult(f('feat_sggs'), 200, sampleJson('angs-1-G.json')).count > 0, 'BaniDB answers are counted from the real response shapes');
  ok(V.openLink('(tabs)/nitnem') === 'sangatsaathi://nitnem' && V.openLink('sakhis') === 'sangatsaathi://sakhis' && JSON.parse(fs.readFileSync(path.join(ROOT, 'app.json'), 'utf8')).expo.scheme === 'sangatsaathi', 'Open in app uses the app\'s own link scheme');
  // Granths and Banis: the dashboard's copy of the folder rules gives the same folders as the app, and the check
  // reports BaniDB's count, nothing missing, and the placements to confirm.
  const { buildFolders } = await app('src/sources/logic.ts');
  const banisAll = sampleJson('banis-all.json').items;
  ok(same(V.sourceFolders(banisAll), buildFolders(banisAll).map((x) => ({ id: x.id, ids: x.banis.map((b) => b.id), review: x.banis.filter((b) => b.needsReview).map((b) => b.id) }))), 'the Feature check folders match src/sources/logic.ts');
  const sc = V.checkResult(f('feat_sources'), 200, banisAll);
  ok(sc.state === 'ok' && sc.count === 104 && sc.note.includes('104 banis in BaniDB, 104 shown') && sc.note.includes('None missing') && sc.note.includes('to be confirmed'), 'the Granths and Banis check compares the counts and lists placements to confirm');
  ok(V.sourcesCheck([...banisAll, { ID: 999, gurmukhiUni: 'x' }]).missing.length === 0 && V.checkResult(f('feat_sources'), 200, banisAll.slice(0, 3)).state === 'ok', 'a new bani still lands in a folder');
  const routes = V.FEATURES.filter((x) => x.open).map((x) => x.open);
  ok(routes.every((r) => fs.existsSync(path.join(ROOT, 'app', r + '.tsx')) || fs.existsSync(path.join(ROOT, 'app', r, 'index.tsx'))), 'every Open in app link is a real screen in app/');

  // ---------- the server ----------
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-preview-'));
  const port = pickPort(5300, 300), base = `http://localhost:${port}`;
  const srv = spawn('node', ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'testpw' }, stdio: ['ignore', 'pipe', 'pipe'] });
  let logs = ''; srv.stdout.on('data', (d) => logs += d); srv.stderr.on('data', (d) => logs += d);
  try {
    for (let i = 0; i < 600; i++) { try { await fetch(base + '/api/version'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
    const page = await fetch(base + '/admin');
    const csp = page.headers.get('content-security-policy') || '', text = await page.text();
    ok(text.includes('root.AdminPreview = factory()') && !text.includes('/* adminpreview.js */'), 'the dashboard gets backend/adminpreview.js inlined');
    ok(/connect-src 'self' https:\/\/api\.banidb\.com https:\/\/overpass-api\.de https:\/\/overpass\.private\.coffee;/.test(csp) && /script-src 'nonce-/.test(csp) && /frame-ancestors 'none'/.test(csp), 'the dashboard may fetch only itself, BaniDB and OpenStreetMap; scripts still need the nonce');
    let r = await fetch(base + '/api/admin/preview/affirmations');
    ok(r.status === 401, 'the built-in affirmations need the dashboard sign-in');
    const tok = (await (await fetch(base + '/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: 'testpw' }) })).json()).token;
    r = await fetch(base + '/api/admin/preview/affirmations', { headers: { Authorization: 'Bearer ' + tok } });
    const aff = await r.json();
    ok(r.status === 200 && aff.count === 100 && aff.themes.length === 7 && aff.themes.every((t) => t.lines.length > 0 && t.label) && aff.themes.reduce((n, t) => n + t.lines.length, 0) === 100, 'GET /api/admin/preview/affirmations: 7 themes, 100 lines, signed in');
    ok(!JSON.stringify(aff).includes('http'), 'the affirmations answer holds text only, no links or audio');
    // Every same-server API on the Feature check answers on a fresh server, as the check expects.
    const cfg = await (await fetch(base + '/api/content')).json();
    let apiOk = true;
    for (const x of V.FEATURES.filter((y) => y.api && !y.api.external)) {
      const res = await fetch(base + x.api.url, x.api.signedIn ? { headers: { Authorization: 'Bearer ' + tok } } : {}), j = await res.json().catch(() => null);
      const c = V.checkResult(x, res.status, j, { on: x.tv || cfg.config[x.flag] === 'on' });
      if (c.state === 'error') { apiOk = false; console.error('  ', x.flag, x.api.url, res.status, c.note); }
    }
    ok(apiOk, 'every same-server API on the Feature check answers OK, Empty or Off (never Error) on a fresh server');
    r = await fetch(base + '/api/admin/stats', { headers: { Authorization: 'Bearer ' + tok } });
    const st = await r.json();
    ok(V.FEATURES.flatMap((x) => x.counts || []).every((c) => c in st.counts), 'every collection the Feature check counts is in /api/admin/stats');
    ok(!fs.readdirSync(dir).some((n) => /\.(mp3|m4a|wav|ogg|aac)$/i.test(n)), 'nothing audio was written to the data folder');
  } finally { srv.kill(); }
  if (fail) { console.error(logs.slice(-2000)); process.exit(1); }
  console.log('\nadmin preview: all passed');
})().catch((e) => { console.error(e); process.exit(1); });
