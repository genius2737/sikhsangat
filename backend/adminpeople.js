// The dashboard's first page (M58), Changes and Helpers (H38), Undo for one minute (M57), text size, and Punjabi (M59).
// Inlined into the dashboard by server.js; uses its $, $$, api, ask, toast, toastErr, esc, go, mark, store and emptyState.

// ---------- who is signed in ----------
let me = { name: '', owner: true };
const OWNER_NAV = ['#navHelpers', '#navImport', '#navOutAll', '#navLocalLib'];
async function loadMe() {
  try { me = await api('GET', '/admin/me'); } catch { me = { name: '', owner: true }; }
  for (const s of OWNER_NAV) $(s).hidden = !me.owner; // the server refuses these to a helper too
  $('#whoami').textContent = me.owner ? 'Signed in as the owner' : `Signed in as ${me.name}`;
}

// ---------- language and text size, kept in this browser ----------
const pickLang = () => (store.get('ss_admin_lang') === 'pa' ? 'pa' : 'en');
const aw = (text, vars) => AdminWords.say(pickLang(), current, text, vars);
const inPunjabi = () => pickLang() === 'pa' && AdminWords.READY.includes(current);
const draftNote = () => (inPunjabi() ? `<div class="notice" role="note"><span class="i i-information-circle" aria-hidden="true"></span><div>${esc(aw('Draft translation: no Punjabi reader has checked these words yet.'))}<br><span lang="en">Draft translation: no Punjabi reader has checked these words yet.</span></div></div>` : '');
// Every page's own words in Punjabi (backend/adminwordspage.js). english(e): what a line said before, for the menu's search.
const pageWords = { look: () => {}, english: () => '', begin() { if (document.body && document.createTreeWalker) { Object.assign(this, AdminPageWords.start(document, () => pickLang() === 'pa')); longWords(); } } };
// The long lines (backend/adminwordslong.js) are fetched once, and only for a reader of Punjabi.
let longAsked = false;
async function longWords() {
  if (longAsked || pickLang() !== 'pa' || !pageWords.more) return; longAsked = true;
  try { const r = await fetch('/admin/words.json'); if (!r.ok) throw new Error(r.status); pageWords.more(await r.json()); }
  catch { longAsked = false; toast('The longer explanations could not be fetched, so they stay in English. Press Language twice to try again.', true); }
}
function paintLang() { $('#langLbl').innerHTML = pickLang() === 'pa' ? 'Language: <span lang="pa">ਪੰਜਾਬੀ</span>' : 'Language: English'; }
$('#navLang').onclick = () => {
  store.set('ss_admin_lang', pickLang() === 'pa' ? 'en' : 'pa'); paintLang(); pageWords.look(); longWords();
  if (AdminWords.READY.includes(current)) return go(lastPage);
  toast(pickLang() === 'pa' ? 'Punjabi is chosen: a draft that no Punjabi reader has checked yet.' : 'English is chosen.');
};
const SIZES = [100, 115, 130, 150];
function applySize(v) {
  const n = SIZES.includes(Number(v)) ? Number(v) : 100;
  document.documentElement.style.setProperty('--z', n / 100); document.body.classList.toggle('zoomed', n !== 100);
  $('#sizeLbl').textContent = `Text size: ${n}%`;
}
$('#navSize').onclick = () => { const n = SIZES[(SIZES.indexOf(Number(store.get('ss_admin_size')) || 100) + 1) % SIZES.length]; store.set('ss_admin_size', n); applySize(n); };
paintLang(); applySize(store.get('ss_admin_size'));

