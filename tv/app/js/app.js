// Sangat Saathi TV: the page. Made for the remote (arrows, OK, Back, colour keys); a pointer, mouse or tap also presses
// buttons, and a USB keyboard can type on the typing screen. Plain ES5 for older LG webOS and Samsung Tizen browsers.
// Pure rules live in logic.js (TVLogic). On Android TV, js/android.js (added by tv-android/sync-web.ps1) adds the
// window.SSAndroid bridge, which is the only way the experimental "over other apps" mode can work.
(function () {
  'use strict';
  var L = window.TVLogic;
  var CFG = window.TV_CONFIG || {};
  var KB = window.TV_KEYS || { langs: ['en'], label: { en: 'EN' }, name: { en: 'English' }, layouts: { en: { base: [], shift: [], symbols: [] } } };
  var STORE_KEY = 'sangat-saathi-tv:v1';
  var BUILTIN = L.cleanLists(window.TV_BUILTIN_LISTS);

  function $(id) { return document.getElementById(id); }
  function now() { return window.performance && performance.now ? performance.now() : Date.now(); }
  function each(list, fn) { for (var i = 0; i < list.length; i++) fn(list[i], i); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  // ---------- saved settings (this TV only; nothing is shared with the phone app) ----------
  var store = null;
  try { window.localStorage.setItem('sstv-test', '1'); window.localStorage.removeItem('sstv-test'); store = window.localStorage; } catch (e) { store = null; }
  function load() { var v = null; try { v = JSON.parse((store && store.getItem(STORE_KEY)) || 'null'); } catch (e) { v = null; } return L.cleanSettings(v); }
  var S = load();
  function save() { try { if (store) store.setItem(STORE_KEY, JSON.stringify(S)); } catch (e) { /* storage full or blocked: keep going */ } }
  function random() {
    try { var a = new Uint32Array(1); window.crypto.getRandomValues(a); return a[0] / 4294967296; } catch (e) { return Math.random(); }
  }
  if (!S.code) { S.code = L.makeCode(random); save(); }
  // The backend address: ?api=https://... once (kept on this TV), else the build setting in js/config.js.
  (function () {
    var m = /[?&]api=([^&#]*)/.exec(window.location.search || '');
    if (!m) return;
    var u = ''; try { u = L.cleanApiUrl(decodeURIComponent(m[1])); } catch (e) { u = ''; }
    if (u) { S.apiUrl = u; save(); }
  })();
  // Served by the backend at /tv (data-gate, set by backend/tvgate.js) with no address built in: the lists come from the same
  // place as the page. Without this the TV code led nowhere and the dashboard's TV lists never came.
  function pageApi() { return document.documentElement.getAttribute('data-gate') === 'server' ? L.cleanApiUrl(window.location.protocol + '//' + window.location.host) : ''; }
  function apiUrl() { return S.apiUrl || L.cleanApiUrl(CFG.apiUrl || '') || pageApi(); }

  // ---------- the "Before you start" notice ----------
  // Its OK is a native form submit (index.html): the browser presses it by itself, with or without this script, and the
  // page comes back with ?ack=1. On the website the server (backend/tvgate.js) sets the tv_ack cookie and decides:
  // data-ack="1" with the cookie, "0" without (the notice shows again). On a plain web host or in the TV apps there is
  // no server, so ?ack=1 is read here. The notice is never skipped any other way.
  var docEl = document.documentElement;
  var GATE = docEl.getAttribute('data-gate') === 'server';
  var urlAck = /[?&]ack=1(&|#|$)/.test(window.location.search || '');
  var serverAck = docEl.getAttribute('data-ack') === '1';
  function cookieAck() { try { return /(^|;\s*)tv_ack=1(;|$)/.test(document.cookie || ''); } catch (e) { return false; } }
  function setAckCookie(on) {
    try { document.cookie = 'tv_ack=' + (on ? '1; max-age=31536000' : '; max-age=0') + '; path=/tv; samesite=lax'; } catch (e) { /* no cookies here */ }
  }
  if (urlAck || serverAck) { S.warned = true; save(); }
  else if (GATE) { S.warned = false; save(); }
  else if (cookieAck()) { S.warned = true; save(); }
  if (urlAck) {
    if (!GATE) setAckCookie(true);
    // Take ?ack=1 out of the address, so a bookmark or a reload never stands in for the OK.
    try {
      var kept = [], qs = (window.location.search || '').replace(/^\?/, '').split('&');
      for (var qi = 0; qi < qs.length; qi++) if (qs[qi] && qs[qi] !== 'ack=1') kept.push(qs[qi]);
      if (window.history && history.replaceState) history.replaceState(null, '', window.location.pathname + (kept.length ? '?' + kept.join('&') : '') + window.location.hash);
    } catch (e) { /* older browsers: the address keeps ?ack=1 */ }
  }
  var warnForm = $('warnForm');
  var acking = false;
  // With no server the form comes back to this same page (a web host's /tv/, the TV app's own index.html).
  if (warnForm && !GATE) warnForm.setAttribute('action', String(window.location.href).split(/[?#]/)[0]);
  if (warnForm && warnForm.addEventListener) warnForm.addEventListener('submit', function () { acking = true; }, false);
  // A press the browser did not turn into a submit itself (a TV that sends only a keyup, a key or click made by script,
  // the focus not on the button): submit the form here, a moment later, unless the browser already did.
  function ackSoon() {
    if (acking) return;
    setTimeout(function () {
      if (acking || screen !== 'warn') return;
      acking = true;
      try { warnForm.submit(); } catch (e) { acking = false; S.warned = true; save(); setAckCookie(true); goHome(); refresh(false); }
    }, 400);
  }

  function choices() { return L.listChoices(BUILTIN, S.serverLists, S.phoneLists, S.ownLists); }
  function currentChoice() { return L.findChoice(choices(), S.listKey); }
  function ownIndex(id) { for (var i = 0; i < S.ownLists.length; i++) if (S.ownLists[i].id === id) return i; return -1; }

  // ---------- screens and focus ----------
  var SCREENS = ['warn', 'home', 'look', 'mine', 'edit', 'type', 'settings', 'session', 'done', 'slept'];
  var screen = '';
  var focused = null;
  function show(id, focusAct) {
    each(SCREENS, function (s) { $(s).hidden = s !== id; });
    screen = id;
    window.__tv.screen = id;
    // The debug box stays off the black session screens (screen care) unless ?debug=1.
    if (window.__tvDebug) window.__tvDebug.quiet(id === 'session' || id === 'slept');
    var f = focusAct && find(focusAct);
    setFocus(f || focusables()[0] || null);
  }
  function focusables() {
    var out = [];
    if (!screen) return out;
    each($(screen).querySelectorAll('.f'), function (el) { if (!el.disabled && el.offsetParent !== null) out.push(el); });
    return out;
  }
  function find(act) {
    var all = focusables();
    for (var i = 0; i < all.length; i++) if (all[i].getAttribute('data-act') === act) return all[i];
    return null;
  }
  function setFocus(el) {
    if (focused && focused !== el && focused.classList) focused.classList.remove('focus');
    focused = el;
    if (!el) return;
    el.classList.add('focus');
    if (document.activeElement !== el) { try { el.focus(); } catch (e) { /* older browsers */ } }
    keepInView(el);
    if (screen === 'look') modeAbout();
  }
  // The button a press is for: the one the browser has focused if it is on this screen, else the one we marked.
  function onScreen(el) {
    if (!el || !screen || el.disabled || el.offsetParent === null) return false;
    return !!(el.classList && el.classList.contains('f') && $(screen).contains(el));
  }
  function target() {
    var a = document.activeElement;
    if (onScreen(a)) { if (a !== focused) setFocus(a); return a; }
    return onScreen(focused) ? focused : null;
  }
  function buttonOf(node) {
    while (node && node !== document) { if (node.classList && node.classList.contains('f')) return node; node = node.parentNode; }
    return null;
  }
  // Focus never leaves the screen's buttons (a TV has nowhere else to put it): put it back if it drifts away.
  function keepFocus() {
    if (!screen || onScreen(document.activeElement)) return;
    var el = onScreen(focused) ? focused : focusables()[0];
    if (el) { try { el.focus(); } catch (e) { /* ignore */ } setFocus(el); }
  }
  // A scrolling column scrolls by itself so the focused button is always on screen.
  function keepInView(el) {
    var box = el.parentNode;
    while (box && box !== document && !(box.classList && box.classList.contains('scroll'))) box = box.parentNode;
    if (!box || box === document) return;
    var top = el.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop;
    var bottom = top + el.offsetHeight;
    if (top - 12 < box.scrollTop) box.scrollTop = Math.max(0, top - 12);
    else if (bottom + 12 > box.scrollTop + box.clientHeight) box.scrollTop = bottom + 12 - box.clientHeight;
  }
  function move(dir) {
    var all = focusables();
    if (!all.length) return;
    var i = all.indexOf(focused);
    if (i < 0) return setFocus(all[0]);
    var rects = [];
    each(all, function (el) { var r = el.getBoundingClientRect(); rects.push({ left: r.left, top: r.top, width: r.width, height: r.height }); });
    var n = L.pickNext(rects, i, dir);
    if (n !== i && n >= 0) setFocus(all[n]);
  }
  // Tab and Shift+Tab go round this screen's buttons in order, so the focus can never fall off the page.
  function tabMove(back) {
    var all = focusables();
    if (!all.length) return;
    var i = all.indexOf(target());
    setFocus(all[i < 0 ? 0 : (i + (back ? all.length - 1 : 1)) % all.length]);
  }
  // After a screen is drawn again: the same button if it is still there, else the given one.
  function refocus(keep, fallback) { setFocus(find(keep) || find(fallback) || focusables()[0] || null); }

  var toastTimer = null;
  function toast(text) {
    var t = $('toast');
    t.textContent = text; t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, 4000);
  }

  // ---------- home ----------
  function button(act, html, selected, extraClass) {
    return '<button type="button" tabindex="0" class="f btn' + (selected ? ' sel' : '') + (extraClass ? ' ' + extraClass : '') + '" data-act="' + esc(act) + '">' + html + '</button>';
  }
  var GROUPS = { mine: 'My affirmations', tv: 'TV lists', phone: 'Sent from your phone' };
  function lookSummary() {
    return L.sizeText(S.size).replace('% of the screen height', '% high') + ', ' + L.percent(S.vis) + ' visible, ' + L.SPEED_TEXT[S.speed] +
      ', a new place each time. Sound: ' + L.MODE_TEXT[S.mode].label + (S.mode === 'voice' ? ' (' + L.percent(S.voice) + ')' : '') + '.';
  }
  function renderHome() {
    var keep = focused && focused.getAttribute('data-act');
    var all = choices(), cur = currentChoice(), html = '', lastGroup = '';
    if (cur && cur.key !== S.listKey) { S.listKey = cur.key; save(); }
    each(all, function (c) {
      if (c.group !== lastGroup) { html += '<div class="group">' + GROUPS[c.group] + '</div>'; lastGroup = c.group; }
      html += button('list:' + c.key, esc(c.name) + ' <span class="small">(' + c.lines.length + ')</span>', cur && c.key === cur.key);
    });
    if (!all.length) html = '<p class="small">No lists yet.</p>';
    $('listBox').innerHTML = html;
    var timers = '';
    each(L.TIMERS, function (t) { timers += button('timer:' + t, String(t), !S.continuous && S.minutes === t, 'num'); });
    timers += button('continuous', 'Run continuously', S.continuous);
    $('timerBox').innerHTML = timers;
    $('contNote').textContent = S.continuous ? 'Runs until you press Stop' + (S.sleepHours ? ', or for ' + L.sleepText(S.sleepHours) + ' (sleep timer)' : '') +
      '. Back or the red button always stops it. Sleep timer and night dim: Settings.' : '';
    $('lookSummary').textContent = lookSummary();
    $('code').textContent = L.spacedCode(S.code);
    $('overlayStopHome').hidden = overlayState() !== 'running';
    if (screen === 'home') refocus(keep, 'start');
  }
  function goHome(focusAct) { show('home'); renderHome(); setFocus(find(focusAct || 'start') || find('start')); }

  // ---------- size, visibility, speed and sound ----------
  function renderLook() {
    var keep = focused && focused.getAttribute('data-act');
    $('sizeVal').textContent = L.sizeText(S.size);
    $('visVal').textContent = L.percent(S.vis) + ' visible';
    var speeds = '';
    each(['slow', 'normal', 'quick'], function (s) { speeds += button('speed:' + s, L.SPEED_TEXT[s], S.speed === s); });
    $('speedBox').innerHTML = speeds;
    var modes = '';
    each(L.MODES, function (m) { modes += button('mode:' + m, L.MODE_TEXT[m].label, S.mode === m); });
    $('modeBox').innerHTML = modes;
    $('voiceBox').hidden = S.mode !== 'voice';
    $('voiceVal').textContent = L.percent(S.voice);
    $('voiceFill').style.width = Math.round(S.voice / L.VOICE_MAX * 100) + '%';
    $('toneBtn').textContent = 'Soft tone: ' + (S.tone ? 'on' : 'off');
    $('soundLimit').textContent = L.SOUND_LIMIT_TEXT;
    var pw = $('previewWord');
    pw.style.fontSize = L.wordPx(S.size, window.innerHeight || 1080) + 'px';
    pw.style.opacity = String(S.vis);
    renderOverlay();
    modeAbout();
    if (screen === 'look') refocus(keep, 'closeLook');
  }
  function modeAbout() {
    var act = focused && focused.getAttribute('data-act') || '';
    var m = act.indexOf('mode:') === 0 ? act.slice(5) : S.mode;
    $('modeAbout').textContent = L.MODE_TEXT[m] ? L.MODE_TEXT[m].about : '';
  }
  function openLook() { renderLook(); show('look', 'closeLook'); renderLook(); }

  // ---------- Android TV only: the experimental overlay over other apps ----------
  var A = window.SSAndroid;
  var overlayMsg = '';
  function overlayBridge() { return !!(A && typeof A.overlayStatus === 'function'); }
  // 'running' | 'allowed' | 'ask' (the TV has a setting for it, not yet allowed) | 'unsupported' | 'web' (not Android)
  function overlayState() {
    if (!overlayBridge()) return 'web';
    try { return String(A.overlayStatus()); } catch (e) { return 'unsupported'; }
  }
  var OVERLAY_TEXT = {
    running: 'On: the words are showing over other apps. Press Stop (or the red button here) to end them.',
    allowed: 'Off. This TV allows it. The same small, faint words then show over other apps until the timer ends or you press Stop.',
    ask: 'Off. This TV first needs "Display over other apps" allowed for Sangat Saathi TV. Show over other apps opens that setting.',
    unsupported: 'This TV does not let apps show anything over other apps, so this cannot work here. Nothing was changed.'
  };
  function renderOverlay() {
    var st = overlayState();
    $('overlayNote').textContent = st === 'web' ? L.OVERLAY_WEB_TEXT : '';
    $('overlayBox').hidden = st === 'web';
    if (st === 'web') return;
    $('overlayStatus').textContent = overlayMsg || OVERLAY_TEXT[st] || OVERLAY_TEXT.unsupported;
    $('overlayStartBtn').hidden = st === 'running' || st === 'unsupported';
    $('overlayStopBtn').hidden = st !== 'running';
  }
  function overlayStart() {
    var st = overlayState(), c = currentChoice();
    overlayMsg = '';
    if (st === 'unsupported') { overlayMsg = OVERLAY_TEXT.unsupported; }
    else if (st === 'ask') {
      var opened = false; try { opened = A.overlayAsk() === true; } catch (e) { opened = false; }
      overlayMsg = opened ? 'Allow "Display over other apps" for Sangat Saathi TV, then come back and press Show over other apps again.'
        : 'This TV has no screen to allow "Display over other apps", so this cannot work here. Nothing was changed.';
    } else if (st === 'allowed') {
      if (!c || !c.lines.length) overlayMsg = 'This list has no lines.';
      else {
        var ok = false; try { ok = A.overlayStart(JSON.stringify(L.overlayPayload(c.lines, S))) === true; } catch (e) { ok = false; }
        overlayMsg = ok ? 'On. Press Home and open another app: the words show over it. To stop, open Sangat Saathi TV again and press Stop.'
          : 'The TV refused to show the words over other apps. Nothing was changed.';
      }
    }
    renderLook();
    var f = find('overlayStop') || find('overlayStart'); if (f) setFocus(f);
  }
  function overlayStop() {
    try { if (overlayBridge()) A.overlayStop(); } catch (e) { /* ignore */ }
    overlayMsg = 'Stopped. Nothing is shown over other apps now.';
    if (screen === 'look') { renderLook(); setFocus(find('overlayStart') || find('closeLook')); }
    else if (screen === 'home') { renderHome(); setFocus(find('start')); toast(overlayMsg); }
  }

  // ---------- My affirmations: lists made on this TV ----------
  var editId = '';
  var mineFocus = '';
  function renderMine() {
    var keep = focused && focused.getAttribute('data-act');
    var html = '';
    each(S.ownLists, function (l) { html += button('open:' + l.id, esc(l.name) + ' <span class="small">(' + l.lines.length + ')</span>', false); });
    $('mineBox').innerHTML = html || '<p class="small">No lists yet. Press New list to make one.</p>';
    $('mineCode').textContent = L.spacedCode(S.code);
    var c = currentChoice();
    $('copyBtn').hidden = !c || c.group === 'mine';
    if (c && c.group !== 'mine') $('copyBtn').textContent = 'Copy "' + c.name + '" here to edit it';
    if (screen === 'mine') refocus(keep, mineFocus || 'newList');
  }
  function openMine(focusAct, status) { mineFocus = focusAct || ''; $('mineStatus').textContent = status || ''; show('mine'); renderMine(); refocus(focusAct, 'newList'); }
  function editList() { var i = ownIndex(editId); return i >= 0 ? S.ownLists[i] : null; }
  function putList(l) { var i = ownIndex(l.id); if (i >= 0) { S.ownLists[i] = l; save(); } }
  function renderEdit() {
    var keep = focused && focused.getAttribute('data-act');
    var l = editList();
    if (!l) return openMine();
    $('editTitle').textContent = l.name;
    var html = '';
    each(l.lines, function (t, i) {
      html += '<div class="lineRow">' + button('line:' + i, '<span class="lineNo">' + (i + 1) + '.</span>' + esc(t) + (L.looksLikeGurbani(t) ? ' <span class="small">(' + L.NOT_SHOWN_TEXT + ')</span>' : ''), false, 'text') +
        button('up:' + i, 'Up', false, 'num') + button('down:' + i, 'Down', false, 'num') +
        button('del:' + i, confirmAct === 'del:' + i ? 'Press OK again' : 'Delete', false, 'num') + '</div>';
    });
    $('lineBox').innerHTML = html || '<p class="small">No affirmations yet. Press Add an affirmation.</p>';
    $('deleteListBtn').textContent = confirmAct === 'deleteList' ? 'Press OK again to delete the list' : 'Delete this list';
    if (screen === 'edit') refocus(keep, 'addLine');
  }
  function openEdit(id, focusAct, status) { editId = id; $('editStatus').textContent = status || ''; show('edit'); renderEdit(); refocus(focusAct, 'addLine'); }

  // ---------- typing on the TV ----------
  // typing: what the text is for ({ kind: 'newList' | 'rename' | 'addLine' | 'editLine', index }), the text so far,
  // and the keyboard's language and page.
  var typing = null;
  var kbLang = KB.langs[0], kbPage = 'base';
  var TYPE_TITLE = { newList: 'Name your new list', rename: 'Rename the list', addLine: 'Type a new affirmation', editLine: 'Edit the affirmation' };
  function openType(kind, text, index) {
    typing = { kind: kind, text: text || '', index: typeof index === 'number' ? index : -1 };
    kbPage = 'base';
    $('typeTitle').textContent = TYPE_TITLE[kind];
    $('typeStatus').textContent = '';
    show('type');
    renderType();
    var first = find('k:0.0'); if (first) setFocus(first);
  }
  function typeMax() { return typing && (typing.kind === 'newList' || typing.kind === 'rename') ? L.MAX_NAME : L.MAX_LINE; }
  function isMark(k) { return /^[ऀ-ःऺ-ॏ॑-ॗॢॣਁ-ਃ਼-੍ੑੰੱੵ]/.test(k); }
  function kbRows() { var l = KB.layouts[kbLang] || KB.layouts.en; return l[kbPage] || l.base; }
  function renderType() {
    var keep = focused && focused.getAttribute('data-act');
    $('typeText').textContent = typing.text;
    $('typeCount').textContent = typing.text.length + ' of ' + typeMax() + ' letters';
    $('typeLang').textContent = 'Typing in ' + (KB.name[kbLang] || kbLang);
    var html = '';
    each(kbRows(), function (row, r) {
      html += '<div class="kbrow">';
      each(row, function (k, c) { html += button('k:' + r + '.' + c, esc(isMark(k) ? '\u25CC' + k : k), false, 'k'); });
      html += '</div>';
    });
    $('kbRows').innerHTML = html;
    $('kbShift').className = 'f btn' + (kbPage === 'shift' ? ' sel' : '');
    $('kbSymbols').textContent = kbPage === 'symbols' ? 'Letters' : '123';
    var next = KB.langs[(KB.langs.indexOf(kbLang) + 1) % KB.langs.length];
    $('kbLang').textContent = (KB.label[kbLang] || kbLang) + ' \u2192 ' + (KB.label[next] || next);
    if (screen === 'type') refocus(keep, 'k:0.0');
  }
  function typeText(k) {
    var t = L.typeKey(typing.text, k, typeMax());
    if (t === typing.text) $('typeStatus').textContent = 'That is as long as it can be (' + typeMax() + ' letters).';
    else $('typeStatus').textContent = '';
    typing.text = t;
  }
  function typeKeyAt(arg) {
    var rc = arg.split('.'), row = kbRows()[Number(rc[0])], k = row && row[Number(rc[1])];
    if (!k) return;
    typeText(k);
    if (kbPage === 'shift') kbPage = 'base'; // Shift is for one letter, as on a phone
    renderType();
  }
  function typeSave() {
    var t = typing, l = editList(), res;
    if (t.kind === 'newList') {
      if (S.ownLists.length >= L.MAX_OWN_LISTS) { $('typeStatus').textContent = L.WHY_TEXT.lists; return; }
      res = L.renameList({ id: '', name: '', lines: [] }, t.text);
      if (!res.ok) { $('typeStatus').textContent = res.why === 'long' ? 'A name can be at most ' + L.MAX_NAME + ' letters.' : 'Type a name first.'; return; }
      var nl = { id: L.newListId(S.ownLists, random), name: res.list.name, lines: [] };
      S.ownLists.push(nl); save();
      typing = null;
      return openEdit(nl.id, 'addLine', 'List made. Now add its affirmations.');
    }
    if (!l) { typing = null; return openMine(); }
    if (t.kind === 'rename') {
      res = L.renameList(l, t.text);
      if (!res.ok) { $('typeStatus').textContent = res.why === 'long' ? 'A name can be at most ' + L.MAX_NAME + ' letters.' : 'Type a name first.'; return; }
      putList(res.list); typing = null;
      return openEdit(l.id, 'rename', 'Renamed.');
    }
    res = t.kind === 'addLine' ? L.addLine(l, t.text) : L.editLine(l, t.index, t.text);
    if (!res.ok) { $('typeStatus').textContent = L.WHY_TEXT[res.why] || L.WHY_TEXT.empty; return; }
    putList(res.list);
    var back = t.kind === 'addLine' ? 'addLine' : 'line:' + t.index;
    typing = null;
    openEdit(l.id, back, t.kind === 'addLine' ? 'Added. ' + res.list.lines.length + ' affirmations in this list.' : 'Saved.');
  }
  function typeCancel() {
    var t = typing; typing = null;
    if (!t || t.kind === 'newList') return openMine('newList');
    openEdit(editId, t.kind === 'editLine' ? 'line:' + t.index : t.kind === 'rename' ? 'rename' : 'addLine');
  }

  // ---------- lists from the server ----------
  function request(method, url, cb) {
    var x;
    try { x = new XMLHttpRequest(); x.open(method, url, true); } catch (e) { return cb('offline', null); }
    x.timeout = 8000;
    var done = false;
    function fin(err, j) { if (!done) { done = true; cb(err, j); } }
    x.onload = function () {
      var j = null; try { j = JSON.parse(x.responseText); } catch (e) { j = null; }
      if (x.status >= 200 && x.status < 300) fin(null, j); else fin((j && j.error) || 'The server answered ' + x.status, j);
    };
    x.onerror = function () { fin('offline', null); };
    x.ontimeout = function () { fin('offline', null); };
    try { x.send(); } catch (e) { fin('offline', null); }
  }
  function clock(ms) { var d = new Date(ms); var m = d.getMinutes(); return d.getHours() + ':' + (m < 10 ? '0' : '') + m; }
  function setStatus(text) { $('status').textContent = text; }
  var refreshing = false;
  function refresh(manual) {
    var api = apiUrl();
    if (!api) { setStatus('Built-in lists. No server is set (see Settings).'); if (manual) toast('No server is set, so the built-in lists are used.'); return; }
    if (refreshing) return;
    refreshing = true;
    setStatus('Checking for new lists...');
    var left = 2, errors = [];
    function both() {
      if (--left) return;
      refreshing = false;
      freshLines();
      if (errors.length < 2) { S.listsAt = Date.now(); }
      save();
      if (screen === 'home') renderHome();
      if (!errors.length) setStatus('Lists updated at ' + clock(S.listsAt) + '.');
      else if (errors.length === 2 && errors[0] === 'offline') setStatus('Offline. Using the lists saved on this TV' + (S.listsAt ? ' (from ' + clock(S.listsAt) + ').' : '.'));
      else setStatus('Some lists could not be checked: ' + errors[0] + '. Using the lists saved on this TV.');
      if (manual) toast(errors.length ? 'Could not reach the server. Saved lists are still here.' : 'Lists are up to date.');
    }
    request('GET', api + '/api/tv_lists', function (err, j) {
      if (err) errors.push(err); else S.serverLists = L.cleanLists(j);
      both();
    });
    request('GET', api + '/api/tv/' + S.code + '/lists', function (err, j) {
      if (err) errors.push(err); else S.phoneLists = L.cleanLists(j && j.lists);
      both();
    });
  }

  // A long session picks up an edited list (the same list, new lines) without stopping.
  function freshLines() {
    if (!sess) return;
    var c = L.findChoice(choices(), sess.key);
    if (c && c.key === sess.key && c.lines.length) sess.lines = c.lines.slice();
  }

  // ---------- settings ----------
  var confirmAct = '';
  function renderSettings() {
    var api = apiUrl();
    $('apiShown').textContent = api || 'none (built-in lists only)';
    $('apiHelp').textContent = GATE ? '' : 'To change the server without typing on the TV, open this app once with ?api=https://your-server at the end of its address, or edit js/config.js before packaging (see docs/TV.md).';
    $('codeShown').textContent = L.spacedCode(S.code);
    $('apiResetBtn').hidden = !S.apiUrl;
    $('deleteBtn').textContent = confirmAct === 'deleteMine' ? 'Press OK again to delete' : "Delete this TV's lists from the server";
    $('newCodeBtn').textContent = confirmAct === 'newCode' ? 'Press OK again for a new code' : 'Get a new TV code';
    $('setLimits').textContent = L.SOUND_LIMIT_TEXT + ' ' + (overlayState() === 'web' ? L.OVERLAY_WEB_TEXT : 'Showing the words over other apps is an experiment on Android TV only: see Size, visibility, speed and sound.');
    renderAllDay();
  }
  // Running all day: the sleep timer, the night dim and (Android TV only) starting when the TV turns on.
  function renderAllDay() {
    var keep = focused && focused.getAttribute('data-act');
    var html = '';
    each(L.SLEEP_HOURS, function (h) { html += button('sleep:' + h, L.sleepText(h), S.sleepHours === h, 'num'); });
    $('sleepBox').innerHTML = html;
    $('nightBtn').textContent = 'Gentle dim at night: ' + (S.nightDim ? 'on' : 'off');
    $('nightAbout').textContent = 'From 22:00 to 06:00 the words are half as visible, easing down from 21:00 and back up by 07:00 (this TV\'s clock).';
    var a = autoStart();
    $('autoBtn').hidden = !a;
    if (a) {
      $('autoBtn').textContent = 'Start when the TV turns on: ' + (a.on ? 'on' : 'off');
      var lines = L.autoStartLines(a), out = '';
      each(lines, function (t) { out += '<p class="small">' + esc(t) + '</p>'; });
      $('autoAbout').innerHTML = out;
    } else $('autoAbout').innerHTML = '<p class="small">' + esc(L.WEB_AUTO_START_TEXT) + '</p>';
    if (screen === 'settings' && keep) refocus(keep, 'closeSettings');
  }
  // Android TV only: what the app knows about starting with the TV, or null on a web TV.
  function autoStart() {
    if (!(A && typeof A.autoStart === 'function')) return null;
    var v = null; try { v = JSON.parse(String(A.autoStart())); } catch (e) { v = null; }
    return L.cleanAutoStart(v);
  }
  function openSettings() { confirmAct = ''; $('setStatus').textContent = ''; renderSettings(); show('settings', 'closeSettings'); }
  function deleteMine(then) {
    var api = apiUrl();
    S.phoneLists = []; save();
    if (!api) { $('setStatus').textContent = 'Removed from this TV. No server is set.'; if (then) then(); return; }
    request('DELETE', api + '/api/tv/' + S.code, function (err) {
      $('setStatus').textContent = err ? 'Removed from this TV, but the server could not be reached (' + err + '). Copies on the server are deleted after 30 days.' : 'Deleted from the server and from this TV.';
      if (then) then();
    });
  }

  // ---------- a session ----------
  var sess = null;
  var bed = null;
  var wakeLock = null;
  var tickTimer = null;
  var dimTimer = null;

  // resume: carry on the continuous session saved in S.running (after a reload, a crash or the TV turning on).
  function startSession(resume) {
    var c = currentChoice();
    if (!c || !c.lines.length) { toast('This list has no lines.'); return; }
    if (overlayState() === 'running') { try { A.overlayStop(); } catch (e) { /* ignore */ } }
    var cont = S.continuous || !!resume;
    sess = {
      key: c.key, lines: c.lines.slice(), name: c.name, mode: S.mode, mix: L.mixFor(S.mode, S.voice, S.tone),
      interval: L.safeInterval(L.SPEEDS[S.speed]), minutes: cont ? Infinity : S.minutes, peak: S.vis, size: S.size, seed: 1 + Math.floor(random() * 100000),
      played: 0, since: now(), paused: false, lastFlash: -1, shown: false, limiter: L.flashLimiter(), speech: false, lastLeft: '',
      continuous: cont, sleepUntil: 0, autoPaused: false, pausedMoved: 0, pausedFlash: 0, lastMinute: -1, peakNow: S.vis
    };
    if (cont) {
      sess.sleepUntil = resume && S.running ? S.running.sleepUntil : L.sleepUntil(S.sleepHours, Date.now());
      S.running = { listKey: c.key, sleepUntil: sess.sleepUntil }; save();
    }
    window.__tv.flashes = [];
    window.__tv.resumed = !!resume;
    $('word').textContent = ''; $('word').style.opacity = '0'; $('word').style.transition = '';
    $('paused').hidden = true;
    $('pauseBtn').textContent = 'Pause';
    $('barList').textContent = c.name;
    $('barMode').textContent = L.MODE_TEXT[sess.mode].label;
    $('soundNote').textContent = '';
    show('session', 'pause');
    wake(true);
    undim();
    startSound(sess);
    tick();
  }
  function played() { return sess.paused ? sess.played : sess.played + (now() - sess.since); }
  function minuteOfDay() { var d = new Date(); return d.getHours() * 60 + d.getMinutes(); }
  function placeAtFlash(el, flash) {
    var p = L.placeAt(flash, sess.seed), box = L.wordBox(p.x);
    // A box inside the title-safe edge, near the place, with the text centred in it (works on old TV browsers too).
    el.style.left = box.left + 'vw'; el.style.width = box.width + 'vw'; el.style.top = p.y + '%';
    return p;
  }
  function placeWord(w, text, flash) {
    w.textContent = text;
    w.style.fontSize = L.wordPx(sess.size, window.innerHeight || 1080) + 'px';
    return placeAtFlash(w, flash);
  }
  function leftText(p) {
    if (!sess.continuous) return L.remaining(p.left) + ' left';
    return sess.sleepUntil ? 'Runs continuously, sleep timer ends at ' + clock(sess.sleepUntil) : 'Runs continuously';
  }
  var lastTick = 0;
  function tick() {
    clearTimeout(tickTimer);
    if (!sess) return;
    lastTick = now();
    if (sess.continuous && sess.sleepUntil && Date.now() >= sess.sleepUntil) return sleepNow();
    // The night dim is worked out once a minute (it changes slowly), never every frame.
    var mod = minuteOfDay();
    if (mod !== sess.lastMinute) { sess.lastMinute = mod; sess.peakNow = L.peakNow(sess.peak, mod, S.nightDim); }
    var p = L.positionAt(sess.lines.length, sess.interval, played(), sess.minutes, sess.peakNow);
    if (p.done) return finishSession();
    // While paused, the word "Paused" moves to a new place now and then, so nothing stays still on the screen.
    if (sess.paused && lastTick - sess.pausedMoved > 20000) { sess.pausedMoved = lastTick; placeAtFlash($('paused'), ++sess.pausedFlash); }
    if (!sess.paused && p.flash !== sess.lastFlash) {
      sess.lastFlash = p.flash;
      // The second guard: a word is only shown if fewer than 3 started in the last second.
      sess.shown = sess.limiter.allow(Date.now());
      if (sess.shown) {
        var text = sess.lines[p.index];
        var w = $('word');
        w.style.opacity = '0';
        var at = placeWord(w, text, p.flash);
        var up = Date.now();
        sess.limiter.putUp(up);
        window.__tv.flashes.push({ t: up, text: text, x: at.x, y: at.y, cell: at.cell });
        if (window.__tv.flashes.length > 500) window.__tv.flashes.shift();
        speak(text);
      }
    }
    if (!sess.paused) $('word').style.opacity = sess.shown ? p.opacity.toFixed(3) : '0';
    var left = leftText(p);
    if (left !== sess.lastLeft) { $('left').textContent = left; sess.lastLeft = left; }
    tickTimer = setTimeout(tick, 33);
  }
  // auto: paused by the page itself (the TV went to another app), so a continuous session carries on when it is back.
  function setPaused(paused, auto) {
    if (!sess || sess.paused === paused) return;
    sess.autoPaused = paused && !!auto;
    var w = $('word');
    if (paused) {
      sess.pausedMoved = now(); placeAtFlash($('paused'), ++sess.pausedFlash);
      sess.played = played(); sess.paused = true;
      w.style.transition = 'opacity 0.5s ease'; w.style.opacity = '0';
      $('paused').hidden = false; $('pauseBtn').textContent = 'Resume';
      stopSpeech(); bedLevel(0);
    } else {
      sess.since = now(); sess.paused = false;
      // The word that was showing stays hidden; the next one fades in as usual (never a sudden word).
      sess.lastFlash = L.positionAt(sess.lines.length, sess.interval, sess.played, sess.minutes, sess.peakNow).flash; sess.shown = false;
      w.style.transition = '';
      $('paused').hidden = true; $('pauseBtn').textContent = 'Pause';
      bedLevel(sess.mix.bed);
    }
    window.__tv.paused = sess.paused;
  }
  function endSession() {
    clearTimeout(tickTimer);
    stopSpeech(); stopBed(); wake(false);
    window.__tv.paused = false;
    clearTimeout(dimTimer); clearTimeout(hideTimer);
    var s = sess; sess = null;
    // A stopped continuous session does not come back after a reload or the next power-on.
    if (s && s.continuous && S.running) { S.running = null; save(); }
    return s;
  }
  function stopSession() { endSession(); goHome('start'); }
  // The sleep timer ended: the words stop, the screen is let go (the TV's own screen saver or sleep can take over),
  // and only a small, faint note is left on black, moving every minute.
  var sleptTimer = null, sleptFlash = 0;
  function sleepNow() {
    endSession();
    S.running = null; save();
    show('slept', 'home');
    moveSlept();
  }
  function moveSlept() {
    clearTimeout(sleptTimer);
    if (screen !== 'slept') return;
    var p = L.placeAt(++sleptFlash, 7), box = L.wordBox(p.x), el = $('sleptNote');
    el.style.left = box.left + 'vw'; el.style.width = box.width + 'vw'; el.style.top = p.y + '%';
    sleptTimer = setTimeout(moveSlept, 60000);
  }
  function finishSession() {
    var s = endSession();
    $('doneText').textContent = s ? s.minutes + ' minutes with "' + s.name + '". Press OK to go back.' : 'Press OK to go back.';
    show('done', 'home');
  }

  // ---------- sound: only with Quiet voice. Web Speech (if the TV has it) and, if turned on, a soft tone ----------
  function startSound(s) {
    if (!s.mix.sound) { window.__tv.sound = { silent: true }; return; } // Silent stays silent: nothing is started
    var audioOk = s.mix.bed > 0 ? startBed(s.mix.bed) : false;
    speechReady(function (ok) {
      if (sess !== s) return;
      s.speech = ok;
      $('soundNote').textContent = L.soundNote(s.mode, ok, audioOk, s.mix.bed > 0);
      window.__tv.sound = { speech: ok, audio: audioOk, voice: s.mix.voice, bed: s.mix.bed };
    });
  }
  function speechReady(cb) {
    var ss = window.speechSynthesis;
    if (!ss || typeof window.SpeechSynthesisUtterance === 'undefined') return cb(false);
    var n = 0; try { n = (ss.getVoices() || []).length; } catch (e) { n = 0; }
    if (n) return cb(true);
    var done = false;
    function fin() { if (done) return; done = true; var k = 0; try { k = (ss.getVoices() || []).length; } catch (e) { k = 0; } cb(k > 0); }
    try { ss.addEventListener('voiceschanged', fin); } catch (e) { /* not supported */ }
    setTimeout(fin, 1500);
  }
  function langOf(text) { return /[਀-੿]/.test(text) ? 'pa-IN' : /[ऀ-ॿ]/.test(text) ? 'hi-IN' : 'en'; }
  function speak(text) {
    if (!sess || !sess.speech || !sess.mix.sound) return;
    var ss = window.speechSynthesis;
    try {
      if (ss.speaking || ss.pending) return; // never cut a line off; the next word is read when the voice is free
      var u = new window.SpeechSynthesisUtterance(text);
      u.volume = sess.mix.voice; u.rate = 0.9; u.pitch = 1; u.lang = langOf(text);
      ss.speak(u);
    } catch (e) { sess.speech = false; }
  }
  function stopSpeech() { try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) { /* ignore */ } }

  function startBed(level) {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC || !(level > 0)) return false;
    try {
      var ctx = new AC();
      var rate = ctx.sampleRate, len = rate * 6, overlap = Math.floor(rate / 2);
      var raw = new Float32Array(len + overlap), last = 0, peak = 0, i;
      // Brown noise: a slow random walk, which is a soft rumble. Low-passed below, so nothing high-pitched is made.
      for (i = 0; i < raw.length; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; raw[i] = last; peak = Math.max(peak, Math.abs(last)); }
      var buf = ctx.createBuffer(1, len, rate), d = buf.getChannelData(0), k = peak > 0 ? 0.9 / peak : 1;
      for (i = 0; i < len; i++) d[i] = raw[i] * k;
      for (i = 0; i < overlap; i++) { var a = i / overlap; d[i] = d[i] * a + raw[len + i] * k * (1 - a); } // seamless loop
      var src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
      var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = L.BED_LOWPASS_HZ;
      var g = ctx.createGain(); g.gain.value = 0;
      src.connect(lp); lp.connect(g); g.connect(ctx.destination);
      if (src.start) src.start(0); else src.noteOn(0);
      if (ctx.resume) { try { ctx.resume(); } catch (e) { /* ignore */ } }
      bed = { ctx: ctx, gain: g, src: src };
      bedLevel(level);
      return true;
    } catch (e) { bed = null; return false; }
  }
  function bedLevel(level) {
    if (!bed) return;
    try {
      var t = bed.ctx.currentTime, g = bed.gain.gain;
      g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(Math.min(level, L.TONE_MAX), t + (level > 0 ? 2 : 0.5));
    } catch (e) { /* ignore */ }
  }
  function stopBed() {
    if (!bed) return;
    var b = bed; bed = null;
    try { var t = b.ctx.currentTime; b.gain.gain.cancelScheduledValues(t); b.gain.gain.setValueAtTime(b.gain.gain.value, t); b.gain.gain.linearRampToValueAtTime(0, t + 0.4); } catch (e) { /* ignore */ }
    setTimeout(function () { try { b.src.stop(0); } catch (e) { /* ignore */ } try { if (b.ctx.close) b.ctx.close(); } catch (e) { /* ignore */ } }, 500);
  }

  // ---------- keep the screen awake during a session ----------
  // Samsung: tizen.power. Browsers and Android TV (web/android.js): the Screen Wake Lock. A browser lets the lock go
  // when the page is hidden, so it is asked for again when the page is seen again, and also if it is let go any other
  // way while a session plays. Only one lock is ever held. LG webOS has no web call for this (see docs/TV.md).
  var wakeAsking = false;
  function wake(on) {
    try { if (window.tizen && window.tizen.power) { if (on) window.tizen.power.request('SCREEN', 'SCREEN_NORMAL'); else window.tizen.power.release('SCREEN'); } } catch (e) { /* not Tizen */ }
    try {
      if (on && navigator.wakeLock && navigator.wakeLock.request) {
        if (wakeAsking || (wakeLock && !wakeLock.released)) return;
        wakeAsking = true;
        window.__tv.wakeAsks++;
        navigator.wakeLock.request('screen').then(function (l) {
          wakeAsking = false;
          if (!sess) { l.release(); return; }
          wakeLock = l;
          window.__tv.wakeLocks++;
          if (l.addEventListener) l.addEventListener('release', function () {
            if (wakeLock === l) wakeLock = null;
            setTimeout(function () { if (sess && !document.hidden) wake(true); }, 1000);
          });
        }, function () { wakeAsking = false; /* refused: the session plays anyway */ });
      } else if (!on && wakeLock) { var l = wakeLock; wakeLock = null; l.release(); }
    } catch (e) { wakeAsking = false; /* no wake lock */ }
  }
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) {
      // Back from another app (Android: the overlay may have ended by itself): show what is true now.
      if (screen === 'home') renderHome();
      else if (screen === 'look') { overlayMsg = ''; renderLook(); }
    }
    if (!sess) return;
    if (document.hidden) setPaused(true, true); // the TV went to another app: pause, never play on unseen
    else {
      wake(true);
      // A continuous session carries on by itself when the TV comes back to it; a paused-by-hand one stays paused.
      if (sess.continuous && sess.autoPaused) setPaused(false);
    }
  });

  // The bar fades after 4 seconds and is gone after 10 (screen care: nothing stays lit in one place). Any key brings it back.
  var hideTimer = null;
  function undim() {
    $('bar').className = '';
    clearTimeout(dimTimer); clearTimeout(hideTimer);
    dimTimer = setTimeout(function () { if (sess) $('bar').className = 'dim'; }, 4000);
    hideTimer = setTimeout(function () { if (sess) $('bar').className = 'gone'; }, 10000);
  }

  // A watchdog, once every 10 seconds: if the words' timer was lost (a TV browser can drop timers after a sleep or a
  // hiccup), it starts again; a continuous session checks for new lists every few hours, and again when the network
  // comes back. One timer for the life of the page, so nothing grows.
  var lastRefreshTry = 0;
  function watchdog() {
    if (sess && !document.hidden && now() - lastTick > 3000) { window.__tv.restarts++; tick(); }
    if (sess && sess.continuous && !refreshing && apiUrl() && Date.now() - S.listsAt > L.REFRESH_EVERY_MS && Date.now() - lastRefreshTry > 600000) {
      lastRefreshTry = Date.now(); refresh(false);
    }
  }
  setInterval(watchdog, 10000);
  window.addEventListener('online', function () { if (sess && sess.continuous) { lastRefreshTry = Date.now(); refresh(false); } });

  // ---------- leaving the app ----------
  function exitApp() {
    window.__tv.exitRequested = true;
    try { if (window.tizen && window.tizen.application) { window.tizen.application.getCurrentApplication().exit(); return; } } catch (e) { /* not Tizen */ }
    try { if (window.webOS && window.webOS.platformBack) { window.webOS.platformBack(); return; } } catch (e) { /* no webOS lib */ }
    try { if (window.PalmSystem && window.PalmSystem.platformBack) { window.PalmSystem.platformBack(); return; } } catch (e) { /* not webOS */ }
    try { window.close(); } catch (e) { /* a browser tab may refuse */ }
    toast('To leave, press Home or Exit on your remote.');
  }

  // ---------- what each button does ----------
  function act(a) {
    if (!a) return;
    var arg = a.indexOf(':') > 0 ? a.slice(a.indexOf(':') + 1) : '';
    var name = arg ? a.slice(0, a.indexOf(':')) : a;
    var confirming = name === 'deleteMine' || name === 'newCode' || name === 'deleteList' || name === 'del';
    if (!confirming) confirmAct = '';
    var l = editList(), i = Number(arg);
    switch (name) {
      case 'warnOk': ackSoon(); break; // the form submit does the rest (see the notice, above)
      case 'start': startSession(); break;
      case 'refresh': refresh(true); break;
      case 'settings': openSettings(); break;
      case 'list': S.listKey = arg; save(); renderHome(); break;
      case 'timer': S.minutes = Number(arg); S.continuous = false; save(); renderHome(); break;
      case 'continuous': S.continuous = true; save(); renderHome(); break;
      // Running all day (Settings)
      case 'sleep': S.sleepHours = L.SLEEP_HOURS.indexOf(i) >= 0 ? i : 0; save(); renderAllDay(); break;
      case 'nightDim': S.nightDim = !S.nightDim; save(); renderAllDay(); break;
      case 'autoStart': {
        var as = autoStart();
        if (as) { try { A.setAutoStart(!as.on); } catch (e) { /* ignore */ } }
        renderAllDay(); break;
      }
      // Size, visibility, speed and sound
      case 'look': overlayMsg = ''; openLook(); break;
      case 'size': S.size = L.stepIn(L.SIZES, S.size, i); save(); renderLook(); break;
      case 'vis': S.vis = L.stepIn(L.VISIBILITY, S.vis, i); save(); renderLook(); break;
      case 'speed': S.speed = arg; save(); renderLook(); break;
      case 'mode': S.mode = arg === 'voice' ? 'voice' : 'silent'; save(); renderLook(); break;
      case 'voice': S.voice = L.stepIn(L.VOICE_LEVELS, S.voice, i); save(); renderLook(); break;
      case 'tone': S.tone = !S.tone; save(); renderLook(); break;
      case 'overlayStart': overlayStart(); break;
      case 'overlayStop': overlayStop(); break;
      case 'closeLook': goHome('look'); break;
      // My affirmations
      case 'mine': openMine(); break;
      case 'closeMine': goHome('mine'); break;
      case 'newList':
        if (S.ownLists.length >= L.MAX_OWN_LISTS) { $('mineStatus').textContent = L.WHY_TEXT.lists; break; }
        openType('newList', ''); break;
      case 'copyList': {
        var c = currentChoice();
        if (!c || c.group === 'mine') break;
        if (S.ownLists.length >= L.MAX_OWN_LISTS) { $('mineStatus').textContent = L.WHY_TEXT.lists; break; }
        var copy = { id: L.newListId(S.ownLists, random), name: c.name, lines: c.lines.slice(0, L.MAX_LINES) };
        S.ownLists.push(copy); save();
        openEdit(copy.id, 'addLine', 'Copied "' + c.name + '". This copy is yours to change; the original stays as it was.');
        break;
      }
      case 'open': openEdit(arg); break;
      case 'closeEdit': openMine('open:' + editId); break;
      case 'addLine': if (l) { if (l.lines.length >= L.MAX_LINES) $('editStatus').textContent = L.WHY_TEXT.full; else openType('addLine', ''); } break;
      case 'line': if (l && l.lines[i] !== undefined) openType('editLine', l.lines[i], i); break;
      case 'rename': if (l) openType('rename', l.name); break;
      case 'up': case 'down':
        if (!l) break;
        putList(L.moveLine(l, i, name === 'up' ? -1 : 1)); renderEdit();
        setFocus(find(name + ':' + Math.max(0, Math.min(l.lines.length - 1, i + (name === 'up' ? -1 : 1)))) || find(a));
        break;
      case 'del':
        if (!l) break;
        if (confirmAct !== a) { confirmAct = a; renderEdit(); setFocus(find(a)); break; }
        confirmAct = ''; putList(L.removeLine(l, i)); $('editStatus').textContent = 'Deleted.'; renderEdit();
        setFocus(find('del:' + Math.min(i, l.lines.length - 2)) || find('addLine'));
        break;
      case 'listUp': {
        var k = ownIndex(editId);
        if (k > 0) { S.ownLists = L.moveItem(S.ownLists, k, -1); save(); $('editStatus').textContent = 'Moved up: now number ' + k + ' of ' + S.ownLists.length + '.'; }
        else $('editStatus').textContent = 'This list is already first.';
        break;
      }
      case 'deleteList':
        if (confirmAct !== 'deleteList') { confirmAct = 'deleteList'; renderEdit(); break; }
        confirmAct = '';
        if (ownIndex(editId) >= 0) S.ownLists.splice(ownIndex(editId), 1);
        if (S.listKey === 'mine:' + editId) S.listKey = '';
        save(); openMine('newList', 'The list was deleted from this TV.');
        break;
      // Typing
      case 'k': typeKeyAt(arg); break;
      case 'kbShift': kbPage = kbPage === 'shift' ? 'base' : 'shift'; renderType(); break;
      case 'kbSymbols': kbPage = kbPage === 'symbols' ? 'base' : 'symbols'; renderType(); break;
      case 'kbLang': kbLang = KB.langs[(KB.langs.indexOf(kbLang) + 1) % KB.langs.length]; kbPage = 'base'; renderType(); break;
      case 'kbSpace': if (typing.text && !/ $/.test(typing.text)) typeText(' '); renderType(); break;
      case 'kbBack': typing.text = L.backspace(typing.text); $('typeStatus').textContent = ''; renderType(); break;
      case 'kbClear': typing.text = ''; renderType(); break;
      case 'kbSave': typeSave(); break;
      case 'kbCancel': typeCancel(); break;
      // Settings
      case 'apiReset': S.apiUrl = ''; S.serverLists = []; S.phoneLists = []; S.listsAt = 0; save(); renderSettings(); setFocus(find('closeSettings')); refresh(false); break;
      case 'deleteMine':
        if (confirmAct !== 'deleteMine') { confirmAct = 'deleteMine'; renderSettings(); break; }
        confirmAct = ''; renderSettings(); deleteMine(); break;
      case 'newCode':
        if (confirmAct !== 'newCode') { confirmAct = 'newCode'; renderSettings(); break; }
        confirmAct = '';
        deleteMine(function () { S.code = L.makeCode(random); save(); renderSettings(); $('setStatus').textContent += ' New TV code: ' + L.spacedCode(S.code) + '.'; });
        break;
      case 'showWarning': S.warned = false; save(); setAckCookie(false); acking = false; show('warn', 'warnOk'); break;
      case 'closeSettings': goHome('settings'); break;
      case 'pause': setPaused(!sess.paused); break;
      case 'stop': stopSession(); break;
      case 'home': clearTimeout(sleptTimer); goHome(); break;
    }
  }

  // ---------- the remote ----------
  // Pressing a button. TV browsers say "OK" in different ways: a keydown (Enter, keyCode 13, the webOS OK key, Space),
  // sometimes only a keyup or keypress, and with the LG Magic Remote's pointer on screen a click, pointerup or touchend.
  // Every one of them comes here; one physical press that arrives as several events presses the button once.
  var loadedAt = now();
  var lastKey = { el: null, t: -1e9 }, lastPoint = { el: null, t: -1e9, how: '' }, downOn = null;
  function press(el, how) {
    if (!onScreen(el)) return false;
    var t = now();
    if (how === 'key') lastKey = { el: el, t: t };
    else {
      // A click that follows a key press on the same button (some TVs send both) is the same press. So is the
      // browser's own click after a pointerup, touchend or keyup we already acted on: if that press changed the
      // screen, the late click would land on whatever is there now. Two separate clicks are always two presses.
      if ((lastKey.el === el && t - lastKey.t < 500) || (lastPoint.how !== 'click' && t - lastPoint.t < 600)) return false;
      lastPoint = { el: el, t: t, how: how };
    }
    if (el !== focused || document.activeElement !== el) setFocus(el);
    window.__tv.presses.push(how);
    if (window.__tv.presses.length > 50) window.__tv.presses.shift();
    act(el.getAttribute('data-act'));
    return true;
  }

  // OK as a key: keydown presses at once. If a TV sends no keydown for OK, its keypress or keyup presses instead
  // (only once per press, and never in the first second after the page opens, so the key that opened /tv in the
  // browser cannot skip the warning by itself).
  var enterDown = false;
  function enterFallback(e, phase) {
    if (L.keyAction(e.keyCode || e.which, e.key) !== 'enter') return;
    if (screen === 'type' && e.key === ' ') return; // a typed space, not OK
    // On the notice the browser's own keypress / keyup is what presses the submit button: never cancel it there.
    if (e.preventDefault && screen !== 'warn') e.preventDefault();
    var was = enterDown;
    if (phase === 'keypress') { enterDown = true; } else enterDown = false;
    if (was || now() - loadedAt < 1000) return;
    var el = target();
    if (screen === 'session') undim();
    if (el) press(el, phase);
  }
  document.addEventListener('keypress', function (e) { enterFallback(e, 'keypress'); }, true);
  document.addEventListener('keyup', function (e) { enterFallback(e, 'keyup'); }, true);

  // A USB or Bluetooth keyboard on the typing screen types straight into the text (Backspace deletes a letter).
  function typedKey(e) {
    if (screen !== 'type' || !typing || e.ctrlKey || e.altKey || e.metaKey) return false;
    var k = e.key;
    if (k === 'Backspace') { typing.text = L.backspace(typing.text); renderType(); return true; }
    var one = typeof k === 'string' && (k.length === 1 || (k.length === 2 && k.charCodeAt(0) >= 0xD800 && k.charCodeAt(0) <= 0xDBFF));
    if (one && (e.keyCode || e.which) !== 13 && !/^[\u0000-\u001F]$/.test(k)) {
      if (k === ' ' && (!typing.text || / $/.test(typing.text))) return true;
      typeText(k); renderType(); return true;
    }
    return false;
  }

  function onKey(e) {
    if (typedKey(e)) { if (e.preventDefault) e.preventDefault(); return; }
    var k = L.keyAction(e.keyCode || e.which, e.key);
    if (!k) return;
    // OK on the notice is left to the browser too (a native submit); ackSoon() covers a TV that does not do it.
    if (e.preventDefault && !(k === 'enter' && screen === 'warn')) e.preventDefault();
    if (k === 'enter') {
      enterDown = true;
      if (screen === 'session') undim();
      var el = target();
      if (el) press(el, 'key');
      return;
    }
    if (k === 'tab') { if (screen === 'session') undim(); return tabMove(!!e.shiftKey); }
    if (screen === 'session') {
      undim();
      // Stop is always one press away: Back, red or Stop.
      var sa = L.sessionAction(k);
      if (sa === 'stop') return stopSession();
      if (sa === 'toggle') return setPaused(!sess.paused);
      if (sa === 'pause') return setPaused(true);
      if (sa === 'play') return setPaused(false);
      if (sa === 'move') return move(k);
      return;
    }
    if (k === 'back') {
      var br = L.backRoute(screen);
      if (br.kind === 'exit') return exitApp();
      if (br.kind === 'type') return typeCancel();
      if (br.kind === 'edit') { confirmAct = ''; return openMine('open:' + editId); }
      return goHome(br.focus);
    }
    if (k === 'up' || k === 'down' || k === 'left' || k === 'right') return move(k);
    // The red button stops the words over other apps (Android TV), from the home screen and the look screen.
    if (k === 'red' && (screen === 'home' || screen === 'look') && overlayState() === 'running') return overlayStop();
    if (screen !== 'home') return;
    if (k === 'green' || k === 'play' || k === 'playpause') return startSession();
    if (k === 'yellow') return refresh(true);
    if (k === 'blue') return openSettings();
  }
  document.addEventListener('keydown', onKey, true);

  // The pointer (LG Magic Remote), a mouse or a touch screen: pointing at a button focuses it, and OK / a click /
  // a tap presses it. mousedown is cancelled so a press on the background never takes the focus off the buttons.
  function pointDown(e) { downOn = buttonOf(e.target); if (screen === 'session') undim(); }
  function pointUp(how) {
    return function (e) {
      var el = buttonOf(e.target);
      // pointerup and touchend count only for a press that started on this page, on the same button.
      if (how !== 'click' && (!el || el !== downOn)) return;
      if (how !== 'click') downOn = null;
      if (el && press(el, how) && how === 'touchend' && e.preventDefault && e.cancelable) e.preventDefault();
    };
  }
  document.addEventListener('mousedown', function (e) { pointDown(e); if (e.preventDefault) e.preventDefault(); }, true);
  document.addEventListener('pointerdown', pointDown, true);
  document.addEventListener('touchstart', pointDown, true);
  document.addEventListener('pointerup', pointUp('pointerup'), true);
  document.addEventListener('touchend', pointUp('touchend'), true);
  document.addEventListener('click', pointUp('click'), true);
  document.addEventListener('mouseover', function (e) { var el = buttonOf(e.target); if (onScreen(el) && el !== focused) setFocus(el); }, true);
  // Keep the focus on the screen's buttons: if it drifts to the page itself (or the browser comes back), put it back.
  document.addEventListener('focusin', function (e) { var el = buttonOf(e.target); if (onScreen(el) && el !== focused) setFocus(el); }, true);
  document.addEventListener('focusout', function () { setTimeout(keepFocus, 0); }, true);
  window.addEventListener('focus', function () { setTimeout(keepFocus, 0); });

  // Samsung TVs only send the colour and media keys to apps that ask for them.
  try {
    if (window.tizen && window.tizen.tvinputdevice) {
      each(['ColorF0Red', 'ColorF1Green', 'ColorF2Yellow', 'ColorF3Blue', 'MediaPlay', 'MediaPause', 'MediaStop', 'MediaPlayPause'], function (n) {
        try { window.tizen.tvinputdevice.registerKey(n); } catch (e) { /* key not on this model */ }
      });
    }
  } catch (e) { /* not Tizen */ }

  // A small window for the tests (what is on screen, the flash times); it changes nothing.
  window.__tv = { screen: '', flashes: [], presses: [], paused: false, sound: null, exitRequested: false, code: S.code, wakeLocks: 0, wakeAsks: 0, restarts: 0, resumed: false,
    settings: function () { return JSON.parse(JSON.stringify(S)); } };

  // Opened by the TV turning on: the Android app adds ?boot=1 (a TV's own "start-up app" setting can open /tv/?boot=1).
  var bootLaunch = /[?&]boot=1(&|#|$)/.test(window.location.search || '');
  var startup = L.startupAction(S, bootLaunch, Date.now());
  window.__tv.startup = startup;
  if (!S.warned) { renderHome(); show('warn', 'warnOk'); }
  else if (startup === 'resume' || startup === 'boot') {
    if (startup === 'resume') S.listKey = S.running.listKey;
    goHome(); refresh(false);
    startSession(startup === 'resume');
  } else if (startup === 'slept') { S.running = null; save(); goHome(); refresh(false); }
  else { goHome(); refresh(false); }
  // The page started: say so in the debug box (index.html), with the build id copy-app.js wrote.
  if (window.__tvDebug) window.__tvDebug.ok(CFG.build || 'dev');
})();
