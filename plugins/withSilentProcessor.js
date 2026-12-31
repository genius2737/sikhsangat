// Silent for a recording of any length, Android only (docs/SILENT-SOUND.md). expo-audio builds its player with no way in for a step of
// our own, so when the Android project is made (npx expo prebuild / an EAS build) two lines of its source are changed: the player is
// built by SilentPlayers of modules/sangat-bgvoice, and expo-audio is told of that module. It is compiled from source for this
// (package.json, expo.autolinking.android.buildFromSource); the ready-made library in the package has no such change.
// When a new version of expo-audio reads otherwise the build stops here, with these words, instead of an app without it.
const fs = require('fs');
const path = require('path');

const CHANGES = [
  ['src/main/java/expo/modules/audio/AudioPlayer.kt',
    '    .build(),\n  appContext = appContext,\n',
    '    .let { expo.modules.sangatbgvoice.SilentPlayers.build(context, it) }, // plugins/withSilentProcessor.js\n  appContext = appContext,\n'],
  ['build.gradle',
    "  implementation 'androidx.appcompat:appcompat:1.7.1'\n",
    "  implementation project(':sangat-bgvoice') // plugins/withSilentProcessor.js\n  implementation 'androidx.appcompat:appcompat:1.7.1'\n"],
];
const stop = (why) => { throw new Error(`plugins/withSilentProcessor.js: ${why}. Silent for long recordings needs this; see docs/SILENT-SOUND.md.`); };

// One file's text, changed. Safe to run twice.
function change(text, from, to, name) {
  const lf = text.replace(/\r\n/g, '\n');
  if (lf.includes(to)) return lf;
  if (lf.split(from).length !== 2) stop(`the expected line is not (once) in expo-audio's ${name}`);
  return lf.replace(from, () => to);
}
function apply(root) {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  if (!pkg.expo?.autolinking?.android?.buildFromSource?.includes('expo-audio')) stop('expo-audio is not in expo.autolinking.android.buildFromSource of package.json');
  const dir = path.join(path.dirname(require.resolve('expo-audio/package.json', { paths: [root] })), 'android');
  // All are read first: never one changed and the other not.
  const done = CHANGES.map(([name, from, to]) => [path.join(dir, name), change(fs.readFileSync(path.join(dir, name), 'utf8'), from, to, name)]);
  for (const [file, text] of done) fs.writeFileSync(file, text);
}

module.exports = (config) => require('@expo/config-plugins').withDangerousMod(config, ['android', (cfg) => { apply(cfg.modRequest.projectRoot); return cfg; }]);
module.exports.CHANGES = CHANGES;
module.exports.change = change;
