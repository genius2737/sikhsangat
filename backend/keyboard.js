// In-app keyboard (feat_keyboard, off by default): the key layouts, Phonetic typing and the text edits, in one copy.
// Zero dependencies. Used by the app (src/keyboard, through backend/keyboard.d.ts) and inlined into the admin dashboard
// by sendAdmin in server.js (browser: window.SSKeyboard), so a key types the same letters on the phone and on the
// dashboard. Original layouts: English QWERTY; Hindi in the InScript arrangement (matras on the left hand, consonants on
// the right, a conjunct row on Shift); Punjabi in the same arrangement for Gurmukhi (matras, adhak, tippi, bindi, the
// nukta letters and pairin on Shift).
//
// Every key and every edit is in Unicode NFC, the same form the search (src/search/logic.ts) and BaniDB use. In NFC the
// nukta letters are two code points (ਸ + ਼, क + ़), so text typed here matches text from anywhere else.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    const K = factory();
    module.exports = K;
    // Named one by one so the app's .ts files (run by Node in the tests) can import them by name.
    module.exports.LANGS = K.LANGS; module.exports.LANG_LABEL = K.LANG_LABEL; module.exports.LANG_NAME = K.LANG_NAME;
    module.exports.PAGES = K.PAGES; module.exports.MODES = K.MODES; module.exports.LAYOUTS = K.LAYOUTS;
    module.exports.keysFor = K.keysFor; module.exports.keyFace = K.keyFace; module.exports.isMark = K.isMark;
    module.exports.nextLang = K.nextLang; module.exports.transliterate = K.transliterate; module.exports.isPhoneticKey = K.isPhoneticKey;
    module.exports.state = K.state; module.exports.insert = K.insert; module.exports.backspace = K.backspace;
    module.exports.typeKey = K.typeKey; module.exports.cleanPrefs = K.cleanPrefs; module.exports.cleanMode = K.cleanMode;
    module.exports.startFor = K.startFor; module.exports.scriptOf = K.scriptOf;
    module.exports.SWITCHER = K.SWITCHER; module.exports.SWITCH_LABEL = K.SWITCH_LABEL; module.exports.LETTER_ROWS = K.LETTER_ROWS;
    module.exports.toGurmukhi = K.toGurmukhi; module.exports.asciiDigits = K.asciiDigits;
  } else root.SSKeyboard = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const LANGS = ['en', 'hi', 'pa'];
  // On the language key and in the panel's header.
  const LANG_LABEL = { en: 'EN', hi: 'हि', pa: 'ਪੰ' };
  const LANG_NAME = { en: 'English', hi: 'हिन्दी Hindi', pa: 'ਪੰਜਾਬੀ Punjabi' };
  const PAGES = ['base', 'shift', 'symbols'];
  const MODES = ['device', 'app'];

  const nfc = (s) => String(s).normalize('NFC');
  // A row is written as keys separated by single spaces (a key can be more than one letter: क्ष, ਸ਼, ੍ਰ).
  const row = (s) => s.split(' ').filter(Boolean).map(nfc);
  const rows = (list) => list.map(row);

  const EN_BASE = ['q w e r t y u i o p', 'a s d f g h j k l', 'z x c v b n m'];
  const LAYOUTS = {
    en: {
      base: rows(EN_BASE),
      shift: rows(EN_BASE.map((r) => r.toUpperCase())),
      symbols: rows(['1 2 3 4 5 6 7 8 9 0', '@ # ₹ & * - + = ( )', '! " \' : ; / ? , .']),
    },
    hi: {
      base: rows([
        'ौ ै ा ी ू ब ह ग द ज ड',
        'ो े ् ि ु प र क त च ट',
        'ॉ ं म न व ल स य ़',
      ]),
      shift: rows([
        'क्ष त्र ज्ञ श्र ्र र्',
        'औ ऐ आ ई ऊ भ ङ घ ध झ ढ',
        'ओ ए अ इ उ फ ञ ख थ छ ठ',
        'ँ ण श ष ळ ऋ ृ ः ऑ',
      ]),
      symbols: rows(['१ २ ३ ४ ५ ६ ७ ८ ९ ०', '1 2 3 4 5 6 7 8 9 0', '@ # ₹ & - + ( ) ? !', '। ॥ ॐ , . : ; / "']),
    },
    pa: {
      base: rows([
        'ੌ ੈ ਾ ੀ ੂ ਬ ਹ ਗ ਦ ਜ ਡ',
        'ੋ ੇ ੍ ਿ ੁ ਪ ਰ ਕ ਤ ਚ ਟ',
        'ਂ ੰ ੱ ਮ ਨ ਵ ਲ ਸ ਯ',
      ]),
      shift: rows([
        'ਸ਼ ਖ਼ ਗ਼ ਜ਼ ਫ਼ ਲ਼ ਼',
        'ਔ ਐ ਆ ਈ ਊ ਭ ਙ ਘ ਧ ਝ ਢ',
        'ਓ ਏ ਅ ਇ ਉ ਫ ੜ ਖ ਥ ਛ ਠ',
        'ੳ ੲ ਣ ਞ ੍ਰ ੍ਹ ੍ਵ ੴ',
      ]),
      symbols: rows(['੧ ੨ ੩ ੪ ੫ ੬ ੭ ੮ ੯ ੦', '1 2 3 4 5 6 7 8 9 0', '@ # ₹ & - + ( ) ? !', '। ॥ ੴ , . : ; / "']),
    },
  };

  // Three keypads (feat_keypads): the switcher's order and names. Punjabi first; it is also the default.
  const SWITCHER = ['pa', 'en', 'hi'];
  const SWITCH_LABEL = { pa: 'ਪੰਜਾਬੀ', en: 'English', hi: 'हिन्दी' };
  // The letter keypad (first-letter search): the 35 letters in their usual rows, the Devanagari letters in the same
  // places (so the third row of one is the third row of the other), and the English letters.
  const LETTER_ROWS = {
    pa: rows(['ੳ ਅ ੲ ਸ ਹ', 'ਕ ਖ ਗ ਘ ਙ', 'ਚ ਛ ਜ ਝ ਞ', 'ਟ ਠ ਡ ਢ ਣ', 'ਤ ਥ ਦ ਧ ਨ', 'ਪ ਫ ਬ ਭ ਮ', 'ਯ ਰ ਲ ਵ ੜ']),
    en: rows(EN_BASE),
    hi: rows(['उ अ इ स ह', 'क ख ग घ ङ', 'च छ ज झ ञ', 'ट ठ ड ढ ण', 'त थ द ध न', 'प फ ब भ म', 'य र ल व ड़']),
  };

  // Devanagari written as Gurmukhi, for searching Gurbani only (never for showing it). The two Unicode blocks run in
  // the same order, 0x100 apart; the rest are the letters Gurmukhi writes another way. Other text is not touched.
  const TO_PA = { 'ऋ': 'ਰਿ', 'ृ': '੍ਰਿ', 'ष': 'ਸ਼', 'ऑ': 'ਆ', 'ॉ': 'ਾ', 'ऍ': 'ਐ', 'ॅ': 'ੈ', 'ऎ': 'ਏ', 'ॆ': 'ੇ', 'ऒ': 'ਓ', 'ॊ': 'ੋ', 'ँ': 'ਂ', 'ॐ': 'ੴ' };
  function toGurmukhi(text) {
    const s = String(text == null ? '' : text);
    if (!/[ऀ-ॣ०-ॿ]/.test(s)) return s; // ।॥ (U+0964, U+0965) are Gurmukhi's too
    let out = '';
    for (const ch of s.normalize('NFD').replace(/ड़/g, 'ੜ')) {
      const c = ch.codePointAt(0);
      if (ch === 'ं') out += BINDI_AFTER.includes(out.slice(-1)) ? 'ਂ' : 'ੰ';
      else if (TO_PA[ch]) out += TO_PA[ch];
      else if (c >= 0x0900 && c <= 0x097f && c !== 0x0964 && c !== 0x0965) out += String.fromCodePoint(c + 0x100);
      else out += ch;
    }
    return nfc(out);
  }
  // ੦-੯ and ०-९ as 0-9, for number boxes.
  const asciiDigits = (text) => String(text == null ? '' : text).replace(/[੦-੯०-९]/g, (d) => String((d.charCodeAt(0) - 0x66) % 0x80));

  // Keys whose letter sits on another letter (matras, nasal signs, virama, nukta): drawn on a dotted circle.
  const MARK = /^[ऀ-ःऺ-ॏ॑-ॗॢॣਁ-ਃ਼-੍ੑੰੱੵ]/u;
  const isMark = (key) => MARK.test(key);
  // What a key shows: a sign on its own is drawn on a dotted circle (◌ा), the way printed keyboards show it.
  const keyFace = (key) => (isMark(key) ? '◌' + key : key);

  // The rows to draw. In Phonetic mode Hindi and Punjabi type with the English letters (Shift for T D N R L and the long
  // vowels), so the English rows are shown; symbols stay in the chosen language (its digits and danda).
  function keysFor(lang, page, phonetic) {
    const l = LANGS.includes(lang) ? lang : 'en';
    const p = PAGES.includes(page) ? page : 'base';
    if (phonetic && l !== 'en' && p !== 'symbols') return LAYOUTS.en[p];
    return LAYOUTS[l][p];
  }

  const nextLang = (lang) => LANGS[(LANGS.indexOf(lang) + 1) % LANGS.length] || 'en';

  // ---------- Phonetic: roman letters to Devanagari or Gurmukhi, as they are typed ----------
  // Consonants: [Hindi, Punjabi]. Capitals: T D N R L (retroflex), Sh, G K (nukta), Ng Ny. The longest match wins.
  const CONS = {
    kh: ['ख', 'ਖ'], k: ['क', 'ਕ'], gh: ['घ', 'ਘ'], g: ['ग', 'ਗ'], Ng: ['ङ', 'ਙ'],
    chh: ['छ', 'ਛ'], ch: ['च', 'ਚ'], c: ['च', 'ਚ'], jh: ['झ', 'ਝ'], j: ['ज', 'ਜ'], Ny: ['ञ', 'ਞ'],
    Th: ['ठ', 'ਠ'], T: ['ट', 'ਟ'], Dh: ['ढ', 'ਢ'], D: ['ड', 'ਡ'], N: ['ण', 'ਣ'],
    th: ['थ', 'ਥ'], t: ['त', 'ਤ'], dh: ['ध', 'ਧ'], d: ['द', 'ਦ'], n: ['न', 'ਨ'],
    ph: ['फ', 'ਫ'], f: ['फ़', 'ਫ਼'], p: ['प', 'ਪ'], bh: ['भ', 'ਭ'], b: ['ब', 'ਬ'], m: ['म', 'ਮ'],
    y: ['य', 'ਯ'], r: ['र', 'ਰ'], R: ['ड़', 'ੜ'], l: ['ल', 'ਲ'], L: ['ळ', 'ਲ਼'], v: ['व', 'ਵ'], w: ['व', 'ਵ'],
    sh: ['श', 'ਸ਼'], Sh: ['ष', 'ਸ਼'], s: ['स', 'ਸ'], h: ['ह', 'ਹ'],
    z: ['ज़', 'ਜ਼'], q: ['क़', 'ਕ'], x: ['क्ष', 'ਖ਼'], G: ['ग़', 'ਗ਼'], K: ['ख़', 'ਖ਼'],
  };
  // Vowels: [Hindi letter, Hindi matra, Punjabi letter, Punjabi matra]. "a" after a consonant writes nothing.
  const VOW = {
    a: ['अ', '', 'ਅ', ''], aa: ['आ', 'ा', 'ਆ', 'ਾ'], A: ['आ', 'ा', 'ਆ', 'ਾ'],
    i: ['इ', 'ि', 'ਇ', 'ਿ'], ii: ['ई', 'ी', 'ਈ', 'ੀ'], ee: ['ई', 'ी', 'ਈ', 'ੀ'], I: ['ई', 'ी', 'ਈ', 'ੀ'],
    u: ['उ', 'ु', 'ਉ', 'ੁ'], uu: ['ऊ', 'ू', 'ਊ', 'ੂ'], oo: ['ऊ', 'ू', 'ਊ', 'ੂ'], U: ['ऊ', 'ू', 'ਊ', 'ੂ'],
    e: ['ए', 'े', 'ਏ', 'ੇ'], E: ['ए', 'े', 'ਏ', 'ੇ'], ai: ['ऐ', 'ै', 'ਐ', 'ੈ'],
    o: ['ओ', 'ो', 'ਓ', 'ੋ'], O: ['ओ', 'ो', 'ਓ', 'ੋ'], au: ['औ', 'ौ', 'ਔ', 'ੌ'],
    Ri: ['ऋ', 'ृ', 'ਰਿ', '੍ਰਿ'],
  };
  // Signs: M nasal (anusvara, or tippi/bindi), ~ chandrabindu (tippi in Punjabi), H visarga.
  const SIGN = { M: ['ं', null], '~': ['ँ', 'ੰ'], H: ['ः', 'ਃ'] };
  // n before these is a full letter, never a nasal sign (anmol, anhad, kanyaa...).
  const KEEP_N = ['n', 'm', 'y', 'r', 'v', 'w', 'h'];
  // Punjabi: after these the nasal sign is bindi; otherwise tippi.
  const BINDI_AFTER = ['ਾ', 'ੀ', 'ੇ', 'ੈ', 'ੋ', 'ੌ', 'ਆ', 'ਈ', 'ਏ', 'ਐ', 'ਓ', 'ਔ'];

  function tokens(roman) {
    const out = [];
    const s = String(roman);
    let i = 0;
    while (i < s.length) {
      let hit = null;
      for (let n = 3; n >= 1 && !hit; n--) {
        const part = s.slice(i, i + n);
        if (part.length !== n) continue;
        for (const cand of part === part.toLowerCase() ? [part] : [part, part.toLowerCase()]) {
          if (CONS[cand]) { hit = { t: 'c', key: cand, n }; break; }
          if (VOW[cand]) { hit = { t: 'v', key: cand, n }; break; }
          if (SIGN[cand]) { hit = { t: 's', key: cand, n }; break; }
        }
      }
      if (!hit) hit = { t: 'o', key: s[i], n: 1 };
      out.push(hit);
      i += hit.n;
    }
    return out;
  }

  // The whole roman word in Devanagari (hi) or Gurmukhi (pa). Other languages return it unchanged.
  function transliterate(roman, lang) {
    if (lang !== 'hi' && lang !== 'pa') return String(roman);
    const pa = lang === 'pa';
    const tk = tokens(roman);
    let out = '';
    let prev = null; // 'c' a consonant with no vowel yet, 'v' a vowel or sign, null start or after other text
    let last = null; // the last consonant token and what it wrote
    let nasalOk = false; // the last consonant is an n that came straight after a vowel
    let before = ''; // what was written before that n (for tippi or bindi)
    for (const x of tk) {
      if (x.t === 'c') {
        const letter = nfc(CONS[x.key][pa ? 1 : 0]);
        if (prev === 'c' && last) {
          if (last.key === 'n' && nasalOk && !KEEP_N.includes(x.key)) {
            // sangat, panth, singh: the n becomes the nasal sign.
            out = out.slice(0, out.length - last.out.length) + (pa ? (BINDI_AFTER.includes(before.slice(-1)) ? 'ਂ' : 'ੰ') : 'ं') + letter;
          } else if (!pa) {
            out += '्' + letter; // Hindi conjuncts: स्त, प्र, क्क
          } else if (x.key === 'r' || x.key === 'h') {
            out += '੍' + letter; // Punjabi pairin: ਪ੍ਰ, ਨ੍ਹ
          } else if (x.key === last.key) {
            out = out.slice(0, out.length - last.out.length) + 'ੱ' + last.out; // Punjabi adhak: ਪੱਕਾ
          } else {
            out += letter;
          }
        } else {
          out += letter;
        }
        nasalOk = x.key === 'n' && prev === 'v';
        before = out.slice(0, out.length - letter.length);
        last = { key: x.key, out: letter };
        prev = 'c';
      } else if (x.t === 'v') {
        const v = VOW[x.key];
        out += nfc(prev === 'c' ? v[pa ? 3 : 1] : v[pa ? 2 : 0]);
        prev = 'v'; last = null; nasalOk = false;
      } else if (x.t === 's') {
        let sign = SIGN[x.key][pa ? 1 : 0];
        if (sign === null) sign = BINDI_AFTER.includes(out.slice(-1)) ? 'ਂ' : 'ੰ';
        out += sign;
        prev = 'v'; last = null; nasalOk = false;
      } else {
        out += x.key;
        prev = null; last = null; nasalOk = false;
      }
    }
    return nfc(out);
  }

  // A key that Phonetic mode spells (letters and ~); everything else is typed as it is and ends the word.
  const isPhoneticKey = (key) => /^[A-Za-z~]$/.test(key);

  // ---------- Edits ----------
  // An edit state: the text, the selection [start, end) and, in Phonetic mode, the roman letters of the word being
  // spelt (its transliteration sits just before the cursor). Every function returns a new state; a change that would
  // go past maxLength returns the state unchanged.
  function state(text, start, end, roman) {
    const t = String(text == null ? '' : text);
    const len = t.length;
    const a = Math.max(0, Math.min(len, Number.isFinite(start) ? start : len));
    const b = Math.max(a, Math.min(len, Number.isFinite(end) ? end : a));
    return { text: t, start: a, end: b, roman: typeof roman === 'string' ? roman : '' };
  }
  const fits = (text, maxLength) => !(Number.isFinite(maxLength) && maxLength > 0 && text.length > maxLength);

  function insert(st, s, maxLength) {
    const add = nfc(s);
    const head = st.text.slice(0, st.start);
    const text = head + add + st.text.slice(st.end);
    if (!fits(text, maxLength)) return st;
    const at = head.length + add.length;
    return { text, start: at, end: at, roman: '' };
  }

  // One code point before the cursor (so a matra or a nukta can be taken off on its own), or the selection.
  // In Phonetic mode the last roman letter goes first and the word is spelt again.
  function backspace(st, lang) {
    if (st.start !== st.end) return { text: st.text.slice(0, st.start) + st.text.slice(st.end), start: st.start, end: st.start, roman: '' };
    if (st.roman && (lang === 'hi' || lang === 'pa')) {
      const old = transliterate(st.roman, lang);
      const from = st.start - old.length;
      if (from >= 0 && st.text.slice(from, st.start) === old) {
        const roman = st.roman.slice(0, -1);
        const now = transliterate(roman, lang);
        const text = st.text.slice(0, from) + now + st.text.slice(st.start);
        return { text, start: from + now.length, end: from + now.length, roman };
      }
    }
    if (st.start === 0) return { ...st, roman: '' };
    const code = st.text.charCodeAt(st.start - 1);
    const n = code >= 0xdc00 && code <= 0xdfff && st.start > 1 ? 2 : 1;
    const at = st.start - n;
    return { text: st.text.slice(0, at) + st.text.slice(st.start), start: at, end: at, roman: '' };
  }

  // A key press. opts: { lang, phonetic, maxLength }.
  function typeKey(st, key, opts) {
    const o = opts || {};
    const lang = o.lang;
    if (o.phonetic && (lang === 'hi' || lang === 'pa') && isPhoneticKey(key)) {
      const old = st.roman ? transliterate(st.roman, lang) : '';
      const from = st.start - old.length;
      const fresh = !st.roman || st.start !== st.end || from < 0 || st.text.slice(from, st.start) !== old;
      const roman = (fresh ? '' : st.roman) + key;
      const now = transliterate(roman, lang);
      const head = fresh ? st.text.slice(0, st.start) : st.text.slice(0, from);
      const text = head + now + st.text.slice(st.end);
      if (!fits(text, o.maxLength)) return st;
      return { text, start: head.length + now.length, end: head.length + now.length, roman };
    }
    return insert(st, key, o.maxLength);
  }

  // ---------- Saved choices ----------
  // The language and Phonetic switch, kept on the device only. Anything odd falls back to the given language (English,
  // or Punjabi with the three-keypad switcher), Phonetic off.
  function cleanPrefs(raw, fallback) {
    const r = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    return { lang: LANGS.includes(r.lang) ? r.lang : LANGS.includes(fallback) ? fallback : 'en', phonetic: r.phonetic === true };
  }
  // Settings: the phone's own keyboard (the default) or the in-app keyboard on every box.
  const cleanMode = (v) => (v === 'app' ? 'app' : 'device');

  // Boxes for an email, a web address, a number or a password open on English (or on symbols for numbers) without
  // changing the language chosen for the rest of the app.
  function startFor(prefs, kind, fallback) {
    const p = cleanPrefs(prefs, fallback);
    if (kind === 'number') return { lang: 'en', page: 'symbols', phonetic: false };
    if (kind === 'latin') return { lang: 'en', page: 'base', phonetic: false };
    return { lang: p.lang, page: 'base', phonetic: p.phonetic };
  }

  // Which script a text is mostly in, for the font that has its letters: 'pa' Gurmukhi, 'hi' Devanagari, '' other.
  function scriptOf(text) {
    let pa = 0, hi = 0;
    for (const ch of String(text == null ? '' : text)) {
      const c = ch.codePointAt(0);
      if (c >= 0x0a00 && c <= 0x0a7f) pa++;
      else if (c >= 0x0900 && c <= 0x097f) hi++;
    }
    if (!pa && !hi) return '';
    return pa >= hi ? 'pa' : 'hi';
  }

  return {
    LANGS, LANG_LABEL, LANG_NAME, PAGES, MODES, LAYOUTS,
    keysFor, keyFace, isMark, nextLang, transliterate, isPhoneticKey,
    state, insert, backspace, typeKey, cleanPrefs, cleanMode, startFor, scriptOf,
    SWITCHER, SWITCH_LABEL, LETTER_ROWS, toGurmukhi, asciiDigits,
  };
}));
