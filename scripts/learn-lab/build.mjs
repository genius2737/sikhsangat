// Bundles the real screens of a repo with the lab's stand-ins for the phone. bundle(root) -> path of a script.
import { build } from 'esbuild';
import path from 'node:path'; import fs from 'node:fs'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const LAB = path.dirname(fileURLToPath(import.meta.url));
const SHIM = { 'react-native': 'react-native.tsx', 'expo-router': 'expo-router.tsx', 'react-native-svg': 'react-native-svg.tsx', 'react-native-safe-area-context': 'react-native-safe-area-context.tsx', '@react-native-async-storage/async-storage': 'async-storage.ts', 'expo-audio': 'expo-audio.ts', 'expo-speech': 'expo-speech.ts', expo: 'expo.ts' };

export async function bundle(root) {
  root = path.resolve(root);
  const out = path.join(LAB, '.cache', root.replace(/\W+/g, '_') + '.cjs');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const pages = ['learn', 'harmonium'].flatMap((a) => fs.readdirSync(path.join(root, 'app', a)).filter((f) => f.endsWith('.tsx')).map((f) => [a, f.slice(0, -4)]));
  const entry = `
import React from 'react';
import { AppProvider, useDark } from '@/store';
import { ContentProvider, useContent } from '@/content';
import { DisplayProvider } from '@/display/DisplayProvider';
import { OnboardingProvider } from '@/onboarding/store';
import { ListenProvider } from '@/listen/PlayerProvider';
import { FavSheetHost } from '@/favourites/FavSheet';
import { useTheme } from '@/ui';
import '@/learn/allPages'; import '@/harmonium/allPages';
import * as learnLogic from '@/learn/logic'; import * as harmLogic from '@/harmonium/logic'; import * as tutorLessons from '@/harmonium/tutor/lessons'; import * as harmCourse from '@/harmonium/course'; import * as course from '@/data/course';
import { chromeText, saidIn } from '@/words/words'; import { courseText } from '@/harmcourse/strings'; import { harmText } from '@/harmhome/strings';
${pages.map(([a, p], i) => `import P${i} from ${JSON.stringify(path.join(root, 'app', a, p + '.tsx'))};`).join('\n')}
export const PAGES = { ${pages.map(([a, p], i) => `${JSON.stringify('/' + a + (p === 'index' ? '' : '/' + p))}: P${i}`).join(', ')} };
export { tutorLessons, learnLogic, harmLogic, harmCourse, course };
export const words = { chromeText, saidIn, courseText, harmText };
function Peek({ children }) { const t = useTheme(); globalThis.__lab.theme = t; globalThis.__lab.dark = useDark(); return children; }
export function App({ page }) {
  const C = PAGES[page];
  return <AppProvider><ContentProvider><DisplayProvider><OnboardingProvider><ListenProvider><Peek><C /><FavSheetHost /></Peek></ListenProvider></OnboardingProvider></DisplayProvider></ContentProvider></AppProvider>;
}`;
  const anyShim = new Map(); // module -> names a page asks of it
  const plugin = { name: 'lab', setup(b) {
    b.onResolve({ filter: /^@\// }, (a) => b.resolve('./src/' + a.path.slice(2), { resolveDir: root, kind: a.kind }));
    b.onResolve({ filter: /^react(\/jsx-runtime|\/jsx-dev-runtime)?$/ }, (a) => ({ path: a.path, external: true }));
    b.onResolve({ filter: /^[^./]/ }, (a) => {
      if (path.isAbsolute(a.path) || a.pluginData === 'x') return;
      if (a.path === 'react-native') {
        const f = path.relative(root, a.importer).replace(/\\/g, '/');
        if (/^(app|src)\//.test(f) && !/^src\/(display\/Text\.|affirmations\/BackgroundLayer)/.test(f)) return { path: 'rn-app', namespace: 'lab' };
      }
      const s = SHIM[a.path];
      if (s) return { path: path.join(LAB, 'shims', s) };
      return { path: a.path, namespace: 'any' };
    });
    // Text and TextInput come from src/display/Text, as babel/appText.js does in the app's own build.
    b.onLoad({ filter: /^rn-app$/, namespace: 'lab' }, () => ({ loader: 'tsx', resolveDir: root, contents: `export * from ${JSON.stringify(path.join(LAB, 'shims/react-native.tsx'))}; export { Text, TextInput } from ${JSON.stringify(path.join(root, 'src/display/Text.tsx'))};` }));
    // Anything else of Expo: every name is a function that does nothing and says so.
    b.onLoad({ filter: /.*/, namespace: 'any' }, (a) => ({ loader: 'js', contents: `const mk = (n) => new Proxy(function () {}, { get: (_, k) => k === 'then' || k === Symbol.toPrimitive || k === Symbol.iterator ? undefined : k === 'prototype' ? {} : k === 'toString' ? () => n : mk(n + '.' + String(k)), apply: () => { globalThis.__lab.call('any', n); return Object.assign(Promise.resolve(undefined), { remove() {} }); }, construct: () => ({}) });
${[...(anyShim.get(a.path) ?? [])].map((n) => (n === 'default' ? `export default mk(${JSON.stringify(a.path)});` : `export const ${n} = mk(${JSON.stringify(a.path + '.' + n)});`)).join('\n')}\nexport const __lab = 1;` }));
    b.onLoad({ filter: /\.(ttf|png|jpe?g|webp|gif|mp3|wav|m4a|otf|html)$/ }, (a) => ({ loader: 'js', contents: `module.exports = ${JSON.stringify(a.path)};` }));
  } };
  const opts = { stdin: { contents: entry, resolveDir: root, loader: 'tsx', sourcefile: 'entry.tsx' }, bundle: true, write: false, platform: 'node', format: 'cjs', jsx: 'automatic', logLevel: 'silent', logLimit: 0, target: 'node22',
    resolveExtensions: ['.tsx', '.ts', '.js', '.jsx', '.json'], plugins: [plugin], define: { __DEV__: 'false', 'process.env.NODE_ENV': '"production"', 'process.env.EXPO_PUBLIC_API_URL': '"http://lab.invalid"' }, legalComments: 'none' };
  for (let k = 0; k < 8; k++) {
    try {
      const r = await build(opts);
      let missed = 0;
      for (const x of r.warnings) { const m = /Import "(.+?)" will always be undefined because there is no matching export in "any:(.+?)"/.exec(x.text); if (!m) continue; const s = anyShim.get(m[2]) ?? new Set(); if (!s.has(m[1])) { s.add(m[1]); missed++; } anyShim.set(m[2], s); }
      if (missed) continue;
      if (process.env.LAB_WARN) for (const x of r.warnings) console.log(x.location?.file, x.text);
      fs.writeFileSync(out + '.' + process.pid, r.outputFiles[0].text); fs.renameSync(out + '.' + process.pid, out);
      return out;
    } catch (e) {
      let more = 0;
      for (const x of e.errors ?? []) {
        const m = /No matching export in "any:(.+?)" for import "(.+?)"/.exec(x.text);
        if (m) { const s = anyShim.get(m[1]) ?? new Set(); if (!s.has(m[2])) { s.add(m[2]); more++; } anyShim.set(m[1], s); }
      }
      if (!more) { console.error((e.errors ?? [e]).slice(0, 15).map((x) => `${x.location?.file ?? ''}:${x.location?.line ?? ''} ${x.text ?? x}`).join('\n')); throw new Error('bundle failed'); }
    }
  }
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { console.time('bundle'); const f = await bundle(process.argv[2] ?? path.join(path.dirname(fileURLToPath(import.meta.url)), '../..')); console.timeEnd('bundle'); console.log(f, (fs.statSync(f).size / 1e6).toFixed(1) + ' MB'); }
