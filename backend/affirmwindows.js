// The Windows program of Positive affirmations (desktop/affirmations) as one download (feat_affirm_windows):
//   GET /api/affirmations/windows       { file, bytes, sha256 } while it is offered, else 404
//   GET /api/affirmations/windows.zip   the .zip itself, made here from the folder's own files (backend/zipstore.js)
// Nothing is built ahead or kept on disk, so the download is always the program that is in the code. Every text file goes
// in with Windows line ends whatever this computer's checkout has, and the .zip has one fixed date: same files, same bytes.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { zip } = require('./zipstore');

const DIR = path.join(__dirname, '..', 'desktop', 'affirmations');
const NAME = 'Sangat-Saathi-Affirmations-Windows.zip';
const FOLDER = 'Sangat-Saathi-Affirmations/';
const FILES = ['Start-Affirmations.cmd', 'Affirmations.ps1', 'Silent.cs', 'Reader.cs', 'lines.json'];
const LANGS = ['en', 'pa', 'hi'];
const crlf = (s) => s.replace(/\r\n/g, '\n').replace(/\n/g, '\r\n');

// START-HERE.txt in English, Punjabi and Hindi, from the same words the app shows (desktop/affirmations/how-to-start.json).
// It starts with a byte mark, so every Notepad reads the Gurmukhi and Devanagari.
function startHere(howTo) {
  return '\uFEFF' + LANGS.map((l) => {
    const h = howTo[l];
    return [h.title, '', ...h.steps.map((s, i) => `${i + 1}. ${s}`), '', h.help, '', h.about].join('\n');
  }).join('\n\n----------------------------------------\n\n') + '\n';
}

function build(dir = DIR) {
  const read = (f) => fs.readFileSync(path.join(dir, f), 'utf8');
  return zip([
    { name: `${FOLDER}START-HERE.txt`, data: Buffer.from(crlf(startHere(JSON.parse(read('how-to-start.json')))), 'utf8') },
    ...FILES.map((f) => ({ name: FOLDER + f, data: Buffer.from(crlf(read(f)), 'utf8') })),
  ]);
}

// The .zip, made again only when one of the files changed. Null when the folder is not on this server.
function maker(dir = DIR) {
  let kept = { key: '', made: null };
  return () => {
    try {
      const key = [...FILES, 'how-to-start.json'].map((f) => { const s = fs.statSync(path.join(dir, f)); return `${s.mtimeMs}:${s.size}`; }).join('|');
      if (key !== kept.key) { const data = build(dir); kept = { key, made: { data, sha256: crypto.createHash('sha256').update(data).digest('hex') } }; }
      return kept.made;
    } catch { return null; }
  };
}

// on(): whether the owner offers it now. send: server.js's JSON answer.
function routes({ on, send, dir }) {
  const get = maker(dir);
  return (req, res, what) => {
    const made = on() ? get() : null;
    if (!made || (what !== 'windows' && what !== 'windows.zip')) return send(res, 404, { error: 'The Windows program is not offered here' });
    if (what === 'windows') return send(res, 200, { file: NAME, bytes: made.data.length, sha256: made.sha256 }, { 'Cache-Control': 'no-cache' });
    res.writeHead(200, {
      'Content-Type': 'application/zip', 'Content-Length': made.data.length, 'Content-Disposition': `attachment; filename="${NAME}"`,
      'X-Content-Type-Options': 'nosniff', 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-cache', ETag: `"${made.sha256.slice(0, 32)}"`,
    });
    return res.end(req.method === 'HEAD' ? undefined : made.data);
  };
}

module.exports = { NAME, FOLDER, FILES, build, startHere, maker, routes };
