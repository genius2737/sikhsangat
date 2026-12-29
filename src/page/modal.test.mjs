// Every Modal is the app's own (src/page/Modal.tsx), so a list in it scrolls on the website whatever page opened it.
// Run: npm run test:modal (the list itself, in a browser: npm run test:dropdown-web)
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const files = ['app', 'src'].flatMap((d) => readdirSync(join(ROOT, d), { recursive: true }).map((f) => join(ROOT, d, f))).filter((f) => /\.tsx$/.test(f) && !/[\\/]page[\\/]Modal(\.web)?\.tsx$/.test(f));
let used = 0;
for (const f of files) {
  const s = readFileSync(f, 'utf8');
  for (const m of s.matchAll(/import\s*\{([^}]*)\}\s*from 'react-native'/g)) assert.doesNotMatch(m[1], /\bModal\b/, `${f}: take Modal from '@/page/Modal'`);
  if (/<Modal\b/.test(s)) { used++; assert.match(s, /import \{ Modal \} from '@\/page\/Modal'/, f); }
}
assert.ok(used >= 15, `${used} files draw a Modal`);
const web = readFileSync(join(ROOT, 'src/page/Modal.web.tsx'), 'utf8');
assert.match(web, /<VirtualizedListContextResetter>\{children\}<\/VirtualizedListContextResetter>/);
assert.ok(existsSync(join(ROOT, 'node_modules/react-native-web/dist/vendor/react-native/VirtualizedList/VirtualizedListContext.js')), 'react-native-web still has the part it needs');
console.log(`ok  : ${used} files draw a Modal, all of them the app's own`);
