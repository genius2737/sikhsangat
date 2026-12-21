# Worker report: Voice Paath (switch `feat_voice_paath`)

Branch `feature/anhad-voice`. Part: reader mode where the person reads aloud and each word of the current line lights as it is matched, with resume and restart.

## What exists in the app (read before building)

- **Background voice** (`feat_bg_voice`, `src/affirmations/bgvoice*.ts`, `modules/sangat-bgvoice`, `plugins/withBgVoice.js`): the phone SPEAKS the person's affirmation lines quietly (text to speech through `expo-speech`, or their own recording), kept alive by an Android foreground service with a media notification, audio focus and a wake lock. It never listens. Pure rules (`bgvoice.ts`) are testable in Node; native parts are in `bgvoiceNative.ts` (null on web, iPhone, Expo Go).
- **Voice Tutor** (`feat_voice`, `src/voice/`, `app/voice.tsx`): lessons read aloud in Hindi, and recordings of the person's own voice (`expo-audio`). Playback and recording of sound only; no speech to text.
- **The reader** (`src/Reader.tsx`, used by `app/bani/[id].tsx`, Hukamnama, SGGS, Granths): verses come from BaniDB (`src/api/banidb.ts`). It already lights one word at a time while a Library recording plays (`audio.word`, `src/library/wordsync.ts`, `verseWords` splits a line into words), lights a whole line for Follow along (`fa.line`, `src/paath/hooks.ts`), saves the reading position per reader id (`src/readerState.ts`, `src/reader/position.ts`) and keeps the lit line in view (hand scroll pauses it 5 s).
- **Installed packages that touch sound**: `expo-audio` (play and record), `expo-speech` (text to speech only). **No package turns speech into text.** Nothing for speech recognition is in `package.json`, `node_modules`, `modules/` or `plugins/`.

## Done

1. `src/voicepaath/match.ts` (pure, no React): splits a BaniDB line into spoken words (verse marks such as ॥੧॥ are not spoken but keep the reader's own word index), folds Gurmukhi for comparing (nukta, bindi, tippi, addak, long and short vowel signs, vowel carriers), scores a heard word against the expected ones, and tracks the person through the text: looks a few words ahead, marks missed words as passed over, closes a line when its last word was not caught but the next line begins, ignores noise, says "lost" after 8 unmatched words in a row, finishes at the last line. Growing partial results are handled (the last word of a partial is not trusted until it is confirmed; a final result starts afresh). Resume (`resumeAt`), restart (`startAt(lines, 0)`), this line again (`restartLine`), saved place cleaning (`cleanSaved`).
2. `src/voicepaath/hooks.ts` (`useVoicePaath`): one session for the open text: Start, Pause, Resume, Start again, This line again. Saves the line reached on the phone only (`store.ts`, key `sangat-saathi:voicepaath:<reader id>`), comes back to it next time, forgets it on Start again or when the last line is done.
3. `src/voicepaath/components.tsx` (`VoiceBar`) and edits to `src/Reader.tsx` (small, additive): a "Read aloud" button on the bottom bar, the strip under the text, every heard word of the current line lit with the existing accent fill, the current line marked like Follow along's line, kept in view.
4. Words in English, Punjabi and Hindi: `src/voicepaath/strings.ts`.
5. Switch: `feat_voice_paath`, off by default, in `DEFAULT_CONFIG` (`src/content.tsx`), the dashboard list (`backend/server.js`, not in `MVP_ON`) and the Feature check (`backend/adminpreview.js`).
6. Tests: `npm run test:voice-paath` (`match.test.mjs`, `wiring.test.mjs`). Also picked up by `backend npm test`.

## NOT possible yet: the speech recogniser (exactly what is missing)

`src/voicepaath/recognizer.ts` returns `null` from `getRecognizer()`. So on this build **the Read aloud button never shows** (`vp.available` is false); no listening is faked, and a test checks that. To make it work end to end, someone must:

1. Add an on-device Punjabi (pa-IN) speech-to-text package or native module that gives partial and final text in Gurmukhi (for example an Expo config-plugin module over Android `SpeechRecognizer` with `EXTRA_PREFER_OFFLINE`, iOS `SFSpeechRecognizer` with `requiresOnDeviceRecognition`, or an offline model such as Vosk/Whisper). That is a new package plus a **native (EAS) build**, so it was not added here (rule: no new packages).
2. Add `RECORD_AUDIO` and iOS speech-recognition usage text to the app config (today `app.json` has only the `expo-audio` microphone text).
3. Return an object with `start({ onResult, onError, onEnd })` and `stop()` (shape in `recognizer.ts`) from `getRecognizer()`.
4. Check that the Punjabi model on the phone really returns **Gurmukhi** text. If it returns Roman or Devanagari, a transliteration step is needed before `match.ts` (it compares Gurmukhi only).
5. Whether on-device Punjabi works at all on the person's phone (Android language pack downloaded; iOS Punjabi on-device support) is unknown and must be tried.

## Needs a phone or a native Punjabi/Hindi reader

- A phone build with a recogniser (above), then: real reading of a bani aloud, the thresholds in `match.ts` (`MATCH_AT` 0.7, `LOOKAHEAD` 3, `LOST_AFTER` 8) tuned on **real recorded transcripts**. The test transcripts are SIMULATED (built from BaniDB's Japji Sahib lines the way a recogniser errs); none is a recording of a person. The Gurbani lines in tests come from `src/reader/sections.fixture.json` (BaniDB), nothing typed from memory.
- Native Punjabi and Hindi reader: every pa and hi line in `src/voicepaath/strings.ts` is new and unchecked.
- A person to look at the lit words on a phone (contrast of the accent fill is the one the reader already uses for the audio word; larivaar and Roman-only views were not looked at).

## Checks run

- `npm run test:voice-paath`: passes.
- `backend npm test`: everything passes except `src/display/logic.test.mjs`, which fails here only because `@babel/core` is not installed in this worktree (unrelated to this part).
- `npm run typecheck`: could NOT run in this worktree (`typescript` and `expo/tsconfig.base` are not installed here; no packages may be added). `match.ts` runs under Node's type stripping in the tests. The `.tsx` edits were reviewed by hand only: run `npm run typecheck` where dependencies are installed.
