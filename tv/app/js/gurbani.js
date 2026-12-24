// Does a line read like Gurbani? Then it is not used as an affirmation on the TV. The TV page (js/logic.js) and the server
// (backend/tvsync.js) both ask here. It is the phone app's rule, src/affirmations/gurbani.ts and looksLikeGurbani in
// src/affirmations/logic.ts, written again in plain ES5 for older TV browsers: the reasons behind each part are told there.
// Change it there first, then here: tv/tests/gurbani.test.mjs holds the two to the same words and the same answers.
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.TVGurbani = api;
})(this, function () {
  'use strict';

  var MARKS = /[॥ੴ]|ਵਾਹ[ਿੇ]?ਗੁਰੂ|ਸਤਿ? ?ਨਾਮੁ?|व[ाॉ]ह[िे]?गुर[ुू]|सति? ?नामु?|waheguru|vaheguru|wahiguru|vahiguru|satnam/i;
  var ROMAN_MOOL_MANTAR = [
    /\b(ik|ek|ikk)\s*o+a?n+g?\s*kaa?r\b/,
    /\bsat+i?\s*naa?mu?\b/,
    /\bkart[aā]a?\s*pur[ae]kh/,
    /\bnirbh[ao]u\b.*\bnirvai?r\b/,
    /\bakaa?l\s*moo?ra?ti?\b/,
    /\baj(oo|u)n(i|ee)\s*s(ai|e)bh/,
    /\bgur\s*pa?ra?saa?di?\b/,
    /\baad\s*sach\s*jugaad\s*sach\b/
  ];
  // Signs of Gurbani beyond doubt: its verse marks, the Mool Mantar's opening words, the Gurmantar.
  function hasMarks(text) {
    var s = String(text);
    if (MARKS.test(s)) return true;
    var roman = s.toLowerCase().replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ');
    for (var i = 0; i < ROMAN_MOOL_MANTAR.length; i++) if (ROMAN_MOOL_MANTAR[i].test(roman)) return true;
    return false;
  }

  // Words Gurbani uses and everyday speech does not; words found in both; words that show it is somebody's own sentence.
  var OWN = 'nanak nanku satigur satgur gurmukh manmukh prabh parabrahm parmesar paramesur gobind govind gopal murar ' +
    'niranjan bhavjal bhavajal saranagat sarnagat simrau simrat dhiaiai dhiaae dhiavai dhiai japiai tisai kisai ' +
    'hovai hovee hovai jaanai janai paavai pavai karai aavai javai bhaavai milai utarai basai vasai rahai kahai ' +
    'deh lehi mahala mahalaa salok shalok pauri rahau raharas astpadi asatpadi chhant ashtpadi bairagi antarjami ' +
    'hukmai hukami rajai sahas siaanpa kudrat kamavai kamaiai gaviai suniai maniai sachiar anhad anahad panch ' +
    'dukhbhanjan bohith bhagvant kilbikh sagal agam agochar';
  var SHARED = 'har naam nam sach sache sachai sabad shabad sabd hukam kirpa charan saran saadh sadh bhagat bhagti jap japu ' +
    'japo japai jan jeeo jio jia tis tisu jis jin mohi tohi mo tu tudh tujh hau re re bin binu kar kari kou kachhu ' +
    'koi sabh gur guru amrit sukh dukh man manu tan dhan jal jam kaal kal maya maia moh haumai lobh krodh birha ' +
    'prasad parsad gun gavai gaavai daas das rain bhau bhae anand karam dharam gian mukat mukti darsan sohila avar ' +
    'siu kiu jit soi hoi sabhe sabhi jehaa tehaa kant preetam preet janam vijog bijog rog sog bhog ras rang nit ' +
    'raam bisar visar vin kirat sohai agai saadhoo sadhu narak salaah nirmal suhaavee suhaavaa suhavi ratan ' +
    'charnee charni piaar piaaraa sansaar saagar dehee bhram baahar bikhiaa jaai laagaa lagai doojai prem thakur ' +
    'bhana bhane sarbat jot saroop';
  var EVERYDAY = 'the i my me am is are was be been a an and or of to in on for with from you your we our us it this that will ' +
    'can have has not all today day life love calm god guru\'s do let every gurmukhi guru main mein hoon hun haan ' +
    'han hain nahi nahin raha rahi rahe hu nu da di aur ke liye aaj ajj roz mujhe mainu menu apne apna apni sakda ' +
    'sakdi sakta sakti karda kardi karta karti gya gaya hunda hundi';
  var NOUN_AI = 'bhai chai khai jai achhai achai sachai safai padhai parhai ladai larai kamai badhai vadhai bhalai gehrai mehngai unchai mumbai dubai thai bonsai samurai rai';

  function plain(word) {
    return word.toLowerCase().replace(/[^a-z]/g, '')
    .replace(/chh/g, 'c').replace(/([bcdgjkt])h/g, '$1').replace(/ph/g, 'f').replace(/sh/g, 's').replace(/w/g, 'v').replace(/z/g, 'j').replace(/q/g, 'k').replace(/([^aeiou])\1+/g, '$1')
    .replace(/ee|ii|y$/g, 'I').replace(/oo|uu/g, 'U').replace(/ai|ay|ae/g, 'E').replace(/au|ou|ao/g, 'O')
    .replace(/a/g, '').replace(/([a-z])[iu]$/, '$1').replace(/I/g, 'i').replace(/U/g, 'u');
  }
  function has(set, w) { return Object.prototype.hasOwnProperty.call(set, w); }
  function setOf(list) { var o = {}; for (var i = 0; i < list.length; i++) o[list[i]] = 1; return o; }
  function plainSet(list) {
    var o = {};
    for (var i = 0; i < list.length; i++) { var p = plain(list[i]); if (p.length > 1) o[p] = 1; }
    return o;
  }
  var OWN_SET = plainSet(OWN.split(' '));
  var SHARED_SET = plainSet(SHARED.split(' ').filter(function (w) { return w.length > 2; }));
  var EVERYDAY_SET = setOf(EVERYDAY.split(' '));
  var NOUN_AI_SET = plainSet(NOUN_AI.split(' '));

  var NUKTA = /[\u0A3C\u093C\u200B-\u200D\u2060\uFEFF]/g;
  function isDevanagari(c) { return c >= 0x0900 && c <= 0x097f; }
  function isGurmukhi(c) { return c >= 0x0a00 && c <= 0x0a7f; }
  function toGurmukhi(s) {
    var out = '';
    for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); out += isDevanagari(c) ? String.fromCharCode(c + 0x100) : s.charAt(i); }
    return out;
  }
  var LETTERS = {
  'ਅ': 'a', 'ਆ': 'aa', 'ਇ': 'i', 'ਈ': 'ee', 'ਉ': 'u', 'ਊ': 'oo', 'ਏ': 'e', 'ਐ': 'ai', 'ਓ': 'o', 'ਔ': 'au', 'ਕ': 'k', 'ਖ': 'kh', 'ਗ': 'g', 'ਘ': 'gh', 'ਙ': 'n', 'ਚ': 'ch', 'ਛ': 'chh', 'ਜ': 'j', 'ਝ': 'jh', 'ਞ': 'n',
  'ਟ': 't', 'ਠ': 'th', 'ਡ': 'd', 'ਢ': 'dh', 'ਣ': 'n', 'ਤ': 't', 'ਥ': 'th', 'ਦ': 'd', 'ਧ': 'dh', 'ਨ': 'n', 'ਪ': 'p', 'ਫ': 'ph', 'ਬ': 'b', 'ਭ': 'bh', 'ਮ': 'm', 'ਯ': 'y', 'ਰ': 'r', 'ਲ': 'l', 'ਵ': 'v', 'ੜ': 'r', 'ਸ': 's', 'ਹ': 'h',
  'ਾ': 'aa', 'ਿ': 'i', 'ੀ': 'ee', 'ੁ': 'u', 'ੂ': 'oo', 'ੇ': 'e', 'ੈ': 'ai', 'ੋ': 'o', 'ੌ': 'au', 'ੰ': 'n', 'ਂ': 'n'
  };
  function roman(gurmukhi) {
    var out = '';
    for (var i = 0; i < gurmukhi.length; i++) { var ch = gurmukhi.charAt(i); out += has(LETTERS, ch) ? LETTERS[ch] : ch === '\u0A36' || ch === '\u0A37' ? 's' : ''; }
    return out;
  }

  var HINDI_I = /(ਤਿ|ਧਿ|ਦਿ|ਨਿ|ਟਿ|ਣਿ|ਠਿ|ਕਿ|ਮਿ|ਵਿ|ਲਿ|ਭਿ|ਪਿ|ਸ਼ਿ|\u0A37ਿ|\u0A36ਿ)$/;
  var HINDI_U = /(ਸ੍ਤੁ|ਨ੍ਤੁ|ੰਤੁ|ਂਤੁ|ਤ੍ਰੁ|ਤ੍ਯੁ|ਲੁ|ਸੁ|ਸ਼ੁ|\u0A36ੁ|\u0A37ੁ|ਯੁ|ਸ਼੍ਰੁ|\u0A36੍ਰੁ|ਕ੍\u0A37ੁ|ਣੁ|\u0A37੍ਣੁ)$|^(ਸਾਧੁ|ਗੁਰੁ|ਪ੍ਰਭੁ|ਬਿੰਦੁ|ਬਿਨ੍ਦੁ|ਸਿੰਧੁ|ਬੰਧੁ|ਮਧੁ|\u0A0Bਤੁ|ਹੇਤੁ|ਸੇਤੁ|ਧਾਤੁ|ਰਾਹੁ|ਬਾਹੁ|ਭਾਨੁ|ਲਘੁ|ਰਘੁ|ਮਨੁ|ਤੁ|ਕੇਤੁ|ਜਾਦੁ|ਤੰਤੁ|ਅਨੁ|ਬਹੁ)$/;
  var PLAIN_AI = /(ਭੈ|ਜੈ|ਹੈ|ਮੈ|ਸ਼ੈ|ਪੈ|ਲੈ|ਰੁਪੈ|ਪਰਲੈ|ਉਦੈ|ਤੈ|ਕੈ|ਨੈ|\u0A36ੈ|\u0A37ੈ)$/;
  var TODAY = /[\u0A71\u0901]|[\u0A38\u0A16\u0A17\u0A1C\u0A2B\u0A32]\u0A3C|[\u0915-\u0917\u091C\u092B]\u093C/;
  var TODAY_WORDS = setOf('ਹਾਂ ਨੂੰ ਵਿਚ ਅਤੇ ਤੇ ਨਹੀਂ ਮੈਂ ਤੁਸੀਂ ਅਸੀਂ ਹਨ ਸੀ ਦਾ ਦੀ ਦੇ ਲਈ ਕਰੋ ਹੋਇਆ हूं में और नहीं मैं हम आप हैं यह लिए करें रहा रही'.split(' '));
  var NOT_THESE = setOf('ਹਰ ਅਧਿਆਇ ਸੰਗ੍ਰਹਿ'.split(' '));

  function nativeScore(raw, hindi, today) {
    var n = 0, said = {};
    for (var i = 0; i < raw.length; i++) {
      var w = raw[i].replace(NUKTA, '');
      if (has(NOT_THESE, w)) continue;
      var letters = (w.match(/[ਅ-ਹੜ]/g) || []).length;
      if (/(ਹਿ|ਹੁ)$/.test(w) && letters > 1 && !HINDI_U.test(w)) n += 2;
      else if (/ਿ$/.test(w) && w !== 'ਕਿ') n += hindi ? (HINDI_I.test(w) ? 0 : letters > 1 ? 1.5 : 0) : letters > 1 ? 2 : 0;
      else if (/ੁ$/.test(w)) n += letters > 1 && !(hindi && HINDI_U.test(w)) ? (hindi ? 1.5 : 2) : 0;
      else if (/ੈ$/.test(w) && letters > 1 && !PLAIN_AI.test(w)) n += 2;
      var p = plain(roman(w));
      if (has(OWN_SET, p)) n += 2;
      else if (!today && has(SHARED_SET, p) && !has(said, p)) { said[p] = 1; n += 0.75; }
    }
    return n;
  }
  function form(s, how) { try { return s.normalize ? s.normalize(how) : s; } catch (e) { return s; } }

  function readsLikeGurbani(text) {
    var s = form(String(text === undefined || text === null ? '' : text), 'NFC');
    var typed = s.replace(NUKTA, '').split(/[^\u0900-\u0963\u0A00-\u0A7F]+/).filter(Boolean);
    if (typed.length) {
      var dev = typed.some(function (w) { return isDevanagari(w.charCodeAt(0)); }), gur = typed.some(function (w) { return isGurmukhi(w.charCodeAt(0)); });
      var today = TODAY.test(form(s, 'NFD')) || typed.some(function (w) { return has(TODAY_WORDS, w); });
      if (nativeScore(typed.map(toGurmukhi), dev && !gur, today) >= (today ? 4 : 2)) return true;
    }
    var words = s.toLowerCase().replace(/\(([a-z])\)/g, '$1').split(/[^a-z']+/).filter(Boolean);
    if (words.length < 2) return false;
    var own = 0, score = 0, said = {};
    for (var i = 0; i < words.length; i++) {
      var w = words[i], p = plain(w);
      if (has(EVERYDAY_SET, w)) own++;
      if (/(ee|i|e)ai$/.test(w)) score += 2;
      else if (/[^aeiou]ai$/.test(w) && w.length > 3 && !has(NOUN_AI_SET, p)) score += 1;
      if (has(OWN_SET, p)) score += 2;
      else if (w.length > 2 && !has(EVERYDAY_SET, w) && !/[^aeiou]ai$/.test(w) && has(SHARED_SET, p) && !has(said, p)) { said[p] = 1; score += 1; }
    }
    return score >= (own ? 3 + own : Math.max(2, Math.ceil(words.length / 5)));
  }

  return { hasMarks: hasMarks, readsLikeGurbani: readsLikeGurbani, looksLikeGurbani: function (text) { return hasMarks(text) || readsLikeGurbani(text); },
    words: { OWN: OWN, SHARED: SHARED, EVERYDAY: EVERYDAY, NOUN_AI: NOUN_AI } };
});
