// Positive affirmations all day over other apps, Android only. An Expo config plugin: applied when the Android project is
// made (npx expo prebuild / an EAS build); it changes nothing in Expo Go, on iPhone or on the web.
// It is kept apart from plugins/withBgVoice.js (the voice: no boot receiver there, on purpose, and its tests say so) and
// plugins/withOverlay.js (only the draw-over-other-apps permission). What it adds, for current Android rules:
//   FOREGROUND_SERVICE_SPECIAL_USE and foregroundServiceType "specialUse" on the same service, with the subtype property
//     Google Play asks for. Android 14+ needs a type that fits the work; words over other apps are not media playback,
//     and Android 15 will not let a mediaPlayback service be started after the phone boots. "mediaPlayback" stays for the voice.
//   RECEIVE_BOOT_COMPLETED and BootReceiver: "Start again after the phone restarts". The receiver does nothing unless the
//     person ticked that choice and the words were On when the phone went off (modules/sangat-bgvoice/.../BootReceiver.kt).
// Order: Expo runs manifest changes from the last plugin in app.json to the first, and withBgVoice rewrites its service
// entry, so this plugin is listed BEFORE './plugins/withBgVoice' in app.json (and so runs after it). A test checks that.
const PERMISSIONS = ['android.permission.FOREGROUND_SERVICE_SPECIAL_USE', 'android.permission.RECEIVE_BOOT_COMPLETED'];
const SERVICE = 'expo.modules.sangatbgvoice.BgVoiceService';
const RECEIVER = 'expo.modules.sangatbgvoice.BootReceiver';
const SUBTYPE_NAME = 'android.app.PROPERTY_SPECIAL_USE_FGS_SUBTYPE';
const SUBTYPE =
  'Shows the person\'s own short affirmation lines, faint, one at a time, over other apps, from when they turn it on until they turn it off; the notification has Turn off.';

// Adds the permissions, the service type and the boot receiver to a parsed AndroidManifest.xml. Safe to run twice.
function apply(manifest) {
  const uses = manifest['uses-permission'] || (manifest['uses-permission'] = []);
  for (const name of PERMISSIONS) if (!uses.some((p) => p.$['android:name'] === name)) uses.push({ $: { 'android:name': name } });
  const app = manifest.application && manifest.application[0];
  if (!app) return manifest;
  const svc = (app.service || []).find((s) => s.$['android:name'] === SERVICE);
  if (svc) {
    const types = new Set(String(svc.$['android:foregroundServiceType'] || 'mediaPlayback').split('|').filter(Boolean));
    types.add('specialUse');
    svc.$['android:foregroundServiceType'] = [...types].join('|');
    svc.property = (svc.property || []).filter((p) => p.$['android:name'] !== SUBTYPE_NAME);
    svc.property.push({ $: { 'android:name': SUBTYPE_NAME, 'android:value': SUBTYPE } });
  }
  app.receiver = (app.receiver || []).filter((r) => r.$['android:name'] !== RECEIVER);
  // Exported so the system's boot broadcast reaches it; only the system can send these two actions, and the receiver
  // ignores every other one.
  app.receiver.push({
    $: { 'android:name': RECEIVER, 'android:exported': 'true' },
    'intent-filter': [{ action: [{ $: { 'android:name': 'android.intent.action.BOOT_COMPLETED' } }, { $: { 'android:name': 'android.intent.action.MY_PACKAGE_REPLACED' } }] }],
  });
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
module.exports.RECEIVER = RECEIVER;
