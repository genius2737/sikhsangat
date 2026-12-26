// Module hooks for tests of app code that imports Expo / React Native modules (see src/notifications.test.mjs).
// Bare Expo imports resolve to small fakes in this folder; '@/x' resolves to src/x.ts. Test-only.
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..');
const FAKES = {
  'expo-notifications': 'expo-notifications.mjs',
  '@react-native-async-storage/async-storage': 'async-storage.mjs',
  'expo-router': 'expo-router.mjs',
  'react-native': 'react-native.mjs',
  react: 'react.mjs',
  'expo-constants': 'expo-constants.mjs',
  '@/links/open': 'links-open.mjs',
};

export async function resolve(spec, ctx, next) {
  if (FAKES[spec]) return { url: pathToFileURL(path.join(here, FAKES[spec])).href, shortCircuit: true };
  if (spec.startsWith('@/')) {
    const base = path.join(root, 'src', spec.slice(2));
    const file = [base + '.ts', base + '.tsx', path.join(base, 'index.ts')].find((f) => fs.existsSync(f));
    if (file) return { url: pathToFileURL(file).href, shortCircuit: true };
  }
  // App code imports its neighbours without an extension ('./retry', './reader/position'), as Metro allows;
  // node needs the file name: try .ts, then .tsx, then a folder's index.ts.
  // A test may import its own copy of a module with a query ('./readerState.ts?case=x'); the query is not part of the file.
  const parent = ctx.parentURL?.split(/[?#]/)[0];
  if (spec.startsWith('.') && !path.extname(spec) && parent?.startsWith('file:') && /\.tsx?$/.test(parent)) {
    const base = path.resolve(path.dirname(fileURLToPath(parent)), spec);
    const file = [base + '.ts', base + '.tsx', path.join(base, 'index.ts')].find((f) => fs.existsSync(f));
    if (file) return { url: pathToFileURL(file).href, shortCircuit: true };
  }
  return next(spec, ctx);
}
