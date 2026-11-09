// Gurmukhi to the 31 letters of the mms-300m forced-alignment model. The same romanizer as the SGGS toolkit's core.js
// (C:SGGS_Sharedcore.js), copied unchanged so text letters here match the letters the batch model scores.
const VOCAB = {"<blank>":0,"<pad>":1,"</s>":2,"<unk>":3,"a":4,"i":5,"e":6,"n":7,"o":8,"u":9,"t":10,"s":11,"r":12,"m":13,"k":14,"l":15,"d":16,"g":17,"h":18,"y":19,"b":20,"p":21,"w":22,"c":23,"v":24,"j":25,"z":26,"f":27,"'":28,"q":29,"x":30};
const CONS = {'ਕ':'k','ਖ':'kh','ਗ':'g','ਘ':'gh','ਙ':'n','ਚ':'ch','ਛ':'chh','ਜ':'j','ਝ':'jh','ਞ':'n','ਟ':'t','ਠ':'th','ਡ':'d','ਢ':'dh','ਣ':'n','ਤ':'t','ਥ':'th','ਦ':'d','ਧ':'dh','ਨ':'n','ਪ':'p','ਫ':'f','ਬ':'b','ਭ':'bh','ਮ':'m','ਯ':'y','ਰ':'r','ਲ':'l','ਵ':'v','ੜ':'r','ਸ':'s','ਹ':'h','ਸ਼':'sh','ਖ਼':'kh','ਗ਼':'g','ਜ਼':'z','ਫ਼':'f','ਲ਼':'l'};
const CARRIER = {'ੳ':'u','ਅ':'a','ੲ':'i','ਉ':'u','ਊ':'u','ਆ':'a','ਇ':'i','ਈ':'i','ਏ':'e','ਐ':'ai','ਓ':'o','ਔ':'au'};
const MATRA = {'ਾ':'a','ਿ':'i','ੀ':'i','ੁ':'u','ੂ':'u','ੇ':'e','ੈ':'ai','ੋ':'o','ੌ':'au'};
const NASAL = new Set(['ਂ','ੰ','ਁ']);
function isMarkerWord(w){ return !/[ਅ-ਹਖ਼-ਫ਼ੲੳੴ]/.test(w); }
// Gurmukhi word -> lowercase letters from VOCAB (no spaces)
function romanize(word){
  let s = word.normalize('NFC');
  // recompose nukta forms
  s = s.replace(/ਸ਼/g,'ਸ਼').replace(/ਖ਼/g,'ਖ਼').replace(/ਗ਼/g,'ਗ਼').replace(/ਜ਼/g,'ਜ਼').replace(/ਫ਼/g,'ਫ਼').replace(/ਲ਼/g,'ਲ਼');
  const ch = Array.from(s);
  let out = '';
  for (let i = 0; i < ch.length; i++) {
    const c = ch[i];
    if (c === 'ੴ') { out += 'ikonkar'; continue; }
    if (CARRIER[c]) { out += CARRIER[c]; continue; }
    if (CONS[c]) {
      let r = CONS[c];
      let j = i + 1;
      let dbl = false;
      // adhak before consonant handled below; collect following signs
      let vowel = '';
      let sawHalant = false;
      while (j < ch.length) {
        const d = ch[j];
        if (d === '਼') { j++; continue; }
        if (MATRA[d]) { vowel = MATRA[d]; j++; continue; }
        if (NASAL.has(d)) { vowel += 'n'; j++; continue; }
        if (d === 'ੱ') { j++; continue; }
        if (d === '੍') { sawHalant = true; j++; break; }
        break;
      }
      out += r;
      if (sawHalant) { i = j - 1; continue; } // subjoined next consonant follows, no vowel
      const atEnd = (j >= ch.length);
      if (vowel && atEnd && (vowel === 'i' || vowel === 'u') && ch.slice(i+1,j).some(x=>x==='ਿ'||x==='ੁ')) { /* silent final short vowel */ }
      else if (vowel) out += vowel;
      else if (j < ch.length && !/[਼]/.test(ch[j]) && CONS[ch[j]] !== undefined) out += 'a';
      else if (j < ch.length && ch[j] === 'ੱ') out += 'a';
      i = j - 1;
      continue;
    }
    if (c === 'ੱ') { // adhak: double next consonant
      const n = ch[i + 1]; if (n && CONS[n]) out += CONS[n][0];
      continue;
    }
    // ignore everything else (markers, digits, visarga, punctuation)
  }
  out = out.replace(/[^a-z']/g, '');
  return out;
}
module.exports = { VOCAB, romanize, isMarkerWord };
