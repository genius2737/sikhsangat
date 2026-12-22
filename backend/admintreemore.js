// More sections in the App structure editor (feat_admin_tree_more; backend/structuremore.js). Inlined into the
// dashboard after adminstructure.js by server.js; uses its ST, ask, api, esc and toast.
// Why an entry cannot be renamed, hidden or reordered here, in one line under it.
function stLockNote(n) {
  if (!n.more || !n.lock || !n.lock.length) return '';
  const said = [...new Set(n.lock.map((a) => (n.why && n.why[a]) || '').filter(Boolean))];
  return said.length ? `<div class="hint">${said.map(esc).join(' ')}</div>` : '';
}

// The shabads BaniDB lists under one Amrit Keertan heading, read-only: their text is BaniDB's and is never edited here.
async function stKeertan(n) {
  let d;
  try { d = await api('GET', `/admin/structure/keertan?${new URLSearchParams({ h: String(n.heading) })}`); }
  catch (e) { return toast(`Could not ask BaniDB: ${esc(e.message)}`, true); }
  const rows = d.shabads.map((s, i) => `<li><span lang="pa">${esc(s.gurmukhi || String(s.shabadId))}</span>
      <div class="hint">${i + 1}. Shabad ${esc(String(s.shabadId))}${s.page ? ` · Ang ${esc(String(s.page))}` : ''} ·
        <a href="/granths/read?${esc(new URLSearchParams({ kind: 'keertan', n: String(s.shabadId) }).toString())}" target="_blank" rel="noopener" aria-label="Open in the app: shabad ${esc(String(s.shabadId))}">Open</a></div></li>`).join('');
  await ask(`${n.title}: shabads`, `<p class="hint">Read just now from BaniDB, exactly as it sends them. Gurbani is never edited here: the heading can be renamed or hidden in the tree.</p>
    ${rows ? `<ol class="st-pick">${rows}</ol>` : '<p>BaniDB lists no shabads under this heading.</p>'}`, 'Close');
}
