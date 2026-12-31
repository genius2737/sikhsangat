// The file for a native reader, and its way back (docs/owner-pack/readers-sheet.md). Punjabi or Hindi words of the app and
// of the dashboard's own lists, the most seen first, as a table (CSV) or as a page that works with no internet; the reader
// writes "ok" or the better words, and the filled file is loaded in the dashboard (App words). Every line goes through the
// same checks as a change made by hand, and a word somebody changed since the file was made is left alone and named.
// Never in it: Gurbani and its meanings (BaniDB's). "ok" is counted, and nothing is marked as checked by it.
// Pure functions, zero dependencies; used by server.js and scripts/words/reader-pack.mjs, tested by readerpack.test.js.
const crypto = require('crypto');

const LANG = { pa: 'Punjabi', hi: 'Hindi' };
const COLUMNS = ['no', 'language', 'part', 'where', 'english', 'now', 'ok_or_change_to', 'key'];
// The parts of the app's words, the most seen first. A word used in 3 or more parts of the app comes before them all.
const PARTS = [
  ['Seen everywhere', []], ['Home, tabs and menu', ['Home, tabs and menu']], ['Names of banis and Granths', ['Names of banis', 'Names of Granths and folders']],
  ['Hukamnama', ['Hukamnama and Pangti of the day']], ['Nitnem and reading', ['Nitnem, Granths and reading']], ['Kirtan, Library and Radio', ['Kirtan, Library and Radio']],
  ['Settings', ['Settings, account and feedback']], ['Simran, alarm and affirmations', ['Simran, Alarm and Affirmations']], ['Search and News', ['Search', 'News and Ask']],
  ['Calendar', ['Calendar and Sangrand']], ['Gurdwaras and history', ['Gurdwaras and Sikh History']], ['Baby names screen', ['Baby names']], ['Everywhere else', ['Everywhere else']],
  ['Kirat, Professionals and Family tree', ['Family tree, Kirat and Professionals']], ['Learn Gurmukhi and Punjabi', ['Learn Gurmukhi and Punjabi']], ['Learn Harmonium', ['Learn Harmonium']], ['Privacy policy', ['Privacy policy']],
];
// The dashboard's lists: [list, part, { pa: [[field, the English field]], hi: [...] }], after the app's words.
const both = (list) => ({ pa: list.map(([k, en]) => [k + 'Pa', en]), hi: list.map(([k, en]) => [k + 'Hi', en]) });
const LISTS = [
  ['welcome', 'Welcome tour', { pa: [['pa', 'en']], hi: [['hi', 'en']] }], // backend/onboarding.js readerRows(); read right after the first three parts
  ['events', 'Names of the Calendar days', { pa: [['gurmukhi', 'title']], hi: [] }],
  ['learn_words', 'Learn Gurmukhi: words', { pa: [['gurmukhi', 'english']], hi: [] }],
  ['learn_sentences', 'Learn Gurmukhi: sentences', { pa: [['gurmukhi', 'english']], hi: [] }],
  ['speak_lines', 'Speak Punjabi: lines', { pa: [['gurmukhi', 'english'], ['gurmukhiWoman', 'english']], hi: [['hindi', 'english']] }],
  ['learn_passages', 'Learn Gurmukhi: passages', { pa: [['title', 'titleEnglish'], ['gurmukhi', 'english']], hi: [] }],
  ['sakhis', 'Sakhis', both([['title', 'title'], ['summary', 'summary'], ['body', 'body'], ['lesson', 'lesson']])],
  ['gurus', 'The ten Gurus', both([['essence', 'essence'], ['summary', 'summary'], ['teachings', 'teachings']])],
  ['sikh_terms', 'Sikh terms', { pa: [['gurmukhi', 'term'], ['pa', 'en']], hi: [['hindi', 'term'], ['hi', 'en']] }],
  ['about_sikhism', 'About Sikhism', { pa: [['headingPa', 'heading'], ['pa', 'en']], hi: [['headingHi', 'heading'], ['hi', 'en']] }],
  ['personalities', 'Sikh personalities', { pa: [['gurmukhi', 'name'], ['summaryPa', 'summary'], ['bodyPa', 'body']], hi: [['summaryHi', 'summary'], ['bodyHi', 'body']] }],
  ['historic_gurdwaras', 'Historical Gurdwaras', { pa: [['gurmukhi', 'name'], ['historyPa', 'history']], hi: [['historyHi', 'history']] }],
  ['guru_facts', 'Facts about the Gurus', both(['father', 'mother', 'wife', 'children', 'towns', 'jotiJot', 'bani'].map((k) => [k, k]))],
  ['questions', 'Common questions', both([['question', 'question'], ['answer', 'answer']])],
  ['journeys', 'Journeys of Guru Nanak Dev Ji', both([['place', 'place'], ['story', 'story']])],
  ['topics', 'Know Sikhi', both([['name', 'name'], ['one', 'one'], ['glance', 'glance'], ['timeline', 'timeline'], ['parts', 'parts']])],
  ['pictures', 'Pictures: what each shows', both([['title', 'title']])],
  ['affirm_lines', 'Positive affirmations: your own lines', { pa: [['pa', 'text']], hi: [['hi', 'text']] }],
  ['names', 'Baby names', { pa: [['gurmukhi', 'name']], hi: [] }],
];
const FIRST = 3; // the parts that come before the welcome tour

