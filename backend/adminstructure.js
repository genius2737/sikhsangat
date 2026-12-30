// App structure (feat_granths_regroup): the tree the app shows, to search, rename, reorder, hide, move and copy.
// Inlined into the dashboard by server.js; uses its $, $$, api, ask, toast, toastErr, esc, go, mark and emptyState.
const ST = { data: null, open: new Set(['granths', 'pothi']), sel: new Map(), clip: null, q: '', found: null, seq: 0, timer: 0, last: '' };
const structureOn = () => !!(stats && stats.config && stats.config.feat_granths_regroup === 'on');
function syncStructureNav() { $('#navTree').hidden = $('#navParity').hidden = !structureOn(); }
function structureOff(title) {
  $('#main').innerHTML = `<div class="bar"><div><h1>${title}</h1></div></div>
    <div class="notice"><span class="i i-information-circle" aria-hidden="true"></span><div><b>Granths regroup</b> is off. <button type="button" class="sm" id="stSettings">Open App settings</button></div></div>`;
  $('#stSettings').onclick = () => go(showSettings);
}
const stNode = (id) => ST.data.nodes[id];
const stName = (id) => stNode(id)?.title || id;
const stPlaces = (id) => Object.values(ST.data.nodes).filter((n) => (n.children || []).includes(id)).map((n) => n.id);
const stKids = (id) => (stNode(id).children || []).filter((x) => stNode(x));
function stHref(id) {
  const n = stNode(id); if (!n) return '';
  if (n.more) return n.href || ''; // More sections (admintreemore.js): each entry says where it opens
  const q = (path, p) => path + (p ? '?' + new URLSearchParams(p) : '');
  if (id === 'granths') return '/granths';
  if (id === 'pothi') return '/gutkas';
  if (id === 'audio') return '';
  if (n.kind === 'folder') return q('/granths/folder', { id });
  if (n.kind === 'bani') return [2, 4, 6, 9, 10, 21, 23].includes(n.baniId) ? `/bani/${n.baniId}` : q('/granths/read', { kind: 'bani', n: n.baniId, len: 's' });
  if (n.kind === 'keertan') return q('/granths/keertan', { h: n.heading });
  return q(n.link.pathname, n.link.params);
}
// The dashboard page that already manages what an entry plays or lists.
const ST_MANAGE = { 'x:kirtanpothi': '#navPothi', 'x:kirtanlib': '#navKirtanLib', 'x:paath': '#navList [data-k="bani_audio"]', 'f:banis': '#navBaniGaps', 's:sakhis': '#navList [data-k="sakhis"]', 's:gurus': '#navList [data-k="gurus"]' };

async function showStructure() {
  current = '_tree'; mark('_tree');
  if (!structureOn()) return structureOff('Structure editor');
  $('#main').innerHTML = '<div class="bar"><div><h1>Structure editor</h1><div class="sub">Loading</div></div></div>';
  ST.data = await api('GET', '/admin/structure');
  ST.sel.clear();
  $('#main').innerHTML = `<div class="bar"><div><h1>Structure editor</h1><div class="sub">What you see here is what the app shows. Changes appear in the app after a refresh.</div></div></div>
    <div class="card section"><div class="field"><label for="stq">Find anything: English, ਪੰਜਾਬੀ, हिन्दी or first letters</label><input id="stq" type="search" maxlength="100" autocomplete="off" spellcheck="false" value="${esc(ST.q)}"></div>
      <div id="stFound" aria-live="polite"></div></div>
    <div class="card section">
      <div class="row-acts" role="toolbar" aria-label="Selected items"><b id="stCount" aria-live="polite"></b>
        ${[['cut', 'Cut'], ['copy', 'Copy'], ['paste', 'Paste'], ['moveto', 'Move to…'], ['copyto', 'Copy to…'], ['hide', 'Hide'], ['show', 'Show'], ['clear', 'Clear selection'], ['undo', 'Undo'], ['history', 'History']]
          .map(([a, t]) => `<button type="button" class="sm" data-stbar="${a}">${t}</button>`).join('')}</div>
      <p class="hint">Tick items (Shift-click ticks a range), then Cut or Copy and press Paste here on a folder. Copy is a second link to the same item: no text or audio is duplicated.</p>
      <div id="stTree"></div></div>`;
  const box = $('#stq');
  box.oninput = () => { ST.q = box.value; clearTimeout(ST.timer); ST.timer = setTimeout(stSearch, 250); };
  $$('#main [data-stbar]').forEach((b) => b.onclick = () => stBar(b.dataset.stbar).catch(toastErr));
  renderTree();
  if (ST.q.trim()) stSearch();
}

