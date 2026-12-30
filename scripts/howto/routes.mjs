// Writes src/howto/routes.ts, the short list of the pages that have slides: it is in the app's first script, the slides are not.
//   node scripts/howto/routes.mjs   (src/howto/howto.test.mjs fails while the list is old)
import { writeFileSync } from 'node:fs';
import { GUIDES } from '../../src/howto/pages/index.ts';
export const text = () => `// Made by scripts/howto/routes.mjs from src/howto/pages: the pages that have slides ("How this works").\nexport const HOWTO_PAGES: readonly string[] = [\n${GUIDES.flatMap((g) => g.at).map((k) => `  '${k}',\n`).join('')}];\n`;
if (process.argv[1]?.endsWith('routes.mjs')) { writeFileSync(new URL('../../src/howto/routes.ts', import.meta.url), text()); console.log('written'); }
