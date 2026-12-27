# Speak Punjabi (`feat_speak`)

Short daily lessons that get a person to talk. For two people: a complete beginner, and someone who understands Punjabi but answers in Hindi or English.
Part of Learn Gurmukhi / Punjabi, so it needs `feat_games` too. Free: no account, no paid service, nothing the person says leaves the phone.

## A lesson
1. **Hear it and say it:** the line in Gurmukhi, roman letters, English and Hindi. Hear it (normal and slow), record yourself, hear yourself.
2. **Say it in Punjabi:** only the meaning. Say it, then Show the line, then say how it went: easy, nearly, hard. Two new lines, then the same two from memory.
3. **Change one word:** the same sentence with a new word.
4. **Now you talk:** the other person speaks, you answer; Show the line is always there.
5. **Well done:** the hard lines, and the next lesson.

Who turns on "I understand Punjabi but do not speak it yet" skips part 1. A line that changes for a man or a woman (`gurmukhiWoman`) follows the choice made once.
Hard lines come back today, nearly tomorrow, easy after 1, 3, 7, 14 and 30 days (`GAP_DAYS`). A lesson left in the middle goes on from its card.

## Rules
- **No Gurbani, no sacred name** as a speaking line: `speakRows()` drops it, also when it is typed in the dashboard. ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ is named on the page to be learned from a person; it is not voiced or practised.
- **No voice is judged.** The learner says how it went. When a phone listener is added it may say which words it heard, never that a sound was wrong: the services read for this mishear about one word in six.
- **A take lives until the next line** (`src/gurmukhi/clipRecorder.ts`), and no code here can send it.
- Every line is a draft until its row says `checked`, and the page says so.

## Where things are
| What | Where |
|---|---|
| Rules (tested) | `src/learn/speak.ts`, `npm run test:speak` |
| Kept on the phone; the list of lines | `src/learn/speakStore.ts` (`sangat-saathi:learn:speak:v1`, not in Save my progress online) |
| Pages | `/learn/speak`, `/learn/talk?l=tea`, `/learn/talk?review=1` |
| Lines | dashboard, Learn: speaking lines; starter copy `src/data/seed/speak_lines.json`; asked for on its own at `/api/speak_lines`, not in `/api/content`. An older server has no such list: the app then uses its own copy |
| Lesson names | `SPEAK_LESSONS` in `src/learn/speak.ts` and `SPEAK_LESSON_IDS` in `backend/server.js` (a test compares them); words in `src/chrome/learnArea.ts` |

## For the Punjabi speaker
All 144 lines: the Gurmukhi, the roman letters, the woman's form, the Hindi and English, and whether people really say it so. In particular: ਪੀਓਗੇ, ਖੰਡ ਘੱਟ ਪਾਉਣਾ ਜੀ,
ਮੇਰੇ ਮਾਤਾ ਜੀ ਖਾਣਾ ਬਣਾ ਰਹੇ ਹਨ (respect form), ਕੁੱਲ ਕਿੰਨੇ ਪੈਸੇ ਹੋਏ, ਬੱਸ ਅੱਡਾ, and ਤੁਸੀਂ as "tusi" in roman letters.

## Checked, and not
Checked on 27 December 2026, joined with `duet/apk` 1.0.6: the type check, the whole list of tests, the web build, and all ten lessons in a real browser (`npm run test:speak-web`,
run by `.github/workflows/speak-check.yml` on this branch): every card and button in English, Punjabi and Hindi; man's and woman's words; with and without a Punjabi voice; recording,
playing and a refused microphone (a test microphone); left in the middle and picked up again; hard lines coming back; no connection; dark; large text; 320 to 1280 wide; a phone on its side.
The voice in that test is a stand-in that writes down what it was asked to say.
**Not checked: a phone, real sound, and the words themselves** (a Punjabi speaker). The pictures of the run are on its page on GitHub (Artifacts, speak-pictures); nobody has looked through them yet.

## Next
1. The phone's own speech recognition for Punjabi, tried on real phones (`expo-speech-recognition`, free); `score()` in `src/voicepaath/match.ts` already compares words.
2. A clear Punjabi voice recording the lines, after the owner's approval. (The owner chose the free version only on 27 December 2026: no paid voice, no paid listening, no AI tutor, and no screen may promise one.)
3. Left out: an AI partner that hears and answers. The owner chose the free version only.
