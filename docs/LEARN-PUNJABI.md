# Learn Punjabi (`feat_games`)

Levels and bubble games for reading, writing, understanding and speaking Punjabi in Gurmukhi, for anyone from a small child to a grandparent. Everything is original: names, look (cream, navy, marigold), words, sentences and passages. **Off by default.** Switch it on in the dashboard (**App settings > Learn Punjabi**) only after a Punjabi speaker has checked the content (see the checklist at the end).

## Where things are
| What | Where |
|---|---|
| Screens | `app/learn/index.tsx` (home), `level.tsx`, `play.tsx`, `placement.tsx` |
| Games and round runner | `src/learn/games.tsx`, bubbles and prompt card in `src/learn/components.tsx` |
| All rules (pure, tested) | `src/learn/logic.ts`, tests in `src/learn/logic.test.mjs` (`npm run test:learn`) |
| Saved progress, content, speech | `src/learn/hooks.ts` |
| Letters, vowel signs, special signs | `src/data/gurmukhi.ts` (shared with Learn Gurmukhi) |
| Words, sentences, passages | `src/data/seed/learn_*.json`, edited in the dashboard as **Learn: words / sentences / passages** |

## Age groups
Asked on first open, changeable under Settings, stored on the phone only (`sangat-saathi:learn:v1` in AsyncStorage). No account. Every group gets the same ten levels; only the experience changes:

| | Bubbles | Round | Text | Other |
|---|---|---|---|---|
| Little learners (4-7) | 3 | 5 | 1.3x | pictures first, hint after the first miss, slower voice |
| Kids (8-12) | 4 | 8 | 1.1x | pictures first |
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
Letter Pop (pick the bubble), Word Builder (letter-cluster bubbles in order), Sentence Bubbles (word bubbles in order), Match Pairs, Trace It. Plus Speak and Reading steps inside levels. All work offline on the bundled or cached content; no ads.

- **Scrambles are never already solved**: tiles are compared by text, so repeated words (ਹੌਲੀ ਹੌਲੀ ਬੋਲੋ) can go in either place, and a word that cannot be scrambled (one cluster) is never used.
- **Trace It** is a coarse check: the strokes must be long enough and cover most of the shape's box. It never claims to recognise handwriting, and says so on screen. Skipping is not marked.
- **Speak**: "Hear it" uses the phone's own text to speech (`expo-speech`) and appears only when the phone has a Punjabi (`pa`) voice. Then the learner says it and rates themself ("I said it" / "Maybe later"). Pronunciation is never judged, and Speak never counts toward mastery.
- **Dictation** (level 9) speaks the word when a Punjabi voice exists; otherwise the picture and meaning are the clue.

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

## Not verified
- Not run on a real phone: Punjabi text to speech, tracing with a finger, VoiceOver / TalkBack reading of Gurmukhi bubbles. Checked in a desktop browser only: the age question, home, Letter Pop, Word Builder, Sentence Bubbles, Match Pairs, Trace It and Reading with tap-for-meaning. The placement check and level pages were type-checked and their rules tested, but not clicked through.
- The content itself (see the checklist).
