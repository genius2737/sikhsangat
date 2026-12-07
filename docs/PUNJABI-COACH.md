# Learn Gurmukhi / Punjabi coach

A coach built into every Learn Gurmukhi / Punjabi question: the step-by-step course (quick checks, games, Time to review), the levels, the placement check and the Games list. It is part of Learn Gurmukhi / Punjabi, so it stays behind `feat_games` (off by default). No new switch.

Everything runs on the phone. The coach is a fixed set of rules and a table: no AI service, no paid API, no network. Nothing is recorded or uploaded. The list of missed letters is saved only on the phone (`sangat-saathi:learn:coach:v1`).

## What the learner sees

On a wrong answer (Letter Pop and every multiple-choice question, Word Builder, Sentence Bubbles, putting the Mool Mantar in order, Match Pairs), a **Coach** card appears under the game:

1. **Why**: what they picked, in plain words ("That one is ਤ, tatta. It says t with the tongue on the teeth.", "ਅੰਬ does not have bindi. It has tippi.", "ਘਰ means "home"").
2. **Tip**: when the two are in the confusion table, the one tip for telling them apart ("For ਟ curl your tongue back… For ਤ put your tongue on your teeth.").
3. **How to fix it**: one line for the kind of question ("Look where the sign sits: before the letter, after it, on top or underneath.").
4. **After 2 misses**: the letter or sign to look for, shown large with its example word (and Hear the word when the phone has a Punjabi voice), next to the one they picked.
5. **After 3 misses**: **Show me**. In Letter Pop it lights up the right bubble and hides the others, and the learner taps it. In Word Builder it shows the answer and empties the row, so they build it again. In Match Pairs it lights up the bubble and says its partner.
6. A short kind line ("Mistakes are how we learn."). The coach never says "wrong".

Tracing and Speak are not coached: tracing only checks coverage, and speaking is never judged.

## Practice what I missed

The first miss in a question adds that letter, vowel sign or sign to the list (up to 5 times each). A right answer at the first try removes one; at zero it leaves the list. A **Practice what I missed** card shows on the Learn Gurmukhi / Punjabi home, the Step by step screen and after a quick check when something is waiting. Each question puts the missed item next to the ones it is easy to mix up with ("Find tainka (ṭainkā)" with ਟ, ਤ and ਠ among the bubbles). From the course it only uses what has been taught so far. The list can be cleared on that screen.

## Files

- `src/data/confusions.ts`: the table of look-alike and sound-alike pairs, one tip each. **Needs review.**
- `src/learn/coach.ts`: the rules (pure functions, tested in Node). `src/learn/coach.test.mjs`: `npm run test:coach`.
- `src/learn/coachStore.ts`: the saved list. `src/learn/CoachCard.tsx`: the Coach card and the Practice card.
- `app/learn/missed.tsx`: the Practice what I missed screen.
- `src/learn/games.tsx`: Letter Pop, Word Builder and Match Pairs call the coach.

## Reviewer checklist (a Punjabi speaker, please)

- [ ] Every tip in `src/data/confusions.ts` is correct and easy to follow.
- [ ] The shape descriptions in particular: ਮ "a small closed loop at the top left" and ਸ "an open curl"; ਠ "round, like a ball" and ਟ "open, with a tail"; bihari "the same line with a curl at the top".
- [ ] The tone notes (ਘ ਝ ਧ ਢ ਭ "a falling tone") are a fair simple description.
- [ ] Any common mix-ups missing from the table (add a row; the tests check it is complete and practisable).
- [ ] Not verified on a real phone.
