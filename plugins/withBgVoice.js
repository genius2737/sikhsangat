// Background voice, Android only (feat_bg_voice). An Expo config plugin: applied when the Android project is made
// (npx expo prebuild / an EAS build); it changes nothing in Expo Go, on iPhone or on the web. The Kotlin code is the local
// module in modules/sangat-bgvoice. No boot receiver on purpose: nothing starts until the person taps Start.
//   FOREGROUND_SERVICE + FOREGROUND_SERVICE_MEDIA_PLAYBACK: keeps the voice playing with the screen off (notification with Stop).
//   WAKE_LOCK: a partial wake lock, held only while the voice is playing.
//   POST_NOTIFICATIONS: the notification itself.
//   REQUEST_IGNORE_BATTERY_OPTIMIZATIONS: so the phone does not stop the app (asked only on the permission screen, with a reason).
//   SYSTEM_ALERT_WINDOW is added by plugins/withOverlay.js (job 92), not here; this module only reads whether it is granted.
const PERMISSIONS = [
  'android.permission.FOREGROUND_SERVICE',
  'android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK',
  'android.permission.WAKE_LOCK',
  'android.permission.POST_NOTIFICATIONS',
  'android.permission.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS',
];
const SERVICE = 'expo.modules.sangatbgvoice.BgVoiceService';

// Adds the permissions and the service to a parsed AndroidManifest.xml. Safe to run twice.
function apply(manifest) {
  const uses = manifest['uses-permission'] || (manifest['uses-permission'] = []);
  for (const name of PERMISSIONS) if (!uses.some((p) => p.$['android:name'] === name)) uses.push({ $: { 'android:name': name } });
  const app = manifest.application && manifest.application[0];
  if (!app) return manifest;
  app.service = (app.service || []).filter((s) => s.$['android:name'] !== SERVICE);
  app.service.push({ $: { 'android:name': SERVICE, 'android:exported': 'false', 'android:foregroundServiceType': 'mediaPlayback' } });
  return manifest;
}

// @expo/config-plugins is loaded only when Expo applies the plugin, so the tests (which call apply()) run without it.
module.exports = (config) => require('@expo/config-plugins').withAndroidManifest(config, (cfg) => {
  apply(cfg.modResults.manifest);
  return cfg;
});
module.exports.apply = apply;
module.exports.PERMISSIONS = PERMISSIONS;
module.exports.SERVICE = SERVICE;