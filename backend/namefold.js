// Spelling fold for people's names, shared by the app (src/raginame/logic.ts, feat_clean_names) and the server
// (backend/raginames.js): Avtar / Aavtar / Awtar, Singh / Sing, Harjinder / Harjender are one.
function foldLatin(w) {
  let s = w.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
  s = s.replace(/^(sin?g?h?a?)$/, 'singh').replace(/^sngh$/, 'singh').replace(/^(kaur|kour|kaor|kor)$/, 'kaur');
  s = s.replace(/ee|ii/g, 'i').replace(/oo|uu/g, 'u').replace(/aa/g, 'a').replace(/w/g, 'v').replace(/e/g, 'i');
  s = s.replace(/([bcdfghjklmnpqrstvxyz])\1+/g, '$1').replace(/([bcdgjkpt])h/g, '$1');
  return s;
}

module.exports = { foldLatin };
