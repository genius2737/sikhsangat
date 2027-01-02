// The room for what people save in the app, Android only. Everything saved (Saved, notes, counts, recordings' places, pages kept for
// offline) is in the one store of @react-native-async-storage/async-storage, and that stops at 6 MB unless the Android project says
// otherwise (its android/config.gradle, getDatabaseSize): after that nothing more is saved. An Expo config plugin: applied when the
// Android project is made (npx expo prebuild / an EAS build); it writes that one line into gradle.properties. The store stays the same
// file, only its limit is higher, so what is saved already stays. The website and an iPhone are not touched.
// One saved thing alone still has to stay under 2 MB: Android hands over a row of a store in a window of that size.
const NAME = 'AsyncStorage_db_size_in_MB';
const MB = 50;

// The list of gradle.properties as Expo reads it. Safe to run twice.
function apply(list, mb = MB) {
  return [...list.filter((x) => !(x.type === 'property' && x.key === NAME)), { type: 'property', key: NAME, value: String(mb) }];
}

// @expo/config-plugins is loaded only when Expo applies the plugin, so the tests (which call apply()) run without it.
module.exports = (config) => require('@expo/config-plugins').withGradleProperties(config, (cfg) => { cfg.modResults = apply(cfg.modResults); return cfg; });
module.exports.apply = apply;
module.exports.NAME = NAME;
module.exports.MB = MB;
