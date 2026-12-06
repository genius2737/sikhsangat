// Tests for the Louder boost (src/listen/boost.ts). Run: npm run test:volume
import assert from 'node:assert/strict';
import * as B from './boost.ts';
import { DEFAULT_VOLUME, parseVolume } from './volume.ts';

let n = 0;
const test = async (name, fn) => { await fn(); n++; console.log(`ok  : ${name}`); };

// A stand-in for the browser's audio graph: records what was connected to what.
function fakeContext(state = 'running') {
  const made = [];
  const node = (kind, extra = {}) => { const x = { kind, to: [], connect(t) { this.to.push(t); return t; }, disconnect() { this.to = []; }, ...extra }; made.push(x); return x; };
  const p = () => ({ value: 0 });
  return {
    state, made, destination: { kind: 'destination' }, resumed: 0,
    resume() { this.resumed++; return Promise.resolve(); },
    createMediaElementSource: () => node('source'),
    createGain: () => node('gain', { gain: p() }),
    createDynamicsCompressor: () => node('compressor', { threshold: p(), knee: p(), ratio: p(), attack: p(), release: p() }),
    createWaveShaper: () => node('shaper', { curve: null, oversample: 'none' }),
  };
}
const fakeMedia = (src, over = {}) => ({
  src, currentSrc: src, crossOrigin: null, currentTime: 12, paused: false, playbackRate: 1, loads: 0, plays: 0, listeners: {},
  load() { this.loads++; this.currentTime = 0; this.paused = true; },
  play() { this.plays++; this.paused = false; return Promise.resolve(); },
  addEventListener(name, f) { this.listeners[name] = f; },
  ...over,
});
const page = 'https://app.test';
const chain = (ctx, from) => { const out = [from.kind]; let x = from; while (x.to?.[0]) { x = x.to[0]; out.push(x.kind); } return out; };

await test('Louder is off unless the listener turned it on', () => {
  assert.equal(DEFAULT_VOLUME.boost, false);
  assert.equal(parseVolume(null).boost, false);
  assert.equal(parseVolume('{"level":0.5}').boost, false, 'a setting saved before Louder existed');
  assert.equal(parseVolume('{"boost":"yes"}').boost, false);
  assert.equal(parseVolume('{"boost":true}').boost, true);
});

await test('the limiter never lets a sample past the ceiling and leaves quiet ones alone', () => {
  for (const x of [-4, -2, -1, -0.9, 0.9, 1, 2, 4]) assert.ok(Math.abs(B.limit(x)) <= B.CEILING, `${x} -> ${B.limit(x)}`);
  for (const x of [-B.KNEE, -0.3, 0, 0.3, B.KNEE]) assert.equal(B.limit(x), x);
  const curve = B.limiterCurve(2049);
  assert.equal(curve.length, 2049);
  assert.equal(curve[1024], 0);
  for (let i = 1; i < curve.length; i++) assert.ok(curve[i] >= curve[i - 1], 'never turns back down');
  assert.ok(Math.max(...curve) <= B.CEILING && Math.min(...curve) >= -B.CEILING);
});

await test('where Louder can work: the website, not iPhone / iPad browsers or the phone app yet', () => {
  assert.equal(B.boostPlatform({ os: 'web', volume: 'full', hasAudioContext: true }), true);
  assert.equal(B.boostPlatform({ os: 'web', volume: 'mute-only', hasAudioContext: true }), false);
  assert.equal(B.boostPlatform({ os: 'web', volume: 'full', hasAudioContext: false }), false);
  assert.equal(B.boostPlatform({ os: 'android', volume: 'full', hasAudioContext: false }), false);
});

await test('off and never turned on: the player is not touched at all', async () => {
  const ctx = fakeContext();
  const media = fakeMedia('https://files.test/a.mp3');
  const booster = B.createBooster({ context: () => ctx, origin: page, allowed: async () => true });
  assert.equal(await booster.apply(media, false), 'off');
  assert.equal(ctx.made.length, 0);
  assert.equal(media.loads, 0);
  assert.equal(media.crossOrigin, null);
});

