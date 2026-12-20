// Saved pages (owner, 20 Dec 2026): the readable text of one web page, for the app's own reader. Pure functions, no
// network, so backend/savedpages.test.js runs them on sample pages.
//
//   parseHtml(html)                     -> a small tree { tag, attrs, children } of the page (text nodes are strings)
//   extract(html, pageUrl)              -> { title, blocks, images, chars } or null when nothing readable is found
//   decodeBody(buffer, contentType)     -> the page as text, in the charset the server or the page names
//
// What extract keeps: the part of the page that holds most of its text (menus, headers, footers, forms and link lists
// are left out), as blocks: headings, paragraphs, list items, quotes, preformatted text and pictures. Text is kept
// exactly as on the page (Gurbani lines included): only runs of spaces become one space, and line breaks stay.
// Links keep their full address so the reader can decide what a tap does; a link to the same page (#top) keeps only
// its words. Nothing is rewritten, translated or added.
'use strict';

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr', 'param', 'keygen', 'command', 'basefont', 'frame', 'isindex']);
// Their content is never text to read (or not HTML at all).
const RAW = new Set(['script', 'style', 'noscript', 'textarea', 'template', 'svg', 'math', 'iframe', 'object', 'xmp', 'noembed', 'noframes', 'title', 'canvas', 'video', 'audio', 'select']);
// Elements a new block element closes when one of them is open (an unclosed <p> before a <div>, as browsers do).
const CLOSES_P = new Set(['address', 'article', 'aside', 'blockquote', 'center', 'dir', 'div', 'dl', 'fieldset', 'figure', 'footer', 'form', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'header', 'hr', 'main', 'menu', 'nav', 'ol', 'p', 'pre', 'section', 'table', 'ul']);
// Never part of the reading text.
const DROP = new Set(['button', 'input', 'label', 'map', 'area', 'dialog', 'head', 'link', 'meta', 'base', 'embed', 'frameset', 'frame', 'option']);
// Usually not part of it (a page's menu, header, footer, side column or form), so left out unless they hold much of the
// page's text: an <article><header> with the story's heading, or a whole page inside one <form>, stays.
const MOSTLY_NOISE = new Set(['nav', 'header', 'footer', 'aside', 'form', 'menu']);
const NEGATIVE = /(^|[\s_-])(nav|navbar|navigation|menu|menubar|footer|header|masthead|sidebar|side-bar|widget|breadcrumbs?|share|sharing|social|comments?|disqus|advert|ads?|adsense|sponsor|banner|cookie|consent|popup|modal|newsletter|subscribe|signup|login|related|recommended|promo|toolbar|pagination|pager|skip|search)([\s_-]|$)/i;
const POSITIVE = /(^|[\s_-])(content|article|main|post|entry|story|body-text|text|page-content|field-item)([\s_-]|$)/i;
const BLOCK = new Set(['p', 'div', 'section', 'article', 'main', 'td', 'th', 'tr', 'table', 'tbody', 'thead', 'tfoot', 'caption', 'ul', 'ol', 'dl', 'dt', 'dd', 'li',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote', 'pre', 'hr', 'center', 'figure', 'figcaption', 'address', 'fieldset', 'body', 'html', 'font-block']);
const CONTAINER = new Set(['div', 'section', 'article', 'main', 'table', 'tbody', 'thead', 'tfoot', 'tr', 'td', 'th', 'center', 'body', 'html', 'dl', 'figure']);
const MAX_BLOCKS = 6000;
const MAX_TEXT = 3_000_000;
const MAX_IMAGES = 30;

// ---------- entities ----------
const NAMED = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0', copy: '\u00a9', reg: '\u00ae', trade: '\u2122', hellip: '\u2026', mdash: '\u2014',
  ndash: '\u2013', lsquo: '\u2018', rsquo: '\u2019', sbquo: '\u201a', ldquo: '\u201c', rdquo: '\u201d', bdquo: '\u201e', bull: '\u2022', middot: '\u00b7',
  laquo: '\u00ab', raquo: '\u00bb', deg: '\u00b0', times: '\u00d7', divide: '\u00f7', shy: '\u00ad', zwj: '\u200d', zwnj: '\u200c', lrm: '\u200e',
  rlm: '\u200f', thinsp: '\u2009', ensp: '\u2002', emsp: '\u2003', para: '\u00b6', sect: '\u00a7', cent: '\u00a2', pound: '\u00a3', euro: '\u20ac',
  yen: '\u00a5', rupee: '\u20b9', iexcl: '\u00a1', iquest: '\u00bf', frac12: '\u00bd', frac14: '\u00bc', frac34: '\u00be', sup1: '\u00b9', sup2: '\u00b2',
  sup3: '\u00b3', acute: '\u00b4', uml: '\u00a8', macr: '\u00af', cedil: '\u00b8', ordf: '\u00aa', ordm: '\u00ba', not: '\u00ac', plusmn: '\u00b1',
  micro: '\u00b5', dagger: '\u2020', Dagger: '\u2021', permil: '\u2030', prime: '\u2032', Prime: '\u2033', larr: '\u2190', rarr: '\u2192', uarr: '\u2191',
  darr: '\u2193', harr: '\u2194', minus: '\u2212', aacute: '\u00e1', eacute: '\u00e9', iacute: '\u00ed', oacute: '\u00f3', uacute: '\u00fa',
  agrave: '\u00e0', egrave: '\u00e8', igrave: '\u00ec', ograve: '\u00f2', ugrave: '\u00f9', auml: '\u00e4', euml: '\u00eb', iuml: '\u00ef', ouml: '\u00f6',
  uuml: '\u00fc', acirc: '\u00e2', ecirc: '\u00ea', icirc: '\u00ee', ocirc: '\u00f4', ucirc: '\u00fb', ntilde: '\u00f1', ccedil: '\u00e7', szlig: '\u00df',
  Aacute: '\u00c1', Eacute: '\u00c9', Iacute: '\u00cd', Oacute: '\u00d3', Uacute: '\u00da', Auml: '\u00c4', Ouml: '\u00d6', Uuml: '\u00dc', Ntilde: '\u00d1',
};
// Numeric references 128 to 159 mean the Windows-1252 characters, as browsers read them.
const CP1252 = { 128: 0x20ac, 130: 0x201a, 131: 0x0192, 132: 0x201e, 133: 0x2026, 134: 0x2020, 135: 0x2021, 136: 0x02c6, 137: 0x2030, 138: 0x0160, 139: 0x2039,
  140: 0x0152, 142: 0x017d, 145: 0x2018, 146: 0x2019, 147: 0x201c, 148: 0x201d, 149: 0x2022, 150: 0x2013, 151: 0x2014, 152: 0x02dc, 153: 0x2122, 154: 0x0161,
  155: 0x203a, 156: 0x0153, 158: 0x017e, 159: 0x0178 };
// A named reference without its ';' is read only for the old names browsers allow that way, and in an attribute (a
// link's address) only when no '=', letter or digit follows, so '?id=4&sect=2' stays as written (browsers do the same).
const LEGACY = new Set(['amp', 'lt', 'gt', 'quot', 'nbsp', 'copy', 'reg', 'AMP', 'LT', 'GT', 'QUOT']);
function decodeEntities(s, inAttr = false) {
  if (s.indexOf('&') < 0) return s;
  return s.replace(/&(#[xX][0-9a-fA-F]{1,6}|#[0-9]{1,7}|[A-Za-z][A-Za-z0-9]{1,31})(;?)(?=(.?))/g, (m, e, semi, next) => {
    if (!semi && e[0] !== '#' && (!LEGACY.has(e) || (inAttr && /[=A-Za-z0-9]/.test(next)))) return m;
    if (e[0] === '#') {
      let n = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      if (CP1252[n]) n = CP1252[n];
      if (!Number.isFinite(n) || n <= 0 || n > 0x10ffff || (n >= 0xd800 && n <= 0xdfff)) return '\ufffd';
      return String.fromCodePoint(n);
    }
    return Object.prototype.hasOwnProperty.call(NAMED, e) ? NAMED[e] : m;
  });
}

// ---------- tree ----------
const ATTR = /([^\s"'>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
function parseAttrs(s) {
  const out = {};
  if (!s) return out;
  ATTR.lastIndex = 0;
  let m;
  while ((m = ATTR.exec(s))) {
    const k = m[1].toLowerCase();
    if (!(k in out)) out[k] = decodeEntities(m[2] ?? m[3] ?? m[4] ?? '', true);
  }
  return out;
}

function parseHtml(html) {
  const root = { tag: '#root', attrs: {}, children: [], parent: null };
  let cur = root;
  const s = String(html || '');
  const n = s.length;
  let i = 0;
  const openIn = (tag) => { for (let x = cur; x; x = x.parent) if (x.tag === tag) return x; return null; };
  const closeTo = (node) => { if (node) cur = node.parent || root; };
  // An open element of one of these tags inside the nearest `stop` element (so a new <li> closes the last one in its
  // own list, not one in an outer list).
  const openWithin = (tags, stops) => {
    for (let x = cur; x && x !== root; x = x.parent) { if (tags.includes(x.tag)) return x; if (stops.includes(x.tag)) return null; }
    return null;
  };
  while (i < n) {
    const lt = s.indexOf('<', i);
    if (lt < 0) { cur.children.push(decodeEntities(s.slice(i))); break; }
    if (lt > i) cur.children.push(decodeEntities(s.slice(i, lt)));
    if (s.startsWith('<!--', lt)) { const e = s.indexOf('-->', lt + 4); i = e < 0 ? n : e + 3; continue; }
    if (s[lt + 1] === '!' || s[lt + 1] === '?') { const e = s.indexOf('>', lt + 2); i = e < 0 ? n : e + 1; continue; }
    const m = /^<(\/?)([A-Za-z][A-Za-z0-9:-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/.exec(s.slice(lt, lt + 20000));
    if (!m) { cur.children.push('<'); i = lt + 1; continue; }
    i = lt + m[0].length;
    const tag = m[2].toLowerCase();
    if (m[1]) { // a closing tag
      if (tag === 'p' && !openIn('p')) continue;
      closeTo(openIn(tag));
      continue;
    }
    if (RAW.has(tag) && !/\/\s*$/.test(m[3])) {
      const re = new RegExp(`</${tag}\\s*>`, 'i');
      const rest = s.slice(i);
      const e = rest.search(re);
      const inner = e < 0 ? rest : rest.slice(0, e);
      // The page's <title> is kept (its text only); everything else here is left out.
      if (tag === 'title') root.title = root.title || decodeEntities(inner).replace(/\s+/g, ' ').trim();
      i = e < 0 ? n : i + e + rest.slice(e).match(re)[0].length;
      continue;
    }
    // Implicit closing, as browsers do it for the common cases.
    if (CLOSES_P.has(tag)) { const p = openWithin(['p'], ['td', 'th', 'li', 'blockquote', 'div', 'table']); if (p) closeTo(p); }
    if (tag === 'li') closeTo(openWithin(['li'], ['ul', 'ol', 'menu']));
    if (tag === 'dt' || tag === 'dd') closeTo(openWithin(['dt', 'dd'], ['dl']));
    if (tag === 'td' || tag === 'th') closeTo(openWithin(['td', 'th'], ['tr', 'table']));
    if (tag === 'tr') closeTo(openWithin(['tr'], ['table', 'tbody', 'thead', 'tfoot']));
    if (tag === 'option') closeTo(openWithin(['option'], ['select']));
    const node = { tag, attrs: parseAttrs(m[3]), children: [], parent: cur };
    cur.children.push(node);
    if (!VOID.has(tag) && !/\/\s*$/.test(m[3])) cur = node;
  }
  return root;
}

// The first element (in page order) that pred accepts.
const find = (node, pred) => {
  const stack = [node];
  while (stack.length) {
    const x = stack.pop();
    if (typeof x === 'string') continue;
    if (pred(x)) return x;
    for (let k = x.children.length - 1; k >= 0; k--) stack.push(x.children[k]);
  }
  return null;
};

// ---------- what is not text to read ----------
// Left out: what is never text, what the page hides, and what looks like a menu, header, footer or side column (by its
// tag, role, id or class) unless it holds much of the page's text: a wrapper named "with-sidebar" around the whole
// story stays. memo and pageText come from measure() on the page before anything is left out.
function noise(node, memo, pageText) {
  if (DROP.has(node.tag)) return true;
  const a = node.attrs;
  if ('hidden' in a || a['aria-hidden'] === 'true' || /display\s*:\s*none|visibility\s*:\s*hidden/i.test(a.style || '')) return true;
  if (node.tag === 'body' || node.tag === 'html') return false;
  const names = `${a.id || ''} ${a.class || ''}`;
  const looks = MOSTLY_NOISE.has(node.tag) || (a.role && /^(navigation|banner|contentinfo|search|complementary|menu|menubar|dialog)$/i.test(a.role))
    || (names.trim() && NEGATIVE.test(names) && !POSITIVE.test(names));
  if (!looks) return false;
  const r = measure(node, false, memo);
  // A header that carries the page's own heading (<article><header><h1>) is part of the reading.
  if (node.tag === 'header' && r.link / Math.max(1, r.all) <= 0.5 && find(node, (x) => x.tag === 'h1')) return false;
  const own = r.all - r.link;
  return own < pageText * 0.3 || (r.all > 0 && r.link / r.all > 0.5);
}

function prune(body) {
  const memo = new Map();
  const total = measure(body, false, memo);
  const pageText = total.all - total.link;
  const walk = (node) => {
    if (typeof node === 'string') return node;
    node.children = node.children.filter((c) => typeof c === 'string' || !noise(c, memo, pageText)).map(walk);
    return node;
  };
  return walk(body);
}

// Text lengths: all of it, and the part inside links.
function measure(node, inLink = false, memo = new Map()) {
  if (typeof node === 'string') { const l = node.replace(/\s+/g, ' ').trim().length; return { all: l, link: inLink ? l : 0 }; }
  if (memo.has(node)) return memo.get(node);
  const link = inLink || (node.tag === 'a' && !!node.attrs.href);
  let all = 0, lk = 0;
  for (const c of node.children) { const r = measure(c, link, memo); all += r.all; lk += r.link; }
  const r = { all, link: lk };
  memo.set(node, r);
  return r;
}

// The part of the page that holds its text: from the body down, into a child that holds most of the words that are
// not links, until no one child does. Menus and link lists are mostly link words, so they never win.
function mainPart(body) {
  const memo = new Map();
  const own = (x) => { const r = measure(x, false, memo); return r.all - r.link; };
  const article = find(body, (x) => x.tag === 'article' || x.tag === 'main' || x.attrs.role === 'main' || x.attrs.itemprop === 'articleBody');
  let node = article && own(article) >= own(body) * 0.4 ? article : body;
  for (let depth = 0; depth < 60; depth++) {
    const total = own(node);
    if (total <= 0) break;
    const kids = node.children.filter((c) => typeof c !== 'string');
    let best = null, bestLen = 0;
    for (const k of kids) { const l = own(k); if (l > bestLen) { best = k; bestLen = l; } }
    if (!best || bestLen < total * 0.7) break;
    // Only into a container (a box that holds blocks): a heading next to one long paragraph stays with it.
    if (!CONTAINER.has(best.tag) && !best.children.some((c) => typeof c !== 'string' && CONTAINER.has(c.tag))) break;
    // Nor away from the page's own heading: a story's <h1> next to its text stays with it.
    if (kids.some((k) => k !== best && (k.tag === 'h1' || find(k, (x) => x.tag === 'h1')) && own(k) < 600)) break;
    node = best;
  }
  return node;
}

// ---------- blocks ----------
// A run is a piece of text with one style: { text, b?, i?, href? }. A block is
// { t: 'h', level, runs } | { t: 'p' | 'li' | 'quote' | 'pre', runs } | { t: 'img', src, alt } | { t: 'hr' }
function resolve(href, base) {
  try {
    const u = new URL(String(href || '').trim(), base);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return '';
    if (u.username || u.password) return '';
    return u.href;
  } catch { return ''; }
}
const samePage = (href, base) => {
  try { const a = new URL(href), b = new URL(base); a.hash = ''; b.hash = ''; return a.href === b.href; } catch { return false; }
};

// A menu, a list of links or a "next page" row inside the text: mostly link words. Left out (the main part itself is
// never left out here; a page that is only links has nothing to read and is reported as such).
const LINK_LIST = new Set(['ul', 'ol', 'dl', 'table', 'tbody', 'tr', 'td', 'th', 'div', 'p', 'center', 'section', 'li', 'font', 'span']);
function toBlocks(main, pageUrl) {
  const memo = new Map();
  const linky = (node) => {
    if (node === main || !LINK_LIST.has(node.tag)) return false;
    const r = measure(node, false, memo);
    return r.all > 0 && r.link / r.all > 0.65 && r.all < 1500;
  };
  const blocks = [];
  const images = [];
  let cur = { t: 'p', runs: [] };
  let textLen = 0;
  const flush = () => {
    const runs = tidyRuns(cur.runs, cur.t === 'pre');
    // A block that is only same-page links ("Top of page") is navigation: left out.
    if (runs.length && !(runs.every((r) => r.anchor))) {
      const b = { t: cur.t, runs: runs.map(({ anchor, ...r }) => r) };
      if (cur.t === 'h') b.level = cur.level;
      if (blocks.length < MAX_BLOCKS) blocks.push(b);
    }
    cur = { t: 'p', runs: [] };
  };
  const startBlock = (t, level) => { flush(); cur = { t, runs: [] }; if (level) cur.level = level; };
  const add = (text, style) => {
    if (!text || textLen > MAX_TEXT) return;
    textLen += text.length;
    const last = cur.runs[cur.runs.length - 1];
    if (last && last.b === style.b && last.i === style.i && last.href === style.href && last.anchor === style.anchor) last.text += text;
    else cur.runs.push({ text, ...style });
  };
  const walk = (node, style, inPre) => {
    if (typeof node === 'string') { add(inPre ? node : node.replace(/[\t\r\n\f ]+/g, ' '), style); return; }
    const tag = node.tag;
    if (tag === 'br') { add('\n', style); return; }
    if (linky(node)) return;
    if (tag === 'hr') { flush(); if (blocks.length && blocks[blocks.length - 1].t !== 'hr') blocks.push({ t: 'hr' }); return; }
    if (tag === 'img') {
      const src = resolve(node.attrs.src || node.attrs['data-src'] || '', pageUrl);
      const w = parseInt(node.attrs.width, 10), h = parseInt(node.attrs.height, 10);
      // Spacers, icons and bullets (small by their own size) are not part of the reading.
      if (!src || (w && w < 48) || (h && h < 48) || images.length >= MAX_IMAGES) return;
      flush();
      images.push(src);
      blocks.push({ t: 'img', src, alt: String(node.attrs.alt || '').replace(/\s+/g, ' ').trim().slice(0, 300) });
      return;
    }
    let s = style;
    if (tag === 'b' || tag === 'strong') s = { ...s, b: true };
    else if (tag === 'i' || tag === 'em' || tag === 'cite') s = { ...s, i: true };
    else if (tag === 'a' && node.attrs.href) {
      const raw = String(node.attrs.href).trim();
      const href = resolve(raw, pageUrl);
      if (raw.startsWith('#') || (href && samePage(href, pageUrl))) s = { ...s, anchor: true };
      else if (href) s = { ...s, href };
    }
    let kind = null, level = 0;
    if (/^h[1-6]$/.test(tag)) { kind = 'h'; level = Number(tag[1]); }
    else if (tag === 'li' || tag === 'dt' || tag === 'dd') kind = 'li';
    else if (tag === 'blockquote') kind = 'quote';
    else if (tag === 'pre') kind = 'pre';
    else if (BLOCK.has(tag)) kind = 'p';
    if (kind) {
      // A quote or list item keeps its own kind for its words; blocks inside it come out as their own blocks.
      startBlock(kind === 'p' && (cur.t === 'quote' || cur.t === 'li') && !cur.runs.length ? cur.t : kind, level);
      for (const c of node.children) walk(c, s, inPre || kind === 'pre');
      flush();
      return;
    }
    for (const c of node.children) walk(c, s, inPre);
  };
  walk(main, {}, false);
  flush();
  // Two rules in a row, or a rule at either end, carry nothing.
  while (blocks.length && blocks[0].t === 'hr') blocks.shift();
  while (blocks.length && blocks[blocks.length - 1].t === 'hr') blocks.pop();
  return { blocks, images };
}

// Runs: spaces at the start and end of the block go, spaces around line breaks go, empty runs go.
function tidyRuns(runs, pre) {
  if (pre) return runs.filter((r) => r.text.replace(/\s/g, '').length || r.text.includes('\n'));
  const out = runs.map((r) => ({ ...r, text: r.text.replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n').replace(/[ \u00a0]{2,}/g, ' ') }));
  if (out.length) out[0].text = out[0].text.replace(/^[\s\u00a0]+/, '');
  if (out.length) out[out.length - 1].text = out[out.length - 1].text.replace(/[\s\u00a0]+$/, '');
  const kept = out.filter((r) => r.text.length);
  if (!kept.length || !kept.some((r) => r.text.replace(/[\s\u00a0]/g, '').length)) return [];
  return kept;
}

const blockText = (b) => (b.runs ? b.runs.map((r) => r.text).join('') : '');

// An old page that puts all its text in one box with line breaks (no paragraphs) would be one huge block: it is cut
// at its blank lines (or, failing those, its line breaks) into blocks of about BLOCK_CHARS / 4 letters or more, so the
// reader can show it in parts. A block is never cut anywhere else (a long paragraph with no line break stays whole), a
// long list item continues as plain paragraphs (one bullet), and no letter is lost or changed.
const BLOCK_CHARS = 4000;
function splitLong(blocks) {
  const out = [];
  for (const b of blocks) {
    if (!b.runs || blockText(b).length <= BLOCK_CHARS) { out.push(b); continue; }
    const sep = blockText(b).includes('\n\n') ? '\n\n' : '\n';
    let cur = [], len = 0;
    let first = true;
    const push = () => {
      const runs = tidyRuns(cur, b.t === 'pre');
      if (runs.length) { const t = !first && b.t === 'li' ? 'p' : b.t; out.push(t === 'h' ? { t, level: b.level, runs } : { t, runs }); first = false; }
      cur = []; len = 0;
    };
    for (const r of b.runs) {
      const parts = r.text.split(sep);
      parts.forEach((piece, i) => {
        if (piece) { cur.push({ ...r, text: piece }); len += piece.length; }
        if (i < parts.length - 1) { if (len >= BLOCK_CHARS / 4) push(); else if (cur.length) cur.push({ ...r, text: sep }); }
      });
    }
    push();
  }
  return out.slice(0, MAX_BLOCKS);
}
const cleanTitle = (s) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, 300);

function extract(html, pageUrl) {
  const root = parseHtml(html);
  const metaTitle = (() => {
    const og = find(root, (x) => x.tag === 'meta' && /^(og:title|twitter:title)$/i.test(x.attrs.property || x.attrs.name || ''));
    return og ? cleanTitle(og.attrs.content) : '';
  })();
  const baseEl = find(root, (x) => x.tag === 'base' && x.attrs.href);
  const base = baseEl ? resolve(baseEl.attrs.href, pageUrl) || pageUrl : pageUrl;
  const body = find(root, (x) => x.tag === 'body') || root;
  prune(body);
  const main = mainPart(body);
  const parts = toBlocks(main, base);
  const blocks = splitLong(parts.blocks);
  const images = parts.images;
  const chars = blocks.reduce((n, b) => n + blockText(b).replace(/\s/g, '').length, 0);
  if (!chars) return null;
  const firstH = blocks.find((b) => b.t === 'h' && b.level <= 2);
  const title = metaTitle || (firstH ? cleanTitle(blockText(firstH)) : '') || cleanTitle(root.title) || '';
  return { title, blocks, images, chars };
}

// ---------- charset ----------
function charsetOf(buf, contentType) {
  const h = /charset\s*=\s*["']?([\w.:-]+)/i.exec(String(contentType || ''));
  if (h) return h[1].toLowerCase();
  const head = buf.subarray(0, 4096).toString('latin1');
  const m = /<meta[^>]+charset\s*=\s*["']?([\w.:-]+)/i.exec(head);
  return m ? m[1].toLowerCase() : '';
}
function decodeBody(buf, contentType) {
  if (buf.length >= 3 && buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) return new TextDecoder('utf-8').decode(buf.subarray(3));
  let cs = charsetOf(buf, contentType);
  if (cs === 'iso-8859-1' || cs === 'latin1' || cs === 'us-ascii' || cs === 'ascii') cs = 'windows-1252'; // as browsers read them
  if (cs) { try { return new TextDecoder(cs).decode(buf); } catch { /* unknown label: guess below */ } }
  const utf = new TextDecoder('utf-8').decode(buf);
  const bad = (utf.match(/\ufffd/g) || []).length;
  return bad > 3 && bad > utf.length / 2000 ? new TextDecoder('windows-1252').decode(buf) : utf;
}

module.exports = { parseHtml, extract, decodeBody, decodeEntities, mainPart, blockText, MAX_IMAGES };
