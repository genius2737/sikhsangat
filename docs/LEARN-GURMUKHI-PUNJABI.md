# Learn Gurmukhi / Punjabi (`feat_games`)

Levels and bubble games for reading, writing, understanding and speaking Punjabi in Gurmukhi, for anyone from a small child to a grandparent. Everything is original: names, look (cream, navy, marigold), words, sentences and passages. **Off by default.** Switch it on in the dashboard (**App settings > Learn Gurmukhi / Punjabi**) only after a Punjabi speaker has checked the content (see the checklist at the end).

## One section

There were two sections, **Learn Gurmukhi** (letters and a practice quiz) and **Learn Punjabi** (course, levels and games). They are now one, with one tile on Home, one card on More and one search result.

| What | Where |
| --- | --- |
| Section home | `/learn` (`app/learn/index.tsx`) |
| Alphabet and sounds: letter grid, vowel signs, 10 question practice | `/learn/letters` (`app/learn/letters.tsx`) |
| Old address `/gurmukhi` | redirects to `/learn/letters` |
| Switches | `feat_games`: the whole section. `feat_gurmukhi`: only Alphabet and sounds, for when `feat_games` is off |
| Saved letters progress | `sangat-saathi:learn:letters:v1`, moved from `sangat-saathi:gurmukhi:v1` on first use (`src/learn/lettersMigrate.ts`). The name inside Save my progress online is still `gurmukhi`, so saved accounts keep working |

Order: alphabet and sounds, then the step by step course, then the levels (sounds, letters, signs, words, sentences, reading, writing, spelling, review).

Both old sections read the same letter data, and no lesson was removed. The letter grid and vowel signs also appear in levels 1 to 3; those open level by level, while Alphabet and sounds is open to everyone. Test: `npm run test:learn-section`.

## The easy way in (27 December 2026)

One thing to do next, small lessons, and a try at once. Nothing that was there before was removed; it waits behind one row.

- **Home** (`src/learn/pages/index.tsx`): a large card with the next step and one button (`NextLesson`); a review card only when a letter or word is due; the steps in parts, only the part in hand open (`Fold`, `src/learn/units.ts`); the letters and Painti Akhri; then **More practice and settings**, which holds the search, the levels, the games, My progress and the settings. Once the learner is past the course, or placed beyond it, the levels lead and that row stands open. From "See all in Learn" (`/learn?q=`) the search box and what it found come first; a lesson found there opens that lesson.
- **A step** (`step.tsx`): the letter large, Hear it, one line about its sound, then **Try it**: one small question about that page (`tryQuestion`, `TryIt.tsx`). It is not marked, saves nothing, and Next never waits for it. The longer lines wait behind **Read more** (`splitBody`). Back and Next stand in a bar at the bottom that never moves (`LessonBar`). "I know this already" goes straight to the quick check.
- **After the check**: praise, then one large button to the next step. After a miss: the hard letters first, then the check again. Games are one tap away.
- **Gurbani**: the two Gurbani steps have no Try it, no check, no game and no computer voice, as before (`src/learn/sacred.ts`), and no large sample on the home card.
- **Stopping the placement check** ("Too hard now"): the question on screen counts as a miss (`placementStop`), so one right answer never passes a level.
- **Letters and Painti Akhri**: the letter or sound that was tapped is shown in a place that is always there, so nothing moves under the finger.
- Tests: `npm run test:learn-easy`. Every new Punjabi and Hindi line is a draft for a native reader.

**Speak Punjabi** (`/learn/speak`, `feat_speak`): talking lessons, see docs/SPEAK-PUNJABI.md.

## Where things are
| What | Where |
|---|---|
| Screens | `app/learn/index.tsx` (home), `level.tsx`, `play.tsx`, `placement.tsx` |
| Games and round runner | `src/learn/games.tsx`, bubbles and prompt card in `src/learn/components.tsx` |
| All rules (pure, tested) | `src/learn/logic.ts`, tests in `src/learn/logic.test.mjs` (`npm run test:learn`) |
| Saved progress, content, speech | `src/learn/hooks.ts` |
| Letters, vowel signs, special signs | `src/data/gurmukhi.ts` (shared with Alphabet and sounds) |
| Words, sentences, passages | `src/data/seed/learn_*.json`, edited in the dashboard as **Learn: words / sentences / passages** |

