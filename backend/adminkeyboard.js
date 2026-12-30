// In-app keyboard in the admin dashboard (feat_keyboard, off by default): the app's English, Hindi and Punjabi keys and
// Phonetic typing (backend/keyboard.js, the same copy the phone uses) for every text box, on a desktop and on a phone.
// While the switch is on, a small globe shows at the right end of the text box being used (on focus or hover); it opens
// a panel docked at the bottom of the page. Keys type at the cursor and fire the box's own input event, so the
// dashboard's search boxes and forms react as they do to typing. On a phone the browser's own keyboard stays down while
// the panel is open. Nothing is saved: the language starts at English each time the dashboard opens.
// With the three keypads on (feat_keypads, setThree): a Punjabi, English and Hindi switcher in the panel, Punjabi first,
// the choice remembered in this browser only, and each box marked with the language it holds.
// Zero dependencies, no network. Inlined into admin.html by sendAdmin (browser: window.AdminKeyboard, made from
// window.SSKeyboard); in Node it exports the factory, so backend/keyboard.test.js can drive it with a stand-in page.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory;
  else root.AdminKeyboard = factory(root.SSKeyboard, root.document, root);
}(typeof self !== 'undefined' ? self : this, function (K, doc, win) {
  'use strict';
  const TEXT_TYPES = ['', 'text', 'search', 'url', 'email', 'password', 'tel'];
  // A box the keyboard can type into: text inputs and textareas that can be edited. data-nokb on a box leaves it out.
  function eligible(el) {
    if (!el || !el.tagName) return false;
    const tag = el.tagName.toLowerCase();
    if (el.disabled || el.readOnly || (el.hasAttribute && el.hasAttribute('data-nokb'))) return false;
    if (tag === 'textarea') return true;
    if (tag !== 'input') return false;
    return TEXT_TYPES.includes(String(el.getAttribute('type') || '').toLowerCase());
  }
  const latinBox = (el) => ['url', 'email', 'password', 'tel'].includes(String(el.getAttribute('type') || '').toLowerCase()) ||
    /^(email|username|current-password|new-password|url)$/.test(String(el.getAttribute('autocomplete') || ''));
  // Codes, colours and numbers, which only take English letters or digits.
  const codeBox = (el) => ['numeric', 'decimal'].includes(el.getAttribute('data-kbmode') || el.getAttribute('inputmode')) ||
    el.getAttribute('autocapitalize') === 'characters' || el.hasAttribute('data-latin');
  const STORE = 'ss-admin-keypad';
  let three = false, choice = 'pa';
  const marked = new WeakMap(); // boxes whose lang attribute this file set, with what it was before

  const CSS = `
  #kbGlobe{position:fixed;z-index:2147483000;width:36px;height:36px;border:0;border-radius:10px;background:transparent;color:var(--mute,#5B6A70);cursor:pointer;display:none;align-items:center;justify-content:center;font-size:18px;line-height:1}
  #kbGlobe:hover,#kbGlobe[aria-pressed="true"]{background:var(--marigold-soft,#FBE7BE);color:var(--marigold-ink,#7A5200)}
  #kbPanel{position:fixed;left:0;right:0;bottom:0;z-index:2147483001;background:var(--sunk,#EFE7D8);border-top:1px solid var(--line,#E2D7C3);padding:4px 4px calc(4px + env(safe-area-inset-bottom));box-shadow:0 -8px 24px rgba(18,48,63,.12);font-family:var(--sans,system-ui),'Noto Sans Gurmukhi','Noto Sans Devanagari',sans-serif}
  #kbPanel .kb-in{max-width:760px;margin:0 auto}
  #kbPanel .kb-head{display:flex;align-items:center;gap:8px;min-height:44px;padding-left:6px;color:var(--mute,#5B6A70);font-size:13px}
  #kbPanel .kb-prev{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--ink,#12303F);font-size:16px}
  #kbPanel .kb-row{display:flex;gap:4px;margin-bottom:4px}
  #kbPanel button{flex:1 1 0;min-width:0;min-height:44px;border-radius:8px;border:1px solid var(--line,#E2D7C3);background:var(--card,#FFFDF8);color:var(--ink,#12303F);font:inherit;font-size:20px;padding:0 1px;cursor:pointer;touch-action:manipulation}
  #kbPanel button.fn{background:var(--marigold-soft,#FBE7BE);font-size:15px}
  #kbPanel button[aria-pressed="true"]{background:var(--marigold,#F2B134);color:var(--on-marigold,#12303F)}
  #kbPanel button:focus-visible{outline:3px solid var(--marigold,#F2B134);outline-offset:1px}
  #kbPanel button.kb-hide{flex:0 0 44px;background:transparent;border:0;font-size:22px}
  `;

  let enabled = false, target = null, roman = '', lang = 'en', page = 'base', phonetic = false;
  let globe = null, panel = null, savedMode = null, hoverEl = null;

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const keep = (e) => e.preventDefault(); // a click on a key or the globe keeps the focus (and cursor) in the box

  function ensure() {
    if (globe) return;
    const style = doc.createElement('style');
    style.id = 'kbStyle';
    style.textContent = CSS;
    doc.head.appendChild(style);
    globe = doc.createElement('button');
    globe.id = 'kbGlobe';
    globe.type = 'button';
    globe.textContent = 'ਅ A';
    globe.setAttribute('aria-label', 'In-app keyboard: English, Hindi and Punjabi');
    globe.setAttribute('aria-pressed', 'false');
    globe.addEventListener('mousedown', keep);
    globe.addEventListener('click', () => { const el = hoverEl || active(); if (!el) return; if (panel && target === el) close(); else open(el); });
    doc.body.appendChild(globe);
    if (win.ResizeObserver) new win.ResizeObserver(onMove).observe(doc.body); // the page grew above the box: the button goes along
  }
  const active = () => (eligible(doc.activeElement) ? doc.activeElement : null);

  // The words of the box, and its clear sign, end before the button.
  let roomIn = null;
  function room(el) {
    if (el === roomIn) return;
    if (roomIn) roomIn.style.paddingRight = '';
    roomIn = el && el.tagName === 'INPUT' ? el : null;
    if (roomIn) roomIn.style.paddingRight = `${globe.offsetWidth + 2}px`;
  }
  function placeGlobe(el) {
    if (!globe) return;
    const r = enabled && el && el.isConnected ? el.getBoundingClientRect() : null;
    if (!r || !r.width || !r.height) { globe.style.display = 'none'; room(null); return; }
    globe.style.display = 'flex'; room(el);
    // Text size: the button is drawn in the enlarged page, so its place is told in that page's own measure.
    const z = globe.currentCSSZoom || Number(win.getComputedStyle(doc.body).zoom) || 1;
    globe.style.left = `${Math.round(r.right / z - globe.offsetWidth)}px`;
    globe.style.top = `${Math.round((r.top + Math.min(r.height, 44 * z) / 2) / z - globe.offsetHeight / 2)}px`;
    globe.setAttribute('aria-pressed', panel && target === el ? 'true' : 'false');
    hoverEl = el;
  }

  function open(el) {
    ensure();
    if (target && target !== el) restoreMode();
    target = el; roman = '';
    if (three) {
      // A box that says it is Punjabi or Hindi opens on it; codes open on English; everything else on the last choice.
      const own = marked.has(el) ? marked.get(el) : el.getAttribute('lang');
      lang = latinBox(el) || codeBox(el) ? 'en' : own === 'pa' || own === 'hi' ? own : choice;
      if (lang === 'en') phonetic = false;
    } else if (latinBox(el)) { lang = 'en'; phonetic = false; }
    page = 'base';
    // On a phone, the browser's own keyboard stays down while the panel types.
    savedMode = el.getAttribute('inputmode');
    el.setAttribute('inputmode', 'none');
    if (doc.activeElement !== el) { try { el.focus({ preventScroll: true }); } catch { el.focus(); } }
    render();
    placeGlobe(el);
  }
  function restoreMode() {
    if (!target) return;
    if (savedMode === null) target.removeAttribute('inputmode'); else target.setAttribute('inputmode', savedMode);
    savedMode = null;
  }
  function close() {
    restoreMode();
    target = null; roman = '';
    if (panel) { panel.remove(); panel = null; doc.body.style.paddingBottom = ''; }
    placeGlobe(active());
  }

  // The edit itself: the shared state functions, then the box's own input event.
  function apply(next) {
    const el = target;
    if (!el) return;
    roman = next.roman;
    if (el.value !== next.text) {
      el.value = next.text;
      el.dispatchEvent(new win.Event('input', { bubbles: true }));
    }
    try { el.setSelectionRange(next.start, next.end); } catch { /* email boxes have no cursor position */ }
    render();
  }
  function current() {
    const el = target;
    let a = null, b = null;
    try { a = el.selectionStart; b = el.selectionEnd; } catch { /* email */ }
    return K.state(el.value, a == null ? undefined : a, b == null ? undefined : b, roman);
  }
  const maxLen = () => (target && target.maxLength > 0 ? target.maxLength : undefined);

  function press(key) {
    if (!target) return;
    apply(K.typeKey(current(), key, { lang, phonetic, maxLength: maxLen() }));
    if (page === 'shift') { page = 'base'; render(); }
  }
  function enter() {
    if (!target) return;
    if (target.tagName.toLowerCase() === 'textarea') return press('\n');
    for (const type of ['keydown', 'keyup']) target.dispatchEvent(new win.KeyboardEvent(type, { key: 'Enter', code: 'Enter', bubbles: true }));
    target.dispatchEvent(new win.Event('change', { bubbles: true }));
  }

  function button(label, action, cls, aria, pressed, data) {
    return `<button type="button" class="${cls || ''}" data-kb="${esc(action)}"${data ? ` data-key="${esc(data)}"` : ''} aria-label="${esc(aria)}"${pressed === undefined ? '' : ` aria-pressed="${pressed}"`}>${esc(label)}</button>`;
  }
  function render() {
    if (!target) return;
    if (!panel) {
      panel = doc.createElement('div');
      panel.id = 'kbPanel';
      panel.setAttribute('role', 'group');
      panel.setAttribute('aria-label', 'In-app keyboard');
      panel.addEventListener('mousedown', keep);
      panel.addEventListener('click', onClick);
      doc.body.appendChild(panel);
    }
    const next = K.nextLang(lang);
    const rows = K.keysFor(lang, page, phonetic);
    const secure = String(target.getAttribute('type') || '').toLowerCase() === 'password';
    const text = secure ? '•'.repeat([...target.value].length) : target.value.replace(/\s*\n\s*/g, ' ⏎ ');
    let html = `<div class="kb-in"><div class="kb-head"><span>Typing in ${esc(K.LANG_NAME[lang])}${phonetic && lang !== 'en' ? ' (Phonetic)' : ''}</span>` +
      `<span class="kb-prev" dir="auto">${esc(text)}</span>${button('⌄', 'hide', 'kb-hide', 'Hide keyboard')}</div>`;
    if (three) html += `<div class="kb-row" data-switcher>${K.SWITCHER.map((l) => button(K.SWITCH_LABEL[l], 'setlang', '', K.LANG_NAME[l], l === lang, l)).join('')}</div>`;
    rows.forEach((r, i) => {
      const last = i === rows.length - 1;
      html += '<div class="kb-row">';
      if (last && page !== 'symbols') html += button('⇧', 'shift', 'fn', 'Shift', page === 'shift');
      for (const k of r) html += button(K.keyFace(k), 'key', '', K.isMark(k) ? `sign ${k}` : k, undefined, k);
      if (last) html += button('⌫', 'back', 'fn', 'Delete');
      html += '</div>';
    });
    html += '<div class="kb-row">' +
      button(page === 'symbols' ? (lang === 'pa' ? 'ਕਖ' : lang === 'hi' ? 'कख' : 'abc') : '?123', 'symbols', 'fn', page === 'symbols' ? 'Letters' : 'Numbers and symbols') +
      (three ? '' : button(`${K.LANG_LABEL[next]}`, 'lang', 'fn', `Language, now changes to ${K.LANG_NAME[next]}`)) +
      (lang !== 'en' ? button(lang === 'pa' ? 'a→ਅ' : 'a→अ', 'phonetic', 'fn', phonetic ? 'Phonetic typing is on: type in English letters' : 'Phonetic typing is off', phonetic) : '') +
      button(' ', 'space', '', 'Space').replace('class=""', 'class="" style="flex-grow:3.5"') +
      button(target.tagName.toLowerCase() === 'textarea' ? '↵' : '⏎', 'enter', 'fn', target.tagName.toLowerCase() === 'textarea' ? 'New line' : 'Enter') +
      '</div></div>';
    panel.innerHTML = html;
    doc.body.style.paddingBottom = `${panel.offsetHeight || 0}px`;
  }
  function onClick(e) {
    const b = e.target && e.target.closest ? e.target.closest('button[data-kb]') : null;
    if (!b || !target) return;
    const a = b.getAttribute('data-kb');
    if (a === 'key') press(b.getAttribute('data-key'));
    else if (a === 'space') press(' ');
    else if (a === 'back') apply(K.backspace(current(), lang));
    else if (a === 'enter') enter();
    else if (a === 'hide') close();
    else if (a === 'shift') { page = page === 'shift' ? 'base' : 'shift'; render(); }
    else if (a === 'symbols') { page = page === 'symbols' ? 'base' : 'symbols'; render(); }
    else if (a === 'lang') { lang = K.nextLang(lang); page = 'base'; roman = ''; render(); }
    else if (a === 'phonetic') { phonetic = !phonetic; page = 'base'; roman = ''; render(); }
    else if (a === 'setlang') {
      lang = b.getAttribute('data-key'); page = 'base'; roman = '';
      if (!latinBox(target) && !codeBox(target)) remember(lang);
      render();
    }  }

  function onFocusIn(e) {
    if (!enabled) return;
    const el = e.target;
    if (!eligible(el)) { placeGlobe(panel ? target : null); return; }
    if (panel && target !== el) open(el); // the panel follows the box being used
    roman = '';
    placeGlobe(el);
  }
  function onOver(e) { if (enabled && eligible(e.target) && !panel) placeGlobe(e.target); }
  function onKey(e) { if (target && e.target === target && e.isTrusted) roman = ''; } // typed on a real keyboard
  function onMove() { placeGlobe(panel ? target : hoverEl && hoverEl.isConnected ? hoverEl : active()); }
  function onEscape(e) { if (panel && e.key === 'Escape') close(); }

  // ---------- three keypads ----------
  function remember(l) {
    choice = l;
    try { win.localStorage.setItem(STORE, l); } catch { /* private window */ }
  }
  // Say which language a box holds (font, spelling, screen readers); put back what it had when it is English again.
  function mark(e) {
    const el = e.target;
    if (!eligible(el)) return;
    const script = K.scriptOf(el.value);
    if (script) {
      if (!marked.has(el)) marked.set(el, el.getAttribute('lang'));
      el.setAttribute('lang', script);
    } else if (marked.has(el)) {
      const was = marked.get(el);
      if (was === null) el.removeAttribute('lang'); else el.setAttribute('lang', was);
      marked.delete(el);
    }
  }
  const HINT = ' (ਪੰਜਾਬੀ, English, हिन्दी)';
  function hint(on) {
    const q = doc.getElementById && doc.getElementById('gq');
    if (!q) return;
    const plain = String(q.getAttribute('placeholder') || '').replace(HINT, '');
    q.setAttribute('placeholder', on ? plain + HINT : plain);
  }
  function setThree(on) {
    const want = !!on;
    if (want === three) return;
    three = want;
    if (three) {
      try { const l = win.localStorage.getItem(STORE); choice = K.SWITCHER.includes(l) ? l : 'pa'; } catch { choice = 'pa'; }
      doc.addEventListener('input', mark);
      doc.addEventListener('focusin', mark);
    } else {
      doc.removeEventListener('input', mark);
      doc.removeEventListener('focusin', mark);
      lang = 'en';
    }
    hint(three);
    if (panel) render();
  }

  // Turn the keyboard on or off (from the dashboard's copy of the app settings).
  function setEnabled(on) {
    const want = !!on;
    if (want === enabled) return;
    enabled = want;
    if (enabled) {
      ensure();
      doc.addEventListener('focusin', onFocusIn);
      doc.addEventListener('mouseover', onOver);
      doc.addEventListener('keydown', onKey, true);
      doc.addEventListener('keydown', onEscape);
      win.addEventListener('scroll', onMove, true);
      win.addEventListener('resize', onMove);
      placeGlobe(active());
    } else {
      close();
      doc.removeEventListener('focusin', onFocusIn);
      doc.removeEventListener('mouseover', onOver);
      doc.removeEventListener('keydown', onKey, true);
      doc.removeEventListener('keydown', onEscape);
      win.removeEventListener('scroll', onMove, true);
      win.removeEventListener('resize', onMove);
      if (globe) { globe.style.display = 'none'; room(null); }
    }
  }

  return { setEnabled, setThree, open, close, press, eligible, isOpen: () => !!panel, state: () => ({ enabled, lang, page, phonetic, roman }) };
}));
