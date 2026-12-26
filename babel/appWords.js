// Every word written in the code can be changed in the dashboard (App words). Most words are looked up in a table by their
// English (src/words/words.ts), and that function asks for the owner's word itself. The words that are not looked up are
// found here, in one place, for two readers of this file:
//   the app's build (babel.config.js): the word goes through src/words/own.ts, so the owner's word is shown in its place;
//   the list of the dashboard (scripts/words/list.mjs): the same words, with where they stand.
// So a word added later is on the list and can be changed without anybody wiring it. What is found:
//   { en: 'Home', pa: '…', hi: '…' }, also deep ({ en: { title: … }, pa: …, hi: … }) and as call('Home', '…', '…')
//   left: (n) => `${n} left`      a sentence made in a table of words, with its {holes}
//   <T>Home</T>, title="Home"     English written straight on a screen
// Never touched: Gurbani, names and text that come from BaniDB or the server, and what a person wrote.
const path = require('path');

const GURMUKHI = /[਀-੿]/, DEVANAGARI = /[ऀ-ॿ]/, LETTERS = /[A-Za-z਀-੿ऀ-ॿ]/, NATIVE = /[਀-੿ऀ-ॿ]{4}/;
// The attributes of a screen that hold words. Anything else in quotes (an icon, a style, an address) is not a word.
const ATTRS = new Set(['title', 'label', 'detail', 'placeholder', 'accessibilityLabel', 'accessibilityHint', 'text', 'hint', 'heading', 'subtitle', 'sub', 'description', 'message', 'caption', 'note', 'actionLabel', 'headerTitle', 'headerBackTitle', 'tabBarLabel', 'tabBarAccessibilityLabel', 'a11y', 'empty', 'intro', 'body', 'action']);
const APP = /^(app|src)\//, TREE = /^backend\/structure(more)?\.js$/;
// Not on a screen, or not the app's own words: the words module itself, developer pages, the Gurbani check lists.
const SKIP = /\.test\.|\.d\.ts$|^src\/(words|devnotes|data)\/|^src\/(debug|theme|themePairs)\.ts$|^src\/links\/webFrame\.ts$/;
const covers = (file) => (APP.test(file) || TREE.test(file)) && !SKIP.test(file);