async function stChange(op) {
  const d = await api('POST', '/admin/structure', op);
  ST.data = d; ST.sel.clear();
  toast(`<span class="tick"><span class="i i-checkmark" aria-hidden="true"></span></span>${esc(d.what)}`);
  renderTree(); if (ST.q.trim()) await stSearch();
}

function renderTree() {
  const tree = $('#stTree'); if (!tree) return;
  const rows = (ids, parent) => ids.map((id, i) => {
    const n = stNode(id), folder = n.kind === 'folder', key = `${parent}|${id}`, open = ST.open.has(id), places = stPlaces(id).length;
    const lock = n.lock || [], can = (a) => !lock.includes(a);
    const b = (act, label, extra = '') => `<button type="button" class="sm" data-st="${act}" data-id="${esc(id)}" data-from="${esc(parent)}" aria-label="${esc({ up: 'Move up', down: 'Move down' }[act] || label)}: ${esc(n.title)}" ${extra}>${esc(label)}</button>`;
    const href = stHref(id);
    return `<li><div class="st-row">
      ${parent ? `<input type="checkbox" class="st-check" data-key="${esc(key)}" ${ST.sel.has(key) ? 'checked' : ''} aria-label="Select ${esc(n.title)}">` : ''}
      ${folder ? `<button type="button" class="sm st-toggle" data-st="toggle" data-id="${esc(id)}" aria-expanded="${open}" aria-label="${open ? 'Close' : 'Open'} folder ${esc(n.title)}">${open ? '−' : '+'}</button>` : ''}
      <div class="st-what"><b>${esc(n.title)}</b>${n.hidden ? ' <span class="hint">(hidden in the app)</span>' : ''}
        <div class="hint">${n.gurmukhi ? `<span lang="pa">${esc(n.gurmukhi)}</span> · ` : ''}${folder ? `${stKids(id).length} inside` : `${n.recordings} recording${n.recordings === 1 ? '' : 's'}`}${places > 1 ? ` · also in: ${esc(stPlaces(id).filter((p) => p !== parent).map(stName).join(', '))}` : ''}${n.detail ? ` · ${esc(n.detail)}` : ''}</div>${stLockNote(n)}</div>
      <div class="row-acts">${href ? `<a class="btnlink" href="${esc(href)}" target="_blank" rel="noopener" aria-label="Open in the app: ${esc(n.title)}">Open</a>` : ''}
        ${ST_MANAGE[id] ? b('manage', 'Manage') : ''}${can('rename') ? b('rename', 'Rename') : ''}${n.kind === 'keertan' && ST.data.more ? b('shabads', 'BaniDB shabads') : ''}
        ${parent ? (n.more ? '' : b('move', 'Move')) + (can('hide') ? b(n.hidden ? 'show' : 'hide', n.hidden ? 'Show' : 'Hide') : '') + (can('reorder') ? b('up', '↑', i ? '' : 'disabled') + b('down', '↓', i < ids.length - 1 ? '' : 'disabled') : '') : ''}
        ${places > 1 && parent ? b('remove', 'Remove from here') : ''}
        ${folder && !n.more ? b('add', 'Add folder') + (ST.clip ? b('pastehere', 'Paste here') : '') + (n.added && !stKids(id).length ? b('delete', 'Delete') : '') : ''}</div></div>
      ${folder && open ? `<ul>${stKids(id).length ? rows(stKids(id), id) : '<li class="hint">Empty folder</li>'}</ul>` : ''}</li>`;
  }).join('');
  tree.innerHTML = `<ul class="st-tree">${rows(ST.data.roots, '')}</ul>`;
  $('#stCount').textContent = `${ST.sel.size} selected${ST.clip ? ` · ${ST.clip.items.length} ${ST.clip.op === 'move' ? 'cut' : 'copied'}` : ''}`;
  $$('#stTree [data-st]').forEach((b) => b.onclick = () => stAct(b.dataset.st, b.dataset.id, b.dataset.from).catch(toastErr));
  const boxes = $$('#stTree .st-check');
  boxes.forEach((c, i) => c.onclick = (ev) => {
    const at = boxes.findIndex((x) => x.dataset.key === ST.last);
    const range = ev.shiftKey && at >= 0 ? boxes.slice(Math.min(at, i), Math.max(at, i) + 1) : [c];
    for (const x of range) {
      const [from, id] = x.dataset.key.split('|');
      if (c.checked) ST.sel.set(x.dataset.key, { id, from }); else ST.sel.delete(x.dataset.key);
      x.checked = c.checked;
    }
    ST.last = c.dataset.key;
    $('#stCount').textContent = `${ST.sel.size} selected`;
  });
}

