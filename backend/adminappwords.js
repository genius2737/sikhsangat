// App words (backend/appwords.js): any word the app shows, in English, Punjabi and Hindi, the names of the Granths and the
// banis among them. Search, Edit, Save, Back to the original. Inlined into the dashboard by server.js; uses its $, $$, api,
// esc, go, mark, leave, sentBoxes, toast, toastErr, ask, historyBtn, wireHistory and emptyState.
const WD = { q: '', area: '', only: false, offset: 0, items: [], seq: 0, timer: 0 };
const WD_LANGS = [['en', 'English'], ['pa', 'Punjabi'], ['hi', 'Hindi']], WD_PAGE = 50;
const wdText = (l, s) => `<span${l === 'en' ? '' : ` lang="${l}"`} data-own>${esc(s)}</span>`;
const wdName = (it) => it.own.en || it.en || it.pa || it.hi;

async function showAppWords() {
  current = '_words'; mark('_words');
  $('#main').innerHTML = `<div class="bar"><div><h1>App words</h1><div class="sub">Every word the app shows: names of tabs, screens, buttons, Granths and banis. Change one here and the app shows yours, everywhere it stands.</div></div>
      <div class="acts">${historyBtn('words', 'App words')}</div></div>
    <div class="card section wd-find"><div class="field"><label for="wdQ">Find a word in English, Punjabi or Hindi</label><input id="wdQ" type="search" maxlength="200" autocomplete="off" spellcheck="false" value="${esc(WD.q)}"></div>
      <div class="field"><label for="wdArea">Part of the app</label><select id="wdArea"><option value="">Every part</option></select></div>
      <label class="wd-only"><input id="wdOnly" type="checkbox" ${WD.only ? 'checked' : ''}> <span>Only changed</span></label></div>
    <p id="wdCount" class="hint" role="status"></p>
    <div class="card" id="wdList"></div>
    <p class="wd-pages"><button type="button" id="wdPrev">Back</button> <button type="button" id="wdNext">Next</button></p>
    <div class="card section"><h2>Good to know</h2><p class="hint">Gurbani and its meanings are not in this list: they come from BaniDB and are never changed here. Words in { } are filled in by the app, so keep them as written. The words of the lists (Sakhis, Gurus, Calendar) are changed in their own lists. The app shows a change when it next asks the server, within five minutes, and keeps it with no internet.</p></div>`;
  wireHistory();
  // Another page of the list, or another search: an open box with typed words is asked about first.
  const again = async (f, back = () => {}) => { if (!(await leave())) return back(); f(); return wdLoad().catch(toastErr); };
  const box = $('#wdQ');
  box.oninput = () => { clearTimeout(WD.timer); WD.timer = setTimeout(() => { if (box.isConnected && box.value !== WD.q) again(() => { WD.q = box.value; WD.offset = 0; }, () => { box.value = WD.q; }); }, 300); };
  $('#wdArea').onchange = (e) => again(() => { WD.area = e.target.value; WD.offset = 0; }, () => { e.target.value = WD.area; });
  $('#wdOnly').onchange = (e) => again(() => { WD.only = e.target.checked; WD.offset = 0; }, () => { e.target.checked = WD.only; });
  const turn = (n) => again(() => { WD.offset = Math.max(0, WD.offset + n); }).then(() => { if ($('#wdCount')) $('#wdCount').scrollIntoView({ block: 'nearest' }); });
  $('#wdPrev').onclick = () => turn(-WD_PAGE); $('#wdNext').onclick = () => turn(WD_PAGE);
  $('#wdList').onclick = (e) => {
    const b = e.target.closest('button[data-wd]'); if (!b) return;
    const el = b.closest('[data-i]'), i = Number(el.dataset.i);
    if (b.dataset.wd === 'edit') wdOpen(el, i); else if (b.dataset.wd === 'back') wdBack(i, el).catch(toastErr); else if (b.dataset.wd === 'tree') go(showStructure);
  };
  await wdLoad();
}

