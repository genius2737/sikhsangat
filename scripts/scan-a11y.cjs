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

module.exports = { scan };
if (require.main === module) {
  const r = scan(path.join(__dirname, '..'));
  for (const t in r) console.log(t + ' ' + r[t].length + '\n' + r[t].join('\n'));
}