function setUp(t) {
  const bare = (n) => { while (n && (t.isTSAsExpression(n) || t.isTSSatisfiesExpression(n) || t.isTSNonNullExpression(n) || t.isParenthesizedExpression(n))) n = n.expression; return n; };
  const keyOf = (p) => ((t.isObjectProperty(p) || t.isObjectMethod(p)) && !p.computed ? String(p.key.name ?? p.key.value) : null);
  const prop = (o, k) => o.properties.find((p) => keyOf(p) === k);
  const textOf = (n) => (t.isStringLiteral(n) ? n.value : t.isTemplateLiteral(n) && !n.expressions.length ? n.quasis[0].value.cooked : null);
  // One word, or tables of words, in the three languages; or a word in English and Punjabi alone. Not the names of the
  // languages themselves ({ en: 'English', pa: 'ਪੰਜਾਬੀ', hi: 'हिन्दी' }): those are three words, not one.
  const twoWords = (en, pa) => en !== null && pa !== null && ((/[A-Za-z]/.test(pa) && !GURMUKHI.test(pa) && pa !== en) || (/^English/.test(en) && /^ਪੰਜਾਬੀ/.test(pa)));
  function isWords(o) {
    if (!t.isObjectExpression(o)) return false;
    const [en, pa, hi] = ['en', 'pa', 'hi'].map((k) => { const p = prop(o, k); return t.isObjectProperty(p) ? bare(p.value) : null; });
    if (!en || !pa || (!hi && prop(o, 'hi'))) return false;
    const [e, p] = [textOf(en), textOf(pa)];
    if (e === null && p === null) return !!hi && !(t.isObjectExpression(en) && t.isObjectExpression(pa) && en.properties.some((x) => { const y = keyOf(x) && prop(pa, keyOf(x)); return t.isObjectProperty(x) && t.isObjectProperty(y) && twoWords(textOf(bare(x.value)), textOf(bare(y.value))); }));
    return e !== null && LETTERS.test(e) && !twoWords(e, p) && (hi ? true : GURMUKHI.test(p ?? ''));
  }
  // { en: line.english, pa: line.punjabi, hi: line.hindi } put together while the app runs: what came from BaniDB, the owner's
  // lists or a switch, never the app's own words. A meaning that reads like a changed word ("Pause") must stay as it came.
  const isData = (q) => !!q.getFunctionParent() && ['en', 'pa', 'hi'].every((k) => { const p = prop(q.node, k), v = p && bare(p.value); return !v || (textOf(v) === null && !t.isObjectExpression(v)); });
  // f('Home', '…', '…'): three languages as arguments, in the project's order.
  const isCall = (n) => t.isCallExpression(n) && n.arguments.length >= 3 && [0, 1, 2].every((i) => textOf(bare(n.arguments[i])) !== null)
    && GURMUKHI.test(textOf(bare(n.arguments[1]))) && DEVANAGARI.test(textOf(bare(n.arguments[2]))) && !GURMUKHI.test(textOf(bare(n.arguments[0])));

  // `${n} of ${total} left` -> { text: '{n} of {total} left', holes: [['n', node], ['total', node]] }
  function template(n) {
    const holes = []; let text = n.quasis[0].value.cooked;
    n.expressions.forEach((e, i) => {
      const x = bare(e), own = t.isIdentifier(x) ? x.name : t.isMemberExpression(x) && !x.computed ? x.property.name : 'word';
      let name = own, k = 2; while (holes.some(([h, y]) => h === name && !t.isNodesEquivalent(y, x))) name = own + k++;
      if (!holes.some(([h]) => h === name)) holes.push([name, x]);
      text += `{${name}}${n.quasis[i + 1].value.cooked}`;
    });
    return { text, holes };
  }

  // The words a function gives back: each literal in the place of a value, with how to put another node there.
  function made(fn) {
    const out = [];
    const each = (n, put) => {
      if (!n) return;
      if (t.isTSAsExpression(n) || t.isParenthesizedExpression(n) || t.isTSNonNullExpression(n)) return each(n.expression, (x) => { n.expression = x; });
      if (t.isStringLiteral(n)) { if (LETTERS.test(n.value)) out.push({ text: n.value, holes: [], put }); return; }
      if (t.isTemplateLiteral(n)) {
        const { text, holes } = template(n);
        n.expressions.forEach((e) => each(e, null)); // `${n} ${n === 1 ? 'day' : 'days'}`: the words in a hole have lines of their own (put below)
        if (LETTERS.test(text.replace(/\{\w+\}/g, ''))) out.push({ text, holes, put });
        return;
      }
      if (t.isConditionalExpression(n)) { each(n.consequent, (x) => { n.consequent = x; }); return each(n.alternate, (x) => { n.alternate = x; }); }
      if (t.isLogicalExpression(n) || t.isBinaryExpression(n, { operator: '+' })) { each(n.left, (x) => { n.left = x; }); return each(n.right, (x) => { n.right = x; }); }
      if (t.isArrayExpression(n)) return n.elements.forEach((e, i) => each(e, (x) => { n.elements[i] = x; }));
    };
    const body = fn.body;
    if (t.isBlockStatement(body)) t.traverseFast(body, (n) => { if (t.isReturnStatement(n)) each(n.argument, (x) => { n.argument = x; }); });
    else each(body, (x) => { fn.body = x; });
    return out;
  }
  // The functions of a table of words: { save: 'Save', left: (n) => `${n} left` }.
  function functionsOf(o, out = []) {
    for (const p of o.properties) {
      if (t.isObjectMethod(p)) { if (p.kind === 'method') out.push(p); continue; }
      if (!t.isObjectProperty(p)) continue;
      const v = bare(p.value);
      if (t.isArrowFunctionExpression(v) || t.isFunctionExpression(v)) out.push(v); else if (t.isObjectExpression(v)) functionsOf(v, out);
    }
    return out;
  }
  // `lang === 'pa' ? '…' : lang === 'hi' ? '…' : '…'`: one word chosen by the language where it stands.
  const asks = (n) => (t.isBinaryExpression(n) && /^[!=]==$/.test(n.operator) && t.isStringLiteral(n.right) && ['en', 'pa', 'hi'].includes(n.right.value) ? n.right.value : null);
  function byLang(n) {
    const out = [];
    const each = (x, put) => {
      x = bare(x);
      if (t.isConditionalExpression(x) && asks(x.test)) { each(x.consequent, (y) => { x.consequent = y; }); each(x.alternate, (y) => { x.alternate = y; }); return; }
      const w = textOf(x) !== null ? { text: textOf(x), holes: [] } : t.isTemplateLiteral(x) ? template(x) : null;
      if (w && LETTERS.test(w.text.replace(/\{\w+\}/g, ''))) out.push({ ...w, put, lang: GURMUKHI.test(w.text) ? 'pa' : DEVANAGARI.test(w.text) ? 'hi' : 'en' });
    };
    if (t.isConditionalExpression(n) && asks(n.test)) each(n, () => {});
    return out.some((w) => w.lang !== 'en' && w.text.trim().length > 1) ? out : [];
  }
  // A table of words: at least three of its lines are plain words.
  const isTable = (o) => t.isObjectExpression(o) && o.properties.filter((p) => t.isObjectProperty(p) && LETTERS.test(textOf(bare(p.value)) ?? '')).length >= 3;
  // English as a person reads it, not a code word ('center', 'chevron-forward', '#F5EFE4').
  const reads = (s) => /[A-Za-z]{2}/.test(s) && !/^#/.test(s) && (/^[^a-z]*[A-Z]/.test(s) || /[a-z] [a-z]/i.test(s)) && !/^https?:|^[A-Z0-9_]+$/.test(s);
  // A table that is English in this file ({ title: 'Kirtan Pothi', send: 'Send it' }): its Punjabi and Hindi are in another.
  const isEnglish = (o) => t.isObjectExpression(o) && o.properties.filter((p) => t.isObjectProperty(p) && !t.isNumericLiteral(p.key) && reads(textOf(bare(p.value)) ?? '') && !NATIVE.test(textOf(bare(p.value)).replace(/"[^"]*"|\([^)]*\)/g, ''))).length >= 3;
  // The words of one attribute or option, wherever they stand in it (`x ? 'Play' : 'Pause'`).
  function plain(n, put, out) {
    if (!n) return;
    const s = textOf(n);
    if (s !== null) { if (reads(s)) out.push({ text: s, holes: [], put }); return; }
    if (t.isTemplateLiteral(n)) { n.expressions.forEach((e) => { if (textOf(bare(e)) === null) plain(bare(e), null, out); }); const { text, holes } = template(n); if (reads(text.replace(/\{\w+\}/g, '').trim())) out.push({ text, holes, put }); return; }
    if (t.isConditionalExpression(n)) { plain(n.consequent, (x) => { n.consequent = x; }, out); plain(n.alternate, (x) => { n.alternate = x; }, out); } else if (t.isLogicalExpression(n)) { plain(n.left, (x) => { n.left = x; }, out); plain(n.right, (x) => { n.right = x; }, out); }
  }
  function ofElement(el) {
    const out = [];
    el.openingElement.attributes.forEach((a) => {
      if (!t.isJSXAttribute(a) || !t.isJSXIdentifier(a.name)) return;
      const v = a.value, inside = t.isJSXExpressionContainer(v) ? v.expression : v;
      const put = (x) => { a.value = t.jsxExpressionContainer(x); };
      if (ATTRS.has(a.name.name)) plain(inside, put, out);
      else if (t.isObjectExpression(inside)) inside.properties.forEach((p) => { if (t.isObjectProperty(p) && ATTRS.has(keyOf(p))) plain(bare(p.value), (x) => { p.value = x; }, out); });
    });
    return out;
  }
  function ofChildren(el) {
    const out = [];
    el.children.forEach((c, i) => {
      if (t.isJSXExpressionContainer(c)) return plain(c.expression, (x) => { c.expression = x; }, out);
      if (!t.isJSXText(c)) return;
      // The white space JSX keeps: none beside a line break.
      const s = c.value.split(/\r\n|\n|\r/).map((l, k, all) => (k ? l.replace(/^[ \t]+/, '') : l).replace(k < all.length - 1 ? /[ \t]+$/ : /$^/, '')).filter(Boolean).join(' ');
      const own = s.trim();
      const native = NATIVE.test(own); // <GText>ਸਤਿਕਾਰ ਸਹਿਤ</GText>: Punjabi for every reader, found by its own text
      if (native || reads(own)) out.push({ text: own, holes: [], native, put: (x) => { const at = s.indexOf(own); el.children[i] = [s.slice(0, at), x, s.slice(at + own.length)].filter((y) => y !== '').map((y) => t.jsxExpressionContainer(typeof y === 'string' ? t.stringLiteral(y) : y)); } });
    });
    return { out, flat: () => { el.children = el.children.flat(); } };
  }

  // The tables a file sets up at its top level: { name, node, put }.
  function topTables(body) {
    const out = [];
    for (const s of body) {
      const d = t.isExportNamedDeclaration(s) ? s.declaration : s;
      if (!t.isVariableDeclaration(d)) continue;
      for (const v of d.declarations) { const o = bare(v.init); if (t.isIdentifier(v.id) && t.isObjectExpression(o) && !isWords(o)) out.push({ name: v.id.name, node: o, put: (x) => { v.init = x; } }); }
    }
    return out;
  }

  return {
    // What scripts/words/list.mjs reads with.
    parts: { bare, keyOf, prop, isWords, isCall, isTable, textOf, made, functionsOf, ofElement, ofChildren, isEnglish, topTables, byLang },
    visitor: {
      Program(p, state) {
        const file = state.filename ? path.relative(state.cwd, state.filename).replace(/\\/g, '/') : '';
        if (!covers(file)) return;
        const used = new Map();
        const own = (name) => { if (!used.has(name)) used.set(name, p.scope.generateUidIdentifier(name)); return t.cloneNode(used.get(name)); };
        const wrap = (name) => (w) => { if (w.put) w.put(t.callExpression(own(name), [t.stringLiteral(w.text), ...(w.holes.length ? [t.objectExpression(w.holes.map(([h, x]) => t.objectProperty(t.identifier(h), t.cloneNode(x))))] : [])])); };
        const done = new WeakSet();
        p.traverse({
          ConditionalExpression(q) {
            if (done.has(q.node) || (q.parentPath.isConditionalExpression() && asks(q.parent.test))) return;
            for (const w of byLang(q.node)) { t.traverseFast(q.node, (n) => { done.add(n); }); wrap('made')(w); }
          },
          ObjectExpression(q) {
            if (isTable(q.node)) for (const f of functionsOf(q.node)) if (!done.has(f)) { done.add(f); made(f).forEach(wrap('made')); }
          },
          JSXElement: { exit(q) { const k = ofChildren(q.node); [...ofElement(q.node), ...k.out].forEach((w) => wrap(w.native ? 'made' : 'plain')(w)); k.flat(); } },
          JSXFragment: { exit(q) { const k = ofChildren(q.node); k.out.forEach((w) => wrap(w.native ? 'made' : 'plain')(w)); k.flat(); } },
        });
        p.traverse({
          'ObjectExpression|CallExpression'(q) {
            if (done.has(q.node) || !(isWords(q.node) || isCall(q.node))) return;
            done.add(q.node);
            if (isWords(q.node) && isData(q)) return;
            if (isWords(q.node)) for (const f of functionsOf(q.node)) if (!done.has(f)) { done.add(f); made(f).forEach(wrap('made')); }
            q.replaceWith(t.callExpression(own('live'), [q.node]));
          },
        });
        for (const x of topTables(p.node.body)) if (isEnglish(x.node)) x.put(t.callExpression(own('liveEnglish'), [x.node]));
        if (!used.size) return;
        const from = '@/words/own', names = [...used];
        // The two tree files are CommonJS, which the server reads as they are; everything in the app is a module.
        if (TREE.test(file)) p.unshiftContainer('body', t.variableDeclaration('const', [t.variableDeclarator(t.objectPattern(names.map(([n, id]) => t.objectProperty(t.identifier(n), id))), t.callExpression(t.identifier('require'), [t.stringLiteral(from)]))]));
        else p.unshiftContainer('body', t.importDeclaration(names.map(([n, id]) => t.importSpecifier(id, t.identifier(n))), t.stringLiteral(from)));
      },
    },
  };
};
module.exports = ({ types }) => ({ visitor: setUp(types).visitor });
module.exports.covers = covers;
module.exports.parts = (types) => setUp(types).parts;