await test('on: gain, then compressor, then the hard ceiling; another server is reloaded with permission asked', async () => {
  const ctx = fakeContext();
  const media = fakeMedia('https://files.test/a.mp3');
  const booster = B.createBooster({ context: () => ctx, origin: page, allowed: async () => true });
  assert.equal(await booster.apply(media, true), 'on');
  const source = ctx.made.find((x) => x.kind === 'source');
  assert.deepEqual(chain(ctx, source), ['source', 'gain', 'compressor', 'shaper', 'destination']);
  assert.equal(ctx.made.find((x) => x.kind === 'gain').gain.value, B.BOOST_GAIN);
  assert.ok(ctx.made.find((x) => x.kind === 'shaper').curve);
  assert.equal(media.crossOrigin, 'anonymous');
  assert.equal(media.loads, 1);
  media.listeners.loadedmetadata();
  assert.equal(media.currentTime, 12, 'carries on from the same place');
  assert.equal(media.plays, 1);
});

await test('turned off again: straight through, no limiter, no second source node', async () => {
  const ctx = fakeContext();
  const media = fakeMedia(`${page}/a.mp3`);
  const booster = B.createBooster({ context: () => ctx, origin: page, allowed: async () => true });
  await booster.apply(media, true);
  assert.equal(media.loads, 0, 'same server: no reload');
  assert.equal(await booster.apply(media, false), 'off');
  const source = ctx.made.find((x) => x.kind === 'source');
  assert.deepEqual(chain(ctx, source), ['source', 'destination']);
  assert.equal(await booster.apply(media, true), 'on');
  assert.equal(ctx.made.filter((x) => x.kind === 'source').length, 1);
  assert.deepEqual(chain(ctx, source), ['source', 'gain', 'compressor', 'shaper', 'destination']);
});

await test('a server that does not allow it: left exactly as it was, so it is never silenced', async () => {
  const ctx = fakeContext();
  const media = fakeMedia('https://closed.test/a.mp3');
  const booster = B.createBooster({ context: () => ctx, origin: page, allowed: async () => false });
  assert.equal(await booster.apply(media, true), 'blocked');
  assert.equal(ctx.made.length, 0);
  assert.equal(media.crossOrigin, null);
  assert.equal(media.loads, 0);
});

await test('an audio engine the browser will not start: left as it was', async () => {
  const ctx = fakeContext('suspended');
  const media = fakeMedia(`${page}/a.mp3`);
  const booster = B.createBooster({ context: () => ctx, origin: page, allowed: async () => true });
  assert.equal(await booster.apply(media, true), 'blocked');
  assert.equal(ctx.resumed, 1);
  assert.equal(ctx.made.length, 0);
});

await test('turned off while the server was being asked: nothing is routed', async () => {
  const ctx = fakeContext();
  const media = fakeMedia('https://files.test/a.mp3');
  let answer;
  const booster = B.createBooster({ context: () => ctx, origin: page, allowed: () => new Promise((r) => { answer = r; }) });
  const first = booster.apply(media, true);
  await booster.apply(media, false);
  answer(true);
  assert.equal(await first, 'off');
  assert.equal(ctx.made.length, 0);
  assert.equal(media.loads, 0);
});

await test('the recording changed while the server was being asked: the old player is left alone', async () => {
  const ctx = fakeContext();
  const media = fakeMedia('https://files.test/a.mp3');
  let answer;
  const booster = B.createBooster({ context: () => ctx, origin: page, allowed: () => new Promise((r) => { answer = r; }) });
  const first = booster.apply(media, true);
  media.src = media.currentSrc = ''; // expo-audio empties the element it replaces
  answer(true);
  assert.equal(await first, 'off');
  assert.equal(ctx.made.length, 0);
  assert.equal(media.loads, 0);
});

await test("still starting: reloaded only once it is playing, so the player's own play() is not cut off", async () => {
  const ctx = fakeContext();
  const media = fakeMedia('https://files.test/a.mp3', { readyState: 0 });
  const booster = B.createBooster({ context: () => ctx, origin: page, allowed: async () => true });
  const first = booster.apply(media, true);
  await new Promise((r) => setTimeout(r, 20));
  assert.equal(media.loads, 0);
  assert.equal(ctx.made.length, 0);
  media.readyState = 4;
  media.listeners.playing();
  assert.equal(await first, 'on');
  assert.equal(media.loads, 1);
});

console.log(`${n} tests passed`);
