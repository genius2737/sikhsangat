// Every `Text` and `TextInput` in app/ and src/ comes from src/display/Text, which applies the App text size
// (Settings > Display). At 100% it is React Native's own. The affirmation background keeps its own sizes (its caps).
const path = require('path');

const SWAP = new Set(['Text', 'TextInput']);

module.exports = function appText({ types: t }) {
  return {
    visitor: {
      ImportDeclaration(p, state) {
        const node = p.node;
        if (node.source.value !== 'react-native' || node.importKind === 'type' || !state.filename) return;
        const file = path.relative(state.cwd, state.filename).replace(/\\/g, '/');
        if (!/^(app|src)\//.test(file) || /^src\/(display\/Text\.|affirmations\/BackgroundLayer)/.test(file)) return;
        const moved = node.specifiers.filter((s) => t.isImportSpecifier(s) && s.importKind !== 'type' && SWAP.has(s.imported.name));
        if (!moved.length) return;
        node.specifiers = node.specifiers.filter((s) => !moved.includes(s));
        p.insertAfter(t.importDeclaration(moved, t.stringLiteral('@/display/Text')));
        if (!node.specifiers.length) p.remove();
      },
    },
  };
};
