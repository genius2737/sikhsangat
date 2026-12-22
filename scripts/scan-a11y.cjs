// Lists tappable elements, images and inputs in app/ and src/ that have no accessibility role or label.
// Run: node scripts/scan-a11y.cjs   (prints "file:line" per finding; used by src/a11y.test.mjs)
const fs = require('fs');
const path = require('path');

function walk(d, o = []) {
  for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, f.name);
    if (f.isDirectory()) { if (f.name !== 'node_modules') walk(p, o); }
    else if (/\.tsx$/.test(f.name)) o.push(p);
  }
  return o;
}

const TAGS = ['Pressable', 'TouchableOpacity', 'TouchableHighlight', 'Image', 'TextBox', 'TextInput'];
const OK = /accessibilityRole|accessibilityLabel|aria-label|role=|accessible=\{?false|accessibilityElementsHidden|importantForAccessibility|\{\.\.\./;

function scan(root) {
  const found = {};
  for (const f of [...walk(path.join(root, 'app')), ...walk(path.join(root, 'src'))]) {
    const s = fs.readFileSync(f, 'utf8');
    for (const t of TAGS) {
      const re = new RegExp('<' + t + '(\\s)', 'g');
      let m;
      while ((m = re.exec(s))) {
        let i = m.index + t.length + 1;
        let depth = 0;
        for (; i < s.length; i++) {
          const c = s[i];
          if (c === '{') depth++;
          else if (c === '}') depth--;
          else if (c === '>' && depth === 0 && s[i - 1] !== '=') break;
        }
        if (!OK.test(s.slice(m.index, i))) {
          const line = s.slice(0, m.index).split('\n').length;
          (found[t] = found[t] || []).push(path.relative(root, f).split(path.sep).join('/') + ':' + line);
        }
      }
    }
  }
  return found;
}

// A button with a role but no label and no text inside is read only as "button" by TalkBack.
// Lists Pressable / Touchable elements whose opening tag has no label and whose children hold no text.
const TEXT_CHILD = /<(T|Text|Body|Small|Title|Gurmukhi|Label|Heading|Meta|Button|Pill)\b/;
function scanIconOnly(root) {
  const found = [];
  for (const f of [...walk(path.join(root, 'app')), ...walk(path.join(root, 'src'))]) {
    const s = fs.readFileSync(f, 'utf8');
    for (const t of ['Pressable', 'TouchableOpacity', 'TouchableHighlight']) {
      const re = new RegExp('<' + t + '(\\s|>)', 'g');
      let m;
      while ((m = re.exec(s))) {
        let i = m.index + t.length + 1;
        let depth = 0;
        for (; i < s.length; i++) {
          const c = s[i];
          if (c === '{') depth++;
          else if (c === '}') depth--;
          else if (c === '>' && depth === 0 && s[i - 1] !== '=') break;
        }
        const open = s.slice(m.index, i);
        if (/accessibilityLabel|aria-label|accessible=\{?false|\{\.\.\./.test(open)) continue;
        const end = open.endsWith('/') ? i : s.indexOf('</' + t + '>', i);
        if (end > i && TEXT_CHILD.test(s.slice(i, end))) continue;
        found.push(path.relative(root, f).split(path.sep).join('/') + ':' + s.slice(0, m.index).split('\n').length);
      }
    }
  }
  return found;
}

module.exports = { scan, scanIconOnly };
if (require.main === module) {
  const root = path.join(__dirname, '..');
  const r = scan(root);
  for (const t in r) console.log(t + ' ' + r[t].length + '\n' + r[t].join('\n'));
  const io = scanIconOnly(root);
  console.log('no label, no text ' + io.length + '\n' + io.join('\n'));
}
