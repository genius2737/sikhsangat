import { startStandin } from './driver/standin.mjs'; import { spawnSync, spawn } from 'node:child_process';
const st = await startStandin(process.argv[2], 7300); await new Promise((ok) => spawn('node', ['seed1.mjs', process.argv[2], process.argv[3]], { stdio: 'inherit' }).on('exit', ok)); process.exit(0);
