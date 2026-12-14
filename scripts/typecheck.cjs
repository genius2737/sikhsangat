// npm run typecheck: tsc with a 4 GB heap (the default heap runs out of memory on some PCs). A wrapper, not a shell
// prefix, so it works the same in PowerShell, cmd and sh. Extra arguments go to tsc.
const { spawnSync } = require('child_process');

const NODE_OPTIONS = [process.env.NODE_OPTIONS, '--max-old-space-size=4096'].filter(Boolean).join(' ');
const r = spawnSync(process.execPath, [require.resolve('typescript/bin/tsc'), '--noEmit', ...process.argv.slice(2)], { stdio: 'inherit', env: { ...process.env, NODE_OPTIONS } });
process.exit(r.status ?? 1);
