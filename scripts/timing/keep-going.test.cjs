// Runs test_keep_going.py (the two rounds of the kirtan timing on the owner's PC) where python3 is there; else says it was not tried.
const { spawnSync } = require('child_process'), path = require('path');
if (process.platform !== 'linux' || spawnSync('python3', ['-c', 'import sys; sys.exit(sys.version_info < (3, 10))']).status !== 0) console.log('NOT TRIED here: the kirtan timing rounds need Linux and python3');
else { const r = spawnSync('python3', ['-B', path.join(__dirname, 'test_keep_going.py')], { stdio: 'inherit' }); process.exitCode = r.status === 0 ? 0 : 1; }