// ---------- Undo, offered for one minute after a change ----------
let undoTimer = 0;
function hideUndo() { clearTimeout(undoTimer); $('#undoBar').hidden = true; }
function offerUndo(id) {
  clearTimeout(undoTimer);
  const bar = $('#undoBar'); bar.hidden = false;
  $('#undoText').textContent = 'Changed. You can take it back:'; const b = $('#undoBtn'); b.textContent = aw('Undo'); b.disabled = false;
  b.onclick = async () => { b.disabled = true; try { await undoChange(id); } finally { b.disabled = false; } };
  undoTimer = setTimeout(hideUndo, 60_000);
}
async function undoChange(id) {
  try { await api('POST', '/admin/changes/undo', { id }); } catch (e) { if (e.status) hideUndo(); return toastErr(e); } // the server not reached: Undo stays, to press again
  hideUndo(); // the undoing is a change too; it can be undone from Changes
  toast('<span class="tick"><span class="i i-checkmark" aria-hidden="true"></span></span>Undone');
  await refreshStats(); if (!unsaved()) openPage(lastPage);
}

// ---------- the first page ----------
async function showOverview() {
  current = '_overview'; mark('_overview');
  const o = await api('GET', '/admin/overview');
  const n = (x) => Number(x).toLocaleString(), day = (t) => (t ? new Date(t).toLocaleDateString() : '');
  const bad = o.plays.filter((x) => x.failures || x.gone), w = o.waiting;
  const wait = [['Review queue', w.review, 'waiting for you', showReviewQueue], ['Kirat', w.kirat, 'posts to approve', showKirat], ['Kirat reports', w.reported, 'posts reported', () => { kiView.status = 'reported'; return showKirat(); }], ['Professionals', w.professionals, 'entries to approve', () => { prView.status = 'pending'; return showProfessionals(); }], ['Feedback', w.feedback, 'new messages', showFeedback]];
  const row = (x) => `<tr data-ours><td><b>${esc(x.label)}</b>${x.on ? '' : '<div class="hint">switched off in the app</div>'}</td>
    <td>${x.of ? (x.gone ? `<b class="bad">${n(x.gone)} of ${n(x.of)} not on the server</b>` : `all ${n(x.of)} there`) : '<span class="hint">streamed from their source</span>'}</td>
    <td>${x.failures ? `<b class="bad">${n(x.failures)}</b> in ${n(x.rows)} recording${x.rows === 1 ? '' : 's'}, last ${esc(day(x.last))}<div class="hint">${x.worst.map((r) => `<span data-own>${esc(r.title)}</span> (${n(r.count)})`).join(' · ')}</div>` : 'none'}</td>
    <td class="act">${x.failures ? `<button type="button" class="sm" data-clearlist="${esc(x.list)}" data-name="${esc(x.label)}">Clear the count</button>` : ''}</td></tr>`;
  $('#main').innerHTML = `<div class="bar"><div><h1>Overview</h1><div class="sub">What does not play in the app, and what waits for somebody.</div></div></div>
    ${bad.some((x) => x.gone && x.on) ? `<div class="notice" role="alert"><span class="i i-alert-circle" aria-hidden="true"></span><div>${bad.filter((x) => x.gone && x.on).map((x) => `<b>${esc(x.label)}: ${n(x.gone)} of ${n(x.of)} recordings are missing on this server.</b>`).join('<br>')}<br>The app hides a missing recording. Put the files in their folder on the server and they show by themselves.</div></div>` : ''}
    ${(o.damaged || []).length ? `<div class="notice" role="alert"><span class="i i-alert-circle" aria-hidden="true"></span><div><b>A data file on the server was damaged.</b> What was in it is kept beside it, and the app went on with a new file. Give these files to whoever looks after the server, then move them out of the data folder:<br>${o.damaged.slice(0, 10).map((x) => esc(x)).join('<br>')}</div></div>` : ''}
    <div class="card section"><h2>Playing in the app</h2>
      <p class="hint">A failure is counted when somebody pressed Play and nothing came: at most once in ten minutes for one person and recording. A person with no connection at all is not counted.</p>
      <div class="tablewrap"><table class="stack"><thead><tr><th scope="col">List</th><th scope="col">Files</th><th scope="col">Failed to play</th><th scope="col"><span class="sr">Actions</span></th></tr></thead><tbody>${o.plays.map(row).join('')}</tbody></table></div></div>
    <div class="card section" id="libHealth"><h2>Library recordings: broken and missing</h2><p class="hint">Counting…</p></div>
    <div class="card section" id="phoneApp"><h2>Phone app</h2><p class="hint">Looking…</p></div>
    <div class="card section"><h2>Waiting</h2>${wait.map(([name, c, what], i) => `<div class="switch-row"><div><b>${esc(name)}</b><span class="hint">${n(c)} ${esc(what)}</span></div><button type="button" class="sm${c ? ' primary' : ''}" data-wait="${i}">Open</button></div>`).join('')}</div>
    ${me.owner ? '<div class="card section" id="dailyCopy"><h2>Daily copy of your work</h2><p class="hint">Looking…</p></div>' : ''}
    <div class="card section"><h2>Last changes</h2>${o.changes.length ? changeTable(o.changes) : '<p class="hint">No change has been written down yet.</p>'}<p><button type="button" class="sm" id="allChanges">All changes</button></p></div>`;
  $$('[data-wait]').forEach((b) => { b.onclick = () => go(wait[Number(b.dataset.wait)][3]); });
  $$('[data-clearlist]').forEach((b) => { b.onclick = async () => {
    if (!(await ask('Clear this count?', `<p>The failures of <b>${esc(b.dataset.name)}</b> start again from zero. Do this after you have mended the links or files.</p>`, 'Clear'))) return;
    try { await api('DELETE', '/admin/listen-failures/' + encodeURIComponent(b.dataset.clearlist)); toast('Cleared'); showOverview(); } catch (e) { toastErr(e); }
  }; });
  $('#allChanges').onclick = () => go(showChanges); wireChanges(); paintLibHealth(); paintPhoneApp(); paintDailyCopy();
}
// The daily copy (backend/dailycopy.js): what is kept on the server, one more now, and the newest to keep somewhere else.
async function paintDailyCopy(said = '') {
  const box = $('#dailyCopy'); if (!box) return;
  let d; try { d = await api('GET', '/admin/daily-copy'); } catch (e) { box.innerHTML = `<h2>Daily copy of your work</h2><p class="hint" role="alert">Could not be read: ${esc(e.message)}</p>`; return; }
  if ($('#dailyCopy') !== box) return;
  const top = d.copies[0], day = (x) => new Date(x + 'T12:00:00').toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' });
  box.innerHTML = `<h2>Daily copy of your work</h2>
    <p id="dcSay" role="status">${said ? `${esc(said)} ` : ''}${top ? `Newest copy: <b>${esc(day(top.day))}</b> (${esc((top.bytes / 1048576).toFixed(1))} MB). ${d.copies.length} kept, the last ${Number(d.keep)} at most.` : 'No copy is made yet. The first one comes by itself a few minutes after the server starts.'}</p>
    ${d.error ? `<div class="notice" role="alert"><span class="i i-alert-circle" aria-hidden="true"></span><div>The last copy could not be made (${esc(d.error)}). Is the disk full?</div></div>` : ''}
    ${d.left.length ? `<div class="notice" role="alert"><span class="i i-alert-circle" aria-hidden="true"></span><div>Left out, because the file is damaged or too big: ${d.left.map(esc).join(', ')}. The older copies still hold it.</div></div>` : ''}
    <p class="hint">Once a day the server keeps a copy of your lists, settings, app words, helpers and changes. It is on the same computer, so download one now and then and keep it on another disk. Posts, accounts and messages of other people are not in it.</p>
    <p><button type="button" id="dcMake">Make a copy now</button> ${top ? '<button type="button" id="dcGet">Download the newest copy</button>' : ''}</p>`;
  $('#dcMake').onclick = async () => { $('#dcMake').disabled = true; try { const r = await api('POST', '/admin/daily-copy'); await paintDailyCopy(r.made ? 'A new copy is made.' : 'Nothing was changed since the newest copy, so it still holds everything.'); } catch (e) { toastErr(e); if ($('#dcMake')) $('#dcMake').disabled = false; } };
  if (top) $('#dcGet').onclick = async () => { try { await download('/admin/daily-copy/' + top.day, `sangat-saathi-copy-${top.day}.zip`); } catch (e) { toastErr(e); } };
}
// A file of the server, saved by the browser under this name.
async function download(path, name) {
  const r = await fetch('/api' + path, { headers: { Authorization: 'Bearer ' + token } });
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || 'The file could not be fetched.');
  const a = document.createElement('a'); a.href = URL.createObjectURL(await r.blob()); a.download = name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

