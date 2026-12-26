// The dashboard's part of the Gurdwara finder, on the page Gurdwaras by city: which map opens first, the Google map switch,
// the areas this server keeps (backend/gurdwarafind.js), and help with the place on the map in the Add and Edit form.
// Inlined into the dashboard by server.js; uses its $, api, toast, toastErr, ask, esc, putSettings, afterSave, go, current.
const gfNum = (x) => Number(x || 0).toLocaleString();
const gfDay = (t) => new Date(t).toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' });
let gfTimer = 0;
async function paintGurdwaraFinder() {
  const box = $('#gurdwaraFinder'); if (!box) return;
  let d, cfg;
  try { [d, cfg] = await Promise.all([api('GET', '/admin/gurdwara-search'), api('GET', '/admin/config')]); } catch (e) { box.innerHTML = `<h2>Search and maps</h2><p class="hint" role="alert">Could not be read: ${esc(e.message)}</p>`; return; }
  if ($('#gurdwaraFinder') !== box) return;
  const google = cfg.feat_gurdwara_google_map === 'on', first = cfg.gurdwara_map_first;
  box.innerHTML = `<h2>Search and maps</h2>
    <div data-typed>
      <div class="switch-row"><div><b id="gfGoogleL">Google map inside the app</b><span class="hint">Google's own map of a Gurdwara, of the Gurdwaras of a city, and directions, beside the OpenStreetMap one. The app tells each person once that Google receives the place and, for directions, the start point. No key and no Google data in your lists.</span></div>
        <label class="switch" style="margin:0"><input type="checkbox" role="switch" id="gfGoogle" aria-labelledby="gfGoogleL" ${google ? 'checked' : ''}><span></span></label></div>
      <label for="gfFirst">Which map opens first</label>
      <select id="gfFirst"><option value="google" ${first === 'google' ? 'selected' : ''}>Google map</option><option value="openstreetmap" ${first === 'openstreetmap' ? 'selected' : ''}>OpenStreetMap</option></select>
      <p class="hint">The other map stays one tap away. With the Google map off, OpenStreetMap is the only one.</p>
      <div class="ferr" id="gfErr" role="alert"></div>
      <button type="button" class="primary" id="gfSave">Save</button>
    </div>
    <h3 style="margin-top:20px">Areas kept for a fast search</h3>
    <p class="hint">When somebody searches a place, this server asks OpenStreetMap once and keeps the map's answer, so the next search there is instant. An area is read again after ${gfNum(d.freshDays)} days. It is kept with no name and no exact place of who asked.</p>
    <p id="gfCount" aria-live="polite"><b>${gfNum(d.areas)}</b> ${d.areas === 1 ? 'area' : 'areas'} and <b>${gfNum(d.places)}</b> looked-up ${d.places === 1 ? 'town' : 'towns'} kept${d.areas ? ` (${d.bytes < 1048576 ? `${gfNum(Math.max(1, Math.round(d.bytes / 1024)))} KB` : `${(d.bytes / 1048576).toFixed(1)} MB`}), read between ${esc(gfDay(d.oldest))} and ${esc(gfDay(d.newest))}` : ''}. Common cities ready: ${gfNum(d.cities.ready)} of ${gfNum(d.cities.of)}${d.reading ? '. Reading one now' : ''}.</p>
    ${d.lastError && d.lastError.at > d.lastAnswer ? `<p class="hint">OpenStreetMap last failed on ${esc(new Date(d.lastError.at).toLocaleString())} (${esc(d.lastError.why)}). People's phones then ask it themselves.</p>` : ''}
    <button type="button" id="gfWarm" ${d.cities.ready >= d.cities.of ? 'disabled' : ''}>Read the common cities now</button>
    <button type="button" id="gfClear" ${d.areas || d.places ? '' : 'disabled'}>Clear the kept areas</button>`;
  $('#gfSave').onclick = async () => {
    try {
      await putSettings(cfg, { feat_gurdwara_google_map: $('#gfGoogle').checked ? 'on' : 'off', gurdwara_map_first: $('#gfFirst').value });
      sentBoxes(box); await afterSave('Gurdwara maps'); paintGurdwaraFinder();
    } catch (e) { $('#gfErr').textContent = e.message; }
  };
  $('#gfWarm').onclick = async () => {
    try { await api('POST', '/admin/gurdwara-search'); toast('Reading the common cities, about one a minute'); followGurdwaraFinder(8); } catch (e) { toastErr(e); }
  };
  $('#gfClear').onclick = async () => {
    if (!(await ask('Clear the kept areas?', '<p>Your own list is not touched. The next search in each place asks OpenStreetMap again, so it is slower once.</p>', 'Clear', true))) return;
    try { await api('DELETE', '/admin/gurdwara-search'); toast('Cleared'); paintGurdwaraFinder(); } catch (e) { toastErr(e); }
  };
}
// The count is drawn again while cities are read, unless somebody has changed a box and not saved it.
function followGurdwaraFinder(left) {
  clearTimeout(gfTimer);
  gfTimer = setTimeout(async () => {
    if (current !== 'city_gurdwaras' || !$('#gurdwaraFinder')) return;
    if (!unsaved()) await paintGurdwaraFinder();
    if (left > 1) followGurdwaraFinder(left - 1);
  }, 5000);
}

// ---------- the place on the map, in the form ----------
// A pair of numbers in what was pasted: "17.385, 78.486", or the address of a map page (OpenStreetMap or Google Maps).
function placeIn(text) {
  const t = String(text || '').trim(), n = '(-?\\d{1,3}\\.\\d+)';
  let plain = t; try { plain = decodeURIComponent(t); } catch { /* as it is */ }
  for (const re of [`!3d${n}!4d${n}`, `[?&]mlat=${n}&mlon=${n}`, `[?&](?:q|query|ll|destination|daddr)=${n}\\s*,\\s*${n}`, `@${n},${n}`, `#map=[\\d.]+/${n}/${n}`, `^${n}\\s*[, ]\\s*${n}$`]) {
    const m = new RegExp(re).exec(plain);
    if (m && Math.abs(+m[1]) <= 90 && Math.abs(+m[2]) <= 180) return { lat: m[1], lon: m[2] };
  }
  return null;
}
function wireGurdwaraForm(form) {
  const lat = form.elements.lat, lon = form.elements.lon; if (!lat || !lon) return;
  const help = document.createElement('div');
  help.innerHTML = `<label for="gfPaste">Find the numbers for me (optional)</label>
    <input type="text" id="gfPaste" placeholder="Paste a map link, or two numbers such as 17.385, 78.486" autocomplete="off" spellcheck="false" aria-describedby="gfPasteNote">
    <p class="hint" id="gfPasteNote" aria-live="polite">On Google Maps or OpenStreetMap, open the Gurdwara and copy the address of the page. The two boxes below are filled in, and the map shows the place to check.</p>`;
  const at = form.querySelector('label[for="' + lat.id + '"]'); at.parentNode.insertBefore(help, at);
  const map = document.createElement('div'); map.id = 'gfMap';
  const after = $('#' + lon.id + '-err') || lon; after.after(map);
  let shown = '', timer = 0;
  const draw = () => {
    const a = lat.value.trim(), b = lon.value.trim(), ok = /^-?\d+(\.\d+)?$/.test(a) && /^-?\d+(\.\d+)?$/.test(b) && Math.abs(+a) <= 90 && Math.abs(+b) <= 180;
    const src = ok ? MediaResolve.mapEmbed(+a, +b, 0.004) : '';
    if (src === shown) return; shown = src;
    map.innerHTML = src ? `<p class="hint">The place these numbers give. Check that the pin is on the Gurdwara.</p><iframe title="Map of the place" src="${esc(src)}" sandbox="${esc(MediaResolve.FRAME_SANDBOX)}" referrerpolicy="${esc(MediaResolve.FRAME_REFERRER)}" style="width:100%;height:240px;border:1px solid var(--line);border-radius:12px"></iframe>` : '';
  };
  const later = () => { clearTimeout(timer); timer = setTimeout(draw, 600); };
  const paste = $('#gfPaste'); // no name: it is not part of the row
  paste.oninput = () => {
    const p = placeIn(paste.value), note = $('#gfPasteNote'); if (!paste.value.trim()) return;
    if (!p) { note.textContent = /^https?:\/\/(maps\.app\.goo\.gl|goo\.gl)\//i.test(paste.value.trim()) ? 'That is a short link, which holds no numbers. Open it in your browser first, then copy the long address from the top.' : 'No place found in that. Paste the full address of the map page, or two numbers with a comma between them.'; return; }
    lat.value = p.lat; lon.value = p.lon; note.textContent = `Filled in: ${p.lat}, ${p.lon}. Check the pin on the map below.`;
    form.dispatchEvent(new Event('input')); draw();
  };
  lat.addEventListener('input', later); lon.addEventListener('input', later); draw();
}
