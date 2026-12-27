// Sangat Saathi TV: pure helpers (no DOM), shared by the TV page and the Node tests.
// Written in plain ES5 so it runs on older LG webOS and Samsung Tizen browsers.
// This is the TV app's own logic: it shares no lists, settings or code with the phone app.
//
// Safety rules kept here, and tested:
//  - never more than MAX_FLASHES_PER_SECOND (3) words appear in any one second, whatever the speed;
//  - words fade in and out softly (no hard cuts), small and faint, on a dark blue screen: never bright strobing;
//  - Silent is silent: no sound at all unless Quiet voice is chosen on purpose;
//  - sound levels are capped; the soft tone is low-passed, so nothing high-pitched or ultrasonic is ever made;
//  - lines that look like Gurbani are never used (js/gurbani.js, loaded before this file).
(function (root, factory) {
  var api = factory(typeof module === 'object' && module.exports ? require('./gurbani.js') : root.TVGurbani);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.TVLogic = api;
})(this, function (GURBANI) {
  'use strict';

  // Sound. Silent (the default) plays nothing at all. Quiet voice reads each word with the TV's own voice, low.
  var MODES = ['silent', 'voice'];
  var MODE_TEXT = {
    silent: { label: 'Silent', about: 'Words only. No sound at all.' },
    voice: { label: 'Quiet voice', about: 'The words, also read aloud by the TV\'s own voice at a low volume you choose.' }
  };
  // Time from one word to the next, start to start: the phone app's speeds.
  var SPEEDS = { slow: 10000, normal: 7000, quick: 4500 };
  var SPEED_TEXT = { slow: 'Slow', normal: 'Normal', quick: 'Quick' };
  var TIMERS = [5, 10, 15, 30, 60]; // minutes
  var MAX_FLASHES_PER_SECOND = 3;
  var MIN_INTERVAL_MS = Math.ceil(1000 / MAX_FLASHES_PER_SECOND); // 334 ms
  // One word's life, as in the phone app's Silent mode: a 0.6 s fade in, 1.5 s shown, a 0.6 s fade out, then rest.
  var FADE_MS = 600;
  var HOLD_MS = 1500;
  var MAX_OPACITY = 0.95;
  // Size: the height of the letters as a percentage of the screen's height. Visibility: how strongly they show.
  var SIZES = [2.5, 3, 3.5, 4, 5, 6, 8];
  var VISIBILITY = [0.1, 0.15, 0.2, 0.25, 0.35, 0.5, 0.7, 0.9];
  // Quiet voice: a fraction of the TV's own volume. It starts very low and is never above VOICE_MAX.
  var VOICE_LEVELS = [0.02, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35];
  var VOICE_MAX = 0.35;
  var TONE_MAX = 0.06;
  var SAFE_MAX = 0.5;
  var BED_LOWPASS_HZ = 900;
  var MAX_LINES = 100;
  var MAX_LINE = 140;
  var MAX_NAME = 40;
  var MAX_OWN_LISTS = 20;
  var CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  var CODE_RE = /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/;
  var DEFAULTS = { mode: 'silent', speed: 'normal', minutes: 10, size: 3.5, vis: 0.25, voice: 0.05, tone: false,
    continuous: false, sleepHours: 0, nightDim: false };
  // Running all day: an optional sleep timer (hours; 0 = Off) and a gentle dim at night.
  var SLEEP_HOURS = [0, 1, 2, 4, 8];
  var NIGHT_FACTOR = 0.5;   // how much fainter the words are in the middle of the night
  var MIN_VIS = 0.05;       // the dim never makes words fainter than this
  // How often a continuous session checks for new lists (the words never wait for the network).
  var REFRESH_EVERY_MS = 6 * 3600000;

  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
  function has(arr, v) { for (var i = 0; i < arr.length; i++) if (arr[i] === v) return true; return false; }
  function isArray(v) { return Object.prototype.toString.call(v) === '[object Array]'; }

  // ---------- Gurbani is never used as affirmation text ----------
  // The answers are kept, because a slow TV asks about the same lines each time it draws its lists.
  var asked = {}, askedCount = 0;
  function looksLikeGurbani(text) {
    var k = 't:' + text;
    if (asked[k] === undefined) {
      if (++askedCount > 5000) { asked = {}; askedCount = 1; }
      asked[k] = GURBANI.looksLikeGurbani(text);
    }
    return asked[k];
  }

  // ---------- lists ----------
  function nfc(s) { try { return s.normalize ? s.normalize('NFC') : s; } catch (e) { return s; } }
  function plain(v, max) {
    if (typeof v !== 'string') return '';
    return nfc(v).replace(/<[^>]*>/g, ' ').replace(/[<>]/g, ' ').replace(/[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u2028-\u202E]/g, ' ')
      .replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '').slice(0, max);
  }
  // own: a list written on this TV. Only a line with a sure sign of Gurbani is taken out of it; one that merely reads like
  // Gurbani is a guess, so it stays in the list to be changed and is not played (listChoices), as on the phone.
  function cleanLines(v, own) {
    var raw = isArray(v) ? v : typeof v === 'string' ? v.split(/\r?\n/) : [];
    var out = [];
    for (var i = 0; i < raw.length && out.length < MAX_LINES; i++) {
      var t = plain(raw[i], MAX_LINE);
      if (t && !(own ? GURBANI.hasMarks(t) : looksLikeGurbani(t))) out.push(t);
    }
    return out;
  }
  function cleanId(v) { return typeof v === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(v) ? v : ''; }
  // Any list data (bundled, from the server, or from storage) becomes [{ id, name, lines }] with no empty lists.
  function cleanLists(v) {
    var raw = isArray(v) ? v : [];
    var out = [], seen = {};
    for (var i = 0; i < raw.length && out.length < 50; i++) {
      var r = raw[i] || {};
      var id = cleanId(r.id);
      var name = plain(r.name, MAX_NAME);
      var lines = cleanLines(r.lines);
      if (!id || !name || !lines.length || seen[id]) continue;
      seen[id] = true;
      out.push({ id: id, name: name, lines: lines });
    }
    return out;
  }
  // The lists made on this TV ("My affirmations"). Unlike the others, a list may be empty while it is being made.
  function cleanOwnLists(v) {
    var raw = isArray(v) ? v : [];
    var out = [], seen = {};
    for (var i = 0; i < raw.length && out.length < MAX_OWN_LISTS; i++) {
      var r = raw[i] || {};
      var id = cleanId(r.id);
      if (!id || seen[id]) continue;
      seen[id] = true;
      out.push({ id: id, name: plain(r.name, MAX_NAME) || 'My affirmations', lines: cleanLines(r.lines, true) });
    }
    return out;
  }
  // The lists the TV offers: the person's own lists made on this TV, the TV collection (from the server when it has
  // been fetched, else the bundled copy), then the lists sent from a phone under this TV's code. Keys keep them apart.
  // An own list with no lines yet is not offered for playing.
  function listChoices(bundled, server, phone, own) {
    var tv = server && server.length ? server : bundled;
    var out = [], i;
    for (i = 0; i < (own || []).length; i++) {
      var lines = own[i].lines.filter(function (t) { return !looksLikeGurbani(t); });
      if (lines.length) out.push({ key: 'mine:' + own[i].id, group: 'mine', name: own[i].name, lines: lines });
    }
    for (i = 0; i < tv.length; i++) out.push({ key: 'tv:' + tv[i].id, group: 'tv', name: tv[i].name, lines: tv[i].lines });
    for (i = 0; i < (phone || []).length; i++) out.push({ key: 'phone:' + phone[i].id, group: 'phone', name: phone[i].name, lines: phone[i].lines });
    return out;
  }
  function findChoice(choices, key) {
    for (var i = 0; i < choices.length; i++) if (choices[i].key === key) return choices[i];
    return choices[0] || null;
  }

  // ---------- editing the person's own lists (all return new values; nothing is changed in place) ----------
  // A line as typed: plain text, at most MAX_LINE letters, and never Gurbani.
  function checkLine(v) {
    var t = plain(v, MAX_LINE + 1);
    if (!t) return { ok: false, why: 'empty' };
    if (t.length > MAX_LINE) return { ok: false, why: 'long' };
    if (looksLikeGurbani(t)) return { ok: false, why: 'gurbani' };
    return { ok: true, text: t };
  }
  var NOT_SHOWN_TEXT = 'Not shown: it reads like Gurbani';
  var WHY_TEXT = {
    empty: 'Type something first.',
    long: 'An affirmation can be at most ' + MAX_LINE + ' letters.',
    gurbani: 'This looks like Gurbani. Gurbani is read with respect in the Reader; it is not used as an affirmation here.',
    full: 'A list can have at most ' + MAX_LINES + ' affirmations.',
    lists: 'This TV can keep at most ' + MAX_OWN_LISTS + ' of your own lists.'
  };
  function copyList(l) { return { id: l.id, name: l.name, lines: l.lines.slice() }; }
  function addLine(list, text) {
    var c = checkLine(text);
    if (!c.ok) return c;
    if (list.lines.length >= MAX_LINES) return { ok: false, why: 'full' };
    var l = copyList(list); l.lines.push(c.text);
    return { ok: true, list: l };
  }
  function editLine(list, i, text) {
    if (i < 0 || i >= list.lines.length) return { ok: false, why: 'empty' };
    var c = checkLine(text);
    if (!c.ok) return c;
    var l = copyList(list); l.lines[i] = c.text;
    return { ok: true, list: l };
  }
  function removeLine(list, i) { var l = copyList(list); if (i >= 0 && i < l.lines.length) l.lines.splice(i, 1); return l; }
  // Moves one item up (dir -1) or down (dir 1); at either end it stays where it is. Works for lines and for lists.
  function moveItem(arr, i, dir) {
    var out = arr.slice(), j = i + dir;
    if (i < 0 || i >= out.length || j < 0 || j >= out.length) return out;
    var t = out[i]; out[i] = out[j]; out[j] = t;
    return out;
  }
  function moveLine(list, i, dir) { var l = copyList(list); l.lines = moveItem(l.lines, i, dir); return l; }
  function renameList(list, name) {
    var n = plain(name, MAX_NAME + 1);
    if (!n) return { ok: false, why: 'empty' };
    if (n.length > MAX_NAME) return { ok: false, why: 'long' };
    var l = copyList(list); l.name = n;
    return { ok: true, list: l };
  }
  function newListId(lists, random) {
    var rnd = random || Math.random, id = '';
    for (var k = 0; k < 20; k++) {
      id = 'my' + Math.floor(rnd() * 1e9).toString(36);
      var used = false;
      for (var i = 0; i < lists.length; i++) if (lists[i].id === id) used = true;
      if (!used) return id;
    }
    return id + lists.length;
  }

  // ---------- TV code ----------
  function makeCode(random) {
    var rnd = random || Math.random, s = '';
    for (var i = 0; i < 6; i++) s += CODE_CHARS.charAt(Math.floor(rnd() * CODE_CHARS.length) % CODE_CHARS.length);
    return s;
  }
  function isCode(v) { return typeof v === 'string' && CODE_RE.test(v); }
  function spacedCode(c) { return c.slice(0, 3) + ' ' + c.slice(3); }

  // ---------- settings ----------
  function cleanApiUrl(v) {
    if (typeof v !== 'string') return '';
    var s = v.replace(/^\s+|\s+$/g, '').replace(/\/+$/, '');
    return /^https?:\/\/[A-Za-z0-9.\-]+(:\d{1,5})?(\/[A-Za-z0-9._~\-\/]*)?$/.test(s) ? s : '';
  }
  // One of the allowed steps, or the default (a stored value from an older version or a typo never gets through).
  function step(list, v, d) { return typeof v === 'number' && has(list, v) ? v : d; }
  // One step up (dir 1) or down (dir -1) a list of allowed values; it stops at either end.
  function stepIn(list, v, dir) {
    var i = -1;
    for (var k = 0; k < list.length; k++) if (list[k] === v) i = k;
    if (i < 0) return list[0];
    return list[clamp(i + dir, 0, list.length - 1)];
  }
  function cleanSettings(v) {
    var p = v && typeof v === 'object' ? v : {};
    return {
      warned: p.warned === true,
      code: isCode(p.code) ? p.code : '',
      listKey: typeof p.listKey === 'string' ? p.listKey.slice(0, 60) : '',
      // Sound is never turned on by itself: anything but a deliberate "Quiet voice" is Silent (older versions' Flash,
      // Whisper and Silent modes all become Silent).
      mode: p.mode === 'voice' ? 'voice' : DEFAULTS.mode,
      speed: SPEEDS.hasOwnProperty(p.speed) ? p.speed : DEFAULTS.speed,
      minutes: has(TIMERS, p.minutes) ? p.minutes : DEFAULTS.minutes,
      size: step(SIZES, p.size, DEFAULTS.size),
      vis: step(VISIBILITY, p.vis, DEFAULTS.vis),
      voice: step(VOICE_LEVELS, p.voice, DEFAULTS.voice),
      tone: p.tone === true,
      apiUrl: cleanApiUrl(p.apiUrl),
      serverLists: cleanLists(p.serverLists),
      phoneLists: cleanLists(p.phoneLists),
      ownLists: cleanOwnLists(p.ownLists),
      listsAt: typeof p.listsAt === 'number' && p.listsAt > 0 ? p.listsAt : 0,
      continuous: p.continuous === true,
      sleepHours: has(SLEEP_HOURS, p.sleepHours) ? p.sleepHours : DEFAULTS.sleepHours,
      nightDim: p.nightDim === true,
      running: cleanRunning(p.running)
    };
  }
  // A continuous session that was playing when the page closed (a reload, a crash, the TV turned off), so it can
  // carry on: which list, and when its sleep timer ends (0 = no sleep timer). Anything else is "not running".
  function cleanRunning(v) {
    if (!v || typeof v !== 'object' || typeof v.listKey !== 'string') return null;
    var until = typeof v.sleepUntil === 'number' && v.sleepUntil > 0 ? v.sleepUntil : 0;
    return { listKey: v.listKey.slice(0, 60), sleepUntil: until };
  }

  // ---------- running all day ----------
  // What to do when the page opens: carry on a continuous session ('resume'), start one because the TV just turned on
  // and Run continuously is chosen ('boot'), or nothing. Never before the first-run warning has had its OK.
  function startupAction(s, bootLaunch, nowMs) {
    if (!s || !s.warned) return 'none';
    if (s.running) return s.running.sleepUntil && nowMs >= s.running.sleepUntil ? 'slept' : 'resume';
    if (bootLaunch && s.continuous) return 'boot';
    return 'none';
  }
  // The end of the sleep timer for a session starting at nowMs (0 = Off: it runs until it is stopped).
  function sleepUntil(hours, nowMs) { return has(SLEEP_HOURS, hours) && hours > 0 ? nowMs + hours * 3600000 : 0; }
  function sleepText(h) { return h ? h + (h === 1 ? ' hour' : ' hours') : 'Off'; }
  // The gentle night dim, from the minutes since local midnight: full strength in the day, easing down over an hour
  // from 21:00 to half strength from 22:00 to 06:00, then easing back up by 07:00. Never a sudden change.
  function nightFactor(minuteOfDay, on) {
    if (!on) return 1;
    var m = ((Math.floor(minuteOfDay) % 1440) + 1440) % 1440;
    var low = NIGHT_FACTOR;
    if (m >= 22 * 60 || m < 6 * 60) return low;
    if (m >= 21 * 60) return 1 - (1 - low) * smooth((m - 21 * 60) / 60);
    if (m < 7 * 60) return low + (1 - low) * smooth((m - 6 * 60) / 60);
    return 1;
  }
  // The visibility a word gets now: the chosen one, dimmed at night, never below MIN_VIS or above MAX_OPACITY.
  function peakNow(vis, minuteOfDay, nightOn) {
    var v = clamp(typeof vis === 'number' ? vis : DEFAULTS.vis, 0, MAX_OPACITY);
    return clamp(v * nightFactor(minuteOfDay, nightOn), Math.min(MIN_VIS, v), MAX_OPACITY);
  }

  // ---------- timing ----------
  // The time from one word to the next, never shorter than the 3-per-second cap allows.
  function safeInterval(ms) { return Math.max(MIN_INTERVAL_MS, typeof ms === 'number' && ms > 0 ? ms : SPEEDS.normal); }
  // One word's life: fade in, hold, fade out, then a rest with nothing on screen.
  function flashPlan(interval) {
    var iv = safeInterval(interval);
    var visible = Math.min(Math.round(iv * 0.8), HOLD_MS + 2 * FADE_MS);
    var fade = Math.min(FADE_MS, Math.floor(visible / 3));
    return { interval: iv, fadeIn: fade, hold: visible - 2 * fade, fadeOut: fade, rest: iv - visible };
  }
  function smooth(x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }
  // peak: the chosen visibility (never above MAX_OPACITY).
  function opacityAt(into, plan, peak) {
    var top = clamp(typeof peak === 'number' ? peak : MAX_OPACITY, 0, MAX_OPACITY);
    if (into < plan.fadeIn) return top * smooth(into / plan.fadeIn);
    if (into < plan.fadeIn + plan.hold) return top;
    var o = into - plan.fadeIn - plan.hold;
    if (o < plan.fadeOut) return top * (1 - smooth(o / plan.fadeOut));
    return 0;
  }
  // Where a session is after `elapsed` ms of playing (pauses are not counted). The words loop until the timer ends.
  function positionAt(count, interval, elapsed, minutes, peak) {
    var plan = flashPlan(interval);
    var total = Math.max(0, minutes) * 60000;
    var t = Math.max(0, elapsed);
    if (!count || t >= total) return { flash: -1, index: -1, into: 0, opacity: 0, done: true, left: 0 };
    var flash = Math.floor(t / plan.interval);
    var into = t - flash * plan.interval;
    return { flash: flash, index: flash % count, into: into, opacity: opacityAt(into, plan, peak), done: false, left: total - t };
  }
  // A second line of defence, used by the player: a word is shown only if fewer than 3 started in the last second.
  function flashLimiter(max) {
    var limit = max || MAX_FLASHES_PER_SECOND, starts = [];
    return {
      allow: function (now) {
        while (starts.length && now - starts[0] >= 1000) starts.shift();
        if (starts.length >= limit) return false;
        starts.push(now);
        return true;
      },
      // The moment the word was really put up: on a slow TV finding its place takes time, and the second is counted from here.
      putUp: function (now) { if (starts.length && now > starts[starts.length - 1]) starts[starts.length - 1] = now; },
      reset: function () { starts = []; }
    };
  }
  // The most flashes in any 1-second window of a list of start times (for tests and the page's self-check).
  function maxPerSecond(times) {
    var best = 0, j = 0, t = times.slice().sort(function (a, b) { return a - b; });
    for (var i = 0; i < t.length; i++) { while (t[i] - t[j] >= 1000) j++; best = Math.max(best, i - j + 1); }
    return best;
  }
  function remaining(ms) {
    var s = Math.max(0, Math.ceil(ms / 1000));
    var m = Math.floor(s / 60), r = s % 60;
    return m + ':' + (r < 10 ? '0' : '') + r;
  }

  // ---------- where each word appears ----------
  // The whole usable screen (inside the 5% title-safe edge) is split into a 5 x 4 grid of 20 places. Every 20 words
  // visit all 20 places in a shuffled order, two words in a row are never in the same place, and each word is moved
  // anywhere inside its place, so over time the words cover the whole screen evenly and no spot is used over and over
  // (kind to the screen: nothing stays lit in one place, which matters for OLED TVs).
  // Returns the centre of the word as percentages of the screen's width (x) and height (y).
  var COLS = [14, 32, 50, 68, 86], ROWS = [14, 37, 60, 83];
  var CELLS = COLS.length * ROWS.length;
  var JITTER_X = 16, JITTER_Y = 18; // the whole width and height of a place, in %
  var EDGE = 5;                     // the title-safe edge, in %
  var BOX_W = 34;                   // the word's box, in % of the screen's width
  function hash(a, b) {
    var h = (a * 374761393 + b * 668265263) | 0;
    h = Math.imul ? Math.imul(h ^ (h >>> 13), 1274126177) : (h ^ (h >>> 13)) * 1274126177 | 0;
    h = h ^ (h >>> 16);
    return (h >>> 0) / 4294967296;
  }
  function roundOrder(round, seed) {
    var cells = [];
    for (var c = 0; c < CELLS; c++) cells.push(c);
    for (var i = cells.length - 1; i > 0; i--) { var j = Math.floor(hash(round * 31 + i, seed) * (i + 1)); var t = cells[i]; cells[i] = cells[j]; cells[j] = t; }
    return cells;
  }
  function cellAt(flash, seed) {
    var n = Math.max(0, Math.floor(flash)), round = Math.floor(n / CELLS), k = n % CELLS;
    var cells = roundOrder(round, seed);
    // The first place of a round is never the last place of the round before.
    if (round > 0 && cells[0] === roundOrder(round - 1, seed)[CELLS - 1]) { var t = cells[0]; cells[0] = cells[1]; cells[1] = t; }
    return cells[k];
  }
  function placeAt(flash, seed) {
    var s = seed || 1, c = cellAt(flash, s), nc = COLS.length;
    var jx = (hash(flash, s + 7) - 0.5) * JITTER_X, jy = (hash(flash, s + 13) - 0.5) * JITTER_Y;
    var x = clamp(COLS[c % nc] + jx, EDGE + 1, 100 - EDGE - 1), y = clamp(ROWS[Math.floor(c / nc)] + jy, EDGE + 2, 100 - EDGE - 2);
    return { cell: c, x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
  }
  // The word's box for a place: BOX_W wide, centred on x where it can be, but always inside the title-safe edge.
  function wordBox(x) {
    var left = clamp(x - BOX_W / 2, EDGE, 100 - EDGE - BOX_W);
    return { left: Math.round(left * 10) / 10, width: BOX_W };
  }
  // The letters' height in pixels for a screen this tall.
  function wordPx(sizePct, screenHeight) { return Math.max(10, Math.round(step(SIZES, sizePct, DEFAULTS.size) * screenHeight / 100)); }
  function percent(v) { return Math.round(v * 100) + '%'; }
  function sizeText(v) { return v + '% of the screen height'; }

  // ---------- sound ----------
  // Silent: nothing. Quiet voice: the chosen voice level (capped), and the soft tone only if it is turned on, far below
  // the voice.
  function mixFor(mode, voiceLevel, tone) {
    if (mode !== 'voice') return { voice: 0, bed: 0, sound: false };
    var v = clamp(step(VOICE_LEVELS, voiceLevel, DEFAULTS.voice), 0, Math.min(VOICE_MAX, SAFE_MAX));
    var bed = tone === true ? clamp(Math.round(v * 20) / 100, 0.004, TONE_MAX) : 0;
    return { voice: v, bed: bed, sound: true };
  }
  // What to tell the person when sound cannot play. Words always keep going.
  function soundNote(mode, speechOk, audioOk, tone) {
    if (mode !== 'voice') return '';
    if (!speechOk && (!tone || !audioOk)) return 'This TV cannot read the words aloud here. The words will still show.';
    if (!speechOk) return 'Spoken words are not available on this TV. The soft tone and the words still play.';
    if (tone && !audioOk) return 'The soft tone is not available on this TV. The voice and the words still play.';
    return '';
  }
  var SOUND_LIMIT_TEXT = 'Sound plays through the TV\'s speakers only while this page is open. It cannot be mixed into another app, a TV channel or a video.';
  var OVERLAY_WEB_TEXT = 'A web page cannot show anything over another app, a TV channel or a video. The words show only on this screen, while this page is open.';

  // ---------- Android TV only: the experimental overlay ----------
  // What the Android app gets to show the same small, faint words over other apps. Every value is capped here too,
  // and the Android side caps them again.
  function overlayPayload(lines, s) {
    var p = cleanSettings(s);
    var plan = flashPlan(SPEEDS[p.speed]);
    return {
      lines: cleanLines(lines).slice(0, MAX_LINES), size: p.size, opacity: clamp(p.vis, 0, MAX_OPACITY),
      interval: plan.interval, fade: plan.fadeIn, hold: plan.hold, minutes: p.minutes
    };
  }

  // ---------- Android TV only: starting when the TV turns on ----------
  // The Android app reports { on, overlay, last } (MainActivity.Bridge.autoStart): whether the start is turned on, the
  // "Display over other apps" state ('allowed' | 'ask' | 'unsupported') and what happened at the last power-on:
  //   'started'     the TV turned on and the app started by itself;
  //   'blocked'     the TV told the app it had turned on, but would not let it open (usually "Display over other apps"
  //                 is not allowed, or the box blocks it);
  //   'noBroadcast' the TV restarted but never told the app (some boxes, including some Jio and Android TV boxes, block
  //                 this for every app that is not their own);
  //   'none'        no restart yet since the app was first opened.
  function cleanAutoStart(v) {
    var p = v && typeof v === 'object' ? v : {};
    var last = { started: 1, blocked: 1, noBroadcast: 1, none: 1 }.hasOwnProperty(p.last) ? p.last : 'none';
    var overlay = { allowed: 1, ask: 1, unsupported: 1 }.hasOwnProperty(p.overlay) ? p.overlay : 'unsupported';
    return { on: p.on !== false, overlay: overlay, last: last };
  }
  var AUTO_START_FIRST = 'This works after Sangat Saathi TV has been opened once (Android does not let an app that was never opened start by itself).';
  var AUTO_START_DEVICES = 'Some TVs and boxes, including some Jio and Android TV boxes, block apps from starting by themselves. The app checks after each restart and says so here if it was blocked.';
  var OVERLAY_STEPS = 'On many TVs it also needs one Android setting, which only you can turn on: Settings, Apps, Special app access, Display over other apps, Sangat Saathi TV, Allow. (On some TVs: Settings, Apps, Sangat Saathi TV, Permissions.) The app works without it; it just may not open by itself.';
  var LAST_TEXT = {
    started: 'At the last power-on the app started by itself.',
    blocked: 'At the last power-on the TV did not let the app open by itself. Allowing "Display over other apps" (below) usually fixes this; some boxes block it anyway.',
    noBroadcast: 'At the last power-on this TV or box did not tell apps that it had turned on, so the app could not start by itself. This box blocks automatic start; it cannot be changed from the app.',
    none: 'The TV has not been restarted since the app was first opened, so it has not been tried yet.'
  };
  function autoStartLines(v) {
    var a = cleanAutoStart(v), out = [];
    if (!a.on) return ['Off. The app opens only when you open it.'];
    out.push('On. When the TV turns on, Sangat Saathi TV opens' + ' and, if Run continuously is chosen, the words start by themselves.');
    out.push(LAST_TEXT[a.last]);
    if (a.overlay === 'ask') out.push(OVERLAY_STEPS);
    out.push(AUTO_START_FIRST + ' ' + AUTO_START_DEVICES);
    return out;
  }
  var WEB_AUTO_START_TEXT = 'A web page cannot open by itself when the TV turns on. Some LG and Samsung TVs have a setting in their own menu to open an app when the TV turns on, but not every model; on Android TV and Google TV the Sangat Saathi TV app can do it.';

  // ---------- typing on the TV (the on-screen keyboard) ----------
  function typeKey(text, key, max) {
    var t = nfc(String(text) + String(key));
    return t.length > (max || MAX_LINE) ? String(text) : t;
  }
  function backspace(text) {
    var s = String(text);
    if (!s) return s;
    var c = s.charCodeAt(s.length - 1);
    return s.slice(0, c >= 0xDC00 && c <= 0xDFFF && s.length > 1 ? -2 : -1);
  }

  // ---------- remote control ----------
  // LG webOS and Samsung Tizen key codes, plus a PC keyboard for testing in a browser.
  var KEYS = {
    37: 'left', 38: 'up', 39: 'right', 40: 'down', 13: 'enter',
    461: 'back', 10009: 'back', 8: 'back', 27: 'back',
    403: 'red', 404: 'green', 405: 'yellow', 406: 'blue',
    415: 'play', 19: 'pause', 413: 'stop', 10252: 'playpause', 179: 'playpause', 32: 'enter', 9: 'tab'
  };
  // OK on an LG or Samsung remote is keyCode 13 ("Enter"); some TV browsers name it Accept, Select or OK instead,
  // or send keyCode 0 with only a name. Space presses the focused button too.
  var KEY_NAMES = {
    ArrowLeft: 'left', ArrowUp: 'up', ArrowRight: 'right', ArrowDown: 'down', Enter: 'enter', Escape: 'back', Backspace: 'back',
    Accept: 'enter', Select: 'enter', OK: 'enter', ' ': 'enter', Spacebar: 'enter', Tab: 'tab',
    Left: 'left', Up: 'up', Right: 'right', Down: 'down', Esc: 'back',
    GoBack: 'back', BrowserBack: 'back', ColorF0Red: 'red', ColorF1Green: 'green', ColorF2Yellow: 'yellow', ColorF3Blue: 'blue',
    MediaPlay: 'play', MediaPause: 'pause', MediaStop: 'stop', MediaPlayPause: 'playpause'
  };
  function keyAction(keyCode, key) {
    if (KEYS.hasOwnProperty(keyCode)) return KEYS[keyCode];
    if (key && KEY_NAMES.hasOwnProperty(key)) return KEY_NAMES[key];
    return null;
  }
  // What Back does on each screen: leave the app ('exit'), cancel typing ('type'), go back to the list ('edit'), or go to
  // a screen ('home' with the section to focus). Same rules app.js used inline.
  function backRoute(screen) {
    if (screen === 'home' || screen === 'warn') return { kind: 'exit' };
    if (screen === 'type') return { kind: 'type' };
    if (screen === 'edit') return { kind: 'edit' };
    return { kind: 'home', focus: screen === 'settings' ? 'settings' : screen === 'look' ? 'look' : screen === 'mine' ? 'mine' : 'start' };
  }
  // What a remote key does while the words are running: 'stop', 'toggle', 'pause', 'play', 'move' or null.
  function sessionAction(k) {
    if (k === 'back' || k === 'red' || k === 'stop') return 'stop';
    if (k === 'green' || k === 'playpause') return 'toggle';
    if (k === 'pause') return 'pause';
    if (k === 'play') return 'play';
    if (k === 'up' || k === 'down' || k === 'left' || k === 'right') return 'move';
    return null;
  }
  // Moving the focus with the arrows: the nearest item in that direction, preferring ones in line with the current one.
  // rects: [{ left, top, width, height }]. Returns the new index, or `from` when nothing lies that way.
  function pickNext(rects, from, dir) {
    var a = rects[from];
    if (!a) return rects.length ? 0 : -1;
    var ax = a.left + a.width / 2, ay = a.top + a.height / 2, best = from, bestScore = Infinity;
    for (var i = 0; i < rects.length; i++) {
      if (i === from) continue;
      var b = rects[i], bx = b.left + b.width / 2, by = b.top + b.height / 2;
      var main, side;
      if (dir === 'left') { main = a.left - (b.left + b.width); side = by - ay; if (bx >= ax - 1) continue; }
      else if (dir === 'right') { main = b.left - (a.left + a.width); side = by - ay; if (bx <= ax + 1) continue; }
      else if (dir === 'up') { main = a.top - (b.top + b.height); side = bx - ax; if (by >= ay - 1) continue; }
      else if (dir === 'down') { main = b.top - (a.top + a.height); side = bx - ax; if (by <= ay + 1) continue; }
      else return from;
      var score = Math.max(0, main) + Math.abs(side) * 2;
      if (score < bestScore) { bestScore = score; best = i; }
    }
    return best;
  }

  return {
    MODES: MODES, MODE_TEXT: MODE_TEXT, SPEEDS: SPEEDS, SPEED_TEXT: SPEED_TEXT, TIMERS: TIMERS,
    MAX_FLASHES_PER_SECOND: MAX_FLASHES_PER_SECOND, MIN_INTERVAL_MS: MIN_INTERVAL_MS, FADE_MS: FADE_MS, HOLD_MS: HOLD_MS, MAX_OPACITY: MAX_OPACITY,
    SIZES: SIZES, VISIBILITY: VISIBILITY, VOICE_LEVELS: VOICE_LEVELS, VOICE_MAX: VOICE_MAX, TONE_MAX: TONE_MAX,
    SAFE_MAX: SAFE_MAX, BED_LOWPASS_HZ: BED_LOWPASS_HZ, MAX_LINES: MAX_LINES, MAX_LINE: MAX_LINE, MAX_NAME: MAX_NAME, MAX_OWN_LISTS: MAX_OWN_LISTS,
    CODE_CHARS: CODE_CHARS, DEFAULTS: DEFAULTS, WHY_TEXT: WHY_TEXT, SOUND_LIMIT_TEXT: SOUND_LIMIT_TEXT, OVERLAY_WEB_TEXT: OVERLAY_WEB_TEXT,
    SLEEP_HOURS: SLEEP_HOURS, NIGHT_FACTOR: NIGHT_FACTOR, MIN_VIS: MIN_VIS, REFRESH_EVERY_MS: REFRESH_EVERY_MS, CELLS: CELLS, EDGE: EDGE,
    OVERLAY_STEPS: OVERLAY_STEPS, WEB_AUTO_START_TEXT: WEB_AUTO_START_TEXT, AUTO_START_FIRST: AUTO_START_FIRST, AUTO_START_DEVICES: AUTO_START_DEVICES,
    cleanRunning: cleanRunning, startupAction: startupAction, sleepUntil: sleepUntil, sleepText: sleepText, nightFactor: nightFactor, peakNow: peakNow,
    wordBox: wordBox, cleanAutoStart: cleanAutoStart, autoStartLines: autoStartLines,
    looksLikeGurbani: looksLikeGurbani, NOT_SHOWN_TEXT: NOT_SHOWN_TEXT, plain: plain, cleanLines: cleanLines, cleanLists: cleanLists, cleanOwnLists: cleanOwnLists,
    listChoices: listChoices, findChoice: findChoice,
    checkLine: checkLine, addLine: addLine, editLine: editLine, removeLine: removeLine, moveItem: moveItem, moveLine: moveLine,
    renameList: renameList, newListId: newListId,
    makeCode: makeCode, isCode: isCode, spacedCode: spacedCode, cleanApiUrl: cleanApiUrl, cleanSettings: cleanSettings, stepIn: stepIn,
    safeInterval: safeInterval, flashPlan: flashPlan, opacityAt: opacityAt, positionAt: positionAt, flashLimiter: flashLimiter,
    maxPerSecond: maxPerSecond, remaining: remaining, placeAt: placeAt, wordPx: wordPx, percent: percent, sizeText: sizeText,
    mixFor: mixFor, soundNote: soundNote, overlayPayload: overlayPayload, typeKey: typeKey, backspace: backspace,
    keyAction: keyAction, pickNext: pickNext, backRoute: backRoute, sessionAction: sessionAction
  };
});