## Step by step from zero (`app/learn/course.tsx`, `step.tsx`)
A course for someone who has never seen Gurmukhi, reached from the **Step by step from zero** card on the Learn Gurmukhi / Punjabi home. 27 numbered steps. They lead from one to the next, and any of them can be opened at any time:

1. What Gurmukhi is (left to right, the top line, letters and signs, how the course works)
2. Ura, Aira, Eri (ੳ ਅ ੲ, the vowel carriers)
3. to 9. The 35 letters in the seven rows of five (row 1 adds ਸ ਹ to the three carriers). One page per letter: name, sound in English letters, an everyday example word, and a general writing guide (body first, top line last; there is no per-letter stroke order yet), then Trace It in the games.
10. to 19. The vowel signs (lagan matra) one at a time: mukta (no sign), kanna, sihari, bihari, aunkar, dulainkar, lavan, dulavan, hora, kanaura, each with its carrier form (ਆ ਇ ਈ ਉ ਊ ਏ ਐ ਓ ਔ).
20. to 23. Bindi, tippi, addak, pairin letters.
24. Joining letters into words (read in letter-and-sign pieces).
25. Short everyday words.
26. Gurbani words (ਵਾਹਿਗੁਰੂ first, then 14 more). Read along: no check, no bubbles, no score.
27. The Mool Mantar word by word with a plain meaning of each word, then all together. Read along too. No computer voice reads either step; a person's recording plays when there is one (`src/learn/sacred.ts`).

- **Pages**: big text (never under 1.15x), every new term explained in a NEW WORDS box the first time, Back, Repeat (back to the first page of the step, and says it again when the phone has a Punjabi voice) and Next. The page reached is saved per step.
- **Only what has been learned**: `unitsOf` lists the letters, vowel signs and signs a word needs; a word is shown in a check or game only when all of them were taught in an earlier or the current step (a letter bubble on its own only needs the letter). Words come from the admin word list plus the example words in `src/data/gurmukhi.ts`. Words with the dot at the foot (ਸ਼ ਜ਼ ...) are never used, because the course does not teach it.
- **Quick check**: 4 questions for little learners and seniors, 6 for everyone else. Passing is 3 in 4 of the step's own questions right at the first try. Up to two weak items from earlier steps are added at the end, marked Review; they never count toward passing. A missed check keeps the next step closed with a calm "Not yet"; a later miss never closes a passed step.
- **Play a game** (after the check, and on a passed step): Letter Pop, Match Pairs, Trace It, Word Builder, Sentence Bubbles and the new **Sign Mixer** (pick the vowel sign that makes a sound: ਕ + ? = "kaa"), each offered only when it has at least two questions from what has been learned. In the Mool Mantar step, Sentence Bubbles puts its words in order.
- **Weak letters come back**: checks and course games save letters, vowel signs, signs and words in Leitner boxes (`sangat-saathi:learn:course:v1`, separate from the levels). Anything missed (box 0) or due shows on the course screen as **Time to review**, and the next checks include it.
- Rules and tests: the course section at the end of `src/learn/logic.ts`, `src/learn/course.test.mjs` (`npm run test:course`). Text: `src/data/course.ts`.

## Age groups
Asked on first open, changeable under Settings, stored on the phone only (`sangat-saathi:learn:v1` in AsyncStorage). No account. Every group gets the same ten levels; only the experience changes:

| | Bubbles | Round | Text | Other |
|---|---|---|---|---|
| Little learners (4-7) | 3 | 5 | 1.3x | big letters, hint after the first miss, slower voice |
| Kids (8-12) | 4 | 8 | 1.1x | hints when wanted |
| Teens (13-17) | 4 | 10 | 1x | |
| Adults (18-59) | 4 | 10 | 1x | |
| Seniors (60+) | 3 | 6 | 1.45x | high contrast, no motion, never a timer, hint after the first miss, slowest voice, calm wording, family / home / food / sangat themes first |

