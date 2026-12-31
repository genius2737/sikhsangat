// The one media resolver (owner request v5, part 1.2, 2 Dec 2026): every media address in the app, the website, the TV
// page, the dashboard and the server's lists goes through resolveMedia and gets exactly one of
//   native-audio    a direct audio file or a radio stream: plays in our own player
//   native-video    a direct video file: plays in our own player
//   official-embed  a provider's own embed player, from the allowlist below only
//   blocked         anything else: never opened, never framed, never handed to another app or tab
// Allowed official embeds (nothing else): youtube-nocookie.com/embed, w.soundcloud.com/player, open.spotify.com/embed,
// embed.music.apple.com. A youtube.com, youtu.be, soundcloud.com, open.spotify.com or music.apple.com address is turned
// into that provider's allowed embed address; nothing is downloaded, proxied or copied. Its address never
// plays by itself; playNow gives the address for the player that opens on the person's own press (owner, 31 Dec 2026).
// A map (OpenStreetMap's own embeddable map, for Gurdwaras) is not media: mapFor gives it; it never plays anything.
// Google's own map (feat_gurdwara_google_map) is framed only by the Gurdwara map screen, in the exact forms googleMap builds.
// Zero dependencies. Used by server.js (Node), inlined into admin.html (browser: window.MediaResolve), and imported by
// the app through src/links/embed.ts (types in mediaresolve.d.ts). Tests: backend/mediaresolve.test.js.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    const M = factory();
    module.exports = M;
    // Spelled out so the app's ES imports (src/links/embed.ts, and Node's tests) see each name.
    module.exports.EMBED_ALLOWLIST = M.EMBED_ALLOWLIST; module.exports.EMBED_ORIGINS = M.EMBED_ORIGINS; module.exports.MAP_ORIGIN = M.MAP_ORIGIN;
    module.exports.REASON = M.REASON; module.exports.YOUTUBE_CHANNELS = M.YOUTUBE_CHANNELS; module.exports.FRAME_SANDBOX = M.FRAME_SANDBOX;
    module.exports.FRAME_REFERRER = M.FRAME_REFERRER; module.exports.CSP_FRAME_SRC = M.CSP_FRAME_SRC; module.exports.CSP_MEDIA_SRC = M.CSP_MEDIA_SRC;
    module.exports.resolveMedia = M.resolveMedia; module.exports.officialEmbed = M.officialEmbed; module.exports.isAllowedEmbed = M.isAllowedEmbed;
    module.exports.isMapEmbed = M.isMapEmbed; module.exports.playsOn = M.playsOn; module.exports.embedMayLoad = M.embedMayLoad;
    module.exports.mapEmbed = M.mapEmbed; module.exports.mapPage = M.mapPage; module.exports.mapFor = M.mapFor;
    module.exports.GOOGLE_MAP_SRC = M.GOOGLE_MAP_SRC; module.exports.googleMap = M.googleMap; module.exports.isGoogleMapEmbed = M.isGoogleMapEmbed; module.exports.googleMapMayLoad = M.googleMapMayLoad;
    module.exports.youtubeLive = M.youtubeLive; module.exports.youtubeUploads = M.youtubeUploads; module.exports.youtubeVideo = M.youtubeVideo;
    module.exports.isYoutubeEmbed = M.isYoutubeEmbed; module.exports.playNow = M.playNow; module.exports.YT_LISTEN = M.YT_LISTEN; module.exports.youtubeCannotPlay = M.youtubeCannotPlay;
  } else root.MediaResolve = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  // ---------- the allowlist (the same list is the frame-src of every Content-Security-Policy we send) ----------
  const EMBED_ALLOWLIST = [
    { origin: 'https://www.youtube-nocookie.com', path: '/embed/', provider: 'YouTube' },
    { origin: 'https://w.soundcloud.com', path: '/player', provider: 'SoundCloud' },
    { origin: 'https://open.spotify.com', path: '/embed/', provider: 'Spotify' },
    { origin: 'https://embed.music.apple.com', path: '/', provider: 'Apple Music' },
  ];
  const EMBED_ORIGINS = EMBED_ALLOWLIST.map((a) => a.origin);
  // OpenStreetMap's map frame (Gurdwaras): a map, not a player. Listed apart so a media frame can never use it.
  const MAP_ORIGIN = 'https://www.openstreetmap.org';
  const MAP_PATH = '/export/embed.html';

  const AUDIO_EXT = /\.(mp3|m4a|aac|ogg|oga|opus|wav|flac|weba)$/i;
  const VIDEO_EXT = /\.(mp4|m4v|webm|mov|ogv)$/i;
  // HLS and DASH playlists carry audio or video: our player opens them as audio unless the row says video.
  const PLAYLIST_EXT = /\.(m3u8|mpd)$/i;
  // A radio stream address without a file name (Icecast/Shoutcast mounts such as /stream, /live, /;, :8000/radio).
  const STREAM_PATH = /(^\/;?$|\/(stream|live|listen|radio|icecast|aac|mp3|hi|lo|high|low)[^/]*\/?$|\/;stream)/i;

  const REASON = {
    empty: 'No address.',
    notWeb: 'Not a web address (another app or a file on the phone): never opened.',
    notAllowed: 'This site is not an allowed official player and the address is not an audio or video file: it would open another website.',
    unknownChannel: 'A YouTube address that names no video, playlist or known channel: there is no player address for it.',
    noWidget: 'SoundCloud offers no player for this kind of page (search, discover, stations).',
    vimeo: 'Vimeo is not on the allowed list of official players.',
    insecure: 'A plain http address: a secure page cannot play it, and the phone app allows it only for the hosts named in docs/RADIO.md.',
  };

  const s = (v) => (v == null ? '' : String(v)).trim();
  function parse(url) {
    try {
      const u = new URL(s(url));
      return u.protocol === 'https:' || u.protocol === 'http:' ? u : null;
    } catch (e) { return null; }
  }

  // ---------- YouTube (always to youtube-nocookie.com/embed) ----------
  // YouTube channels named in our data by handle or custom address. A handle cannot be turned into a channel id without
  // asking YouTube, so the ids are listed here. Each was read on 2026-12-01 from the channel page's own RSS link
  // (channel_id=...), which names the channel's id; nothing else was read or kept.
  const YOUTUBE_CHANNELS = {
    amritvelatrustlive: 'UCsWEj3uf31iAF_STEvO3A2A',
    'sgpcamritsar-official': 'UCYn6UEtQ771a_OWSiNBoG8w',
    hazursahiblivechannel1059: 'UCCn_noM0Hgi-IJ456T8w7RQ',
  };
  const YT = 'https://www.youtube-nocookie.com/embed';
  // autoplay=0: nothing starts until the person presses play. playsinline keeps it in the page on iPhone; rel=0 keeps
  // suggestions to the same channel. YouTube's own logo and controls stay as YouTube shows them.
  const YT_COMMON = 'autoplay=0&playsinline=1&rel=0';
  const ytId = (v) => (v && /^[A-Za-z0-9_-]{11}$/.test(v) ? v : '');
  const ytList = (v) => (v && /^[A-Za-z0-9_-]{10,64}$/.test(v) ? v : '');
  const ytChannel = (v) => (v && /^UC[A-Za-z0-9_-]{22}$/.test(v) ? v : '');
  const youtubeVideo = (id) => `${YT}/${id}?${YT_COMMON}`;
  const youtubeLive = (channelId) => `${YT}/live_stream?channel=${channelId}&${YT_COMMON}`;
  const youtubeUploads = (channelId) => `${YT}/videoseries?list=UU${channelId.slice(2)}&${YT_COMMON}`;
  // A YouTube player's address, and nothing else.
  const isYoutubeEmbed = (url) => s(url).startsWith(`${YT}/`);
  // The player opened by the person's own press on a video: that press starts it, so no second press is needed (owner,
  // 31 Dec 2026). Only YouTube's player; any other address comes back as it is. enablejsapi=1: the player tells the page
  // around it when a video cannot be shown (youtubeCannotPlay).
  const playNow = (url) => {
    if (!isYoutubeEmbed(url)) return url;
    const now = s(url).replace(/([?&])autoplay=0(?=&|$)/, '$1autoplay=1');
    return /[?&]enablejsapi=1(&|$)/.test(now) ? now : `${now}&enablejsapi=1`;
  };
  // What YouTube's frame is asked, once it has loaded, to say its errors; and its answer. true: this video cannot be shown.
  const YT_LISTEN = [{ event: 'listening', id: 1, channel: 'widget' }, { event: 'command', func: 'addEventListener', args: ['onError'], id: 1, channel: 'widget' }].map((m) => JSON.stringify(m));
  const youtubeCannotPlay = (data) => {
    try { const m = typeof data === 'string' ? JSON.parse(data) : data; return !!m && m.event === 'onError'; } catch (e) { return false; }
  };

  function youtube(u, opts) {
    const host = u.hostname.toLowerCase().replace(/^(www\.|m\.|music\.)/, '');
    const page = u.toString();
    const video = (id) => (id ? { url: youtubeVideo(id), provider: 'YouTube', kind: 'video', page } : { reason: REASON.unknownChannel });
    if (host === 'youtu.be') return video(ytId(u.pathname.slice(1).split('/')[0]));
    if (host !== 'youtube-nocookie.com' && host !== 'youtube.com') return null;
    const parts = u.pathname.split('/').filter(Boolean);
    if (parts[0] === 'embed') {
      if (parts[1] === 'videoseries') { const l = ytList(u.searchParams.get('list')); return l ? { url: `${YT}/videoseries?list=${l}&${YT_COMMON}`, provider: 'YouTube', kind: 'video', page } : { reason: REASON.unknownChannel }; }
      if (parts[1] === 'live_stream') { const c = ytChannel(u.searchParams.get('channel')); return c ? { url: youtubeLive(c), provider: 'YouTube', kind: 'video', page } : { reason: REASON.unknownChannel }; }
      return video(ytId(parts[1]));
    }
    if (parts[0] === 'watch') return video(ytId(u.searchParams.get('v')));
    if (parts[0] === 'shorts' || parts[0] === 'live' || parts[0] === 'v') return video(ytId(parts[1]));
    if (parts[0] === 'playlist') {
      const list = ytList(u.searchParams.get('list'));
      return list ? { url: `${YT}/videoseries?list=${list}&${YT_COMMON}`, provider: 'YouTube', kind: 'video', page } : { reason: REASON.unknownChannel };
    }
    let channel = '';
    if (parts[0] === 'channel') channel = ytChannel(parts[1]);
    else if (parts[0] && parts[0].startsWith('@')) channel = YOUTUBE_CHANNELS[parts[0].slice(1).toLowerCase()] || '';
    else if ((parts[0] === 'c' || parts[0] === 'user') && parts[1]) channel = YOUTUBE_CHANNELS[parts[1].toLowerCase()] || '';
    if (!channel) return { reason: REASON.unknownChannel };
    const live = { label: 'Live now', url: youtubeLive(channel) };
    const latest = { label: 'Latest videos', url: youtubeUploads(channel) };
    return opts && opts.live
      ? { url: live.url, provider: 'YouTube', kind: 'video', page, alt: latest }
      : { url: latest.url, provider: 'YouTube', kind: 'video', page, alt: live };
  }

  function soundcloud(u) {
    const host = u.hostname.toLowerCase().replace(/^(www\.|m\.)/, '');
    if (host === 'w.soundcloud.com') return u.pathname.startsWith('/player') && u.protocol === 'https:' ? { url: u.toString(), provider: 'SoundCloud', kind: 'audio', page: u.toString() } : { reason: REASON.noWidget };
    if (host !== 'soundcloud.com') return null;
    const parts = u.pathname.split('/').filter(Boolean);
    // SoundCloud's own automatic pages (discover, stations, search) have no widget: checked 2026-11-29, oEmbed 404.
    if (!parts.length || ['discover', 'search', 'stations', 'charts', 'you', 'upload'].includes(parts[0])) return { reason: REASON.noWidget };
    const clean = `https://soundcloud.com/${parts.join('/')}`;
    const url = `https://w.soundcloud.com/player/?url=${encodeURIComponent(clean)}&auto_play=false&download=false&buying=false&sharing=false&show_comments=false&visual=false&color=%23f2b134`;
    return { url, provider: 'SoundCloud', kind: 'audio', page: clean };
  }

  function apple(u) {
    if (u.hostname === 'embed.music.apple.com') return u.protocol === 'https:' ? { url: u.toString(), provider: 'Apple Music', kind: 'audio', page: u.toString() } : null;
    if (u.hostname !== 'music.apple.com') return null;
    const parts = u.pathname.split('/').filter(Boolean);
    if (parts.length < 3 || !['album', 'playlist', 'artist', 'song', 'music-video'].includes(parts[1])) return { reason: REASON.notAllowed };
    return { url: `https://embed.music.apple.com${u.pathname}${u.search}`, provider: 'Apple Music', kind: 'audio', page: u.toString() };
  }

  function spotify(u) {
    if (u.hostname !== 'open.spotify.com') return null;
    const parts = u.pathname.split('/').filter((p) => p && !/^intl-/.test(p));
    const kinds = ['track', 'album', 'playlist', 'artist', 'show', 'episode'];
    const [k, id] = parts[0] === 'embed' ? [parts[1], parts[2]] : [parts[0], parts[1]];
    if (!kinds.includes(k) || !/^[A-Za-z0-9]{10,40}$/.test(id || '')) return { reason: REASON.notAllowed };
    return { url: `https://open.spotify.com/embed/${k}/${id}`, provider: 'Spotify', kind: 'audio', page: u.toString() };
  }

  // True when an address is inside the allowlist (origin and path). Every frame and every embed WebView checks this.
  function isAllowedEmbed(url) {
    const u = parse(url);
    if (!u || u.protocol !== 'https:') return false;
    return EMBED_ALLOWLIST.some((a) => u.origin === a.origin && u.pathname.startsWith(a.path));
  }
  const isMapEmbed = (url) => { const u = parse(url); return !!u && u.origin === MAP_ORIGIN && u.pathname === MAP_PATH; };

  // The official embed for a link, or null (with no reason) when the address is not one of these providers.
  function officialEmbed(url, opts) {
    const u = parse(url);
    if (!u) return null;
    const hit = youtube(u, opts || {}) || soundcloud(u) || apple(u) || spotify(u);
    if (!hit || !hit.url) return hit; // null, or { reason }
    // Belt and braces: the address we built must itself be on the allowlist.
    return isAllowedEmbed(hit.url) ? hit : { reason: REASON.notAllowed };
  }

  // ---------- the resolver ----------
  // opts.stream: the address comes from a field that holds only audio (a station's or row's `stream`, a Library track):
  //   'any' plays any web address there in our player; true plays one that looks like a stream mount (/stream, /live,
  //   /;, a port). Without it, only a recognisable audio or video file does.
  // opts.video: a playlist (.m3u8, .mpd) is video, not audio.
  // opts.live: a YouTube channel opens on its live stream first.
  // Returns { kind, url, provider, page, https, reason, alt? }. url is what our player or frame loads ('' when blocked).
  function resolveMedia(url, opts) {
    const o = opts || {};
    const raw = s(url);
    const out = (kind, extra) => ({ kind, url: '', provider: '', page: raw, https: /^https:/i.test(raw), reason: '', ...extra });
    if (!raw) return out('blocked', { reason: REASON.empty });
    const u = parse(raw);
    if (!u) return out('blocked', { reason: REASON.notWeb });
    const host = u.hostname.toLowerCase().replace(/^www\./, '');
    if (host === 'vimeo.com' || host === 'player.vimeo.com') return out('blocked', { reason: REASON.vimeo });
    const emb = officialEmbed(raw, o);
    if (emb && emb.url) return out('official-embed', { url: emb.url, provider: emb.provider, page: emb.page, https: true, media: emb.kind, alt: emb.alt });
    if (emb && emb.reason) return out('blocked', { reason: emb.reason });
    const file = u.pathname;
    const native = (kind) => {
      const https = u.protocol === 'https:';
      return out(kind, { url: u.toString(), provider: host, https, reason: https ? '' : REASON.insecure });
    };
    if (VIDEO_EXT.test(file)) return native('native-video');
    if (AUDIO_EXT.test(file)) return native('native-audio');
    if (PLAYLIST_EXT.test(file)) return native(o.video ? 'native-video' : 'native-audio');
    if (o.stream && (STREAM_PATH.test(file) || u.port || o.stream === 'any')) return native('native-audio');
    // SikhNet's own play address for one recording (it answers with the audio file): the owner reports permission, and
    // the paath audio rows already stream it (19 Dec 2026: every SikhNet recording plays in the app's own player).
    if (host === 'sikhnet.com' && /^\/gurbani\/audio\/play\/\d+$/.test(file)) return native('native-audio');
    return out('blocked', { reason: REASON.notAllowed });
  }

  // Can this result play here? A plain http stream cannot play on a secure (https) web page; on a phone it plays only
  // for the hosts the app's network settings allow (app.json, docs/RADIO.md), passed as cleartextHosts.
  function playsOn(result, where, cleartextHosts) {
    const r = result || {};
    if (r.kind === 'blocked' || !r.kind) return false;
    if (r.kind === 'official-embed' || r.https) return true;
    if (where === 'web-https') return false;
    if (where === 'phone') { const h = (parse(r.url) || {}).hostname || ''; return (cleartextHosts || []).some((c) => h === c || h.endsWith(`.${c}`)); }
    return true; // a plain http page (this PC's preview) plays plain http audio
  }

  // ---------- maps (not media) ----------
  function mapEmbed(lat, lon, d) {
    const dd = d == null ? 0.01 : d;
    const f = (n) => n.toFixed(5);
    const bbox = [lon - dd, lat - dd * 0.7, lon + dd, lat + dd * 0.7].map(f).join(',');
    return `${MAP_ORIGIN}${MAP_PATH}?bbox=${bbox}&layer=mapnik&marker=${f(lat)},${f(lon)}`;
  }
  const mapPage = (lat, lon) => `https://www.openstreetmap.org/?mlat=${lat.toFixed(5)}&mlon=${lon.toFixed(5)}#map=15/${lat.toFixed(5)}/${lon.toFixed(5)}`;
  function mapFor(url) {
    const u = parse(url);
    if (!u || u.hostname.replace(/^www\./, '') !== 'openstreetmap.org') return null;
    if (u.pathname === MAP_PATH) return { url: `${MAP_ORIGIN}${MAP_PATH}${u.search}`, provider: 'OpenStreetMap', kind: 'map', page: u.toString() };
    const lat = Number(u.searchParams.get('mlat')), lon = Number(u.searchParams.get('mlon'));
    if (u.searchParams.get('mlat') && Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180) {
      return { url: mapEmbed(lat, lon), provider: 'OpenStreetMap', kind: 'map', page: u.toString() };
    }
    return null;
  }

  // ---------- Google's own map frame (feat_gurdwara_google_map; the Gurdwara map screen only) ----------
  // Google Maps' keyless embed: a map to look at, no key, nothing read from it or copied. Four forms and nothing else:
  //   place   ?q=<lat>,<lon>(<name>)&z=<zoom>&output=embed
  //   near    ?q=gurdwara near <place>&z=<zoom>&output=embed
  //   area    ?q=gurdwara&ll=<lat>,<lon>&z=<zoom>&output=embed
  //   route   ?saddr=<start>&daddr=<lat>,<lon>&dirflg=<d, w or r>&output=embed
  // Google answers each with a redirect to /maps/embed?origin=mfe&pb=... (seen 26 Dec 2026), which works in a frame only.
  // Not on EMBED_ALLOWLIST or in CSP_FRAME_SRC: the TV page and the media frames can never show it.
  const GOOGLE = 'https://www.google.com';
  const GOOGLE_MAP_SRC = `${GOOGLE}/maps ${GOOGLE}/maps/embed`;
  const mapNumber = (n, max) => (typeof n === 'number' && Number.isFinite(n) && Math.abs(n) <= max ? String(Math.round(n * 1e5) / 1e5) : '');
  const mapPoint = (p) => { const a = mapNumber(p && p.lat, 90), b = mapNumber(p && p.lon, 180); return a && b ? `${a},${b}` : ''; };
  // A place's name as Google may be told it: one line, no brackets (they mark the name in the address), 100 characters.
  const mapWords = (v) => s(v).replace(/[\u0000-\u001f\u007f()<>"]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 100).replace(/[\ud800-\udbff]$/, ''); // never half of a letter of two parts
  const mapUrl = (parts) => `${GOOGLE}/maps?${parts.map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&')}&output=embed`;
  const googleMap = {
    place: (p, name) => { const at = mapPoint(p), n = mapWords(name); return at ? mapUrl([['q', n ? `${at}(${n})` : at], ['z', '16']]) : ''; },
    near: (place) => { const n = mapWords(place); return n ? mapUrl([['q', `gurdwara near ${n}`], ['z', '12']]) : ''; },
    area: (p) => { const at = mapPoint(p); return at ? mapUrl([['q', 'gurdwara'], ['ll', at], ['z', '12']]) : ''; },
    // from: a place typed by the person, or a point.
    route: (from, to, by) => {
      const a = from && typeof from === 'object' ? mapPoint(from) : mapWords(from), b = mapPoint(to);
      return a && b ? mapUrl([['saddr', a], ['daddr', b], ['dirflg', by === 'w' || by === 'r' ? by : 'd']]) : '';
    },
  };
  const POINT = /^-?\d{1,2}(\.\d{1,5})?,-?\d{1,3}(\.\d{1,5})?$/, WORDS = /^[^\u0000-\u001f\u007f()<>"]{1,100}$/, ZOOM = /^([1-9]|1\d|2[01])$/;
  function googleParams(url, path) {
    const u = parse(url);
    if (!u || u.origin !== GOOGLE || u.pathname !== path || u.username || u.password || u.hash) return null;
    const out = {};
    for (const [k, v] of u.searchParams) { if (Object.prototype.hasOwnProperty.call(out, k)) return null; out[k] = v; }
    return out;
  }
  // True only for the four forms above, whole: every part known, none twice, nothing added.
  function isGoogleMapEmbed(url) {
    const p = googleParams(url, '/maps');
    if (!p || p.output !== 'embed') return false;
    const has = (...keys) => Object.keys(p).sort().join() === [...keys, 'output'].sort().join();
    if (has('q', 'z')) {
      if (!ZOOM.test(p.z)) return false;
      const m = /^([^(]*)(?:\((.*)\))?$/.exec(p.q);
      if (m && POINT.test(m[1])) return m[2] === undefined || WORDS.test(m[2]);
      return p.q.startsWith('gurdwara near ') && WORDS.test(p.q.slice(14));
    }
    if (has('q', 'll', 'z')) return p.q === 'gurdwara' && POINT.test(p.ll) && ZOOM.test(p.z);
    return has('saddr', 'daddr', 'dirflg') && (POINT.test(p.saddr) || WORDS.test(p.saddr)) && POINT.test(p.daddr) && /^[dwr]$/.test(p.dirflg);
  }
  // What the phone's map WebView may load at all, in any frame: our own small page that holds the frame, the forms above,
  // and the address Google answers them with. A larger map, a place page, a sign-in or another app's link is dropped.
  function googleMapMayLoad(url) {
    const req = s(url);
    if (req === 'about:blank' || req === 'about:srcdoc' || isGoogleMapEmbed(req)) return true;
    const p = googleParams(req, '/maps/embed');
    return !!p && Object.keys(p).sort().join() === 'origin,pb' && p.origin === 'mfe';
  }

  // ---------- enforcement shared by every frame and embed WebView ----------
  // Web: the only sandbox a media frame gets. No allow-popups, no allow-top-navigation: nothing inside can open a tab,
  // a window or move our page.
  const FRAME_SANDBOX = 'allow-scripts allow-same-origin allow-presentation';
  const FRAME_REFERRER = 'strict-origin-when-cross-origin';
  // Content-Security-Policy parts: frames only from the allowlist (plus the map); media from https, our own blob:
  // and data: addresses. 'self' is our own pages (the Amritvela player page is srcdoc and inherits it).
  const CSP_FRAME_SRC = `frame-src 'self' ${EMBED_ORIGINS.join(' ')} ${MAP_ORIGIN}`;
  const CSP_MEDIA_SRC = "media-src 'self' https: blob: data:";

  // Phones and the TV: should an embed WebView load this address? Only the player's own address (its origin and the
  // allowlisted path) in the top frame. Frames inside the player (the provider's own parts) may load https only.
  // Everything else returns false and is dropped: no viewer, no browser, no other app (owner v5, part 1.3).
  function embedMayLoad(playerUrl, url, isTopFrame) {
    const req = s(url);
    if (req === 'about:blank' || /^about:srcdoc/.test(req)) return true;
    const p = parse(playerUrl), u = parse(req);
    if (!u) return false;
    if (isTopFrame === false) return u.protocol === 'https:';
    if (!p) return false;
    if (u.origin !== p.origin) return false;
    const rule = EMBED_ALLOWLIST.find((a) => a.origin === p.origin);
    if (rule) return u.pathname.startsWith(rule.path);
    return p.origin === MAP_ORIGIN ? u.pathname === MAP_PATH : u.pathname === p.pathname;
  }

  return {
    EMBED_ALLOWLIST, EMBED_ORIGINS, MAP_ORIGIN, REASON, YOUTUBE_CHANNELS, FRAME_SANDBOX, FRAME_REFERRER, CSP_FRAME_SRC, CSP_MEDIA_SRC,
    resolveMedia, officialEmbed, isAllowedEmbed, isMapEmbed, playsOn, embedMayLoad, mapEmbed, mapPage, mapFor, youtubeLive, youtubeUploads, youtubeVideo,
    isYoutubeEmbed, playNow, YT_LISTEN, youtubeCannotPlay,
    GOOGLE_MAP_SRC, googleMap, isGoogleMapEmbed, googleMapMayLoad,
  };
}));
