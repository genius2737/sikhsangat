// The few words the Voice Tutor shows before a script is read: the notes about a missing voice, and the test line of its
// settings. The scripts themselves (./scripts.ts, 113 KB) load when the tutor is on.
// NEEDS REVIEW BY A NATIVE HINDI SPEAKER (docs/VOICE-TUTOR.md). Data only (no imports), so node can load it.

// ---------- notes on screen ----------
// Shown when the phone has no Hindi voice: in Hindi and English, with where to install one.
export const NO_HINDI_VOICE = {
  hi: 'इस फ़ोन में हिंदी आवाज़ नहीं मिली। फ़ोन की सेटिंग में हिंदी आवाज़ डाउनलोड कीजिए, फिर ऐप दोबारा खोलिए।',
  en: 'This phone has no Hindi voice yet. Add one in the phone\'s settings, then open the app again.',
  android: 'Android: Settings > System > Languages > Text-to-speech > Preferred engine (Speech Services by Google) > Install voice data > Hindi (India).',
  ios: 'iPhone: Settings > Accessibility > Spoken Content > Voices > Hindi.',
  other: 'Or choose Indian English as the voice language.',
};
export const NO_ENGLISH_VOICE = 'This phone has no Indian English voice; another English voice is used. To add one: Settings > Text-to-speech (Android) or Settings > Accessibility > Spoken Content > Voices (iPhone).';
export const SAMPLE = { hi: 'नमस्ते! यह आपका वॉइस ट्यूटर है। हर स्टेप आपको धीरे-धीरे पढ़कर सुनाया जाएगा।', en: 'Hello! I am your Voice Tutor. I will read each step to you, slowly.' };