// ---------- Changes: who changed what, and when ----------
const chView = { q: '', who: '', area: '', item: '', offset: 0 };
// The History button of a page (points, Kirat, news, feedback, welcome texts): the Changes page with only that part, or only
// one item of it. wireHistory() after the page is drawn.
const historyBtn = (area, label, item = '') => `<button type="button"${item ? ' class="sm"' : ''} data-history="${esc(area)}" data-item="${esc(item)}" aria-label="History: ${esc(label)}">History</button>`;
const openHistory = (area, item = '') => { Object.assign(chView, { q: '', who: '', area, item, offset: 0 }); return go(showChanges); };
function wireHistory() { $$('[data-history]').forEach((b) => { b.onclick = () => openHistory(b.dataset.history, b.dataset.item); }); }
// "Delete it for good" in the Delete question of a person's own words: no copy is kept for Undo.
const foreverBox = (when) => `<p>You can take it back with Undo: here for one minute, or under Changes for 24 hours. A copy is kept on the server for those 24 hours, then it is gone for good.</p><label style="display:flex;gap:8px;align-items:flex-start"><input type="checkbox" id="askForever" style="width:auto;margin-top:4px"> <span>Delete it for good now, with no copy and no Undo (${esc(when)})</span></label>`;
const foreverQuery = () => ($('#askForever') && $('#askForever').checked ? '?forever=1' : '');
const changeTable = (items) => `<div class="tablewrap"><table class="stack"><thead><tr><th scope="col">When</th><th scope="col">Who</th><th scope="col">What</th><th scope="col"><span class="sr">Undo</span></th></tr></thead><tbody>${items.map((x) => `<tr><td data-label="When">${esc(new Date(x.at).toLocaleString([], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }))}</td><td data-label="Who"${x.by === 'Owner' ? ' data-ours' : ''}>${esc(x.by)}</td><td data-label="What" data-ours>${esc(x.what)}</td>
  <td class="act" data-ours>${x.undone ? '<span class="hint">undone</span>' : x.canUndo && (me.owner || x.by === me.name) ? `<button type="button" class="sm" data-undo="${esc(x.id)}" data-what="${esc(x.what)}" aria-label="Undo: ${esc(x.what)}" data-warn="${esc(x.warn || '')}">Undo</button>${x.until ? `<div class="hint">until ${esc(new Date(x.until).toLocaleString([], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }))}</div>` : ''}` : x.why ? `<span class="hint">${esc(x.why)}</span>` : ''}</td></tr>`).join('')}</tbody></table></div>`;