async function wdLoad() {
  const seq = ++WD.seq;
  const d = await api('GET', '/admin/words?' + new URLSearchParams({ q: WD.q, area: WD.area, ...(WD.only ? { changed: '1' } : {}), offset: WD.offset, limit: WD_PAGE }));
  if (seq !== WD.seq || !$('#wdList')) return;
  // The last page can empty itself (only changed, and the last one went back): the page before it is shown.
  if (!d.items.length && WD.offset) { WD.offset = Math.max(0, Math.floor((d.total - 1) / WD_PAGE) * WD_PAGE); return wdLoad(); }
  WD.items = d.items;
  const sel = $('#wdArea');
  sel.innerHTML = `<option value="">Every part</option>${d.areas.map((a) => `<option value="${esc(a.name)}" ${a.name === WD.area ? 'selected' : ''}>${esc(a.name)} (${a.n})</option>`).join('')}`;
  $('#wdCount').innerHTML = `<span>${d.total ? `${d.offset + 1} to ${d.offset + d.items.length} of ${d.total}` : 'Nothing matches'}</span> · <span id="wdChanged">${d.changed} changed</span>`;
  $('#wdPrev').disabled = !d.offset; $('#wdNext').disabled = d.offset + d.items.length >= d.total;
  $('#wdList').innerHTML = d.items.length ? d.items.map((it, i) => `<div class="fb-item" data-i="${i}">${wdRow(it)}</div>`).join('')
    : emptyState('EmptySearch', WD.only && !WD.q && !WD.area ? 'No word is changed' : 'Nothing matches', '<p>Try one word, or another part of the app.</p>');
}

// A word as it stands: each language with what the app shows now and, when it was changed, the original beside it.
function wdRow(it) {
  const changed = Object.keys(it.own).length > 0;
  const line = ([l, name]) => {
    if (!it[l] && !it.own[l]) return '';
    return `<dt>${name}</dt><dd>${wdText(l, it.own[l] || it[l])}</dd><dd class="wd-was">${it.own[l] ? `<span>Original:</span> ${it[l] ? wdText(l, it[l]) : '<span>none</span>'}` : ''}</dd>`;
  };
  const also = it.also && [...(it.also.pa || []).map((s) => wdText('pa', s)), ...(it.also.hi || []).map((s) => wdText('hi', s))];
  const tree = it.tree && WD_LANGS.filter(([l]) => it.tree[l]).map(([l]) => wdText(l, it.tree[l])).join(' · ');
  return `<div class="fb-meta">${changed ? '<span class="fb-tag new">Changed</span>' : ''}${it.gone ? '<span class="fb-tag">Not used by the app any more</span>' : it.in.slice(0, 3).map((a) => `<span class="fb-tag">${esc(a)}</span>`).join('') + (it.in.length > 3 ? `<span class="hint">+${it.in.length - 3}</span>` : '')}</div>
    <dl class="wd-words">${WD_LANGS.map(line).join('')}</dl>
    ${also && also.length ? `<p class="hint"><span>Some screens word it another way:</span> ${also.join(' · ')}. <span>Your word replaces these too.</span></p>` : ''}
    ${tree ? `<p class="hint"><span>The Granths and Gutkas lists show the name given in the Structure editor:</span> ${tree} <button type="button" class="sm" data-wd="tree">Open the Structure editor</button></p>` : ''}
    <div class="fb-acts">${it.gone ? '' : `<button type="button" data-wd="edit" aria-expanded="false" aria-label="Edit: ${esc(wdName(it))}">Edit</button>`}
      ${changed ? `<button type="button" data-wd="back" aria-label="Back to the original: ${esc(wdName(it))}">Back to the original</button>` : ''}</div>
    <div class="wd-form" data-typed hidden></div>`;
}
const wdPaint = (el, i, focus) => { el.innerHTML = wdRow(WD.items[i]); const b = $(`[data-wd="${focus}"]`, el) || $('[data-wd]', el); if (focus && b) b.focus(); };

