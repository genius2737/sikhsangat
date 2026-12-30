// Writes src/howto/routes.ts, the short list of the pages that have slides: it is in the app's first script, the slides are not.
//   node scripts/howto/routes.mjs   (src/howto/howto.test.mjs fails while the list is old)
import { writeFileSync } from 'node:fs';
import { BY_PART } from '../../src/howto/pages/index.ts';
export const text = () => `// Made by scripts/howto/routes.mjs from src/howto/pages: the pages that have slides ("How this works"), by the file they are in.
export const HOWTO_PARTS = {
${Object.entries(BY_PART).map(([part, guides]) => `  ${part}: [${guides.flatMap((g) => g.at).map((k) => `'${k}'`).join(', ')}],\n`).join('')}} as const;
export type HowtoPart = keyof typeof HOWTO_PARTS;
export const HOWTO_PAGES: readonly string[] = Object.values(HOWTO_PARTS).flat();
`;
if (process.argv[1]?.endsWith('routes.mjs')) { writeFileSync(new URL('../../src/howto/routes.ts', import.meta.url), text()); console.log('written'); }
