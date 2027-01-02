// Play / Preview in the dashboard: how each kind of row plays, decided the same way the public app decides it.
//   Library tracks, Kirtan library, Radio stations: the https (or http) audio link streams in the browser's own <audio>.
//   Radio and Kirtan rows set to open the official page (the starter lists): that page, with credit, as the app opens it.
//   The Amritvela radio row uses the same YouTube embed as the Amritvela page.
//   Radio, Kirtan and Paath audio rows with a `stream` (the official stream or audio address the source's own page
//   publishes): it streams in the bar, and Open source goes to the official page. The app plays a Radio or Kirtan https
//   stream too while feat_radio is on (docs/RADIO.md); Paath audio streams stay in the dashboard. A row with only an
//   official embed player (`embed`) opens its page here; the app shows that player in a frame.
//   Vyakhya: a direct audio file (.mp3, .m4a, ...) streams; a page link or written vyakhya opens the source's own page.
//   Amritvela: YouTube's official embedded player (the same two embeds the app uses), never a stream address.
//   Harmonium and TV: affirmation lists: sound and flashes made in the browser from the row's own notation or lines.
// Also the row's Play button (beside Preview; none when nothing plays) and the table of every list with Play.
// Nothing is downloaded, stored, copied or proxied: the browser plays straight from the source, with credit shown.
// Zero dependencies. Used by server.js (Node) and inlined into admin.html by sendAdmin (browser: window.AdminPlay).
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.AdminPlay = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  // The one media resolver (backend/mediaresolve.js; owner v5, part 1.2): Node requires it, the dashboard has it inlined
  // just before this file (window.MediaResolve).
  const MR = typeof require === 'function' ? require('./mediaresolve') : self.MediaResolve;
  // Same rule as isDirectAudio in src/vyakhya/logic.ts.
  const isDirectAudio = (url) => /^https:\/\/[^\s]+\.(mp3|m4a|aac|ogg|opus|wav)(\?[^\s]*)?$/i.test(String(url || ''));
  // Same rule as isPlayableUrl in src/listen/logic.ts (Radio stations and Kirtan library).
  const isPlayableUrl = (url) => /^https?:\/\/\S+$/i.test(String(url || ''));
  // The owner's own recording, played from this very server (backend/kirtanlocal.js).
  const isOwnCopy = (url) => /^\/api\/kirtan-local\/[0-9a-f]{16}$/.test(String(url || ''));
  const isHttps = (url) => /^https:\/\/\S+$/i.test(String(url || ''));

  // Amritvela Trust: copies of CHANNEL_ID, CHANNEL_URL, LIVE_EMBED_URL and UPLOADS_EMBED_URL in src/amritvela/logic.ts
  // (npm run test:admin-play checks they match). autoplay=0 in the address; the Play button of the row asks for it playing
  // (MediaResolve.playNow), as the app does.
  const CHANNEL_ID = 'UCsWEj3uf31iAF_STEvO3A2A';
  const EMBED = 'https://www.youtube-nocookie.com/embed';
  const COMMON = 'autoplay=0&playsinline=1&rel=0&enablejsapi=1';
  const AMRITVELA = {
    channelUrl: 'https://www.youtube.com/@amritvelatrustlive',
    credit: 'Amritvela Trust · plays from YouTube',
    items: [
      { id: 'live', title: 'Live stream', detail: 'The channel\'s live stream when it is on air; otherwise YouTube shows its last stream.',
        embed: `${EMBED}/live_stream?channel=${CHANNEL_ID}&${COMMON}` },
      { id: 'recent', title: 'Latest videos', detail: 'The channel\'s uploads, newest first.',
        embed: `${EMBED}/videoseries?list=UU${CHANNEL_ID.slice(2)}&${COMMON}` },
    ],
  };

  const NOTE = {
    noLink: 'This item has no audio link, so there is nothing to play.',
    badLink: 'This link is not a web address the browser can play.',
    insecure: 'This is a plain http link. A secure (https) page cannot play it: open the source instead.',
    page: 'This link is the source\'s own page, not an audio file. It plays there: open the source.',
    official: 'This opens the source\'s own page or official player, as the app does. Nothing plays through our server: open the source.',
    stream: 'Streams from the official address the station\'s own page publishes, straight to your browser. Open source goes to that page.',
    text: 'Written vyakhya: it is read on the source\'s own page.',
    embed: 'Plays in the source\'s own player. If it does not start, press play inside it; if it does not show, open the source.',
    failed: 'This could not be played here (the source may block it, or the link may be broken). Open the source instead.',
    synth: 'The app\'s own harmonium sound, made here in your browser: no sound file is downloaded.',
    noNotes: 'This row has no notation, so there is nothing to play.',
    flash: 'The TV app\'s affirmation flashes: never more than 3 a second, sound kept quiet. Press Stop or Esc at any time.',
    noLines: 'This list has no lines, so there is nothing to play.',
  };

  const s = (v) => (v == null ? '' : String(v)).trim();
  // A YouTube video link (watch?v=, youtu.be/, /live/, /embed/) -> YouTube's official embed, or '' for anything else.
  // Same rule as youtubeId in src/paath/logic.ts.
  // The address is decided by the resolver, so it is always the allowed youtube-nocookie.com embed.
  function youtubeEmbed(url) {
    const m = /^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:[^#\s]*&)?v=|live\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})(?:[?&#][^\s]*)?$/.exec(s(url));
    if (!m) return '';
    const r = MR.resolveMedia(url);
    return r.kind === 'official-embed' && r.provider === 'YouTube' ? r.url : '';
  }
  // {ang} and {ang4} in a written vyakhya link become the row's first Ang (as the app does for one Ang).
  const fillAng = (url, ang) => {
    const n = /^\d{1,4}$/.test(s(ang)) ? Number(ang) : 1;
    return s(url).replace(/\{ang4\}/g, String(n).padStart(4, '0')).replace(/\{ang\}/g, String(n));
  };

  // One row -> what the player does with it.
  //   mode: 'audio' (stream in <audio>), 'embed' (official embedded player), 'link' (open the source only), 'none'.
  //   secure: true when the dashboard itself is on https (a browser will not play http audio there).
  function playInfo(kind, row, { secure = false } = {}) {
    const r = row || {};
    const out = (mode, extra) => ({ kind, id: s(r.id), mode, src: '', embed: '', open: '', title: '', by: '', credit: '', live: false, note: '', ...extra });
    const audio = (url, extra) => {
      if (!url) return out('none', { note: NOTE.noLink, ...extra });
      if (!isPlayableUrl(url)) return out('none', { note: NOTE.badLink, ...extra });
      if (secure && !isHttps(url)) return out('link', { open: url, note: NOTE.insecure, ...extra });
      return out('audio', { src: url, open: extra.open || url, ...extra });
    };
    // Rows that open the source's own page or official player (Radio and Kirtan starter rows): the page, with credit.
    const official = (url, extra) => (isPlayableUrl(url) ? out('link', { open: url, note: NOTE.official, ...extra })
      : out('none', { note: url ? NOTE.badLink : NOTE.noLink, ...extra }));
    // The official stream address the station's own page publishes (the dashboard-only `stream` field, with where it was
    // published in `streamFrom`): it streams in the bar, and Open source still goes to the official page (row.url).
    // Without one, the row plays exactly as the app opens it: its official page, inside the page viewer.
    const viaStream = (pageUrl, extra) => {
      const st = s(r.stream);
      if (!st || !isPlayableUrl(st)) return null;
      const got = audio(st, { ...extra, open: isPlayableUrl(pageUrl) ? pageUrl : st, streamFrom: s(r.streamFrom) });
      return got.mode === 'audio' ? { ...got, note: NOTE.stream } : got;
    };
    switch (kind) {
      case 'library':
        // A track that plays our exact copy of the recording (kirtan-local.json swap): it is on this server, with no source page.
        if (isOwnCopy(r.url)) return out('audio', { title: s(r.title), by: s(r.artist) || 'Unknown artist', credit: s(r.credit), src: s(r.url) });
        return audio(s(r.url), { title: s(r.title), by: s(r.artist) || s(r.listedAs) || 'Unknown artist', credit: s(r.credit) || 'SikhLive.com', open: s(r.page) || s(r.url) });
      case 'kirtan': {
        const base = { title: s(r.title), by: s(r.artist) || 'Unknown artist', credit: s(r.credit) || s(r.license) };
        if (isOwnCopy(r.url)) return out('audio', { ...base, src: s(r.url) }); // no source page to open: it is on this server
        return viaStream(s(r.url), base) || (s(r.opens) === 'official page' ? official(s(r.url), base) : audio(s(r.url), base));
      }
      case 'radio': {
        // The Amritvela row plays as the Amritvela page does: YouTube's official embed, never a stream address.
        if (s(r.kind) === 'Amritvela') return { ...playInfo('amritvela', { id: 'live' }), kind, id: s(r.id) };
        const base = { title: s(r.name), by: s(r.note) || 'Live radio', credit: s(r.credit) || s(r.license), live: true };
        return viaStream(s(r.url), base) || (s(r.opens) === 'official page' ? official(s(r.url), base) : audio(s(r.url), base));
      }
      case 'links': {
        // Official links (backend/officiallinks.js): an official https stream the source's page publishes plays in the
        // bar; every other row opens the source's own page in the page viewer, as the app does (Read the page here).
        const base = { title: s(r.title), by: [s(r.group), s(r.site)].filter(Boolean).join(' · '), credit: s(r.credit) };
        const st = viaStream(s(r.url), base);
        if (st) return st;
        // An allowed official player (YouTube, SoundCloud, Spotify, Apple Music) plays in the bar, as the app plays it.
        const res = MR.resolveMedia(s(r.url));
        if (res.kind === 'official-embed') return out('embed', { ...base, embed: res.url, open: s(r.url), note: NOTE.embed });
        // page: the button says Open (an official page, not a player), as the owner reads it in the History list.
        return official(s(r.url), { ...base, page: true });
      }
      case 'vyakhya': {
        const url = s(r.url), base = { title: s(r.title), by: [s(r.speaker), s(r.source)].filter(Boolean).join(' · '), credit: s(r.source) };
        if (!url) return out('none', { ...base, note: NOTE.noLink });
        if (r.kind === 'text') return out('link', { ...base, open: fillAng(url, r.angFrom), note: NOTE.text });
        if (isDirectAudio(url)) return audio(url, base);
        return isPlayableUrl(url) ? out('link', { ...base, open: url, note: NOTE.page }) : out('none', { ...base, note: NOTE.badLink });
      }
      case 'granth_audio': // the Vaaran and Granth audio rows play by the same rule (backend/granthaudio.js)
      case 'bani_audio': {
        // Paath audio (backend/paathaudio.js): the official page or player. A direct audio file streams; a YouTube video
        // shows in YouTube's own embed (nothing plays until its play button); any other page opens at the source.
        const url = s(r.url), base = { title: s(r.title), by: s(r.artist), credit: s(r.credit) };
        const st = viaStream(url, base);
        if (st) return st;
        if (!url) return out('none', { ...base, note: NOTE.noLink });
        if (isDirectAudio(url)) return audio(url, base);
        const yt = youtubeEmbed(url);
        if (yt) return out('embed', { ...base, embed: yt, open: url, note: NOTE.embed });
        return isHttps(url) ? out('link', { ...base, open: url, note: NOTE.page }) : out('none', { ...base, note: NOTE.badLink });
      }
      case 'amritvela': {
        const it = AMRITVELA.items.find((x) => x.id === r.id);
        return it ? out('embed', { embed: it.embed, open: AMRITVELA.channelUrl, title: `Amritvela Trust: ${it.title}`, by: 'AMRITVELA TRUST LIVE', credit: AMRITVELA.credit, live: true, note: NOTE.embed })
          : out('none', { note: NOTE.noLink });
      }
      case 'harmonium': {
        // Harmonium exercises and melodies: the app's own sound, made in the browser from the notation (no sound file).
        const notation = s(r.notation);
        return notation ? out('synth', { title: s(r.title), by: s(r.about) || 'Learn Harmonium', credit: 'Harmonium sound made in your browser', notation, tempo: r.tempo, note: NOTE.synth })
          : out('none', { title: s(r.title), note: NOTE.noNotes });
      }
      case 'tv': {
        // TV: affirmation lists: the TV app's flashes, made in the browser from the list's own lines (no sound file).
        const n = s(r.lines).split(/\r?\n/).map((l) => l.trim()).filter(Boolean).length;
        return n ? out('flash', { title: s(r.name), by: `${n} line${n === 1 ? '' : 's'} · TV app`, credit: 'Affirmation flashes made in your browser', note: NOTE.flash })
          : out('none', { title: s(r.name), note: NOTE.noLines });
      }
      default:
        return out('none', { note: NOTE.noLink });
    }
  }
  // Playable = something plays inside the dashboard (stream, official embed, or sound made in the browser).
  const playable = (info) => info.mode === 'audio' || info.mode === 'embed' || info.mode === 'synth' || info.mode === 'flash';
  // Where a row's Play goes: 'bar' (plays in the player bar), 'official' (opens the source's own page or official player
  // in the page viewer) or 'none' (no usable link: what the "No audio link" filter finds).
  const playWhere = (info) => (playable(info) ? 'bar' : info && info.mode === 'link' ? 'official' : 'none');
  // The row's Play button, right beside Preview. A row with nothing to play gets no button. A row that can only open the
  // source's own page says so on the button: it shows that official page in the dashboard's own viewer (never a new
  // tab: owner, 30 Nov 2026). `newTab` keeps its old name: it marks a row that only opens a page.
  function playButton(info) {
    const title = (info && info.title) || '';
    if (!info || info.mode === 'none') return { show: false, newTab: false, label: '', aria: '' };
    if (info.mode === 'link' && info.page) return { show: true, newTab: true, label: 'Open (official page, shown here)', aria: `Open ${title}: shows the official page inside the dashboard` };
    if (info.mode === 'link') return { show: true, newTab: true, label: 'Play (official player, shown here)', aria: `Play ${title}: shows the official player inside the dashboard` };
    return { show: true, newTab: false, label: 'Play', aria: `Play ${title}` };
  }
  const hasPlay = (info) => playButton(info).show;

  // Every dashboard list whose rows can be played: editable lists (collection id -> play kind) and the other pages.
  // admin.html draws its Play buttons from these, and the Feature check lists them.
  const LIST_KINDS = { radio: 'radio', kirtan: 'kirtan', vyakhya: 'vyakhya', bani_audio: 'bani_audio', granth_audio: 'granth_audio', harmonium_melodies: 'harmonium', harmonium_exercises: 'harmonium', tv_lists: 'tv',
    // Official links (backend/officiallinks.js): one list per folder of the app.
    kirtan_links: 'links', katha_links: 'links', videos_links: 'links', speeches_links: 'links', dhadi_links: 'links', paath_links: 'links', history_links: 'links', amritvela_links: 'links', rakhya_links: 'links', meditative_links: 'links' };
  const PLAY_PAGES = [
    { id: '_library', label: 'Library (SikhLive): tracks', kind: 'library' },
    { id: '_kirtanlib', label: 'Kirtan library', kind: 'kirtan-library' },
    { id: '_pothi', label: 'Kirtan Pothi tracks', kind: 'library' },
    { id: '_amritvela', label: 'Amritvela (YouTube)', kind: 'amritvela' },
    { id: '_search', label: 'Search results', kind: 'search' },
  ];
  const PLAY_HOW = {
    radio: 'Streams live in the player bar from the official stream address the station\'s page publishes. A row with none shows its official page inside the dashboard; the app does not list it.',
    kirtan: 'Streams in the player bar. Rows set to open the official page show it inside the dashboard.',
    library: 'Streams the track from its own SikhLive.com link in the player bar, with kirtan lines lit when graded A or B.',
    'kirtan-library': 'Library tracks stream in the player bar; Kirtan library rows play by their own rule.',
    amritvela: "YouTube's official player, shown in the player bar.",
    bani_audio: "The official audio address the track's page publishes, or a direct audio file, streams in the player bar; a YouTube video shows in YouTube's own player in the bar; any other page shows inside the dashboard.",
    granth_audio: "A YouTube video shows in YouTube's own player in the bar, a direct audio address streams in the bar, and any other page shows inside the dashboard.",
    vyakhya: 'A direct audio file streams in the player bar; a page link or written vyakhya shows the source inside the dashboard.',
    harmonium: "The app's own harmonium sound, made in the browser from the notation: no sound file.",
    tv: "The TV app's affirmation flashes in the player bar, with its limits and a warning before the first run.",
    search: 'Each result plays by the rule of its own list.',
    links: 'Shows the source\'s own page (SikhNet Play, SikhLive.com) inside the dashboard, as the app shows it inside the app. A row with an official stream address plays it in the bar.',
  };
  // playable: in the bar; official: opens the official player; none: no link. notPlayable (official + none) is kept for
  // older callers.
  function countPlayable(kind, rows, opts) {
    const c = { playable: 0, official: 0, none: 0 };
    for (const r of rows || []) { const w = playWhere(playInfo(kind, r, opts)); c[w === 'bar' ? 'playable' : w]++; }
    return { ...c, notPlayable: c.official + c.none };
  }

  // Kirtan line timings (backend/kirtanlines.js): which occurrence is sung at time t, as kirtanAt in
  // src/library/kirtansync.ts does. Returns { current: index into sequence or -1, lit }.
  const LINE_HOLD_SECONDS = 1.5;
  function lineAt(sequence, t) {
    const seq = sequence || [];
    let lo = 0, hi = seq.length - 1, k = -1;
    while (lo <= hi) { const mid = (lo + hi) >> 1; if (seq[mid].start <= t) { k = mid; lo = mid + 1; } else hi = mid - 1; }
    if (k < 0) return { current: -1, lit: false };
    const o = seq[k], nextStart = k + 1 < seq.length ? seq[k + 1].start : Infinity;
    return { current: k, lit: t < o.end || (t < o.end + LINE_HOLD_SECONDS && nextStart - o.end < LINE_HOLD_SECONDS) };
  }
  // Only grade A or B timings are shown (the batch's own quality bar); C is "not good enough to show".
  const showsLines = (grade) => grade === 'A' || grade === 'B';

  // 0:00, 4:05, 1:02:03. Live streams and unknown lengths show "live" / "--:--".
  function clock(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '--:--';
    const t = Math.floor(sec), h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), x = String(t % 60).padStart(2, '0');
    return h ? `${h}:${String(m).padStart(2, '0')}:${x}` : `${m}:${x}`;
  }

  return { isDirectAudio, isPlayableUrl, youtubeEmbed, playInfo, playable, playWhere, playButton, hasPlay, LIST_KINDS, PLAY_PAGES, PLAY_HOW, countPlayable, lineAt, showsLines, clock, fillAng, AMRITVELA, NOTE, LINE_HOLD_SECONDS };
}));