function wireChanges() {
  $$('[data-undo]').forEach((b) => { b.onclick = async () => {
    const what = b.dataset.what;
    if (await ask('Undo this change?', `<p>${esc(what)}</p>${b.dataset.warn ? `<p><b>${esc(b.dataset.warn)}</b></p>` : ''}<p class="hint">What was there before comes back, in the app too. If somebody changed the same thing again since, nothing happens and you are told.</p>`, 'Undo')) await undoChange(b.dataset.undo);
  }; });
}
async function showChanges() {
  current = '_changes'; mark('_changes');
  const d = await api('GET', '/admin/changes?' + new URLSearchParams({ q: chView.q, who: chView.who, area: chView.area, item: chView.item, offset: chView.offset, limit: 50 }));
  const part = d.areas.find((a) => a.id === chView.area);
  $('#main').innerHTML = `<div class="bar"><div><h1>Changes</h1><div class="sub">Who changed what in this dashboard, newest first. Kept: the last 1,500 or more.${part ? ` Shown: <b>${esc(part.label)}</b>${chView.item ? `, only one item (${esc(chView.item)})` : ''}.` : ''}</div></div>
      <div class="tools"><input id="chQ" type="search" placeholder="Search changes" aria-label="Search changes" value="${esc(chView.q)}" style="width:200px"><select id="chArea" aria-label="Part of the dashboard" style="width:auto"><option value="">Every part</option>${d.areas.map((a) => `<option value="${esc(a.id)}" ${a.id === chView.area ? 'selected' : ''}>${esc(a.label)}</option>`).join('')}</select><select id="chWho" aria-label="Who" style="width:auto"><option value="">Everybody</option>${d.people.map((p) => `<option value="${esc(p.id)}" ${p.id === chView.who ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select></div></div>
    <div class="card">${d.items.length ? changeTable(d.items) : emptyState('EmptySearch', d.total || chView.q || chView.who || chView.area ? 'Nothing matches' : 'No changes yet', '<p>Each change made here is written down with a name and a time.</p>')}</div>
    <p><button type="button" id="chNew" ${d.offset ? '' : 'disabled'}>Newer</button> <button type="button" id="chOld" ${d.offset + d.items.length < d.total ? '' : 'disabled'}>Older</button> <span class="hint">${d.total ? `${d.offset + 1} to ${d.offset + d.items.length} of ${d.total}` : ''}</span></p>
    <p class="hint">Undo works for the lists, the settings, hiding, app words, titles, artists, library switches, points, Kirat, news, feedback, welcome texts and imports. A person's own words (a deleted message, a Kirat post, a nickname) are kept for Undo for 24 hours only, and never once the person deletes or changes them. Of large imports the last 10 can be undone. An alert that went to phones cannot be taken back. Recordings are written down but have no Undo here. The Structure editor and Ragi names have their own History.</p>`;
  const again = (f) => { f(); openPage(showChanges); };
  $('#chQ').onkeydown = (e) => { if (e.key === 'Enter') again(() => { chView.q = e.target.value.trim(); chView.offset = 0; }); };
  searchWhileTyping('#chQ', () => chView.q, (q) => { chView.q = q; chView.offset = 0; return showChanges(); });
  $('#chQ').onsearch = (e) => { if (!e.target.value && chView.q) again(() => { chView.q = ''; chView.offset = 0; }); };
  $('#chArea').onchange = (e) => again(() => { chView.area = e.target.value; chView.item = ''; chView.offset = 0; });
  $('#chWho').onchange = (e) => again(() => { chView.who = e.target.value; chView.offset = 0; });
  $('#chNew').onclick = () => again(() => { chView.offset = Math.max(0, chView.offset - 50); }); $('#chOld').onclick = () => again(() => { chView.offset += 50; });
  wireChanges();
}

// ---------- Helpers: a name and a password for each (the owner only) ----------
async function showHelpers() {
  const keep = redraw('_helpers'); if (!keep) return;
  current = '_helpers'; mark('_helpers');
  const d = await api('GET', '/admin/helpers'), min = Number(d.min) || 10;
  $('#main').innerHTML = `<div class="bar"><div><h1>Helpers</h1><div class="sub">Give each person who helps here a name and password of their own. Every change they make is written down with their name.</div></div></div>
    <div class="card section"><h2>Add a helper</h2><form id="hpForm" data-typed novalidate autocomplete="off"><div class="grid2"><div><label for="hpName">Name</label><input id="hpName" name="name" maxlength="40" autocomplete="off" required><div class="ferr" id="hpName-err" role="alert"></div></div>
      <div><label for="hpPw">Password (at least ${min} characters)</label><input id="hpPw" name="password" type="password" maxlength="200" autocomplete="new-password" required><div class="ferr" id="hpPw-err" role="alert"></div></div></div>
      <p class="hint">Tell them the password yourself. It is kept only as a code that cannot be read back, so nobody, you included, can see it again. If it is forgotten, set a new one.</p><button class="primary" id="hpAdd">Add helper</button></form></div>
    <div class="card section"><h2>Your helpers</h2>${d.helpers.length ? `<div class="tablewrap"><table class="stack"><thead><tr><th scope="col">Name</th><th scope="col">Last sign-in</th><th scope="col">State</th><th scope="col"><span class="sr">Actions</span></th></tr></thead><tbody>${d.helpers.map((h) => `<tr data-id="${esc(h.id)}" data-name="${esc(h.name)}"><td data-label="Name"><b>${esc(h.name)}</b></td><td data-label="Last sign-in" data-ours>${h.lastSeen ? esc(ago(h.lastSeen)) : 'not yet'}</td><td data-label="State" data-ours>${h.on ? 'Can sign in' : 'Switched off'}</td>
      <td class="act"><div class="wrap"><button type="button" class="sm" data-hp="pw">New password</button><button type="button" class="sm" data-hp="${h.on ? 'off' : 'on'}">${h.on ? 'Switch off' : 'Switch on'}</button><button type="button" class="sm danger" data-hp="rm">Remove</button></div></td></tr>`).join('')}</tbody></table></div>` : '<p class="hint">Nobody yet. You sign in with your own password and no name, as before.</p>'}
      <p class="hint">A helper can do everything here except: this page, Import content, Sign out everywhere, the daily copies, and your private library. A new password, Switch off and Remove end their sign-in at once.</p></div>`;
  const err = (e, form) => { for (const [f, id] of [['name', '#hpName'], ['password', '#hpPw']]) { const el = form && $(id); if (el) { $(id + '-err').textContent = e.field === f ? e.message : ''; if (e.field === f) { el.setAttribute('aria-invalid', 'true'); el.focus(); } else el.removeAttribute('aria-invalid'); } } if (!form || !['name', 'password'].includes(e.field)) toastErr(e); };
  keep();
  $('#hpForm').onsubmit = async (ev) => {
    ev.preventDefault(); $('#hpAdd').disabled = true;
    try { await api('POST', '/admin/helpers', { name: $('#hpName').value, password: $('#hpPw').value }); sentBoxes($('#hpForm')); toast('Helper added'); showHelpers(); } catch (e) { err(e, true); } finally { const b = $('#hpAdd'); if (b) b.disabled = false; }
  };
  $$('[data-hp]').forEach((b) => { b.onclick = async () => {
    const tr = b.closest('tr'), path = '/admin/helpers/' + encodeURIComponent(tr.dataset.id), name = esc(tr.dataset.name), what = b.dataset.hp;
    try {
      if (what === 'pw') {
        if (!(await ask('Set a new password?', `<p>For <b>${name}</b>. Their old password stops working and they are signed out.</p><label for="hpNew">New password (at least ${min} characters)</label><input id="hpNew" type="password" maxlength="200" autocomplete="new-password">`, 'Set password'))) return;
        await api('PUT', path, { password: $('#hpNew').value }); $('#hpNew').value = ''; toast('New password set');
      } else if (what === 'rm') { if (!(await ask('Remove this helper?', `<p><b>${name}</b> can no longer sign in. Their changes stay in the list with their name.</p>`, 'Remove', true))) return; await api('DELETE', path); toast('Removed'); }
      else { if (what === 'off' && !(await ask('Switch this helper off?', `<p><b>${name}</b> is signed out and cannot sign in until you switch them on again.</p>`, 'Switch off'))) return; await api('PUT', path, { on: what === 'on' }); toast(what === 'on' ? 'Switched on' : 'Switched off'); }
      await showHelpers();
    } catch (e) { toastErr(e); }
  }; });
}
$('#navOverview').onclick = () => go(showOverview);
$('#navChanges').onclick = () => { Object.assign(chView, { area: '', item: '', offset: 0 }); return go(showChanges); };
$('#navHelpers').onclick = () => go(showHelpers);