const hash = (s) => crypto.createHash('sha256').update(s).digest('hex').slice(0, 12);
const fault = (message, status = 400) => Object.assign(new Error(message), { status });
// Two texts are the same when only spaces and line ends differ: a spreadsheet changes those by itself.
const flat = (s) => String(s ?? '').normalize('NFC').replace(/^'(?=[=+@-])/, '').replace(/\s+/g, ' ').trim();

// words: appwords.rows(); lists: (collection) => rows. The rows of one language, in the order they are read.
function rows(lang, words, lists) {
  if (!LANG[lang]) throw fault('Choose Punjabi or Hindi.');
  const out = [];
  const partOf = (it) => { if (it.in.length > 2) return 0; const i = PARTS.findIndex(([, areas]) => areas.some((a) => it.in.includes(a))); return i < 0 ? PARTS.length - 1 : i; };
  const own = words.filter((it) => !it.fixed.includes(lang) && !it.gone).map((it, i) => ({ it, i, p: partOf(it) }));
  own.sort((a, b) => a.p - b.p || (a.p === 0 ? b.it.in.length - a.it.in.length : 0) || a.i - b.i);
  const welcome = own.findIndex((x) => x.p >= FIRST);
  for (const { it, p } of own) out.push({ part: PARTS[p][0], where: it.in.slice(0, 3).join(' / '), english: it.own.en || it.en, now: it.own[lang] || it[lang] || '', key: `w.${lang}.${hash(it.key)}`, word: it.key });
  for (const [c, part, fields] of LISTS) {
    const seen = new Set(); // the same day stands in the Calendar once for each year: one line, and its answer goes to all
    for (const r of lists(c)) for (const [field, en] of fields[lang]) {
      const twin = JSON.stringify([field, r[en], flat(r[field])]);
      if (!r[en] || seen.has(twin)) continue; seen.add(twin);
      out.push({ part, where: String(r.title || r.name || r.term || r.heading || part).slice(0, 80), english: String(r[en]), now: String(r[field] || ''), key: `l.${lang}.${c}.${field}.${r.id}`, list: c, field, id: r.id, en });
    }
  }
  const tour = out.filter((r) => r.list === 'welcome'), rest = out.filter((r) => r.list !== 'welcome');
  rest.splice(welcome < 0 ? own.length : welcome, 0, ...tour);
  return rest.map((r, i) => ({ no: (lang === 'pa' ? 'P' : 'H') + String(i + 1).padStart(4, '0'), lang, ...r }));
}

// ---------- the table ----------
// A cell that starts like a formula gets an apostrophe, so that a spreadsheet never works it out (flat() takes it off again).
const cell = (v) => `"${String(v ?? '').replace(/^(?=[=+@-])/, "'").replace(/"/g, '""')}"`;
// The byte order mark makes Excel read the letters as UTF-8.
const toCsv = (list) => '\ufeff' + [COLUMNS, ...list.map((r) => [r.no, LANG[r.lang], r.part, r.where, r.english, r.now, r.answer || '', r.key])].map((x) => x.map(cell).join(',')).join('\r\n') + '\r\n';
// Commas, semicolons (Excel in some countries) or tabs, whichever parts the first line.
function parse(text) {
  const s = String(text || '').replace(/^\ufeff/, ''), first = s.slice(0, s.search(/[\r\n]|$/));
  const sep = [',', ';', '\t'].map((c) => [first.split(c).length, c]).sort((a, b) => b[0] - a[0])[0][1];
  const out = []; let row = [], v = '', quoted = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (quoted) { if (c !== '"') v += c; else if (s[i + 1] === '"') { v += '"'; i++; } else quoted = false; } else if (c === '"' && !v) quoted = true;
    else if (c === sep) { row.push(v); v = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && s[i + 1] === '\n') i++; row.push(v); out.push(row); row = []; v = ''; } else v += c;
  }
  if (v || row.length) { row.push(v); out.push(row); }
  return out.filter((r) => r.some((x) => x.trim()));
}

