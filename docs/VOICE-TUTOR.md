# Hear your lessons (`feat_voice`)

Called Voice Tutor until 29 December 2026. The owner found that name vague; the page now also says, step by step, what it does. The address (`/voice`), the switch and this file keep their names, and Search still finds it by the old name.

An optional voice that reads each lesson step aloud, step by step, in **Learn Harmonium (Start here)** and **Learn Gurmukhi / Punjabi** (course steps, game intros and coach hints). The same words are shown on screen, and the sentence being spoken is lit up. It is free and works on the phone: it uses the phone's own text-to-speech through `expo-speech`. Nothing is downloaded, recorded, stored on a server or sent anywhere.

**Off by default, twice over.** `feat_voice` is not in `MVP_ON` (`backend/server.js`) and is `'off'` in `DEFAULT_CONFIG` (`src/content.tsx`). When the dashboard switch is on, it is still off on each phone until the person turns it on (in a step, or in More > Hear your lessons). That choice is remembered on the phone (AsyncStorage `sangat-saathi:voice:v1`).

## What the learner gets

- **Voice language**: **Hindi (hi-IN)** first, in a clear Indian Hindi voice, and **Indian English (en-IN)** second. It starts in the app language (English app: Indian English; Hindi or Punjabi app: Hindi) until a voice is chosen here. The choice is remembered on the phone.
- In each step, a bar: **Play / Pause**, **Repeat** (from the start), **Slow** (slow or normal speed), **Auto-read**, Settings, Off. Below it are the words being said, one sentence per line, with the current one lit.
- **Auto-read** reads the explanation by itself, then says what to do next (for example "अब सा दबाइए" / "Now press Sa") and then waits for the learner. Without Auto-read nothing is spoken until Play is pressed.
- **No Hindi voice on the phone?** A short note in Hindi and English says where to add one (Android: Text-to-speech > Install voice data > Hindi; iPhone: Spoken Content > Voices > Hindi), with a button to use Indian English instead. Hindi text is never given to a voice that cannot speak Hindi.

## Where it speaks

| Screen | What is said |
|---|---|
| Start here step, learn part | the explanation, then "press Now you try" |
| Start here, Now you try | what to do, then the next key ("अब रे दबाइए"), part, tick line or bellows stroke; after a slip, kind words and the key again |
| Start here, at the end | well done, the one-line recap, then Next |
| Learn Gurmukhi / Punjabi step pages | the page in plain Hindi, then "Next" or "start the quick check"; letter pages say the letter's name |
| Learn Gurmukhi / Punjabi games | the game's intro when it opens |
| Learn Gurmukhi / Punjabi coach | after a miss: what to look for by name, what was picked, how to tell them apart, Show me |

## When it stays quiet

- When the screen closes or another screen opens, it stops (and does not start again by itself).
- While a harmonium note sounds (a key held down, or the app's Listen and Show me playback). A sentence cut off by a note is said again afterwards.
- **Never over Listen to me**: while the microphone listens, the voice waits.
- Only one voice at a time: if the coach starts speaking, the game intro pauses; a Hear it recording pauses the tutor.

## What it never says

- **Gurbani and sacred words are never read by text-to-speech**, in any language. The Gurbani words and Mool Mantar steps get a fixed, respectful line instead ("these are sacred words; learn their sound from a Giani or a teacher"). Every line also goes through a guard (`isSacred` in `src/voice/logic.ts`) that drops anything with Gurmukhi text or a sacred word, and the tests check every step.
- **Punjabi words are not read by the Hindi voice.** It says only Gurmukhi **letter names**, **vowel-sign names** and **Sa Re Ga Ma** names, from their Devanagari spelling (`LETTER_NAME_HI`, `VOWEL_NAME_HI`, `SWARA_HI` in `src/voice/scripts.ts`). For the five tonal letters (ਘ ਝ ਢ ਧ ਭ) it does not give a Hindi sound at all, because the Hindi one would be wrong.
- The Indian English voice reads the app's own English text with the Gurmukhi taken out.

## Real Punjabi sound: Hear it

Real pronunciation comes only from **human recordings made for this app**: small bundled files in `assets/voice/`, listed in `src/voice/recordings.ts`. A **Hear it** button shows only when the file exists. **None exist yet**, so no button shows. `docs/VOICE-RECORDING-LIST.md` lists every letter, vowel sign, sign, example word and Sa Re Ga Ma name that needs a clip, with the exact file name (190 files), so a Punjabi speaker can record them later. Regenerate it with `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/voice-recording-list.mjs`.

## Needs review

- **All Hindi text** (`src/voice/scripts.ts`): needs review by a native Hindi speaker for plain, everyday wording and correct grammar.
- **Gurmukhi letter names in Devanagari** (`LETTER_NAME_HI`) and the vowel and sign names: need review by a Punjabi speaker.
- Before switching `feat_voice` on: test on a real Android phone and iPhone with the Hindi voice installed, and with no Hindi voice.

## Code

- `src/voice/scripts.ts`: the Hindi scripts and short lines (data only).
- `src/voice/logic.ts`: pure rules (scripts for a step or page, the queue, the quiet rules, voice choice, preferences, recording names).
- `src/voice/engine.ts`: connects the rules to `expo-speech`, one sentence per utterance.
- `src/voice/store.ts`: saved preferences, the microphone flag, one-voice-at-a-time.
- `src/voice/components.tsx`: the bar and the one piece each screen adds.
- `app/voice.tsx`: the page: what it does, and its settings.
- Shared screens have one or two lines each: `app/harmonium/step.tsx`, `app/learn/step.tsx`, `app/learn/play.tsx`, `src/learn/CoachCard.tsx`, `src/harmonium/coachUi.tsx` (tells the tutor when the microphone is on), `app/(tabs)/more.tsx`, `app/_layout.tsx`.

Tests: `npm run test:voice` (31): the spoken script for every step and page in both voices, no Gurmukhi or sacred words, the tonal letters, queue rules (play, pause, repeat, a new "what next" replacing an old one, the learner acting), the quiet rules, voice choice, preferences, recording names and the recording list.