function wdOpen(el, i) {
  const form = $('.wd-form', el), edit = $('[data-wd="edit"]', el), it = WD.items[i];
  const close = () => { form.hidden = true; form.innerHTML = ''; edit.setAttribute('aria-expanded', 'false'); edit.focus(); };
  if (!form.hidden) { if ($$('input,textarea', form).some(notSent)) { $('input,textarea', form).focus(); return; } return close(); }
  const holes = [...new Set((it.en || it.pa || it.hi).match(/\{\w+\}/g) || [])];
  const long = Math.max(it.en.length, it.pa.length, it.hi.length) > 60 || /\n/.test(it.en);
  const field = ([l, name]) => {
    const id = `wd_${i}_${l}`, value = it.own[l] || it[l], no = it.fixed.includes(l), at = `id="${id}" data-l="${l}" maxlength="${it.max[l]}" aria-describedby="${id}_o ${id}_e"${l === 'en' ? '' : ` lang="${l}"`}${no ? ' disabled' : ''}`;
    return `<div class="wd-side"><div><span class="wd-lbl">${name}: original</span><div id="${id}_o" class="wd-orig">${it[l] ? wdText(l, it[l]) : `<span class="hint">${no ? 'The app writes no words of its own here.' : l === 'en' ? 'none' : 'Not written: the app shows the English.'}</span>`}</div></div>
      <div><label for="${id}">${name}: shown in the app</label>${long ? `<textarea ${at} rows="3">${esc(value)}</textarea>` : `<input ${at} value="${esc(value)}" autocomplete="off">`}<div class="ferr" id="${id}_e" role="alert"></div></div></div>`;
  };
  form.innerHTML = `${holes.length ? `<p class="hint"><span>Keep these as written, the app fills them in:</span> <b data-own>${esc(holes.join(' '))}</b></p>` : ''}${WD_LANGS.map(field).join('')}
    <p class="hint">An empty box goes back to the original.</p><div class="ferr" data-all role="alert"></div>
    <div class="fb-acts"><button type="button" class="primary" data-save>Save</button><button type="button" data-cancel>Cancel</button></div>`;
  form.hidden = false; edit.setAttribute('aria-expanded', 'true');
  ($(`[data-l="${pickLang() === 'pa' && !it.fixed.includes('pa') ? 'pa' : WD_LANGS.map(([l]) => l).find((l) => !it.fixed.includes(l)) || 'en'}"]`, form)).focus();
  $('[data-cancel]', form).onclick = close;
  form.onkeydown = (e) => { if (e.key === 'Escape') { e.preventDefault(); close(); } else if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); $('[data-save]', form).click(); } };
  $('[data-save]', form).onclick = async (ev) => {
    const b = ev.currentTarget, sent = { key: it.key, was: WD.items[i].was };
    $$('[data-l]', form).forEach((x) => { if (!x.disabled) sent[x.dataset.l] = x.value; });
    $$('.ferr', form).forEach((x) => { x.textContent = ''; }); $$('[data-l]', form).forEach((x) => x.removeAttribute('aria-invalid'));
    b.disabled = true;
    try {
      const r = await api('PUT', '/admin/words', sent);
      sentBoxes(form); WD.items[i] = r.item; wdPaint(el, i, 'edit'); wdCount(r.changed);
      toast(r.what.length ? 'Saved. The app shows it within five minutes.' : 'Nothing was different.');
    } catch (e) {
      const x = e.field && $(`[data-l="${e.field}"]`, form);
      if (e.now) { // somebody else changed it: what it is now, beside the words typed here
        WD.items[i] = e.now;
        const now = WD_LANGS.filter(([l]) => e.now.own[l]).map(([l]) => wdText(l, e.now.own[l])).join(' · ');
        $('[data-all]', form).innerHTML = `<span>Somebody else changed this word after you opened it. Nothing was saved.</span> <span>It is now:</span> ${now || '<span>the original</span>'}. <span>Press Save again to put yours in its place.</span>`;
      } else if (x) { $(`#${x.id}_e`).textContent = e.message; x.setAttribute('aria-invalid', 'true'); x.focus(); } else if ($('[data-all]', form)) $('[data-all]', form).textContent = e.message; else toastErr(e);
    } finally { b.disabled = false; }
  };
}
const wdCount = (n) => { const c = $('#wdChanged'); if (c) c.textContent = `${n} changed`; };

async function wdBack(i, el) {
  const it = WD.items[i];
  if (!(await ask('Back to the original?', `<p>${WD_LANGS.filter(([l]) => it.own[l]).map(([l]) => `${wdText(l, it.own[l])} → ${it[l] ? wdText(l, it[l]) : 'none'}`).join('<br>')}</p><p class="hint">The app shows its own words again. You can take this back with Undo.</p>`, 'Back to the original'))) return;
  try {
    const r = await api('PUT', '/admin/words', { key: it.key, was: it.was, en: '', pa: '', hi: '' });
    toast('The original is back. The app shows it within five minutes.');
    if (WD.only || it.gone) { await wdLoad(); const first = $('#wdList [data-wd]') || $('#wdQ'); if (first) first.focus(); } else { WD.items[i] = r.item; wdPaint(el, i, 'edit'); wdCount(r.changed); }
  } catch (e) { if (e.now) { WD.items[i] = e.now; wdPaint(el, i, 'back'); } throw e; }
}
$('#navWords').onclick = () => go(showAppWords);