// ---------- the way back ----------
const OK = /^(ok|okay|o\.k|yes|correct|right|same|ਠੀਕ( ਹੈ)?|ਸਹੀ( ਹੈ)?|ठीक( है)?|सही( है)?|✓|✔)[.।!]?$/i;
// The answers of a filled file against the words as they are now (all: rows() of both languages).
//   { read, ok, changes: [{ ...row, to }], stopped: [{ no, english, to, why }] }
function answers(csv, all) {
  const table = parse(csv), head = (table[0] || []).map((h) => h.trim().toLowerCase()), at = Object.fromEntries(COLUMNS.map((c) => [c, head.indexOf(c)]));
  if (at.key < 0 || at.now < 0 || at.ok_or_change_to < 0) throw fault('This is not the reader\'s file: the columns "now", "ok_or_change_to" and "key" must be there. Save the table as "CSV UTF-8" and keep its first line and every column.');
  const by = new Map(all.map((r) => [r.key, r])), seen = new Map(), changes = [], stopped = [];
  let read = 0, ok = 0;
  for (const line of table.slice(1)) {
    const get = (c) => (at[c] < 0 ? '' : String(line[at[c]] ?? '')), to = get('ok_or_change_to').replace(/\r\n?/g, '\n').trim();
    if (!to) continue;
    read++;
    const r = by.get(get('key').trim()), stop = (why) => stopped.push({ no: get('no'), english: get('english').slice(0, 300), to: to.slice(0, 300), why });
    if (/\ufffd|\?{3,}/.test(to)) { stop('The letters were lost when the file was saved. Save it as "CSV UTF-8", or use the reading page.'); continue; }
    if (!r) { stop('The app does not have these words any more.'); continue; }
    if (OK.test(to) || flat(to) === flat(r.now)) { ok++; continue; }
    if (flat(get('now')) !== flat(r.now)) { stop('These words were changed after the file was made. They stay as they are now.'); continue; }
    if (seen.has(r.key)) { stop('This line is in the file twice. The first answer was taken.'); continue; }
    seen.set(r.key, to); changes.push({ ...r, to });
  }
  return { read, ok, changes, stopped };
}
// What the changes make of the lists: { events: rows, ... }, only the lists that change. clean(c, row) is the dashboard's
// own check of a row and throws; such a line goes to `stopped` and the rest goes on.
function intoLists(changes, lists, clean, stopped) {
  const out = {}, taken = [];
  for (const x of changes) {
    if (!x.list) { taken.push(x); continue; }
    const now = out[x.list] || lists(x.list);
    try {
      const next = now.map((r) => (r[x.en] === x.english && flat(r[x.field]) === flat(x.now) ? { ...r, ...clean(x.list, { ...r, [x.field]: x.to }), id: r.id } : r));
      out[x.list] = next; taken.push(x);
    } catch (e) { stopped.push({ no: x.no, english: x.english.slice(0, 300), to: x.to.slice(0, 300), why: `${e.message}. Please change this one by hand in its list.` }); }
  }
  return { lists: out, taken };
}

