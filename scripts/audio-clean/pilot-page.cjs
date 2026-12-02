#!/usr/bin/env node
// The ear-comparison page for the noise-cleaning pilot: <lib>/cleaned/compare.html, opened straight from the folder
// (no server, nothing uploaded). Reads <lib>/cleaned/pilot-report.json written by pilot.cjs.
//   node scripts/audio-clean/pilot-page.cjs --lib "G:\Gurbani App Data\audio-library"
// Original and cleaned play from the same point; one switch flips between them. Loudness matching (on by default)
// turns the louder one down to the quieter one's level, because a louder copy always seems "better". The owner's
// choices are kept in the browser and can be downloaded as a CSV.
'use strict';
const fs = require('fs');
const path = require('path');

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const n1 = (v) => (Number.isFinite(v) ? v.toFixed(1) : '?');
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

function page(report) {
  const items = report.map((r) => ({
    id: r.id, artist: r.artist, title: r.title, status: r.status, why: r.decision ? r.decision.why : [r.reason],
    orig: `../files/${r.file}`, clean: r.status === 'cleaned' ? r.clean : null,
    lufsO: r.lufsBefore, lufsC: r.lufsAfter, floorO: r.floorBefore, floorC: r.floorAfter, dur: r.duration, sr: r.sampleRate,
    chain: r.chain || '', linear: r.linear,
    bl: r.borderline || null,
    lp: r.lowpassCheck ? { with: `lowpass-check/${r.id}-with-12k-lowpass.mp3`, without: `lowpass-check/${r.id}-without-lowpass.mp3`, hfWith: r.lowpassCheck.withHf, hfWithout: r.lowpassCheck.withoutHf } : null,
  }));
  const cleaned = items.filter((x) => x.status === 'cleaned').length;
  const cards = items.map((x, i) => `
<section class="card" id="c${i}">
  <h2>${i + 1}. ${esc(x.title)} <span class="by">${esc(x.artist)}</span></h2>
  <p class="meta">${esc(x.id)} · ${mmss(x.dur)} · ${x.sr} Hz · <b class="st ${x.status}">${x.status === 'cleaned' ? 'Cleaned copy' : x.status === 'unchanged' ? 'Left unchanged' : 'Copy rejected'}</b></p>
  <ul class="why">${x.why.map((w) => `<li>${esc(w)}</li>`).join('')}</ul>
  ${x.clean ? `
  <div class="ab" data-i="${i}">
    <audio preload="metadata" data-k="o" src="${esc(x.orig)}"></audio><audio preload="metadata" data-k="c" src="${esc(x.clean)}"></audio>
    <button class="play">Play</button>
    <div class="seg" role="radiogroup" aria-label="Which one plays">
      <button role="radio" aria-checked="true" data-k="o">Original</button><button role="radio" aria-checked="false" data-k="c">Cleaned</button>
    </div>
    <input class="pos" type="range" min="0" max="${Math.round(x.dur)}" step="1" value="0" aria-label="Position">
    <span class="time">0:00</span>
  </div>
  <p class="num">Loudness ${n1(x.lufsO)} → ${n1(x.lufsC)} LUFS (target -19.5${x.linear === false ? '; peaks needed a gentle limiter' : ''}). Quietest moments ${n1(x.floorO)} → ${n1(x.floorC)} dBFS. <span class="chain">${esc(x.chain.replace(/:measured_I.*$/, ''))}</span></p>` : `
  <div class="ab" data-i="${i}">
    <audio preload="metadata" data-k="o" src="${esc(x.orig)}"></audio>
    <button class="play">Play</button>
    <input class="pos" type="range" min="0" max="${Math.round(x.dur)}" step="1" value="0" aria-label="Position">
    <span class="time">0:00</span>
  </div>
  <p class="num">Loudness ${n1(x.lufsO)} LUFS. No copy was made: the original is the one to keep.${x.lufsO != null && Math.abs(x.lufsO + 19.5) > 0.5 ? ' (The app already evens its volume when it plays.)' : ''}</p>`}
  ${x.bl ? `
  <details class="lp" open><summary>Borderline: the strongest setting changed the pauses a little. First 30 s, as recorded and at nr 12</summary>
    <div class="ab" data-i="bl${i}">
      <audio preload="auto" data-k="o" src="${esc(x.bl.asRecorded)}"></audio><audio preload="auto" data-k="c" src="${esc(x.bl.nr12)}"></audio>
      <button class="play">Play</button>
      <div class="seg" role="radiogroup" aria-label="Which one plays">
        <button role="radio" aria-checked="true" data-k="o">As recorded</button><button role="radio" aria-checked="false" data-k="c">Noise reduction nr 12</button>
      </div>
      <input class="pos" type="range" min="0" max="30" step="1" value="0" aria-label="Position"><span class="time">0:00</span>
    </div>
    <p class="num">Both at -19.5 LUFS, so only the noise reduction differs. If you hear hiss go and the voice stay natural, choose "It needs cleaning after all".</p>
  </details>` : ''}
  ${x.lp ? `
  <details class="lp"><summary>Does a 12 kHz low-pass dull it? Same 30 s, with and without</summary>
    <div class="ab" data-i="lp${i}">
      <audio preload="auto" data-k="o" src="${esc(x.lp.without)}"></audio><audio preload="auto" data-k="c" src="${esc(x.lp.with)}"></audio>
      <button class="play">Play</button>
      <div class="seg" role="radiogroup" aria-label="Which one plays">
        <button role="radio" aria-checked="true" data-k="o">Without low-pass</button><button role="radio" aria-checked="false" data-k="c">With 12 kHz low-pass</button>
      </div>
      <input class="pos" type="range" min="0" max="30" step="1" value="0" aria-label="Position"><span class="time">0:00</span>
    </div>
    <p class="num">Sound above 12 kHz: ${n1(x.lp.hfWithout)} dBFS without, ${n1(x.lp.hfWith)} dBFS with the low-pass. ${x.why.find((w) => /low-pass/.test(w)) ? esc(x.why.find((w) => /low-pass/.test(w))) : ''}.</p>
  </details>` : ''}
  <fieldset class="verdict"><legend>Your choice</legend>
    ${(x.clean ? [['clean', 'Keep the cleaned copy'], ['orig', 'Keep the original'], ['unsure', 'Not sure']] : [['orig', 'Keep the original'], ['unsure', 'It needs cleaning after all']]).map(([v, l]) => `<label><input type="radio" name="v${i}" value="${v}" data-id="${esc(x.id)}"> ${l}</label>`).join('')}
    <input class="note" data-id="${esc(x.id)}" placeholder="A note (optional)" aria-label="Note for ${esc(x.title)}">
  </fieldset>
</section>`).join('\n');
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Noise cleaning pilot: compare by ear</title>
<style>
:root{--cream:#F5EFE4;--navy:#12303F;--gold:#F2B134;--line:#E4DAC8}
*{box-sizing:border-box}body{margin:0;background:var(--cream);color:var(--navy);font:16px/1.45 "DM Sans",system-ui,sans-serif}
header{background:var(--navy);color:#fff;padding:18px 20px}header h1{margin:0 0 4px;font:600 24px Fraunces,Georgia,serif}
header p{margin:4px 0;max-width:900px;opacity:.9}main{max-width:960px;margin:0 auto;padding:16px}
.bar{display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin:0 0 14px}
.card{background:#fff;border:1px solid var(--line);border-radius:14px;padding:14px 16px;margin:0 0 14px}
h2{margin:0;font:600 19px Fraunces,Georgia,serif}.by{font:400 15px "DM Sans",sans-serif;opacity:.75}
.meta{margin:4px 0;font-size:14px;opacity:.85}.st.cleaned{color:#1d6b3a}.st.unchanged{color:#7a5b00}.st.rejected{color:#8a1c1c}
.why{margin:6px 0 10px;padding-left:20px;font-size:14px}
.ab{display:flex;flex-wrap:wrap;align-items:center;gap:10px}
button{min-height:44px;min-width:44px;border-radius:999px;border:1px solid var(--navy);background:#fff;color:var(--navy);font:600 15px "DM Sans",sans-serif;padding:0 16px;cursor:pointer}
button.play{background:var(--gold);border-color:var(--gold)}.seg{display:inline-flex;gap:0}
.seg button{border-radius:0}.seg button:first-child{border-radius:999px 0 0 999px}.seg button:last-child{border-radius:0 999px 999px 0}
.seg button[aria-checked=true]{background:var(--navy);color:#fff}
.pos{flex:1;min-width:160px;height:44px}.time{font-variant-numeric:tabular-nums;min-width:48px}
.num{font-size:13px;opacity:.8;margin:8px 0}.chain{font-family:Consolas,monospace;font-size:12px;opacity:.8}
details.lp{margin:6px 0;border-top:1px dashed var(--line);padding-top:6px}summary{cursor:pointer;min-height:44px;line-height:44px;font-weight:600}
fieldset.verdict{border:1px solid var(--line);border-radius:10px;margin:10px 0 0;display:flex;flex-wrap:wrap;gap:6px 18px;align-items:center}
fieldset label{min-height:44px;display:inline-flex;align-items:center;gap:6px}.note{flex:1;min-width:200px;min-height:40px;border:1px solid var(--line);border-radius:8px;padding:0 10px;font:inherit}
kbd{border:1px solid var(--line);border-radius:4px;padding:0 4px;background:#fff;color:var(--navy)}
</style></head><body>
<header><h1>Noise cleaning pilot: compare by ear</h1>
<p>${items.length} owner-permitted SikhLive pilot files. ${cleaned} have a cleaned copy; ${items.length - cleaned} had no real noise and were left unchanged. The originals are not changed; nothing here is published or used by the app.</p>
<p>Use headphones. Press Play, then switch between Original and Cleaned: both continue from the same point. Press <kbd>Space</kbd> to switch the card you last used.</p></header>
<main>
<div class="bar"><label><input type="checkbox" id="match" checked> Match loudness while comparing (fair: a louder copy always seems better)</label>
<button id="dl">Download my choices (CSV)</button><span id="saved" aria-live="polite"></span></div>
${cards}
<p class="num">Made by scripts/audio-clean/pilot.cjs and pilot-page.cjs (the audio-clean tool's chain at its lightest; target -19.5 LUFS, the app's even-volume level).</p>
</main>
<script>
const DATA = ${JSON.stringify(items.map((x) => ({ id: x.id, title: x.title, lufsO: x.lufsO, lufsC: x.lufsC })))};
const KEY = 'ss-noise-pilot-v1';
const st = JSON.parse(localStorage.getItem(KEY) || '{}');
let last = null;
const gain = (lufs, other) => (document.getElementById('match').checked && Number.isFinite(lufs) && Number.isFinite(other) && lufs > other ? Math.pow(10, (other - lufs) / 20) : 1);
const fmt = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
document.querySelectorAll('.ab').forEach((ab) => {
  const au = { o: ab.querySelector('audio[data-k=o]'), c: ab.querySelector('audio[data-k=c]') };
  const i = ab.dataset.i, d = /^\\d+$/.test(i) ? DATA[+i] : null;
  let cur = 'o';
  const vol = () => { if (!d || !au.c) return; au.o.volume = gain(d.lufsO, d.lufsC); au.c.volume = gain(d.lufsC, d.lufsO); };
  const playBtn = ab.querySelector('.play'), pos = ab.querySelector('.pos'), time = ab.querySelector('.time');
  const now = () => au[cur];
  const stopOthers = () => document.querySelectorAll('audio').forEach((a) => { if (a !== now()) a.pause(); });
  playBtn.onclick = () => { last = ab; vol(); if (now().paused) { stopOthers(); now().play(); playBtn.textContent = 'Pause'; } else { now().pause(); playBtn.textContent = 'Play'; } };
  const pick = (k) => { if (!au[k] || k === cur) return; last = ab; const t = now().currentTime, playing = !now().paused; now().pause(); cur = k; vol(); now().currentTime = t; if (playing) now().play();
    ab.querySelectorAll('.seg button').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.k === k))); };
  ab.querySelectorAll('.seg button').forEach((b) => (b.onclick = () => pick(b.dataset.k)));
  ab._flip = () => pick(cur === 'o' ? 'c' : 'o');
  pos.oninput = () => { now().currentTime = Number(pos.value); };
  Object.values(au).forEach((a) => a && (a.ontimeupdate = () => { if (a === now()) { pos.value = Math.floor(a.currentTime); time.textContent = fmt(a.currentTime); } }, a.onpause = () => { if (a === now()) playBtn.textContent = 'Play'; }));
  document.getElementById('match').addEventListener('change', vol);
});
document.addEventListener('keydown', (e) => { if (e.code === 'Space' && last && last._flip && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); last._flip(); } });
const save = () => { localStorage.setItem(KEY, JSON.stringify(st)); document.getElementById('saved').textContent = 'Saved in this browser.'; };
document.querySelectorAll('.verdict input[type=radio]').forEach((r) => { const v = st[r.dataset.id]; if (v && v.choice === r.value) r.checked = true; r.onchange = () => { st[r.dataset.id] = { ...(st[r.dataset.id] || {}), choice: r.value }; save(); }; });
document.querySelectorAll('.verdict .note').forEach((n) => { const v = st[n.dataset.id]; if (v && v.note) n.value = v.note; n.oninput = () => { st[n.dataset.id] = { ...(st[n.dataset.id] || {}), note: n.value }; save(); }; });
document.getElementById('dl').onclick = () => {
  const q = (s) => '"' + String(s == null ? '' : s).replace(/"/g, '""') + '"';
  const csv = ['id,title,choice,note', ...DATA.map((x) => [x.id, x.title, (st[x.id] || {}).choice || '', (st[x.id] || {}).note || ''].map(q).join(','))].join('\\r\\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'noise-pilot-choices.csv'; a.click();
};
</script></body></html>
`;
}

if (require.main === module) {
  const a = process.argv.slice(2);
  const lib = a[a.indexOf('--lib') + 1];
  if (!lib || a.indexOf('--lib') < 0) { console.error('usage: --lib <audio-library folder>'); process.exit(2); }
  const dir = path.join(lib, 'cleaned');
  const report = JSON.parse(fs.readFileSync(path.join(dir, 'pilot-report.json'), 'utf8'));
  fs.writeFileSync(path.join(dir, 'compare.html'), page(report));
  console.log(`wrote ${path.join(dir, 'compare.html')} (${report.length} files)`);
}
module.exports = { page };
