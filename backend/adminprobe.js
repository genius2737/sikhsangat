// Feature check (job 71): the dashboard tests a public address through its own server, so a 404 or 401 that the test
// expects arrives as data in the page and is not logged as an error in the browser's console. Only this server's public
// /api/ addresses, asked from this machine with no sign-in; answers over 2 MB are reported by status only.
const http = require('http');

const MAX = 2e6;
const OK_ADDRESS = /^\/api\/(?!admin(?:\/|$))[\w\-./?=&%,]*$/;
const valid = (target) => typeof target === 'string' && target.length <= 300 && !target.includes('..') && OK_ADDRESS.test(target);

function probe(port, target) {
  return new Promise((done) => {
    const rq = http.request({ host: '127.0.0.1', port, path: target, method: 'GET', headers: { Accept: 'application/json' }, timeout: 12000 }, (r) => {
      const chunks = []; let size = 0;
      r.on('data', (c) => { size += c.length; if (size <= MAX) chunks.push(c); });
      r.on('end', () => {
        let json = null;
        try { if (size <= MAX) json = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { /* not JSON: the status is the answer */ }
        done({ status: r.statusCode, json });
      });
    });
    rq.on('timeout', () => rq.destroy(new Error('timeout')));
    rq.on('error', () => done({ status: 0, json: null }));
    rq.end();
  });
}

module.exports = { probe, valid };