// ---------- the reading page ----------
// One file with no address of anywhere in it: it opens on a phone or a computer with no internet, keeps the answers in that
// browser as they are typed, and saves them as the same table.
function page(list, made) {
  const data = list.map((r) => [r.no, r.lang, r.part, r.where, r.english, r.now, r.key]);
  const json = JSON.stringify(data).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  const langs = [...new Set(list.map((r) => r.lang))];
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Sangat Saathi: words to read</title>
<style>
:root{color-scheme:light}*{box-sizing:border-box}body{font:17px/1.5 "Mukta Mahee",Mukta,"Noto Sans Gurmukhi","Noto Sans Devanagari",Raavi,"Nirmala UI",sans-serif;margin:0;background:#F5EFE4;color:#12303F}
main{max-width:860px;margin:0 auto;padding:16px 16px 120px}h1{font-size:26px;margin:8px 0}select,button,textarea{font:inherit;color:inherit;min-height:48px;border:1px solid #6b7f89;border-radius:10px;background:#fff;padding:8px 12px}
button{cursor:pointer}button[aria-pressed=true]{background:#12303F;color:#fff}.pick{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px}.pick label{display:block}.pick select{width:100%}
.row{background:#fff;border-radius:14px;padding:14px;margin:14px 0}.en{margin:4px 0}.now{font-size:23px;line-height:1.9;white-space:pre-wrap;margin:6px 0;overflow-wrap:anywhere}.en{white-space:pre-wrap;overflow-wrap:anywhere}
.small{color:#4a606b;font-size:15px}textarea{width:100%;font-size:21px;line-height:1.8;margin-top:8px}.bar{position:fixed;left:0;right:0;bottom:0;background:#fff;border-top:1px solid #6b7f89;padding:10px 16px;display:flex;gap:12px;flex-wrap:wrap;align-items:center;justify-content:center}
.more{display:block;margin:20px auto}:focus-visible{outline:3px solid #a06b00;outline-offset:2px}
</style></head><body><main>
<h1>Words to read</h1>
<p>A computer wrote these words, and no Punjabi or Hindi reader has checked them yet. For each one press <b>OK</b>, or write the better words in the box. Leave a word you did not read. Do as many as you like: the most seen words come first.</p>
<p>Words in { } are filled in by the app: keep them as they are. Do not correct Gurbani, or a line quoted from Gurbani: write us a note instead.</p>
<p class="small">Made ${made}. ${list.length} lines. Your answers stay in this browser until you press Save my answers; then send the saved file back.</p>
<div class="pick"><label>Language<select id="lang">${langs.map((l) => `<option value="${l}">${LANG[l]}</option>`).join('')}</select></label><label>Part<select id="part"></select></label><label>Show<select id="show"><option value="all">All lines</option><option value="left">Only what is left</option></select></label></div>
<p id="count" class="small" role="status"></p><div id="list"></div><button type="button" class="more" id="more">Show more</button>
</main><div class="bar"><span id="done" class="small"></span><button type="button" id="save">Save my answers</button><label class="small">Go on from a saved file <input type="file" id="load" accept=".csv,text/csv"></label></div>
<script>
const D=${json},COL=${JSON.stringify(COLUMNS)},NAME=${JSON.stringify(LANG)},KEY='ss-reader-answers';
${parse.toString()}
let A={};try{A=JSON.parse(localStorage.getItem(KEY)||'{}')}catch{}
const $=(s)=>document.querySelector(s),keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(A))}catch{}};let shown=40,rows=[];
function parts(){const l=$('#lang').value,p=[...new Set(D.filter((d)=>d[1]===l).map((d)=>d[2]))];$('#part').replaceChildren(...p.map((x,i)=>{const o=document.createElement('option');o.value=x;o.textContent=(i+1)+'. '+x+' ('+D.filter((d)=>d[1]===l&&d[2]===x).length+')';return o}));}
function count(){const l=$('#lang').value,all=D.filter((d)=>d[1]===l);$('#done').textContent=all.filter((d)=>A[d[6]]).length+' of '+all.length+' read';}
function pick(){const l=$('#lang').value,p=$('#part').value,left=$('#show').value==='left';rows=D.filter((d)=>d[1]===l&&d[2]===p&&!(left&&A[d[6]]));shown=40;draw();}
function draw(){$('#list').replaceChildren(...rows.slice(0,shown).map(one));$('#more').hidden=rows.length<=shown;$('#count').textContent=rows.length?rows.length+' lines in this part':'Nothing is left in this part. Choose the next one.';count();}
function one(d){const box=document.createElement('section'),add=(t,c,s,g)=>{const e=document.createElement(t);if(c)e.className=c;e.textContent=s;if(g)e.lang=g;box.append(e);return e};box.className='row';
add('div','small',d[0]+' \u00b7 '+d[3]);add('p','en',d[4]);add('p','now',d[5]||'(not written yet: please write it)',d[5]?d[1]:'');
const b=add('button','','OK'),t=document.createElement('textarea');b.type='button';b.setAttribute('aria-label','OK: '+d[4].slice(0,80));b.hidden=!d[5];t.rows=Math.min(8,1+Math.ceil(d[5].length/60));t.lang=d[1];t.placeholder='Better words';t.setAttribute('aria-label','Better words for: '+d[4].slice(0,80));
const paint=()=>{b.setAttribute('aria-pressed',String(A[d[6]]==='ok'));t.value=A[d[6]]&&A[d[6]]!=='ok'?A[d[6]]:'';};paint();
b.onclick=()=>{if(A[d[6]]==='ok')delete A[d[6]];else A[d[6]]='ok';keep();paint();count();};t.oninput=()=>{if(t.value.trim())A[d[6]]=t.value;else delete A[d[6]];b.setAttribute('aria-pressed','false');keep();count();};box.append(t);return box;}
$('#lang').onchange=()=>{parts();pick();};$('#part').onchange=pick;$('#show').onchange=pick;$('#more').onclick=()=>{const at=shown;shown+=40;$('#list').append(...rows.slice(at,shown).map(one));$('#more').hidden=rows.length<=shown;};
$('#save').onclick=()=>{const q=(v)=>'"'+String(v).replace(/"/g,'""')+'"',l=$('#lang').value,out=[COL,...D.filter((d)=>d[1]===l&&A[d[6]]).map((d)=>[d[0],NAME[d[1]],d[2],d[3],d[4],d[5],A[d[6]],d[6]])];
if(out.length<2){$('#count').textContent='Nothing to save yet: press OK or write better words first.';return;}
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\\ufeff'+out.map((r)=>r.map(q).join(',')).join('\\r\\n')+'\\r\\n'],{type:'text/csv'}));a.download='sangat-saathi-'+NAME[l].toLowerCase()+'-answers.csv';document.body.append(a);a.click();a.remove();$('#count').textContent='Saved '+(out.length-1)+' answers as '+a.download+'. Please send that file back.';};
$('#load').onchange=async(e)=>{const f=e.target.files[0];if(!f)return;const t=parse(await f.text()),h=(t[0]||[]),k=h.indexOf('key'),v=h.indexOf('ok_or_change_to');if(k<0||v<0){$('#count').textContent='That is not a file saved by this page.';return;}const known=new Set(D.map((d)=>d[6]));let n=0;for(const r of t.slice(1))if(known.has(r[k])&&(r[v]||'').trim()){A[r[k]]=r[v];n++;}keep();pick();$('#count').textContent=n+' answers read from the file.';e.target.value='';};
parts();pick();
</script></body></html>
`;
}

module.exports = { rows, toCsv, parse, answers, intoLists, page, COLUMNS, LANG };
