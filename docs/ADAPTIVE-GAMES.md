# Learn Gurmukhi / Punjabi: adaptive games

Every Learn Gurmukhi / Punjabi game now changes its difficulty by itself. Still behind `feat_games` (off by default). Rule-based and on the phone only: no network, no AI service, nothing sent anywhere.

## What the learner sees

- **Difficulty that moves by itself.** Each game has five tiers, shown as five dots above the question:
  - **Gentle**: one bubble fewer, slow bubbles, a hint after the first try, a wrong tile goes straight back.
  - **Steady**: the usual game (everyone starts here, so nothing changes until the learner has played a little).
  - **Quicker**: quicker bubbles, one more choice (one more pair in Match Pairs), one look-alike wrong answer.
  - **Tricky**: as many look-alikes as there are, hints come later, the shape in Trace It is fainter.
  - **Expert**: the most bubbles, no Hint or Show me button, no hint by itself, a very faint shape to trace.
- **Up**: 5 right answers in a row at this tier, at least 4 of them quick. The learner sees "Level up! You are on Quicker now: ...".
- **Down**: 2 misses in the last 3 answers. The learner sees "Let us make it a little easier for a while ...". Never below Gentle.
- **Quick** is generous and per step (per pair in Match Pairs, per bubble in the build games): 9 s for little learners, 7 s kids, 5 s teens, 6 s adults, 15 s seniors. A slow answer is still right; it only does not count towards moving up. The time is never shown.
- **Look-alike wrong answers** come from the coach's confusion table (`src/data/confusions.ts`): ਟ next to ਤ, ਸਿਹਾਰੀ next to ਬਿਹਾਰੀ. Words get words with the most letters in common. Word Builder gets one or two spare look-alike letter bubbles (ਤ for ਟ); Sentence Bubbles gets one spare word from another sentence. Options never contain two letters with the same name (ਡ / ਦ are both dadda), and "Which letter says ...?" never two with the same sound.
- **Mastered**: an item (a letter, vowel sign, word, sentence or word to spell) is mastered when at least 10 of its last 20 answers were given at Expert and 90% or more of those were right, and the coach no longer has it on the Practice what I missed list. The learner sees "ਕ is mastered. Well done!". A mastered item that is missed twice in its last 4 answers goes back into practice.
- **Moving on.** A solid round (four in five right at the first try) opens one more item by itself, so nobody stays on the first few. In the games from the Games list, only the first few items of each game's list are open at the start (4 letters, 6 for Match Pairs, 3 sentences or vowel signs). When another item is mastered, the learner is asked **"You are doing great, shall we move on to the next step?"** with **Yes** and **Keep practising here**.
  - **Yes** opens the next 2 items, says which ("New for you: ਗ, ਘ") and they come up in the questions still to come.
  - **Keep practising here** is saved, and the question comes back after 10 more right answers (with "Last time you chose to keep practising here. That is fine too.").
- **Mixed back in**: about 1 question in 5 is a mastered item, never the first question of a round. Items the coach saw missed come first, then the weakest.
- **My progress** (Learn Gurmukhi / Punjabi home, under the games, and at the end of every game): each game's tier and score, how many items are open and mastered, the learner's last choice, and a chip for every open item with its score (a tick when mastered). Levels and course steps show their tier. "Start the scores again" clears only these scores.

## Where it applies

| Where | Difficulty adapts | Items open after a solid round, or a Yes | Look-alikes |
|---|---|---|---|
| Games list (`/learn/play?game=`) | yes | yes | yes |
| Level practice (`/learn/play?level=`) | yes, one track per level | no (the level decides) | yes |
| Step by step games (`?step=&game=`) and Review | yes | no (the course decides) | no: the course only uses what it has taught |
| A step's quick check, the placement check, Practice what I missed | no, so pass marks stay the same | no | no |

## Scores (saved on the phone)

`sangat-saathi:learn:adapt:v1`:

- `items[key]`: the last 20 answers for that item as `[right, quick, tier]`, and `m` (mastered). Keys are the question keys (`letter:ਕ`, `vowel:sihari`, `word:w12`, `spell:w12`, `sentence:s3`, `trace:ਕ`), so one letter's score is shared by every game that asks about it.
- `tracks[id]`: one per skill: a game on one list (`letter-pop:letters`, `letter-pop:words`, `match-pairs:vowels`, ...), a level (`level:3`) or a course game (`course:letter-pop`). Holds the tier, the answers since it last changed, the best tier, right answers, how many items are open, and the learner's last Yes / Keep practising choice.

Item score (0 to 1, the bars on My progress): right answers count 0.5 at Gentle up to 1 at Expert, times 0.85 when slow. Game score: tier plus recent accuracy, over five.

## Files

- `src/learn/adapt.ts`: all the rules (pure functions, no React, no storage).
- `src/learn/adaptStore.ts`: the saved scores and the `useAdapt` hook; reuses the coach's missed list and confusion table.
- `src/learn/logic.ts`: `gamePool` (each game's items in teaching order), `gameQuestion` (a question about chosen items), `itemLabel`, `trackLabel`, and the new `Experience` fields (`floatMs`, `hints`, `lookAlike`, `guide`).
- `app/learn/play.tsx`: wires it into every round; `app/learn/progress.tsx`: My progress.
- `src/learn/games.tsx`, `components.tsx`, `CoachCard.tsx`: bubble speed, Hint and Show me only when the tier allows, Trace It shape strength, the time per question, the messages under a solved question.
- Tests: `src/learn/adapt.test.mjs` (`npm run test:adapt`, 28 tests).

## Content

All the wording is original. No Punjabi was added except the title of My progress, **ਮੇਰੀ ਤਰੱਕੀ**, marked needs review in `app/learn/progress.tsx`. The look-alike pairs are the coach's table, which is already marked needs review (`docs/PUNJABI-COACH.md`).

## Reviewer checklist

- [ ] ਮੇਰੀ ਤਰੱਕੀ ("my progress") reads naturally as a screen title.
- [ ] The look-alike spare letters in Word Builder (for example ਟੋਪੀ with a spare ਤੋ) are fair: tricky, not misleading.
- [ ] The thresholds feel right with real learners: 5 in a row to move up, 2 misses in 3 to move down, 10 answers at Expert to master, 2 new items per Yes.

## Not verified

Not run on a real phone or in a browser. Checked with the TypeScript check and the unit tests only.
