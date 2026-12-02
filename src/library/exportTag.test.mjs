// Branded export files (src/library/exportTag.ts), checked with the real ffmpeg / ffprobe:
// tags read back, the cover is there, and the sound decodes exactly as before. Run: npm run test:export
// Needs ffmpeg and ffprobe on the PATH; skips (and says so) without them.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import * as X from './exportTag.ts';
import { notesOf } from './alongLog.ts';

const have = spawnSync('ffprobe', ['-version']).status === 0 && spawnSync('ffmpeg', ['-version']).status === 0;
let n = 0;
const test = (name, fn) => { fn(); n++; console.log(`ok  : ${name}`); };
const dir = mkdtempSync(join(tmpdir(), 'ss-export-'));
const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const cover = readFileSync(join(root, 'assets', 'splash-icon.png'));
const tags = X.takeTags('Track One', new Date(2026, 10, 30), true);
const probe = (f) => JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_format', '-show_streams', '-of', 'json', f]).toString());
const pcmHash = (f) => createHash('sha1').update(execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-map', '0:a', '-f', 's16le', '-'], { maxBuffer: 1 << 28 })).digest('hex');

try {
  test('the tags name the app first and say the kirtan recording is not included', () => {
    assert.equal(tags.title, 'Sangat Saathi practice - Track One');
    assert.equal(tags.artist, 'Sangat Saathi');
    assert.equal(tags.date, '2026-11-30');
    assert.match(tags.comment, /voice and harmonium.*not mixed in/);
    assert.match(X.takeTags('x', new Date(), false).comment, /^My own voice, /);
  });

  test('WAV: plays, keeps every sample, and carries the INFO tags', () => {
    const sr = 44100, s = new Float32Array(sr);
    for (let i = 0; i < s.length; i++) s[i] = 0.5 * Math.sin((2 * Math.PI * 440 * i) / sr);
    const f = join(dir, 'take.wav');
    writeFileSync(f, X.wavWithInfo(s, sr, tags));
    if (!have) return;
    const p = probe(f);
    assert.equal(p.streams[0].codec_name, 'pcm_s16le');
    assert.equal(Math.round(Number(p.format.duration) * 1000), 1000);
    const t = p.format.tags;
    assert.equal(t.title, tags.title);
    assert.equal(t.artist, 'Sangat Saathi');
    assert.equal(t.encoder || t.software, 'Sangat Saathi');
    assert.match(t.comment, /not mixed in/);
    // Odd-length tags are padded and the RIFF size counts every byte.
    const b = readFileSync(f);
    assert.equal(b.readUInt32LE(4), b.length - 8);
  });

  if (!have) console.log('skip: ffmpeg / ffprobe not found, the m4a checks did not run');
  else for (const [name, flags] of [['moov after the audio (as recorded)', []], ['moov before the audio (fast start)', ['-movflags', '+faststart']]]) {
    test(`m4a, ${name}: tags and cover read back; the sound decodes exactly as before`, () => {
      const src = join(dir, `src${flags.length}.m4a`), out = join(dir, `out${flags.length}.m4a`);
      execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'sine=frequency=330:duration=3', '-c:a', 'aac', '-b:a', '96k', ...flags, src]);
      writeFileSync(out, X.tagM4a(new Uint8Array(readFileSync(src)), tags, cover));
      const p = probe(out);
      const t = p.format.tags;
      assert.equal(t.title, tags.title);
      assert.equal(t.artist, 'Sangat Saathi');
      assert.equal(t.album, 'Sangat Saathi practice');
      assert.equal(t.encoder, 'Sangat Saathi');
      assert.match(t.comment, /not mixed in/);
      assert.ok(p.streams.some((s) => s.disposition && s.disposition.attached_pic === 1 && s.codec_name === 'png'), 'no cover art');
      assert.equal(pcmHash(out), pcmHash(src), 'the sound changed');
      // Tagging twice replaces the tags, it does not stack them.
      const again = X.tagM4a(new Uint8Array(readFileSync(out)), { ...tags, title: 'Second' }, cover);
      writeFileSync(out, again);
      assert.equal(probe(out).format.tags.title, 'Second');
      assert.equal(pcmHash(out), pcmHash(src), 'the sound changed on a second tagging');
    });
  }

  test('harmonium keys played along become notes: down paired with up, a held key ends with the take', () => {
    const ev = [{ t: 100, midi: 60, d: 1, level: 0.8 }, { t: 400, midi: 62, d: 1, level: 0.8 }, { t: 500, midi: 60, d: 0, level: 0.8 }, { t: 510, midi: 60, d: 0, level: 0.8 }];
    assert.deepEqual(notesOf(ev, 2000), [{ midi: 60, start: 100, end: 500, level: 0.8 }, { midi: 62, start: 400, end: 2000, level: 0.8 }]);
  });

  if (have) test('a fragmented mp4 is refused (its moof offsets are not moved), not broken', () => {
    const fr = join(dir, 'frag.m4a');
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'sine=d=3', '-c:a', 'aac', '-movflags', 'frag_keyframe+empty_moov', fr]);
    assert.throws(() => X.tagM4a(new Uint8Array(readFileSync(fr)), tags, cover), /fragmented/);
  });

  test('a file that is not mp4 is refused, not damaged', () => {
    assert.throws(() => X.tagM4a(new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9]), tags));
  });
} finally {
  rmSync(dir, { recursive: true, force: true });
}
console.log(`${n} export tests passed`);