Easy mode removes one bubble and gives a hint after the first miss; in Word Builder a tile that does not fit goes straight back. Calm motion (or the phone's Reduce Motion) keeps bubbles still. Nothing flashes. The optional stopwatch only counts up and is not offered to little learners or seniors.

## Levels
1 Sounds, 2 Letters, 3 Vowel signs, 4 Special signs (bindi, tippi, adhak, joined letters, pair bindi), 5 Words by theme, 6 Sentences (scrambled word bubbles), 7 Reading (tap a word for its meaning), 8 Writing (tracing), 9 Spelling and dictation, 10 Mastery review.

- **Mastery** is the share right of the last 20 answers in a level; 80% (16 of 20) opens the next level. An open level stays open; earlier levels are always open.
- An answer counts as right only at the first try without a hint. Retries are calm ("You got there").
- **Placement check**: two questions from each of levels 1 to 6; the learner starts at the first level with a miss (level 7 if none). It only opens levels, never closes one, and its answers are not saved as practice.
- **Review** (level 10) uses Leitner boxes: right moves an item up a box (next review after 1, 3, 7, 14, 30 days), a miss puts it back to today. Tracing and passages count toward mastery but are not reviewed one by one.
- **Streak**: days with practice in a row. One missed day is forgiven; two missed days in a row end it. Today does not count as missed until it ends.

## Games

Every game adapts its difficulty by itself, and in the Games list one new item opens after a solid round (four in five right), and two more whenever the learner says Yes. See `docs/ADAPTIVE-GAMES.md`.
Letter Pop (pick the bubble), Word Builder (letter-cluster bubbles in order), Sentence Bubbles (word bubbles in order), Match Pairs, Trace It. Plus Speak and Reading steps inside levels. All work offline on the bundled or cached content; no ads.

- **Scrambles are never already solved**: tiles are compared by text, so repeated words (ਹੌਲੀ ਹੌਲੀ ਬੋਲੋ) can go in either place, and a word that cannot be scrambled (one cluster) is never used.
- **Trace It** is a coarse check: the strokes must be long enough and cover most of the shape's box. It never claims to recognise handwriting, and says so on screen. Skipping is not marked.
- **Speak**: "Hear it" uses the phone's own text to speech (`expo-speech`) and appears only when the phone has a Punjabi (`pa`) voice. Then the learner says it and rates themself ("I said it" / "Maybe later"). Pronunciation is never judged, and Speak never counts toward mastery.
- **Dictation** (level 9) speaks the word when a Punjabi voice exists; otherwise the meaning is the clue.

## Content rules (dashboard)
- Words: Gurmukhi (no English letters), roman, English, one emoji, theme. Sentences: the Gurmukhi with its end mark; an optional `split` (`ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ|ਜੀ`) when a bubble holds more than one word, which must add up to the sentence. Passages: one sentence per line, English (and roman, if given) with the same number of lines, glossary lines `ਸ਼ਬਦ = meaning`.
- Every row has **Checked by a Punjabi speaker?** (`needs review` / `checked`). All seed rows say `needs review`. The app shows a small note while any row is unchecked.
- Import and export include the three lists and run the same checks.
- No audio files. No copyrighted text. No Gurbani text unless it has been checked against BaniDB (the seed has none).

## Seed content
182 words in 16 themes, 72 sentences, 8 passages (family, morning, langar, rain, the market, the village, a new friend, grandmother's garden), all written for this app.

## Checklist for the Punjabi speaker
Please check each item and set it to `checked` in the dashboard (or send corrections):
1. **Words** (182): spelling, roman spelling, meaning, and that the emoji fits. In particular: ਨਾਨੀ/ਨਾਨਾ vs ਦਾਦੀ/ਦਾਦਾ meanings; ਕੱਲ੍ਹ (yesterday and tomorrow); ਦਹੀਂ, ਸਬਜ਼ੀ, ਥਕਾਵਟ, ਸੰਤਰੀ; ਗੁਰਦੁਆਰਾ shown with 🚩 (meant as the Nishan Sahib); ਕੜਾ with ⭕.
2. **Sentences** (72): grammar and gender agreement (e.g. ਮੈਂ ਸਵੇਰੇ ਜਲਦੀ ਉੱਠਦਾ ਹਾਂ is said by a boy or man), respectful forms (ਪਿਤਾ ਜੀ ... ਹਨ, ਦਾਦੀ ਜੀ ... ਬਣਾਉਂਦੇ ਹਨ), the word bubbles, and the English.
3. **Passages** (8): natural Punjabi, line-by-line English and roman, and each glossary meaning.
4. **Letter data** (`src/data/gurmukhi.ts`): the base sounds (BASE_SOUND), the vowel sign spellings (kanna = aa ...), the special signs' descriptions and examples (ਸ੍ਵਰ for pairin vava; the ਲ਼ note), and the pair bindi letters.
5. **Level and game names in Gurmukhi** (`LEVELS` and `GAMES` in `src/learn/logic.ts`): ਧੁਨੀਆਂ, ਅੱਖਰ, ਲਗਾਂ ਮਾਤਰਾਂ, ਸ਼ਬਦ, ਵਾਕ, ਪੜ੍ਹਨਾ, ਲਿਖਣਾ, ਸ਼ਬਦ-ਜੋੜ, ਦੁਹਰਾਈ, ਅੱਖਰ ਫੋੜੋ, ਸ਼ਬਦ ਬਣਾਓ, ਵਾਕ ਬਣਾਓ, ਜੋੜੇ ਮਿਲਾਓ, ਉੱਤੇ ਲਿਖੋ; and the home title ਪੰਜਾਬੀ ਸਿੱਖੋ.
6. **Hear it**: on an Android phone with a Punjabi voice installed, that letters, syllables (ਕਾ, ਕਿ ...) and words sound right.

## Course checklist for the Punjabi speaker
Everything in `src/data/course.ts` is marked NEEDS REVIEW:
1. **Mool Mantar**: the text matches BaniDB (`api.banidb.com/v2/angs/1`, verse 1, checked 2026-10-25; a test keeps the words adding up to it). Please check the Roman (Ik Oankaar, Sat, Naam, Kartaa, Purakh, Nirbhau, Nirvair, Akaal, Moorat, Ajooni, Saibhang, Gur, Parsaad), each short meaning (written for this app, not taken from a translation), and the notes that an end sihari or aunkar is not said.
2. **Gurbani words** (15): spelling as in Gurbani (ਖਾਲਸਾ without the dot, ਸਤਿ), Roman and meaning. They are kept out of every game and check, and are read along (see docs/CONTENT-REVIEW.md).
3. **Vowel and sign names in Gurmukhi**: ਮੁਕਤਾ, ਕੰਨਾ, ਸਿਹਾਰੀ, ਬਿਹਾਰੀ, ਔਂਕੜ, ਦੁਲੈਂਕੜ, ਲਾਂਵ, ਦੁਲਾਂਵ, ਹੋੜਾ, ਕਨੌੜਾ, ਬਿੰਦੀ, ਟਿੱਪੀ, ਅੱਧਕ, ਪੈਰੀਂ ਅੱਖਰ; and the step titles ਸ਼ਬਦ ਜੋੜਨਾ, ਗੁਰਬਾਣੀ ਦੇ ਸ਼ਬਦ, ਮੂਲ ਮੰਤਰ, ਲਗਾਂ ਜੋੜੋ (Sign Mixer).
4. **Teaching statements**: which vowels take bindi and which take tippi, sihari written before but said after, the end "a" not said (ਘਰ ghar), the description of ੴ, the sounds of each row, and the general writing guide (body first, top line last).
5. **Example words** used as extra course words: the letters' and signs' examples in `src/data/gurmukhi.ts` (e.g. ਜਲ, ਫਲ, ਯਤਨ, ਸ੍ਵਰ, ਖੋਲ੍ਹੋ).

## Not verified
- Not run on a real phone: Punjabi text to speech, tracing with a finger, VoiceOver / TalkBack reading of Gurmukhi bubbles. Checked in a desktop browser only: the age question, home, Letter Pop, Word Builder, Sentence Bubbles, Match Pairs, Trace It and Reading with tap-for-meaning. The placement check and level pages were type-checked and their rules tested, but not clicked through.
- The content itself (see the checklist).
