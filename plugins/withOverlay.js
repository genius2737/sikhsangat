// Positive affirmations over other apps, Android only. An Expo config plugin: applied when the Android project is made
// (npx expo prebuild / an EAS build); it changes nothing in Expo Go, on iPhone or on the web.
// It adds one permission, SYSTEM_ALERT_WINDOW ("Display over other apps"). The person grants it themselves on the system's
// own settings screen, after the app has explained why (src/affirmations/OverOtherApps.tsx); the app never turns it on.
// The drawing code is modules/sangat-bgvoice (OverlayLayer.kt), run by the same foreground service as the background voice,
// so the notification and its Stop button are the ones plugins/withBgVoice.js sets up. No accessibility service is used.
const PERMISSIONS = ['android.permission.SYSTEM_ALERT_WINDOW'];

// Adds the permission to a parsed AndroidManifest.xml. Safe to run twice.
function apply(manifest) {
  const uses = manifest['uses-permission'] || (manifest['uses-permission'] = []);
  for (const name of PERMISSIONS) if (!uses.some((p) => p.$['android:name'] === name)) uses.push({ $: { 'android:name': name } });
  return manifest;
}

// @expo/config-plugins is loaded only when Expo applies the plugin, so the tests (which call apply()) run without it.
module.exports = (config) => require('@expo/config-plugins').withAndroidManifest(config, (cfg) => {
  apply(cfg.modResults.manifest);
  return cfg;
});
module.exports.apply = apply;
module.exports.PERMISSIONS = PERMISSIONS;
