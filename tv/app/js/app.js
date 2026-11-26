// Sangat Saathi TV: the page. Made for the remote (arrows, OK, Back, colour keys); a pointer, mouse or tap also presses buttons. No typing.
// Plain ES5 for older LG webOS and Samsung Tizen browsers. Pure rules live in logic.js (TVLogic).
(function () {
  'use strict';
  var L = window.TVLogic;
  var CFG = window.TV_CONFIG || {};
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
  function apiUrl() { return S.apiUrl || L.cleanApiUrl(CFG.apiUrl || ''); }

  function choices() { return L.listChoices(BUILTIN, S.serverLists, S.phoneLists); }
  function currentChoice() { return L.findChoice(choices(), S.listKey); }

  // ---------- screens and focus ----------
  var SCREENS = ['warn', 'home', 'silent', 'settings', 'session', 'done'];
  var screen = '';
  var focused = null;
  function show(id, focusAct) {
    each(SCREENS, function (s) { $(s).hidden = s !== id; });
    screen = id;
    window.__tv.screen = id;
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
    if (screen === 'home') modeAbout();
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
  // The list column scrolls by itself so the focused list is always on screen.
  function keepInView(el) {
    var box = $('listBox');
    if (!box.contains(el)) return;
    var top = el.offsetTop - box.offsetTop, bottom = top + el.offsetHeight;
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
  function renderHome() {
    var keep = focused && focused.getAttribute('data-act');
    var all = choices(), cur = currentChoice(), html = '', lastGroup = '';
    if (cur && cur.key !== S.listKey) { S.listKey = cur.key; save(); }
    each(all, function (c) {
      if (c.group !== lastGroup) {
        html += '<div class="group">' + (c.group === 'phone' ? 'Sent from your phone' : 'TV lists') + '</div>';
        lastGroup = c.group;
      }
      html += button('list:' + c.key, esc(c.name) + ' <span class="small">(' + c.lines.length + ')</span>', cur && c.key === cur.key);
    });
    if (!all.length) html = '<p class="small">No lists yet.</p>';
    $('listBox').innerHTML = html;
    var modes = '';
    each(L.MODES, function (m) {
      modes += button('mode:' + m, L.MODE_TEXT[m].label + (m === 'silent' ? ' <span class="tag">Experimental</span>' : ''), S.mode === m);
    });
    $('modeBox').innerHTML = modes;
    var speeds = '';
    each(['slow', 'normal', 'quick'], function (s) { speeds += button('speed:' + s, L.SPEED_TEXT[s], S.speed === s); });
    $('speedBox').innerHTML = speeds;
    var timers = '';
    each(L.TIMERS, function (t) { timers += button('timer:' + t, String(t), S.minutes === t, 'num'); });
    $('timerBox').innerHTML = timers;
    $('code').textContent = L.spacedCode(S.code);
    modeAbout();
    if (screen === 'home') { var f = keep && find(keep); setFocus(f || find('start')); }
  }
  function modeAbout() {
    var act = focused && focused.getAttribute('data-act') || '';
    var m = act.indexOf('mode:') === 0 ? act.slice(5) : S.mode;
    $('modeAbout').textContent = L.MODE_TEXT[m] ? L.MODE_TEXT[m].about : '';
  }
  function goHome(focusAct) { show('home'); renderHome(); setFocus(find(focusAct || 'start') || find('start')); }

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

  // ---------- settings ----------
  var confirmAct = '';
  function renderSettings() {
    var api = apiUrl();
    $('apiShown').textContent = api || 'none (built-in lists only)';
    $('apiHelp').textContent = 'To change the server without typing on the TV, open this app once with ?api=https://your-server at the end of its address, or edit js/config.js before packaging (see docs/TV.md).';
    $('codeShown').textContent = L.spacedCode(S.code);
    $('apiResetBtn').hidden = !S.apiUrl;
    $('deleteBtn').textContent = confirmAct === 'deleteMine' ? 'Press OK again to delete' : "Delete this TV's lists from the server";
    $('newCodeBtn').textContent = confirmAct === 'newCode' ? 'Press OK again for a new code' : 'Get a new TV code';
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

  function startSession() {
    var c = currentChoice();
    if (!c || !c.lines.length) { toast('This list has no lines.'); return; }
    var mode = S.mode === 'silent' && !S.silentOk ? 'flash' : S.mode;
    sess = {
      lines: c.lines.slice(), name: c.name, mode: mode, interval: L.safeInterval(L.SPEEDS[S.speed]), minutes: S.minutes,
      played: 0, since: now(), paused: false, lastFlash: -1, shown: false, limiter: L.flashLimiter(), speech: false, lastLeft: ''
    };
    window.__tv.flashes = [];
    $('word').textContent = ''; $('word').style.opacity = '0'; $('word').style.transition = '';
    $('paused').hidden = true;
    $('pauseBtn').textContent = 'Pause';
    $('barList').textContent = c.name;
    $('barMode').textContent = L.MODE_TEXT[mode].label;
    $('soundNote').textContent = '';
    show('session', 'pause');
    wake(true);
    undim();
    startSound(sess);
    tick();
  }
  function played() { return sess.paused ? sess.played : sess.played + (now() - sess.since); }
  function tick() {
    clearTimeout(tickTimer);
    if (!sess) return;
    var p = L.positionAt(sess.lines.length, sess.interval, played(), sess.minutes);
    if (p.done) return finishSession();
    if (!sess.paused && p.flash !== sess.lastFlash) {
      sess.lastFlash = p.flash;
      // The second guard: a word is only shown if fewer than 3 started in the last second.
      sess.shown = sess.limiter.allow(Date.now());
      if (sess.shown) {
        var text = sess.lines[p.index];
        var w = $('word');
        w.textContent = text;
        w.style.fontSize = L.wordSize(text) + 'rem';
        window.__tv.flashes.push({ t: Date.now(), text: text });
        if (window.__tv.flashes.length > 500) window.__tv.flashes.shift();
        speak(text);
      }
    }
    if (!sess.paused) $('word').style.opacity = sess.shown ? p.opacity.toFixed(3) : '0';
    var left = L.remaining(p.left);
    if (left !== sess.lastLeft) { $('left').textContent = left; sess.lastLeft = left; }
    tickTimer = setTimeout(tick, 33);
  }
  function setPaused(paused) {
    if (!sess || sess.paused === paused) return;
    var w = $('word');
    if (paused) {
      sess.played = played(); sess.paused = true;
      w.style.transition = 'opacity 0.5s ease'; w.style.opacity = '0';
      $('paused').hidden = false; $('pauseBtn').textContent = 'Resume';
      stopSpeech(); bedLevel(0);
    } else {
      sess.since = now(); sess.paused = false;
      // The word that was showing stays hidden; the next one fades in as usual (never a sudden full-brightness word).
      sess.lastFlash = L.positionAt(sess.lines.length, sess.interval, sess.played, sess.minutes).flash; sess.shown = false;
      w.style.transition = '';
      $('paused').hidden = true; $('pauseBtn').textContent = 'Pause';
      bedLevel(L.mixFor(sess.mode).bed);
    }
    window.__tv.paused = sess.paused;
  }
  function endSession() {
    clearTimeout(tickTimer);
    stopSpeech(); stopBed(); wake(false);
    window.__tv.paused = false;
    var s = sess; sess = null;
    return s;
  }
  function stopSession() { endSession(); goHome('start'); }
  function finishSession() {
    var s = endSession();
    $('doneText').textContent = s ? s.minutes + ' minutes with "' + s.name + '". Press OK to go back.' : 'Press OK to go back.';
    show('done', 'home');
  }

  // ---------- sound: Web Speech (if the TV has it) and a soft noise bed from Web Audio (no audio files) ----------
  function startSound(s) {
    var mix = L.mixFor(s.mode);
    if (!mix.sound) return;
    var audioOk = startBed(mix.bed);
    speechReady(function (ok) {
      if (sess !== s) return;
      s.speech = ok;
      $('soundNote').textContent = L.soundNote(s.mode, ok, audioOk);
      window.__tv.sound = { speech: ok, audio: audioOk };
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
  function speak(text) {
    if (!sess || !sess.speech) return;
    var ss = window.speechSynthesis;
    try {
      if (ss.speaking || ss.pending) return; // never cut a line off; the next word is read when the voice is free
      var u = new window.SpeechSynthesisUtterance(text);
      u.volume = L.mixFor(sess.mode).voice; u.rate = 0.9; u.pitch = 1; u.lang = 'en';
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
      g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(Math.min(level, L.SAFE_MAX), t + (level > 0 ? 2 : 0.5));
    } catch (e) { /* ignore */ }
  }
  function stopBed() {
    if (!bed) return;
    var b = bed; bed = null;
    try { var t = b.ctx.currentTime; b.gain.gain.cancelScheduledValues(t); b.gain.gain.setValueAtTime(b.gain.gain.value, t); b.gain.gain.linearRampToValueAtTime(0, t + 0.4); } catch (e) { /* ignore */ }
    setTimeout(function () { try { b.src.stop(0); } catch (e) { /* ignore */ } try { if (b.ctx.close) b.ctx.close(); } catch (e) { /* ignore */ } }, 500);
  }

  // ---------- keep the screen awake during a session ----------
  function wake(on) {
    try { if (window.tizen && window.tizen.power) { if (on) window.tizen.power.request('SCREEN', 'SCREEN_NORMAL'); else window.tizen.power.release('SCREEN'); } } catch (e) { /* not Tizen */ }
    try {
      if (on && navigator.wakeLock && navigator.wakeLock.request) {
        navigator.wakeLock.request('screen').then(function (l) { if (sess) wakeLock = l; else l.release(); }, function () { /* refused */ });
      } else if (!on && wakeLock) { wakeLock.release(); wakeLock = null; }
    } catch (e) { /* no wake lock */ }
  }
  document.addEventListener('visibilitychange', function () {
    if (!sess) return;
    if (document.hidden) setPaused(true); // the TV went to another app: pause, never play on unseen
    else wake(true);
  });

  function undim() {
    $('bar').className = '';
    clearTimeout(dimTimer);
    dimTimer = setTimeout(function () { if (sess) $('bar').className = 'dim'; }, 4000);
  }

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
    if (name !== 'deleteMine' && name !== 'newCode') confirmAct = '';
    switch (name) {
      case 'warnOk': S.warned = true; save(); goHome(); refresh(false); break;
      case 'start': startSession(); break;
      case 'refresh': refresh(true); break;
      case 'settings': openSettings(); break;
      case 'list': S.listKey = arg; save(); renderHome(); break;
      case 'mode':
        if (arg === 'silent' && !S.silentOk) { show('silent', 'silentNo'); break; }
        S.mode = arg; save(); renderHome(); break;
      case 'speed': S.speed = arg; save(); renderHome(); break;
      case 'timer': S.minutes = Number(arg); save(); renderHome(); break;
      case 'silentYes': S.silentOk = true; S.mode = 'silent'; save(); goHome('mode:silent'); break;
      case 'silentNo': goHome('mode:flash'); break;
      case 'apiReset': S.apiUrl = ''; S.serverLists = []; S.phoneLists = []; S.listsAt = 0; save(); renderSettings(); setFocus(find('closeSettings')); refresh(false); break;
      case 'deleteMine':
        if (confirmAct !== 'deleteMine') { confirmAct = 'deleteMine'; renderSettings(); break; }
        confirmAct = ''; renderSettings(); deleteMine(); break;
      case 'newCode':
        if (confirmAct !== 'newCode') { confirmAct = 'newCode'; renderSettings(); break; }
        confirmAct = '';
        deleteMine(function () { S.code = L.makeCode(random); save(); renderSettings(); $('setStatus').textContent += ' New TV code: ' + L.spacedCode(S.code) + '.'; });
        break;
      case 'showWarning': S.warned = false; save(); show('warn', 'warnOk'); break;
      case 'closeSettings': goHome('settings'); break;
      case 'pause': setPaused(!sess.paused); break;
      case 'stop': stopSession(); break;
      case 'home': goHome(); break;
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
    if (e.preventDefault) e.preventDefault();
    var was = enterDown;
    if (phase === 'keypress') { enterDown = true; } else enterDown = false;
    if (was || now() - loadedAt < 1000) return;
    var el = target();
    if (screen === 'session') undim();
    if (el) press(el, phase);
  }
  document.addEventListener('keypress', function (e) { enterFallback(e, 'keypress'); }, true);
  document.addEventListener('keyup', function (e) { enterFallback(e, 'keyup'); }, true);

  function onKey(e) {
    var k = L.keyAction(e.keyCode || e.which, e.key);
    if (!k) return;
    if (e.preventDefault) e.preventDefault();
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
      if (k === 'back' || k === 'red' || k === 'stop') return stopSession();
      if (k === 'green' || k === 'playpause') return setPaused(!sess.paused);
      if (k === 'pause') return setPaused(true);
      if (k === 'play') return setPaused(false);
      if (k === 'up' || k === 'down' || k === 'left' || k === 'right') return move(k);
      return;
    }
    if (k === 'back') {
      if (screen === 'home' || screen === 'warn') return exitApp();
      return goHome(screen === 'settings' ? 'settings' : screen === 'silent' ? 'mode:flash' : 'start');
    }
    if (k === 'up' || k === 'down' || k === 'left' || k === 'right') return move(k);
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
  window.__tv = { screen: '', flashes: [], presses: [], paused: false, sound: null, exitRequested: false, code: S.code, settings: function () { return JSON.parse(JSON.stringify(S)); } };

  if (S.warned) { goHome(); refresh(false); } else { renderHome(); show('warn', 'warnOk'); }
})();