// A folder picker with its own search. Resolves to the chosen folder id, or ''.
async function stPick(title, moving) {
  const list = [];
  const walk = (id, path, seen) => {
    const n = stNode(id);
    if (n.kind !== 'folder' || seen.has(id) || moving.includes(id)) return;
    const here = [...path, n.title]; list.push({ id, label: here.join(' > ') });
    stKids(id).forEach((c) => walk(c, here, new Set([...seen, id])));
  };
  ST.data.roots.forEach((r) => walk(r, [], new Set()));
  const answer = ask(title, `<div class="field"><label for="stPickQ">Find a folder</label><input id="stPickQ" type="search" autocomplete="off"></div>
    <div class="st-pick" role="radiogroup" aria-label="Folders">${list.map((f) => `<label><input type="radio" name="stTo" value="${esc(f.id)}"><span>${esc(f.label)}</span></label>`).join('')}</div>`, 'Choose');
  $('#stPickQ').oninput = (e) => { const q = e.target.value.trim().toLowerCase(); $$('.st-pick label').forEach((l) => { l.hidden = !!q && !l.textContent.toLowerCase().includes(q); }); };
  if (!(await answer)) return '';
  const chosen = $('input[name="stTo"]:checked');
  if (!chosen) toast('No folder was chosen.', true);
  return chosen ? chosen.value : '';
}

async function stNames(title, n) {
  const f = (k, label, v) => `<div class="field"><label for="stn-${k}">${label}</label><input id="stn-${k}" lang="${k}" maxlength="120" value="${esc(v || '')}"></div>`;
  const own = n?.renamed || (n?.added ? n.names : {});
  const answer = ask(title, `${n?.gurmukhi ? `<p>BaniDB name (never changed): <span lang="pa">${esc(n.gurmukhi)}</span></p>` : ''}
    ${f('en', 'English', own.en)}${f('pa', 'Punjabi', own.pa)}${f('hi', 'Hindi', own.hi)}${n && !n.added ? '<p class="hint">Leave all three empty to go back to the usual name.</p>' : ''}`, 'Save');
  return (await answer) ? { en: $('#stn-en').value, pa: $('#stn-pa').value, hi: $('#stn-hi').value } : null;
}

async function stMove(op, items) {
  const to = await stPick(op === 'move' ? 'Move to' : 'Copy to', items.map((x) => x.id));
  if (to) { ST.open.add(to); await stChange({ op, items, to }); }
}

