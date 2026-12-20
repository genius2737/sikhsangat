// The phone app's build settings in app.json (Expo config plugins). Run: node backend/appconfig.test.js (part of backend
// npm test, so CI runs it). No network.
// Why: Sing along, Learn Harmonium's Listen to me, Learn Gurmukhi's Say it and the own-voice affirmations all record from
// the microphone. Until 20 Dec 2026 expo-image-picker was given "microphonePermission": false, which makes Expo remove
// RECORD_AUDIO from the Android build (tools:node="remove") and drop the iPhone's microphone text, so in the installed app
// all four could only answer "not allowed". The website was not affected (a browser asks for the microphone itself).
const fs = require('fs');
const path = require('path');

let fail = 0;
const ok = (c, msg) => { if (c) console.log('ok  :', msg); else { console.error('FAIL:', msg); fail++; } };
const ROOT = path.join(__dirname, '..');
const app = JSON.parse(fs.readFileSync(path.join(ROOT, 'app.json'), 'utf8')).expo;
const plugin = (name) => app.plugins.map((p) => (Array.isArray(p) ? p : [p, {}])).find(([n]) => n === name);
const src = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');

const audio = plugin('expo-audio');
ok(!!audio, 'expo-audio is a plugin');
ok(audio && typeof audio[1].microphonePermission === 'string' && audio[1].microphonePermission.length > 40, 'expo-audio gives the microphone reason the phone shows');
ok(audio && audio[1].recordAudioAndroid !== false, 'expo-audio keeps RECORD_AUDIO in the Android build');
for (const [name, opts] of app.plugins.filter(Array.isArray)) {
  ok(opts.microphonePermission !== false, `${name} does not block the microphone (a false here removes RECORD_AUDIO and the iPhone text)`);
}
ok(!(app.android.blockedPermissions || []).some((p) => /RECORD_AUDIO/.test(p)), 'android.blockedPermissions does not list RECORD_AUDIO');
// The four places that record: each asks first, with the reason on screen (explainFirst), and can be refused.
for (const f of ['src/library/KirtanSing.tsx', 'src/harmonium/mic.ts', 'src/gurmukhi/SoundParts.tsx', 'src/affirmations/components.tsx']) {
  const s = src(f);
  ok(/requestRecordingPermissionsAsync/.test(s) && /explainFirst\('microphone'\)/.test(s), `${f} asks for the microphone, with the reason first`);
}
// The camera stays out: nothing in the app takes photos (the family tree picks one from the phone's photos).
const picker = plugin('expo-image-picker');
ok(picker && picker[1].cameraPermission === false, 'expo-image-picker still blocks the camera');
ok(!/launchCameraAsync/.test(src('src/familytree/files.ts')), 'nothing opens the camera');

if (fail) { console.error(`\n${fail} failed`); process.exit(1); }
console.log('\napp.json build settings: all passed');
