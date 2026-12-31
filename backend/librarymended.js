// Library recordings whose link was dead or cut short, with a working address of the same recording (owner, 31 December 2026).
//
// Laid over library.json each time it is read (library.js checkLibrary), so a server that already runs is mended without a
// new import, and a new import does not bring the bad link back. The id stays, so a recording somebody saved stays saved.
// A row is touched only while its link is still the bad one (`was`): a link changed since then wins.
//
// How each was proved the same recording: handover/31dec/parts/job-H.md in the notes. The two SikhNet files were compared
// with the piece SikhLive still has: the same sound at the same second, and they play to the end. SikhNet's play address
// answers with the audio file, as the paath rows already use it (src/data/seed/bani_audio.json). Zero dependencies.
const crypto = require('crypto');

const LIVE = 'https://sikhlive.com/';
const SIKHNET = { credit: 'Source: SikhNet Play (play.sikhnet.com)' };
const MASKEEN = `${LIVE}sant%20maskeen%20ji/MP3--2045-BRAHM%20DA%20GYAN%20%5BGIANI%20SANT%20SINGH%20MASKIN%5D/`;

const MENDED = Object.freeze({
  // Sawal Sunder Ramaiya, Bhai Harjinder Singh (Sri Nagar Wale): SikhLive's file stops at 9:31 of 12:00.
  '3b313f203c2e': {
    was: `${LIVE}Kirtan/H/Harjinder%20Singh%203/Teri%20Bhagat%20Na%20Chhodon/06%20-%20%20Sawal%20Sunder%20Ramaiya%20.mp3`,
    now: { ...SIKHNET, url: 'https://www.sikhnet.com/gurbani/audio/play/3744', page: 'https://play.sikhnet.com/track/sawal-sunder-ramaiya' },
  },
  // Jaahar Peer Jagat Guru Baba, Bhai Ravinder Singh: SikhLive's file stops at 0:26 of 9:48.
  '8c96e846fefa': {
    was: `${LIVE}Kirtan/R/Ravinder%20Singh%20(Hazoori%20Ragi%20Sri%20Darbar%20Sahib%20Amritsar)/Ik%20Baba%20Akaal%20Roop/03%20-%20%20Jaahar%20Peer%20Jagat%20Guru%20Baba%20-%20SikhLive.Com.mp3`,
    now: { ...SIKHNET, url: 'https://www.sikhnet.com/gurbani/audio/play/3926', page: 'https://play.sikhnet.com/track/jahir-peer-jagat-guru-baba' },
  },
  // Brahm Da Gyan Part-02: a leftover link on Giani Thakur Singh's page to a katha of Sant Singh Maskeen. SikhLive has the
  // file in his own folder. The same leftover stands on three more pages (c383ce1e7be6, cc69c3f8decf, dd6e47ca9e98): copies.
  '6a0404379e3d': {
    was: `${LIVE}katha/katha%20gaini%20thakur%20singh%20ji/Anand%20Sahib/MP3--2045-BRAHM%20DA%20GYAN%20%5BGIANI%20SANT%20SINGH%20MASKIN%5D/02%20BRAHM%20DA%20GYAN%20PART-02.mp3`,
    now: { url: `${MASKEEN}02%20BRAHM%20DA%20GYAN%20PART-02.mp3`, page: `${MASKEEN}Brahmgyan1.html`, artist: 'Giani Sant Singh Maskeen', album: 'Brahm Da Gyan' },
  },
});

// Six more that stay out of the app by themselves (owner, 31 December 2026: replace the dead and cut ones, hide the rest).
// The same recording is already there under another row, or (Bibi Rajni) whole on the page Dhadi Vaar.
// An id is made from the link it was imported with, so a row whose link has been changed since is not hidden.
// "Show" in the dashboard brings one back: library-settings.json then holds { tracks: { "<id>": true } }.
const HIDDEN = Object.freeze({
  c383ce1e7be6: 'Brahm Da Gyan Part-02: dead link, a copy of 6a0404379e3d',
  cc69c3f8decf: 'Brahm Da Gyan Part-02: dead link, a copy of 6a0404379e3d',
  dd6e47ca9e98: 'Brahm Da Gyan Part-02: dead link, a copy of 6a0404379e3d',
  '282f8ad5ca26': 'Anand Sahib Viakhya Part 11: dead link, the working one is 94b53aa0a116',
  '92508a50599d': 'Baajigar Dank Bajayee: dead link, the working one is db34a4b12c47',
  b6b6c10023a0: 'Parsang Bibi Rajni: stops at 23:47 of 51:39, whole on the page Dhadi Vaar',
});
const trackId = (url) => crypto.createHash('sha1').update(url).digest('hex').slice(0, 12);
const inHidden = (id) => Object.hasOwn(HIDDEN, id);
const hiddenByItself = (t) => inHidden(t.id) && trackId(t.url) === t.id;

const mend = (t) => { const m = t && Object.hasOwn(MENDED, t.id) ? MENDED[t.id] : null; return m && t.url === m.was ? { ...t, ...m.now } : t; };

module.exports = { MENDED, mend, HIDDEN, inHidden, hiddenByItself, trackId };