async function stAct(act, id, from) {
  const n = stNode(id), items = [{ id, from }];
  if (act === 'toggle') { if (!ST.open.delete(id)) ST.open.add(id); return renderTree(); }
  if (act === 'manage') { const el = $(ST_MANAGE[id]); if (el && !el.hidden) el.click(); else toast('Its page is switched off in App settings.', true); return; }
  if (act === 'rename') { const names = await stNames(`Rename ${n.title}`, n); if (names) await stChange({ op: 'rename', id, names }); return; }
  if (act === 'move') return stMove('move', items);
  if (act === 'shabads') return stKeertan(n);
  if (act === 'hide' || act === 'show') return stChange({ op: 'hide', ids: [id], hidden: act === 'hide' });
  if (act === 'up' || act === 'down') return stChange({ op: 'reorder', folder: from, id, dir: act === 'up' ? -1 : 1 });
  if (act === 'remove') return stChange({ op: 'remove', items });
  if (act === 'delete') return (await ask('Delete this folder?', `<p><b>${esc(n.title)}</b> is empty and leaves the app. Undo above brings it back.</p>`, 'Delete folder', true)) ? stChange({ op: 'deleteFolder', id }) : undefined;
  if (act === 'add') { const names = await stNames(`New folder in ${n.title}`); if (names) { ST.open.add(id); await stChange({ op: 'addFolder', parent: id, names }); } return; }
  if (act === 'pastehere' && ST.clip) { const clip = ST.clip; ST.open.add(id); await stChange({ op: clip.op, items: clip.items, to: id }); if (clip.op === 'move') { ST.clip = null; renderTree(); } }
}

async function stBar(act) {
  const items = [...ST.sel.values()];
  if (act === 'undo') return stChange({ op: 'undo' });
  if (act === 'history') {
    const h = ST.data.history;
    const answer = ask('Last changes', h.length ? `<div class="st-pick" role="radiogroup" aria-label="Changes">${h.map((x) => `<label><input type="radio" name="stHist" value="${esc(x.id)}"><span>${esc(new Date(x.at).toLocaleString())} · ${esc(x.what)}</span></label>`).join('')}</div><p class="hint">Restore goes back to how it was just before the chosen change.</p>` : '<p>No changes yet.</p>', h.length ? 'Restore' : 'Close');
    if (!(await answer) || !h.length) return;
    const c = $('input[name="stHist"]:checked');
    return c ? stChange({ op: 'restore', id: c.value }) : toast('No change was chosen.', true);
  }
  if (act === 'clear') { ST.sel.clear(); ST.clip = null; return renderTree(); }
  if (act === 'paste') {
    const folders = items.filter((x) => stNode(x.id).kind === 'folder');
    if (!ST.clip) return toast('Cut or copy something first.', true);
    const to = folders.length === 1 && items.length === 1 ? folders[0].id : await stPick('Paste into', ST.clip.items.map((x) => x.id));
    if (to) await stAct('pastehere', to, '');
    return;
  }
  if (!items.length) return toast('Tick one or more items first.', true);
  if (act === 'cut' || act === 'copy') { ST.clip = { op: act === 'cut' ? 'move' : 'copy', items }; ST.sel.clear(); renderTree(); return toast(`${items.length} ${act === 'cut' ? 'cut' : 'copied'}. Press Paste here on a folder.`); }
  if (act === 'moveto' || act === 'copyto') return stMove(act === 'moveto' ? 'move' : 'copy', items);
  if (act === 'hide' || act === 'show') {
    const ids = [...new Set(items.map((x) => x.id))];
    if (act === 'hide' && ids.length > 1 && !(await ask(`Hide ${ids.length} items?`, `<ul>${ids.slice(0, 5).map((x) => `<li>${esc(stName(x))}</li>`).join('')}</ul>${ids.length > 5 ? `<p class="hint">and ${ids.length - 5} more</p>` : ''}<p>They are no longer shown in the app. Undo above brings them back.</p>`, 'Hide'))) return;
    return stChange({ op: 'hide', ids, hidden: act === 'hide' });
  }
}

