// Sangat Saathi TV: pure helpers (no DOM), shared by the TV page and the Node tests.
// Written in plain ES5 so it runs on older LG webOS and Samsung Tizen browsers.
// This is the TV app's own logic: it shares no lists, settings or code with the phone app.
//
// Safety rules kept here, and tested:
//  - never more than MAX_FLASHES_PER_SECOND (3) words appear in any one second, whatever the speed;
//  - words fade in and out softly (no hard cuts) on a dark blue screen, never black-and-white strobing;
//  - sound levels are capped; the noise bed is low-passed, so nothing high-pitched or ultrasonic is ever made;
//  - lines that look like Gurbani are never used.
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.TVLogic = api;
})(this, function () {
  'use strict';

  var MODES = ['flash', 'whisper', 'silent'];
  var MODE_TEXT = {
    flash: { label: 'Flash', about: 'Words only, no sound.' },
    whisper: { label: 'Whisper', about: 'Words with a soft voice and a soft background sound.' },
    silent: { label: 'Silent', about: 'Experimental. Words with the voice at a very low volume under a soft background sound.' }
  };
  // Time each word takes, start to start.
  var SPEEDS = { slow: 4000, normal: 2500, quick: 1500 };
  var SPEED_TEXT = { slow: 'Slow', normal: 'Normal', quick: 'Quick' };
  var TIMERS = [5, 10, 15, 30, 60]; // minutes
  var MAX_FLASHES_PER_SECOND = 3;
  var MIN_INTERVAL_MS = Math.ceil(1000 / MAX_FLASHES_PER_SECOND); // 334 ms
  var FADE_MS = 500;
  var MAX_OPACITY = 0.95;
  // Sound: every level is a fraction of the TV's own volume, and never above SAFE_MAX.
  var SAFE_MAX = 0.5;
  var MIX = {
    flash: { voice: 0, bed: 0 },
    whisper: { voice: 0.35, bed: 0.06 },
    silent: { voice: 0.05, bed: 0.04 } // ordinary speech, very quiet; no hidden or ultrasonic tones
  };
  var BED_LOWPASS_HZ = 900;
  var MAX_LINES = 100;
  var MAX_LINE = 140;
  var MAX_NAME = 40;
  var CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  var CODE_RE = /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/;
  var DEFAULTS = { mode: 'flash', speed: 'normal', minutes: 10 };

  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
  function has(arr, v) { for (var i = 0; i < arr.length; i++) if (arr[i] === v) return true; return false; }

  // ---------- Gurbani is never used as affirmation text ----------
  var GURBANI_MARKS = /[॥ੴ]|ਵਾਹਿਗੁਰੂ|ਸਤਿ ?ਨਾਮੁ|waheguru|vaheguru|wahiguru|vahiguru|satnam/i;
  var ROMAN_MOOL_MANTAR = [
    /\b(ik|ek|ikk)\s*o+a?n+g?\s*kaa?r\b/, /\bsat+i?\s*naa?mu?\b/, /\bkart[aā]a?\s*pur[ae]kh/, /\bnirbh[ao]u\b.*\bnirvai?r\b/,
    /\bakaa?l\s*moo?ra?ti?\b/, /\baj(oo|u)n(i|ee)\s*s(ai|e)bh/, /\bgur\s*pa?ra?saa?di?\b/, /\baad\s*sach\s*jugaad\s*sach\b/
  ];
  function looksLikeGurbani(text) {
    var s = String(text);
    if (GURBANI_MARKS.test(s)) return true;
    var roman = s.toLowerCase().replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ');
    for (var i = 0; i < ROMAN_MOOL_MANTAR.length; i++) if (ROMAN_MOOL_MANTAR[i].test(roman)) return true;
    return false;
  }

  // ---------- lists ----------
  function plain(v, max) {
    if (typeof v !== 'string') return '';
    return v.replace(/<[^>]*>/g, ' ').replace(/[<>]/g, ' ').replace(/[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u2028-\u202E]/g, ' ')
      .replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '').slice(0, max);
  }
  function cleanLines(v) {
    var raw = Object.prototype.toString.call(v) === '[object Array]' ? v : typeof v === 'string' ? v.split(/\r?\n/) : [];
    var out = [];
    for (var i = 0; i < raw.length && out.length < MAX_LINES; i++) {
      var t = plain(raw[i], MAX_LINE);
      if (t && !looksLikeGurbani(t)) out.push(t);
    }
    return out;
  }
  // Any list data (bundled, from the server, or from storage) becomes [{ id, name, lines }] with no empty lists.
  function cleanLists(v) {
    var raw = Object.prototype.toString.call(v) === '[object Array]' ? v : [];
    var out = [], seen = {};
    for (var i = 0; i < raw.length && out.length < 50; i++) {
      var r = raw[i] || {};
      var id = typeof r.id === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(r.id) ? r.id : '';
      var name = plain(r.name, MAX_NAME);
      var lines = cleanLines(r.lines);
      if (!id || !name || !lines.length || seen[id]) continue;
      seen[id] = true;
      out.push({ id: id, name: name, lines: lines });
    }
    return out;
  }
  // The lists the TV offers: the TV collection (from the server when it has been fetched, else the bundled copy),
  // then the lists sent from a phone under this TV's code. Keys keep the two groups apart.
  function listChoices(bundled, server, phone) {
    var tv = server && server.length ? server : bundled;
    var out = [], i;
    for (i = 0; i < tv.length; i++) out.push({ key: 'tv:' + tv[i].id, group: 'tv', name: tv[i].name, lines: tv[i].lines });
    for (i = 0; i < (phone || []).length; i++) out.push({ key: 'phone:' + phone[i].id, group: 'phone', name: phone[i].name, lines: phone[i].lines });
    return out;
  }
  function findChoice(choices, key) {
    for (var i = 0; i < choices.length; i++) if (choices[i].key === key) return choices[i];
    return choices[0] || null;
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
  function cleanSettings(v) {
    var p = v && typeof v === 'object' ? v : {};
    return {
      warned: p.warned === true,
      silentOk: p.silentOk === true,
      code: isCode(p.code) ? p.code : '',
      listKey: typeof p.listKey === 'string' ? p.listKey.slice(0, 60) : '',
      // Silent never comes back by itself: without the deliberate OK it falls back to Flash.
      mode: has(MODES, p.mode) && (p.mode !== 'silent' || p.silentOk === true) ? p.mode : DEFAULTS.mode,
      speed: SPEEDS.hasOwnProperty(p.speed) ? p.speed : DEFAULTS.speed,
      minutes: has(TIMERS, p.minutes) ? p.minutes : DEFAULTS.minutes,
      apiUrl: cleanApiUrl(p.apiUrl),
      serverLists: cleanLists(p.serverLists),
      phoneLists: cleanLists(p.phoneLists),
      listsAt: typeof p.listsAt === 'number' && p.listsAt > 0 ? p.listsAt : 0
    };
  }

  // ---------- timing ----------
  // The time from one word to the next, never shorter than the 3-per-second cap allows.
  function safeInterval(ms) { return Math.max(MIN_INTERVAL_MS, typeof ms === 'number' && ms > 0 ? ms : SPEEDS.normal); }
  // One word's life: fade in, hold, fade out, then a short rest with nothing on screen.
  function flashPlan(interval) {
    var iv = safeInterval(interval);
    var visible = Math.round(iv * 0.8);
    var fade = Math.min(FADE_MS, Math.floor(visible / 3));
    return { interval: iv, fadeIn: fade, hold: visible - 2 * fade, fadeOut: fade, rest: iv - visible };
  }
  function smooth(x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }
  function opacityAt(into, plan) {
    if (into < plan.fadeIn) return MAX_OPACITY * smooth(into / plan.fadeIn);
    if (into < plan.fadeIn + plan.hold) return MAX_OPACITY;
    var o = into - plan.fadeIn - plan.hold;
    if (o < plan.fadeOut) return MAX_OPACITY * (1 - smooth(o / plan.fadeOut));
    return 0;
  }
  // Where a session is after `elapsed` ms of playing (pauses are not counted). The words loop until the timer ends.
  function positionAt(count, interval, elapsed, minutes) {
    var plan = flashPlan(interval);
    var total = Math.max(0, minutes) * 60000;
    var t = Math.max(0, elapsed);
    if (!count || t >= total) return { flash: -1, index: -1, into: 0, opacity: 0, done: true, left: 0 };
    var flash = Math.floor(t / plan.interval);
    var into = t - flash * plan.interval;
    return { flash: flash, index: flash % count, into: into, opacity: opacityAt(into, plan), done: false, left: total - t };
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
  // Long lines get a smaller size so they still fit, but never below a size readable from 3 metres.
  function wordSize(text) {
    var n = String(text).length;
    return n <= 24 ? 5.6 : n <= 48 ? 4.6 : n <= 90 ? 3.6 : 3;
  }
  function mixFor(mode) {
    var m = MIX[mode] || MIX.flash;
    return { voice: clamp(m.voice, 0, SAFE_MAX), bed: clamp(m.bed, 0, SAFE_MAX), sound: m.voice > 0 || m.bed > 0 };
  }
  // What to tell the person when sound cannot play. Words always keep going.
  function soundNote(mode, speechOk, audioOk) {
    if (!mixFor(mode).sound) return '';
    if (!speechOk && !audioOk) return 'This TV cannot play sound here. The words will still show.';
    if (!speechOk) return 'Spoken words are not available on this TV. The soft background sound and the words still play.';
    if (!audioOk) return 'The background sound is not available on this TV. The voice and the words still play.';
    return '';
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
    MAX_FLASHES_PER_SECOND: MAX_FLASHES_PER_SECOND, MIN_INTERVAL_MS: MIN_INTERVAL_MS, FADE_MS: FADE_MS, MAX_OPACITY: MAX_OPACITY,
    SAFE_MAX: SAFE_MAX, MIX: MIX, BED_LOWPASS_HZ: BED_LOWPASS_HZ, MAX_LINES: MAX_LINES, MAX_LINE: MAX_LINE, MAX_NAME: MAX_NAME,
    CODE_CHARS: CODE_CHARS, DEFAULTS: DEFAULTS,
    looksLikeGurbani: looksLikeGurbani, plain: plain, cleanLines: cleanLines, cleanLists: cleanLists, listChoices: listChoices, findChoice: findChoice,
    makeCode: makeCode, isCode: isCode, spacedCode: spacedCode, cleanApiUrl: cleanApiUrl, cleanSettings: cleanSettings,
    safeInterval: safeInterval, flashPlan: flashPlan, opacityAt: opacityAt, positionAt: positionAt, flashLimiter: flashLimiter,
    maxPerSecond: maxPerSecond, remaining: remaining, wordSize: wordSize, mixFor: mixFor, soundNote: soundNote,
    keyAction: keyAction, pickNext: pickNext
  };
});
