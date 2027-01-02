// Audio clean, the PC tool (scripts/audio-clean/audio-clean.cjs): the gentle chain only, link-only audio never
// touched, the safety check, the report, apply, and (when ffmpeg is installed) a real run on generated files with
// the originals checked byte for byte afterwards. Run: npm run test:audio-clean
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');
const T = require('./audio-clean.cjs');

let fail = false;
const ok = (c, msg) => { if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };
const throws = (fn, re) => { try { fn(); return false; } catch (e) { return re ? re.test(e.message) : true; } };

// ---------- the chain ----------
const chain = T.filterChain();
ok(chain === 'highpass=f=80,lowpass=f=12000,afftdn=nr=10:nf=-50,loudnorm=I=-16:TP=-1.5:LRA=11', 'the chain: highpass 80 Hz, lowpass 12 kHz, light afftdn, loudnorm');
const measured = { input_i: -21.5, input_tp: -6.2, input_lra: 3.1, input_thresh: -32, target_offset: 0.1 };
const two = T.filterChain(measured);
ok(T.filterNames(two).join() === 'highpass,lowpass,afftdn,loudnorm' && /measured_I=-21\.5:.*linear=true/.test(two), 'with the first pass measured, loudnorm runs linear (one gain for the file, dynamics kept)');
ok(T.filterChain(null, { ...T.CHAIN, highpassHz: 0, lowpassHz: 0, nrDb: 6, noiseFloorDb: -62, targetLufs: -19.5 }) === 'afftdn=nr=6:nf=-62,loudnorm=I=-19.5:TP=-1.5:LRA=11', 'a filter set to 0 is left out (the lightest settings): only what helps runs');
ok(T.filterNames(T.filterChain(null, { ...T.CHAIN, highpassHz: 0, lowpassHz: 0, nrDb: 0 })).join() === 'loudnorm', 'with every filter off only the level is matched');
ok(T.CHAIN.nrDb <= 12 && T.CHAIN.highpassHz <= 100 && T.CHAIN.lowpassHz >= 10000, 'the values are light: at most 12 dB noise reduction, highpass at most 100 Hz, lowpass at least 10 kHz');
for (const bad of ['atempo=1.1', 'asetrate=48000', 'rubberband=pitch=1.1', 'aresample=48000', 'vibrato', 'chorus=0.5:0.9:50:0.4:0.25:2', 'arnndn=m=x', 'dynaudnorm', 'acompressor', 'volume=2']) {
  ok(throws(() => T.assertGentle(`highpass=f=80,${bad}`), /only highpass, lowpass, afftdn and loudnorm/), `refuses ${bad.split('=')[0]} in the chain`);
}
ok(T.FORBIDDEN_FILTERS.includes('atempo') && T.FORBIDDEN_FILTERS.includes('asetrate') && T.FORBIDDEN_FILTERS.includes('rubberband'), 'pitch, speed and tempo filters are on the forbidden list');