async function stSearch() {
  const q = ST.q.trim(), seq = ++ST.seq, box = $('#stFound'); if (!box) return;
  if (!q) { ST.found = null; box.innerHTML = ''; return; }
  let d; try { d = await api('GET', `/admin/structure/search?${new URLSearchParams({ q })}`); }
  catch (e) { if (seq === ST.seq) box.innerHTML = `<p class="hint">Could not search: ${esc(e.message)}</p>`; return; }
  if (seq !== ST.seq || !$('#stFound')) return;
  ST.found = d;
  const rec = (r) => `<li>${esc(r.title)}${r.artist ? ` · ${esc(r.artist)}` : ''} <span class="hint">${esc(r.note)}</span></li>`;
  const recs = (list, label) => (list.length ? `<details><summary>${esc(label)}</summary><ul>${list.slice(0, 100).map(rec).join('')}</ul>${list.length > 100 ? `<p class="hint">First 100 of ${list.length}.</p>` : ''}</details>` : '');
  box.innerHTML = `<p>${d.total} folder${d.total === 1 ? '' : 's and items'} · ${d.looseTotal || 0} recordings not tied to a bani</p>`
    + (d.total || d.looseTotal ? '' : emptyState('EmptySearch', 'Nothing matches', 'Try fewer letters, or another spelling.'))
    + d.results.map((r) => `<div class="st-hit"><div class="st-what"><b>${esc(r.title)}</b>${r.hidden ? ' <span class="hint">(hidden)</span>' : ''}
        <div class="hint">${r.gurmukhi ? `<span lang="pa">${esc(r.gurmukhi)}</span> · ` : ''}${esc(r.section)} · ${esc(r.paths.map((p) => p.join(' > ')).join(' | ') || 'no folder')} · ${r.recordingCount} recording${r.recordingCount === 1 ? '' : 's'}</div>${recs(r.recordings, `Show its ${r.recordings.length} recordings`)}${stNode(r.id) ? stLockNote(stNode(r.id)) : ''}</div>
      <div class="row-acts">${stHref(r.id) ? `<a class="btnlink" href="${esc(stHref(r.id))}" target="_blank" rel="noopener" aria-label="Open in the app: ${esc(r.title)}">Open</a>` : ''}
        ${[['find-move', 'Move'], ['find-rename', 'Rename'], [r.hidden ? 'find-show' : 'find-hide', r.hidden ? 'Show' : 'Hide']].filter(([, t]) => !(r.no || []).includes(t === 'Show' ? 'hide' : t.toLowerCase())).map(([a, t]) => `<button type="button" class="sm" data-stf="${a}" data-id="${esc(r.id)}" aria-label="${t}: ${esc(r.title)}">${t}</button>`).join('')}</div></div>`).join('')
    + (d.total > d.results.length ? `<p class="hint">Showing ${d.results.length} of ${d.total}: type more letters.</p>` : '')
    + recs(d.loose, `Recordings not tied to a bani (${d.looseTotal})`);
  $$('#stFound [data-stf]').forEach((b) => b.onclick = () => stFoundAct(b.dataset.stf.slice(5), b.dataset.id).catch(toastErr));
}
// Move, Rename, Hide on a search result. Move takes it from the first folder it is in (the tree moves any one place).
const stFoundAct = (act, id) => stAct(act, id, stPlaces(id)[0] || '');
// From Admin search: open this page on that item.
async function openInStructure(title) { ST.q = title; await showStructure(); }

async function showParity(live) {
  current = '_parity'; mark('_parity');
  if (!structureOn()) return structureOff('Parity check');
  $('#main').innerHTML = '<div class="bar"><div><h1>Parity check</h1><div class="sub">Checking</div></div></div>';
  const d = await api('GET', `/admin/structure/parity${live ? '?live=1' : ''}`);
  $('#main').innerHTML = `<div class="bar"><div><h1>Parity check</h1><div class="sub">${d.differences.length} difference${d.differences.length === 1 ? '' : 's'}${d.checkedLive ? ', BaniDB asked just now' : ''}</div></div></div>
    <div class="card section"><p class="hint">The app and this dashboard read the same tree. This lists what is hidden, empty or in no folder, and can ask BaniDB whether its bani list has changed.</p>
      <button type="button" class="sm" id="stLive">Compare with BaniDB now</button>
      ${d.liveError ? `<p class="hint">${esc(d.liveError)}</p>` : ''}
      ${d.differences.length ? `<div class="tablewrap"><table><thead><tr><th scope="col">Item</th><th scope="col">Difference</th></tr></thead><tbody>${d.differences.map((x) => `<tr><td>${esc(x.title)}</td><td>${esc(x.problem)}</td></tr>`).join('')}</tbody></table></div>` : '<p>No difference found.</p>'}</div>`;
  $('#stLive').onclick = () => go(() => showParity(true));
}
$('#navTree').onclick = () => go(showStructure);
$('#navParity').onclick = () => go(() => showParity(false));
