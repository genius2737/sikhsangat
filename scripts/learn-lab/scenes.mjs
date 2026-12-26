// The pages worth a picture. Each: { path, storage?, age?, learn?, then?(page) }. `then` brings the page to the moment.
import { buttons, forward, goThrough, handWork, keyboard, playKey, press, question, says } from './walk.mjs';

const STEP_IDS = ['what', 'parts', 'sit', 'pump', 'find-sa', 'octaves', 'sa-re-ga', 'ma-to-ni', 'all-seven', 'komal', 'tivra', 'twelve', 'aroh', 'avroh', 'up-down', 'fingers', 'three-notes', 'five-notes', 'drone-sa', 'drone-pa', 'beat', 'hold', 'clicks', 'stepping', 'echo', 'read'];
export const harmDone = (n) => ({ 'sangat-saathi:harmonium:v1': { v: 1, reached: 1, passed: [], pieces: {}, steps: STEP_IDS.slice(0, n), days: ['2026-12-25', '2026-12-26'], settings: {} } });
export const COURSE_IDS = ['intro']; // the first step; more ids are read from the app where they are needed (press.mjs)
const learnSome = { 'sangat-saathi:learn:course:v1': { v: 1, passed: ['intro', 'carriers', 'row-1'], page: { 'row-2': 1 }, items: { 'letter:ਕ': { box: 0, due: '2026-12-26', seen: 3, right: 1 }, 'letter:ਖ': { box: 0, due: '2026-12-26', seen: 2, right: 0 } }, best: { intro: 1 } } };
const tryIt = async (p) => { const f = forward(p, ['Now you try', 'Try it', 'Start']); if (f) await press(p, f); };
const toRecap = async (p) => { await goThrough(p, { max: 60, table: ['Now you try', 'Try it'] }); };
const toPage = (n) => async (p) => { for (let i = 0; i < n; i++) { const f = forward(p, ['Next page', 'Next']); if (f) await press(p, f); } };
const check = async (p) => { for (let i = 0; i < 40; i++) { const q = question(p); const c = forward(p, ['Start the quick check', 'Take the quick check again', 'Quick check']); if (c) { await press(p, c); return; } const f = forward(p, ['Next page', 'Next']); if (!f) return; await press(p, f); } };
const checkDone = async (p) => { await goThrough(p, { table: ['Next', 'Next page', 'Carry on', 'See how I did', 'Start the quick check', 'Take the quick check again'], max: 120 }); };
const openRow = (en) => async (p) => { const re = says(p, en); const b = buttons(p).find((y) => re.test(y.name.split('.')[0]) || re.test(y.name)); if (b) await press(p, b); };

export const SCENES = {
  'learn-first': { path: '/learn', age: null },
  'learn-home': { path: '/learn', age: 'adults' },
  'learn-home-going': { path: '/learn', age: 'adults', storage: learnSome },
  'learn-home-more': { path: '/learn', age: 'adults', storage: learnSome, then: openRow('More practice and settings') },
  course: { path: '/learn/course', age: 'adults', storage: learnSome },
  letters: { path: '/learn/letters', age: 'adults' },
  step1: { path: '/learn/step?n=0', age: 'adults' },
  step2: { path: '/learn/step?n=1', age: 'adults' },
  'step2-letter': { path: '/learn/step?n=1', age: 'adults', then: toPage(1) },
  step9: { path: '/learn/step?n=8', age: 'adults' },
  step27: { path: '/learn/step?n=26', age: 'adults' },
  'step2-check': { path: '/learn/step?n=1', age: 'adults', then: check },
  'step2-done': { path: '/learn/step?n=1', age: 'adults', then: checkDone },
  level1: { path: '/learn/level?n=1', age: 'adults' },
  progress: { path: '/learn/progress', age: 'adults' },
  harmonium: { path: '/harmonium', age: 'adults' },
  'harmonium-first': { path: '/harmonium', age: null },
  'harmonium-going': { path: '/harmonium', age: 'adults', storage: harmDone(8) },
  'harmonium-more': { path: '/harmonium', age: 'adults', storage: harmDone(8), then: openRow('More practice') },
  'h1-learn': { path: '/harmonium/step?id=what', age: 'adults' },
  'h1-try': { path: '/harmonium/step?id=what', age: 'adults', then: tryIt },
  'h1-recap': { path: '/harmonium/step?id=what', age: 'adults', then: toRecap },
  'h4-learn': { path: '/harmonium/step?id=pump', age: 'adults', storage: harmDone(3) },
  'h4-try': { path: '/harmonium/step?id=pump', age: 'adults', storage: harmDone(3), then: tryIt },
  'h4-recap': { path: '/harmonium/step?id=pump', age: 'adults', storage: harmDone(3), then: toRecap },
  'h7-learn': { path: '/harmonium/step?id=sa-re-ga', age: 'adults', storage: harmDone(6) },
  'h7-try': { path: '/harmonium/step?id=sa-re-ga', age: 'adults', storage: harmDone(6), then: tryIt },
  'h7-recap': { path: '/harmonium/step?id=sa-re-ga', age: 'adults', storage: harmDone(6), then: toRecap },
  days: { path: '/harmonium/days', age: 'adults' },
  tutor: { path: '/harmonium/tutor', age: 'adults' },
  practice: { path: '/harmonium/practice', age: 'adults' },
  instrument: { path: '/harmonium/instrument', age: 'adults' },
  drone: { path: '/harmonium/drone', age: 'adults' },
  shabads: { path: '/harmonium/shabads', age: 'adults' },
};
