// Starts the REAL server of a repo folder on a private data folder, with every way out closed (block.cjs).
import { spawn } from 'node:child_process'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import http from 'node:http';
export const PW = 'private-test-owner-words', HELPER = { name: 'Test Helper', password: 'private-test-helper-words' };
const HERE = path.dirname(fileURLToPath(import.meta.url)), kids = new Set(); process.on('exit', () => kids.forEach((k) => { try { k.kill('SIGKILL'); } catch {} }));
// News keeps quiet from 22:00 to 06:00 in India: move the server's clock to the afternoon when it is that time now.
export const shift = () => { const h = new Date(Date.now() + 330 * 60000).getUTCHours(); return h >= 21 || h < 7 ? ((14 - h + 24) % 24) * 3600e3 : 0; };
export function ask(url, { method = 'GET', headers = {}, body } = {}) {
  return new Promise((ok, no) => { const q = http.request(url, { method, headers }, (r) => { const p = []; r.on('data', (c) => p.push(c)); r.on('end', () => ok({ status: r.statusCode, headers: r.headers, buf: Buffer.concat(p) })); r.on('error', no); }); q.on('error', no); q.end(body); });
}
export async function startServer({ repo, dir, port, standin, env = {} }) {
  let log = ''; const run = () => { const k = spawn(process.execPath, ['--require', path.join(HERE, 'block.cjs'), path.join(repo, 'backend/server.js')], { cwd: repo, env: { ...process.env, PORT: String(port), DATA_DIR: dir, ADMIN_PASSWORD: PW, HUKAMNAMA_SCHEDULER: 'off', NEWS_FIRST_POLL_MS: '86400000', REMIND_PUSH_NO_TICK: '1', TRUST_PROXY: '1', ASK_AI_KEY: 'stand-in', EXPO_ACCESS_TOKEN: 'stand-in', HTTPS_PROXY: '', HTTP_PROXY: '', https_proxy: '', http_proxy: '', NODE_USE_ENV_PROXY: '', STANDIN_PORT: String(standin), CLOCK_SHIFT_MS: String(shift()), ...env }, stdio: ['ignore', 'pipe', 'pipe'] }); kids.add(k); k.stdout.on('data', (d) => { log += d; }); k.stderr.on('data', (d) => { log += d; }); return k; };
  let kid = run(); const base = `http://localhost:${port}`;
  const up = async () => { for (const end = Date.now() + 60000; ; await new Promise((r) => setTimeout(r, 100))) { try { await ask(base + '/api/version'); return; } catch (e) { if (Date.now() > end || kid.exitCode != null) throw new Error('The server did not start\n' + log.slice(-3000)); } } };
  await up();
  let tok = null; const call = async (method, p, body, { token = null, headers = {} } = {}) => { const r = await ask(base + p, { method, headers: { ...(body !== undefined && !Buffer.isBuffer(body) ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: 'Bearer ' + token } : {}), ...headers }, body: body === undefined ? undefined : Buffer.isBuffer(body) ? body : JSON.stringify(body) }); let j = null; try { j = JSON.parse(r.buf.toString()); } catch {} return { s: r.status, j, text: r.buf.toString(), buf: r.buf, h: r.headers }; };
  return { base, dir, port, log: () => log, call,
    login: async (name, password) => (await call('POST', '/api/admin/login', { name, password })).j?.token,
    // As the owner, beside the page: what the server really holds.
    owner: async (method, p, body) => { tok ??= (await call('POST', '/api/admin/login', { password: PW })).j.token; let r = await call(method, '/api/admin' + p, body, { token: tok }); if (r.s === 401) { tok = (await call('POST', '/api/admin/login', { password: PW })).j.token; r = await call(method, '/api/admin' + p, body, { token: tok }); } return r; },
    stop: () => new Promise((ok) => { if (kid.exitCode !== null || kid.signalCode) return ok(); kid.once('exit', ok); kid.kill('SIGKILL'); }), restart: async () => { kid = run(); await up(); } };
}
