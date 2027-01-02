// Three parts of the dashboard: which app file and which updates the phones are given (Overview), the hourly station check on the Radio stations page (backend/radiocheck.js), and the
// counts of broken and missing Library recordings on the first page and the Library page (backend/libraryhealth.js).
// Inlined into the dashboard by server.js; uses its $, $$, api, toast, toastErr, esc, go, mark, view and libView.
const hcWhen = (t) => new Date(t).toLocaleString([], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const hcNum = (x) => Number(x || 0).toLocaleString();
const hcTimes = (x) => `${hcNum(x)} time${Number(x) === 1 ? '' : 's'}`;

// ---------- Radio stations: what the hourly check found ----------
let stationCheck = null, stationTimer = 0;
async function loadStationCheck() { try { stationCheck = await api('GET', '/admin/radio-check'); } catch (e) { stationCheck = { error: e.message, stations: {} }; } }
function stationLine(r) {
  // A row changed on this page since the check was read (shown again, a new address) is simply not checked yet.
  const got = stationCheck && stationCheck.stations[r.id], shown = !['hidden', 'needs review'].includes(String(r.status || '').trim());
  if (!stationCheck || stationCheck.error) return '';
  const x = !got || (got.state === 'off') === shown ? { state: shown ? 'new' : 'off' } : got;
  const why = x.why ? ` (${esc(x.why)})` : '', at = x.at ? `, checked ${esc(hcWhen(x.at))}` : '';
  const say = { off: () => 'Not checked: it is not shown in the app', none: () => `Not checked. ${esc(x.why)}`, new: () => 'Not checked yet',
    answering: () => `<span class="ok">Answering</span>${at}`,
    failed: () => `<span class="bad">Failed ${hcTimes(x.fails)}, last at ${esc(hcWhen(x.lastFail))}</span>${x.last === 'dead' ? why : `. Last check: no clear answer${why}${at}`}`,
    hidden: () => `<span class="bad">Hidden: no answer since ${esc(hcWhen(x.firstFail))}</span>${why}${at}. It comes back by itself when it answers. <button type="button" class="sm" data-keep="${esc(r.id)}" aria-label="Show ${esc(r.name)} in the app anyway">Show anyway</button>`,
    unclear: () => (x.last === 'uncounted' ? `Did not answer${why}${at}. Not counted: most stations failed at the same time` : `No clear answer${why}${at}. This never hides a station`) }[x.state];
  const kept = x.keep ? ` &middot; You keep it in the app. <button type="button" class="sm" data-unkeep="${esc(r.id)}" aria-label="Let the hourly check hide ${esc(r.name)} again">Let the check hide it</button>` : '';
  return `<div class="lcheck hint" data-station="${esc(r.id)}">Station check: ${say ? say() : ''}${kept}</div>`;
}
function wireStationLines(scope) {
  const set = async (id, keep) => { try { stationCheck = await api('PUT', '/admin/radio-check/' + encodeURIComponent(id), { keep }); renderTable(); toast(keep ? 'Shown in the app, whatever the check finds' : 'The hourly check may hide it again'); } catch (e) { toastErr(e); } };
  $$('[data-keep]', scope).forEach((b) => { b.onclick = () => set(b.dataset.keep, true); });
  $$('[data-unkeep]', scope).forEach((b) => { b.onclick = () => set(b.dataset.unkeep, false); });
}
function paintStationCheck() {
  const el = $('#stationCheck'), d = stationCheck; if (!el || !d) return;
  if (d.error) { el.innerHTML = `<h2>Station check</h2><p class="hint" role="alert">Could not be read: ${esc(d.error)}</p>`; return; }
  const all = Object.values(d.stations), n = (...k) => all.filter((x) => k.includes(x.state)).length, r = d.round;
  const last = r ? `Last check: ${esc(hcWhen(r.at))}. ${hcNum(n('answering'))} answering, ${hcNum(n('failed'))} failed, ${hcNum(n('hidden'))} hidden, ${hcNum(n('unclear'))} with no clear answer.` : 'No check has run yet.';
  const next = d.next ? ` Next: about ${esc(hcWhen(d.next))}.` : d.timer ? ' It rests while Radio and Listen are switched off in the app.' : ' The hourly timer is switched off on this server (RADIO_CHECK=off); Check now still works.';
  const doubt = r && !r.good && r.checked ? 'No station answered in the last check, so nothing was counted: this server\'s own internet was probably down.'
    : r && !r.counted ? `Most stations failed at the same time in the last check (${hcNum(r.failed)} of ${hcNum(r.checked)}), so nothing was counted: this server's own internet, or one broadcaster with many stations, was probably down. If it lasts, hide them by hand.` : '';
  el.innerHTML = `<h2>Station check</h2>
    <p class="hint">Every hour this server asks each station shown in the app for its first moment of sound. A station that fails ${hcNum(d.need)} times in a row, over more than an hour, is left out of the app until it answers again. This list is not changed, and what you hide or show by hand always wins.</p>
    ${doubt ? `<div class="notice" role="note"><span class="i i-alert-circle" aria-hidden="true"></span><div>${esc(doubt)}</div></div>` : ''}
    <p id="stationNote" aria-live="polite">${d.running ? `Checking… ${hcNum(d.done)} of ${hcNum(d.of)} stations` : last + next}</p>
    <button type="button" id="stationNow" ${d.running ? 'disabled' : ''}>Check now</button>`;
  $('#stationNow').onclick = async () => {
    $('#stationNow').disabled = true;
    try { stationCheck = await api('POST', '/admin/radio-check'); } catch (e) { toastErr(e); }
    paintStationCheck(); followStationCheck();
  };
}
// While a round runs, how far it is; at its end the rows are drawn again. Stops when another page is opened.
function followStationCheck() {
  clearTimeout(stationTimer);
  if (!stationCheck || !stationCheck.running) return;
  stationTimer = setTimeout(async () => {
    if (current !== 'radio') return;
    await loadStationCheck(); if (current !== 'radio') return;
    paintStationCheck(); if (stationCheck.running) followStationCheck(); else renderTable();
  }, 1200);
}

// ---------- Broken and missing Library recordings ----------
const HEALTH_LISTS = { broken: ['Broken Library recordings', 'Listed, but they do not play: the link check found nothing there, or listeners could not play them.'],
  copies: ['Missing kirtan copies', 'Listed as our own copies, but the file is not in its folder on this server. Put the file back and it plays again by itself.'],
  own: ['Missing recordings of your private library', 'Listed, but the file is not in its folder on this computer. If the folder moved, make the list again (docs/LOCAL-LIBRARY.md).'] };
let libHealth = { at: 0, d: null }; // kept a moment: the Library page draws itself again at every letter typed
async function paintLibHealth(fresh) {
  const box = $('#libHealth'); if (!box) return;
  let d = !fresh && Date.now() - libHealth.at < 10000 ? libHealth.d : null;
  try { if (!d) { d = await api('GET', '/admin/library-health' + (fresh ? '?fresh=1' : '')); libHealth = { at: Date.now(), d }; } } catch (e) { box.innerHTML = `<h2>Library recordings</h2><p class="hint" role="alert">Could not be counted: ${esc(e.message)}</p>`; return; }
  if ($('#libHealth') !== box) return;
  const L = d.library, rows = [], see = (of, name) => ` <button type="button" class="sm" data-health="${of}" aria-label="See the ${esc(name)}">See the list</button>`;
  if (L) {
    const left = L.of - L.checked - L.unclear, days = Math.max(1, Math.ceil(left / (L.perDay || 1)));
    const how = [L.byCheck || L.byListeners ? `${hcNum(L.byCheck)} found by the link check, ${hcNum(L.byListeners)} reported by listeners (3 failures or more).` : '',
      `Checked ${hcNum(L.checked)} of ${hcNum(L.of)} links${L.unclear ? `; ${hcNum(L.unclear)} more gave no clear answer` : ''}.`, L.at ? `Last one: ${esc(hcWhen(L.at))}.` : '',
      !L.running ? 'The check is not running now (switched off on this server, or the Library is off in the app).' : L.resting ? `SikhLive.com did not answer, so it goes on after ${esc(hcWhen(L.resting))}.` : left ? `It goes on by itself, one link at a time: about ${hcNum(days)} more day${days === 1 ? '' : 's'}.` : 'Every link is looked at again about once a month.',
      L.reportedLess ? `${hcNum(L.reportedLess)} more failed once or twice for a listener; they are checked first.` : ''].filter(Boolean).join(' ');
    rows.push(`<td data-ours data-label="Recordings"><b>Library (SikhLive)</b><div class="hint">${hcNum(L.of)} links</div></td><td data-ours data-label="Broken">${L.broken === null ? '<span class="hint">not checked yet</span>' : L.broken ? `<b class="bad">${hcNum(L.broken)}</b>${see('broken', 'broken recordings')}` : `none among the ${hcNum(L.checked)} checked`}</td>
      <td data-ours data-label="Missing"><span class="hint">none can be: they stream from SikhLive.com</span></td><td data-ours data-label="How it is known" class="hint">${how}</td>`);
  } else rows.push('<td data-ours data-label="Recordings"><b>Library (SikhLive)</b></td><td data-ours colspan="3"><span class="hint">No library has been imported on this server yet.</span></td>');
  const files = (x, name, of) => {
    if (!x) return;
    const none = x.state === 'off' ? 'switched off in App settings, so not counted' : x.state === 'none' ? 'no list of them on this server' : '';
    rows.push(none ? `<td data-ours data-label="Recordings"><b>${name}</b></td><td data-ours colspan="3"><span class="hint">${none}</span></td>`
      : `<td data-ours data-label="Recordings"><b>${name}</b><div class="hint">${hcNum(x.of)} files listed</div></td><td data-ours data-label="Broken"><span class="hint">not checked: only whether the file is there</span></td>
        <td data-ours data-label="Missing">${x.missing ? `<b class="bad">${hcNum(x.missing)}</b>${see(of, 'missing files')}` : `none: all ${hcNum(x.of)} are there`}</td><td data-ours data-label="How it is known" class="hint">Looked for on the disk ${esc(hcWhen(x.at))}. <button type="button" class="sm" data-lookagain="${of}">Look again</button></td>`);
  };
  files(d.copies, 'Our own kirtan copies', 'copies'); files(d.own, 'Your private library', 'own');
  box.innerHTML = `<h2>Library recordings: broken and missing</h2>
    <div class="tablewrap"><table class="stack"><thead><tr><th scope="col">Recordings</th><th scope="col">Broken</th><th scope="col">Missing</th><th scope="col">How it is known</th></tr></thead><tbody>${rows.map((x) => `<tr>${x}</tr>`).join('')}</tbody></table></div>`;
  $$('[data-health]', box).forEach((b) => { b.onclick = () => go(() => showHealthList(b.dataset.health)); });
  $$('[data-lookagain]', box).forEach((b) => { b.onclick = async () => { b.disabled = true; await paintLibHealth(true); toast('Looked again'); }; });
}
// The recordings behind one count, 50 at a time.
async function showHealthList(of, offset = 0) {
  current = '_overview'; mark('_overview');
  const d = await api('GET', `/admin/library-health/list?${new URLSearchParams({ of, offset })}`), [title, sub] = HEALTH_LISTS[of];
  const why = (x) => [x.byCheck ? `Link check: ${esc(x.why)}` : '', x.byListeners ? `Failed ${hcTimes(x.reports)} for listeners` : ''].filter(Boolean).join('<br>');
  const row = (x) => `<tr><td data-label="Recording"><b>${esc(x.title)}</b><div class="hint">${x.artist ? esc(x.artist) : '<span data-ours>Unknown artist</span>'}${x.shown === false ? ' · <span data-ours>not shown in the app</span>' : ''}</div></td>
    ${of === 'broken' ? `<td data-label="Why" data-ours>${why(x)}</td><td data-label="Last known">${esc(hcWhen(x.at))}</td><td class="act"><div class="wrap"><button type="button" class="sm" data-again="${esc(x.id)}" aria-label="Check ${esc(x.title)} again">Check again</button><button type="button" class="sm" data-openlib="${esc(x.id)}" aria-label="Open ${esc(x.title)} in the Library">Open in the Library</button></div></td>`
      : of === 'copies' ? `<td data-label="File">${esc(x.file)}</td>` : ''}</tr>`;
  const head = of === 'broken' ? ['Recording', 'Why', 'Last known', ''] : of === 'copies' ? ['Recording', 'File, inside its folder'] : ['Recording'];
  $('#main').innerHTML = `<div class="bar"><div><h1>${esc(title)}</h1><div class="sub">${esc(sub)}</div></div><div class="tools"><button type="button" id="healthBack">Back to Overview</button></div></div>
    <div class="card">${d.items.length ? `<div class="tablewrap"><table class="stack"><thead><tr>${head.map((h) => `<th scope="col">${h || '<span class="sr">Actions</span>'}</th>`).join('')}</tr></thead><tbody>${d.items.map(row).join('')}</tbody></table></div>` : emptyState('EmptySaved', 'None now')}</div>
    <p><button type="button" id="healthPrev" ${d.offset ? '' : 'disabled'}>Previous</button> <button type="button" id="healthNext" ${d.offset + d.items.length < d.total ? '' : 'disabled'}>Next</button> <span class="hint">${d.total ? `${hcNum(d.offset + 1)} to ${hcNum(d.offset + d.items.length)} of ${hcNum(d.total)}` : ''}</span></p>`;
  $('#healthBack').onclick = () => go(showOverview);
  $('#healthPrev').onclick = () => go(() => showHealthList(of, Math.max(0, d.offset - d.limit)));
  $('#healthNext').onclick = () => go(() => showHealthList(of, d.offset + d.limit));
  $$('[data-again]').forEach((b) => { b.onclick = async () => {
    b.disabled = true;
    try { const r = await api('POST', '/admin/library-health/check', { id: b.dataset.again }); libHealth.at = 0; toast(r.result === 'ok' ? 'Its link answers now' : r.result === 'broken' ? `Still broken: ${esc(r.why)}` : `No clear answer: ${esc(r.why)}`); openPage(() => showHealthList(of, offset)); } catch (e) { b.disabled = false; toastErr(e); }
  }; });
  $$('[data-openlib]').forEach((b) => { b.onclick = () => go(async () => {
    Object.assign(libView.tracks, { q: b.dataset.openlib, heading: '', shown: '', noAudio: false, noLicence: false, page: 0, data: null }); await showLibrary();
  }); });
}

// ---------- The phone app: the app file (APK) people download, and the updates inside the app (backend/phoneapp.js, appupdates.js). Read only ----------
async function paintPhoneApp() {
  const box = $('#phoneApp'); if (!box) return;
  let d; try { d = await api('GET', '/admin/phone-app'); } catch (e) { box.innerHTML = `<h2>Phone app</h2><p class="hint" role="alert">Could not be read: ${esc(e.message)}</p>`; return; }
  if ($('#phoneApp') !== box) return;
  const f = d.file, mb = f ? (f.bytes / 1048576).toFixed(1) : '';
  const file = !f ? '<p><b>App file:</b> none on this server, so nobody can download the app from here.</p>'
    : f.version ? `<p><b>App file:</b> version ${esc(f.version)}, ${mb} MB, put here ${esc(hcWhen(f.at))}. A phone with an older one is told that a new file is there.</p>`
      : `<p><b>App file:</b> ${mb} MB, put here ${esc(hcWhen(f.at))}. <span class="bad">Its version is not written down (version.txt), so phones with an older one cannot be told.</span></p>`;
  const one = (u) => (u.ok ? `<li>For app files of version ${esc(u.version)} (${esc(u.runtime)}): made ${esc(hcWhen(u.made))}, number ${esc(u.id)}.</li>` : `<li><span class="bad">For ${esc(u.runtime)}: a file of it is broken, so phones get no update now.</span> Start the live app again and it is made anew.</li>`);
  box.innerHTML = `<h2>Phone app</h2>${file}
    ${d.updates.length ? `<p><b>Update inside the app:</b> phones fetch it by themselves.</p><ul style="margin:6px 0 0 18px">${d.updates.map(one).join('')}</ul>` : '<p><b>Update inside the app:</b> none is made yet.</p>'}`;
}