// ---------- what is read ----------
ok(['a.wav', 'b.MP3', 'c.m4a', 'd.flac', 'e.ogg', 'f.opus', 'g.aac'].every((f) => T.classify(f) === 'audio'), 'local audio files are cleaned');
ok(['kirtan.url', 'katha.m3u', 'radio.pls', 'live.m3u8', 'link.txt', 'list.json', 'page.html', 'x.webloc'].every((f) => T.classify(f) === 'link'), 'link-only audio and playlists are never opened');
ok(T.classify('photo.jpg') === 'other', 'other files are skipped');
ok(T.isLink('https://example.com/a.mp3') && T.isLink('http://x') && !T.isLink('L:\\Gurbani App Data\\audio-clean\\own-audio'), 'web addresses are recognised');
ok(throws(() => T.checkFolders('https://example.com/', 'L:\\Gurbani App Data\\audio-clean\\clean'), /never downloaded/), 'a web address as the input folder is refused');
// A path of the computer the test runs on: D:\ is a folder only on Windows.
const own = process.platform === 'win32' ? 'L:\\Gurbani App Data\\audio-clean\\own-audio' : '/claude/own-audio';
ok(throws(() => T.checkFolders(own, path.join(own, 'clean')), /separate/) && throws(() => T.checkFolders(path.join(own, 'in'), own), /separate/) && throws(() => T.checkFolders(own, own), /separate/), 'the output folder may not be the input folder or inside it');
ok(T.DEFAULT_IN === 'L:\\Gurbani App Data\\audio-clean\\own-audio' && T.DEFAULT_OUT === 'L:\\Gurbani App Data\\audio-clean\\clean', 'default folders: L:\\Gurbani App Data\\audio-clean\\own-audio in, L:\\Gurbani App Data\\audio-clean\\clean out');
for (const f of ['scripts/audio-clean/audio-clean.cjs', 'docs/AUDIO-CLEAN.md', 'backend/admin.html', 'backend/adminwordslong.js', 'backend/adminpreview.js']) {
  ok(!/\b[CD]:\\/.test(fs.readFileSync(path.join(__dirname, '..', '..', f), 'utf8')), `${f} names no folder on C: or D:`);
}
const src = fs.readFileSync(path.join(__dirname, 'audio-clean.cjs'), 'utf8');
ok(!/require\(['"](https?|net|tls|dgram|http2)['"]\)/.test(src) && !/\bfetch\s*\(/.test(src) && !/XMLHttpRequest|WebSocket/.test(src), 'the tool makes no network requests at all');
ok(!/backend\/|server\.js/.test(src.replace(/^\/\/.*$/gm, '')), 'the tool does not load anything from the server');

// ---------- reading ffmpeg ----------
const loudOut = '[Parsed_loudnorm_0 @ 0x1]\n{\n\t"input_i" : "-21.96",\n\t"input_tp" : "-16.68",\n\t"input_lra" : "0.00",\n\t"input_thresh" : "-31.96",\n\t"output_i" : "-15.99",\n\t"output_tp" : "-10.69",\n\t"output_lra" : "0.10",\n\t"output_thresh" : "-25.99",\n\t"normalization_type" : "dynamic",\n\t"target_offset" : "-0.01"\n}\n';
const L = T.parseLoudnorm(loudOut);
ok(L && L.input_i === -21.96 && L.input_tp === -16.68 && L.target_offset === -0.01, 'loudnorm JSON is read (ffmpeg 9 output)');
ok(T.parseLoudnorm('nothing here') === null, 'no loudnorm block: null');
const A = T.parseAstats('[Parsed_astats_0 @ 0x1] Overall\n[Parsed_astats_0 @ 0x1] RMS level dB: -21.052696\n[Parsed_astats_0 @ 0x1] Noise floor dB: -17.734826\n');
ok(A.rmsDb === -21.052696 && A.noiseFloorDb === -17.734826, 'astats Overall lines are read');
ok(T.parseAstats('RMS level dB: -inf').rmsDb === -Infinity, 'digital silence reads as -inf');
const W = T.parseWindowLevels('frame:0 pts:0\nlavfi.astats.Overall.RMS_level=-18.05\nlavfi.astats.Overall.RMS_level=-inf\nlavfi.astats.Overall.RMS_level=-40.5\n');
ok(W.join() === '-18.05,-40.5', '100 ms window levels are read, digital silence left out');
ok(T.percentile([-10, -20, -30, -40, -50, -60, -70, -80, -90, -100], 0.1) === -90 && T.percentile([], 0.1) === null, 'the noise floor is the quiet tenth of the windows');
const P = T.parseProbe(JSON.stringify({ streams: [{ codec_name: 'pcm_s16le', sample_fmt: 's16', sample_rate: '44100', channels: 1 }], format: { duration: '4.000000' } }));
ok(P.duration === 4 && P.sampleRate === 44100 && P.channels === 1 && P.sampleFmt === 's16', 'ffprobe JSON is read');
ok(T.encoderArgs('.mp3').includes('libmp3lame') && T.encoderArgs('.wav', { sampleFmt: 's32' }).includes('pcm_s24le') && T.encoderArgs('.wav', { sampleFmt: 's16' }).includes('pcm_s16le'), 'the copy keeps the original format');

// ---------- the safety check ----------
const before = { duration: 100, rms: -20, voiceRms: -23, loudness: -22, noiseFloor: -50 };
ok(T.safetyCheck(before, { duration: 100.4, rms: -16, voiceRms: -18.5, loudness: -16, noiseFloor: -55 }).ok, 'within 0.5 percent and the voice share kept: passes');
const longer = T.safetyCheck(before, { duration: 100.6, rms: -16, voiceRms: -19, loudness: -16, noiseFloor: -55 });
ok(!longer.ok && /length changed by 0\.6%/.test(longer.reasons[0]), 'a length change over 0.5 percent is rejected');
const lostVoice = T.safetyCheck(before, { duration: 100, rms: -16, voiceRms: -21, loudness: -16, noiseFloor: -55 });
ok(!lostVoice.ok && /voice band lost 2 dB/.test(lostVoice.reasons[0]), 'a voice band that loses its share is rejected');
ok(!T.safetyCheck(before, { duration: NaN, rms: null, voiceRms: null }).ok, 'nothing measurable: rejected');
ok(Math.abs(T.noiseGapChange(before, { loudness: -16, noiseFloor: -50 }) - 6) < 1e-9, 'noise gap: loudness above the noise floor, after against before');

// ---------- the report and decisions ----------
const csv = T.reportCsv([{ file: 'a, "b".wav', status: 'cleaned', before, after: { ...before, duration: 100.1 }, check: T.safetyCheck(before, { ...before, duration: 100.1 }) }, { file: 'k.url', status: 'skipped', reason: 'link-only audio' }]);
const rows = T.parseCsv(csv);
ok(csv.split('\r\n')[0] === T.REPORT_COLUMNS.join(',') && rows.length === 2, 'the report has its header and one row a file');
ok(rows[0].file === 'a, "b".wav' && rows[0].clean_copy === 'a, "b".wav' && rows[0].duration_change_pct === '0.1' && rows[1].clean_copy === '', 'commas and quotes survive; only cleaned rows name a copy');
ok(['loudness_before_lufs', 'loudness_after_lufs', 'noise_floor_before_db', 'noise_floor_after_db'].every((k) => T.REPORT_COLUMNS.includes(k)), 'the report has before and after loudness and noise floor');
ok(T.parseArgs(['--in', 'X', '--out', 'Y', '--force']).inDir === 'X' && T.parseArgs(['apply', 'd.csv']).file === 'd.csv' && throws(() => T.parseArgs(['--pitch'])), 'command line: --in, --out, --force, apply <file>; anything else is refused');

// ---------- a real run (needs ffmpeg and ffprobe) ----------
const ff = (args) => spawnSync(process.env.FFMPEG || 'ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { encoding: 'utf8' });
const hasFfmpeg = !spawnSync(process.env.FFMPEG || 'ffmpeg', ['-version']).error && !spawnSync(process.env.FFPROBE || 'ffprobe', ['-version']).error;
if (!hasFfmpeg) console.log('skip: ffmpeg or ffprobe is not installed, so the real run is not tested here');
else {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-audioclean-'));
  const inDir = path.join(root, 'own-audio'), outDir = path.join(root, 'clean');
  fs.mkdirSync(path.join(inDir, 'sub'), { recursive: true });
  try {
    // Speech-like: two tones, on for 0.6 s of every second, with a steady hiss under them.
    ff(['-f', 'lavfi', '-i', 'sine=f=200:d=6:sample_rate=44100', '-f', 'lavfi', '-i', 'sine=f=900:d=6:sample_rate=44100', '-f', 'lavfi', '-i', 'anoisesrc=d=6:c=white:a=0.02:r=44100',
      '-filter_complex', "[0][1]amix=inputs=2:normalize=0,volume='if(lt(mod(t,1),0.6),1,0)':eval=frame[v];[v][2]amix=inputs=2:normalize=0", path.join(inDir, 'voice.wav')]);
    ff(['-i', path.join(inDir, 'voice.wav'), '-b:a', '128k', path.join(inDir, 'sub', 'talk.mp3')]);
    fs.writeFileSync(path.join(inDir, 'kirtan.url'), '[InternetShortcut]\nURL=https://example.com/kirtan.mp3\n');
    fs.writeFileSync(path.join(inDir, 'katha.m3u'), 'https://example.com/katha.mp3\n');
    fs.writeFileSync(path.join(inDir, 'broken.wav'), 'not audio at all');
    const hash = (d) => Object.fromEntries(T.walk(d).map((f) => [f, crypto.createHash('sha256').update(fs.readFileSync(path.join(d, f))).digest('hex') + fs.statSync(path.join(d, f)).mtimeMs]));
    const orig = hash(inDir);
    const { results, reportPath } = T.cleanFolder({ inDir, outDir, log: () => {} });
    const by = Object.fromEntries(results.map((r) => [r.file, r]));
    ok(JSON.stringify(hash(inDir)) === JSON.stringify(orig), 'the originals are byte for byte the same afterwards, with nothing added to their folder');
    ok(by['voice.wav'].status === 'cleaned' && by['sub/talk.mp3'].status === 'cleaned' && fs.existsSync(path.join(outDir, 'voice.wav')) && fs.existsSync(path.join(outDir, 'sub', 'talk.mp3')), 'cleaned copies are written to the output folder, subfolders kept');
    ok(by['kirtan.url'].status === 'skipped' && by['katha.m3u'].status === 'skipped' && /link-only/.test(by['kirtan.url'].reason) && !fs.existsSync(path.join(outDir, 'kirtan.url')), 'link-only audio is listed as skipped and never copied or fetched');
    ok(by['broken.wav'].status === 'failed' && /Keep the original/.test(by['broken.wav'].reason) && !fs.existsSync(path.join(outDir, 'broken.wav')), 'a file that is not audio fails, and the original is the one to keep');
    const v = by['voice.wav'];
    ok(v.check.durationChangePct <= 0.5 && v.after.sampleRate === v.before.sampleRate && v.after.channels === v.before.channels, 'the copy has the same length (within 0.5 percent), sample rate and channels');
    ok(T.noiseGapChange(v.before, v.after) > 1 && Math.abs(v.after.loudness - T.CHAIN.targetLufs) < 1.5, 'the voice stands further above the noise, and the loudness is near -16 LUFS');
    ok(!T.walk(outDir).some((f) => /\.cleaning\./.test(f)), 'no half-made files are left behind');
    const rep = T.parseCsv(fs.readFileSync(reportPath, 'utf8'));
    ok(path.basename(reportPath) === 'audio-clean-report.csv' && rep.length === 5 && rep.find((r) => r.file === 'voice.wav').loudness_before_lufs !== '' && rep.find((r) => r.file === 'voice.wav').noise_floor_after_db !== '', 'the report lists every file with before and after loudness and noise floor');
    // Run again: the copies made earlier are kept and measured again.
    const again = T.cleanFolder({ inDir, outDir, log: () => {} }).results.find((r) => r.file === 'voice.wav');
    ok(again.status === 'cleaned' && /cleaned earlier/.test(again.reason), 'a second run keeps the copies made earlier (--force makes them again)');
    // Forced rejection: a limit nothing can meet. The copy is removed and the original kept.
    const out2 = path.join(root, 'clean2');
    const rej = T.cleanFolder({ inDir, outDir: out2, log: () => {}, limits: { maxDurationChangePct: -1, maxVoiceShareLossDb: 1 } }).results.find((r) => r.file === 'voice.wav');
    ok(rej.status === 'rejected' && /safety check/.test(rej.reason) && !fs.existsSync(path.join(out2, 'voice.wav')) && !T.walk(out2).some((f) => /\.cleaning\./.test(f)), 'a copy that fails the safety check is deleted, and the original kept');
    ok(JSON.stringify(hash(inDir)) === JSON.stringify(orig), 'the originals are still unchanged after three runs');
    // apply: the dashboard's decisions file.
    const dec = path.join(root, 'audio-clean-decisions.csv');
    fs.writeFileSync(dec, 'file,decision,decided_at\r\nvoice.wav,reject,2026-11-25T10:00:00Z\r\nsub/talk.mp3,approve,2026-11-25T10:01:00Z\r\n../own-audio/voice.wav,reject,x\r\nkirtan.url,reject,x\r\n');
    const d = T.applyDecisions(dec, { outDir, log: () => {} });
    ok(d.rejected === 1 && d.approved === 1 && d.refused === 2, 'apply: one moved to rejected, one approved, a path outside the folder and a link file refused');
    ok(fs.existsSync(path.join(outDir, 'rejected', 'voice.wav')) && !fs.existsSync(path.join(outDir, 'voice.wav')) && fs.existsSync(path.join(outDir, 'sub', 'talk.mp3')), 'the rejected copy is in clean/rejected; the approved copy stays');
    ok(JSON.stringify(hash(inDir)) === JSON.stringify(orig), 'apply never touches the originals');
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
}

// ---------- the pilot's choices (pure) ----------
{
  const P = require('./pilot.cjs');
  const tr = (d6, d9, d12, mus = 0.1) => ({ 6: { quietDrop: d6, musicChange: mus }, 9: { quietDrop: d9, musicChange: mus }, 12: { quietDrop: d12, musicChange: mus } });
  const m44 = { sampleRate: 44100 }, m22 = { sampleRate: 22050 };
  const sound = { hfQuiet: -70, hfLoud: -50, lfQuiet: -40, lfLoud: -20 }, hiss = { hfQuiet: -60, hfLoud: -58, lfQuiet: -70, lfLoud: -20 };
  ok(P.decide(m22, sound, tr(3.6, 4, 4.3)).nr === 6, 'pilot: the lightest step that lowers the pauses 3 dB is used');
  ok(P.decide(m22, sound, tr(1, 2, 3.2)).nr === 12, 'pilot: a stronger step only when the lighter ones do not help');
  ok(P.decide(m22, sound, tr(0.4, 0.6, 1.6)).nr === 0, 'pilot: no real noise: left unchanged');
  ok(P.decide(m22, sound, tr(5, 6, 7, 2)).nr === 0, 'pilot: a step that moves the music itself is not used');
  ok(P.decide(m44, sound, tr(4, 4, 4)).lowpass === 0 && P.decide(m44, hiss, tr(4, 4, 4)).lowpass === 12000, 'pilot: the 12 kHz low-pass only for hiss, never over real high sound');
  ok(P.decide(m22, hiss, tr(4, 4, 4)).lowpass === 0, 'pilot: no low-pass at 22 kHz sampling (nothing above 11 kHz)');
  ok(P.decide(m44, { ...sound, hfLoud: -90, hfQuiet: -99 }, tr(4, 4, 4)).hfIsContent === false, 'pilot: under -75 dBFS there is nothing up there either way');
  ok(P.decide(m44, sound, tr(4, 4, 4)).highpass === 0 && P.decide(m44, { ...sound, lfQuiet: -40, lfLoud: -38 }, tr(4, 4, 4)).highpass === 80, 'pilot: the 80 Hz high-pass only for rumble, the tabla bass stays');
  ok(P.TARGET === -19.5, 'pilot: the level is the even-volume target of the app');
}
if (fail) process.exit(1);
console.log('\naudio clean (PC tool): all passed');
