// The words of the alerts this server sends (backend/alerts.js), in the person's app language. Headlines and papers' names
// are the papers' own. No Gurbani is ever in an alert.
// NATIVE CHECK NEEDED: the Punjabi and Hindi lines are drafts (listed in docs/NATIVE-READER-LIST.md). The two Hukamnama
// lines are the ones the app's own daily reminder uses (src/chrome/shellStrings.ts).
'use strict';
const WORDS = {
  one: { en: '{name}: {n} new stories', pa: '{name}: {n} ਨਵੀਆਂ ਖ਼ਬਰਾਂ', hi: '{name}: {n} नई ख़बरें' },
  many: { en: '{name} and {m} more: {n} new stories', pa: '{name} ਅਤੇ {m} ਹੋਰ: {n} ਨਵੀਆਂ ਖ਼ਬਰਾਂ', hi: '{name} और {m} अन्य: {n} नई ख़बरें' },
  hukamTitle: { en: 'Daily Hukamnama', pa: 'ਰੋਜ਼ਾਨਾ ਹੁਕਮਨਾਮਾ', hi: 'रोज़ का हुकमनामा' },
  hukamBody: { en: "Today's Hukamnama is ready to read.", pa: 'ਅੱਜ ਦਾ ਹੁਕਮਨਾਮਾ ਪੜ੍ਹਨ ਲਈ ਤਿਆਰ ਹੈ।', hi: 'आज का हुकमनामा पढ़ने के लिए तैयार है।' },
};
const say = (lang, key, v = {}) => (WORDS[key][lang] || WORDS[key].en).replace(/\{(\w+)\}/g, (m, k) => (k in v ? String(v[k]) : m));
module.exports = { WORDS, say };
