// The Feature check probe only takes this server's public /api/ addresses. Run: node adminprobe.test.js (part of npm test)
const assert = require('assert');
const http = require('http');
const { probe, valid } = require('./adminprobe');

for (const ok of ['/api/library/headings', '/api/pothi/shabad/1/tracks', '/api/hukamnama/archive?limit=1', '/api/links/dhadi_links']) assert.ok(valid(ok), ok);
for (const bad of ['/api/admin/stats', '/api/admin', 'http://example.com/api/x', '//evil.test/api/x', '/api/../admin/stats', '/other', '', '/api/x y', `/api/${'a'.repeat(400)}`, null, 5]) assert.ok(!valid(bad), String(bad));
console.log('ok  : only public /api/ addresses are accepted');

const server = http.createServer((req, res) => {
  const code = req.url === '/api/none' ? 404 : req.url === '/api/me' ? 401 : 200;
  res.writeHead(code, { 'Content-Type': 'application/json' }).end(JSON.stringify({ n: 3 }));
}).listen(0, '127.0.0.1', async () => {
  const port = server.address().port;
  assert.deepStrictEqual(await probe(port, '/api/ok'), { status: 200, json: { n: 3 } });
  assert.strictEqual((await probe(port, '/api/none')).status, 404);
  assert.strictEqual((await probe(port, '/api/me')).status, 401);
  server.close();
  assert.deepStrictEqual(await probe(port, '/api/ok'), { status: 0, json: null });
  console.log('ok  : 200, 404 and 401 come back as data; a server that is down is status 0');
  console.log('2 admin probe tests passed');
});
