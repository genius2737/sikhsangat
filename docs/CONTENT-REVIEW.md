# Content review: Punjabi, Gurmukhi and Gurbani

Reviewed on 2026-10-26, on branch `feature/content-review` (from `develop` at eb18fe4). I did the review three times, each time looking at the content in a different role:

1. **Gurmukhi language expert**: letter names and order, spellings, vowel signs, example words, English sound guides, word meanings, the Sa Re Ga Ma names.
2. **Punjabi teacher**: whether each explanation is clear and correct for a total beginner, whether the example words are everyday and suit every age, and whether the look-alike and sound-alike coach tips are right.
3. **Granthi and maryada reviewer**: whether Gurbani and the Mool Mantar match the source, and whether they are treated with respect.

I did not remove any `needs review` flag or NEEDS REVIEW comment. This review is not a sign-off by a Punjabi speaker or a granthi. The sign-off list at the end holds the items that need one.

## What was checked

| Area | File | Result |
|---|---|---|
| 35 letters: order, names, roman, sounds, notes, example words | `src/data/gurmukhi.ts` | Painti order and names correct. One roman fixed. |
| 9 vowel signs and examples, 7 special signs, 6 pair-bindi letters, base sounds | `src/data/gurmukhi.ts` | Correct. |
| Course steps, vowel and sign names in Gurmukhi, teaching statements, intro check | `src/data/course.ts` | **The bindi/tippi rule was wrong (fixed).** Name spellings go to the sign-off list. |
| 15 Gurbani words, Mool Mantar text, word by word with roman, meanings, notes | `src/data/course.ts` | Text matches BaniDB. Some spellings and the meanings go to the sign-off list. |
| How Gurbani is used in games, checks and review | `src/learn/logic.ts`, `src/learn/games.tsx` | **Gurbani words and the Mool Mantar were game items (fixed).** |
| Look-alike and sound-alike tips (35) | `src/data/confusions.ts` | Correct. One shape tip goes to the sign-off list. |
| 182 words, 72 sentences, 8 passages | `src/data/seed/learn_*.json` | Natural, everyday Punjabi that suits all ages. Two roman fixes. Gender and respect forms agree. |
| Level and game names in Gurmukhi | `src/learn/logic.ts` (`LEVELS`, `GAMES`) | One name goes to the sign-off list. |
| Sa Re Ga Ma and harmonium terms in Gurmukhi | `src/harmonium/course.ts` | ਸਾ ਰੇ ਗਾ ਮਾ ਪਾ ਧਾ ਨੀ and the glossary terms are correct. The melodies are original and no Gurbani is set to a tune. |
| Nitnem bani names and ids | `src/data/nitnem.ts`, `backend/library.js` | Match BaniDB `/v2/banis`. |
| Family-tree relation names (about 60) | `src/familytree/logic.ts` | Correct. One cousin term goes to the sign-off list. |
| Baby names (70), with Gurmukhi and meanings | `src/data/seed/names.json` | Spellings correct. The meanings are the usual ones. |
| Other Gurmukhi text in the screens | `app/sggs.tsx`, `src/sggs/RespectNote.tsx`, `app/learn/*.tsx`, `src/harmonium/coach.ts` | Correct: ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ, ਸਤਿਕਾਰ ਸਹਿਤ, ਪੰਜਾਬੀ ਸਿੱਖੋ, ਮੇਰੀ ਤਰੱਕੀ, ਸ਼ਾਬਾਸ਼. |
| Greetings and Sikh terms in English text | `src/data/seed/announcements.json`, `app/(tabs)/simran.tsx` | The greeting was only half written (fixed). |

**Source used for Gurbani:** BaniDB. I fetched `api.banidb.com/v2/angs/1/G` live on 2026-10-26, and it gave `ੴ ਸਤਿ ਨਾਮੁ ਕਰਤਾ ਪੁਰਖੁ ਨਿਰਭਉ ਨਿਰਵੈਰੁ ਅਕਾਲ ਮੂਰਤਿ ਅਜੂਨੀ ਸੈਭੰ ਗੁਰ ਪ੍ਰਸਾਦਿ ॥`. That is the same as the saved sample `scripts/samples/angs-1-G.json`, and the app's `MOOL_MANTAR_TEXT` matches it letter for letter. The app has no other Gurbani lines built in. The Hukamnama, Nitnem and SGGS screens read from BaniDB at run time.

## What was fixed

1. **The bindi/tippi rule** (`src/data/course.ts`, Bindi and Tippi steps). The old pages said bindi goes with dulainkar and tippi only "sometimes" does. The correct rule is the other way round: dulainkar takes tippi (ਮੂੰਹ, ਤੂੰ), and ਉ and ਊ take bindi (ਉਂਗਲ). The app's own word list already follows the correct rule. The new test checks every seed word against it, and all of them pass.
2. **Gurbani out of the games** (`src/learn/logic.ts`, `courseGame`). After the Gurbani and Mool Mantar steps, the games Letter Pop, Match Pairs, Word Builder, Trace It and Sentence Bubbles used to include ਵਾਹਿਗੁਰੂ, the other Gurbani words and the words of the Mool Mantar as items to tap, pop and score. They now use everyday words only. Gurbani stays on the reading pages and in the quick check and review, which are learning, not play.
3. **Still bubbles for Gurbani** (`src/learn/games.tsx`). When a question in the quick check or review is about a Gurbani word or the Mool Mantar (`gword:` or `mool:` keys), its bubbles no longer float or bounce.
4. **The greeting** (`announcements.json`). "Waheguru Ji Ka Khalsa." is now "Waheguru Ji Ka Khalsa, Waheguru Ji Ki Fateh."
5. **Roman spellings.** ਘੜੀ `ghaṛi` is now `gharhi`, as in the word list. ਦਹੀਂ `dahin` is now `daheen`. ਉੱਡਦੀਆਂ `uddiaan` is now `uddadiaan`, as with ਖੇਡਦੀ `khedadi`.
6. **A wrong code comment** (`course.ts`). It said the Gurbani words are "written the way they appear in Gurbani", but some are in today's spelling (see sign-off item 6).

**Tests added:** `src/learn/content.test.mjs` (`npm run test:content`), with 13 tests:
- The Mool Mantar equals the BaniDB Ang 1, line 1, in both the spaced and the joined (larivaar) forms.
- The word-by-word list adds up to that line, in order, with nothing added or left out.
- The "All together" page shows the line unchanged.
- The Nitnem names and ids match BaniDB `/banis`.
- No Gurbani word or Mool Mantar word appears in any game after any step.
- The seed lists contain no Gurbani.
- The greeting is complete.
- The painti order and the letter names are right.
- The vowel signs and their examples match.
- Every word follows the bindi/tippi rule.
- The Sa Re Ga Ma names in Gurmukhi are right.

I also updated `src/learn/course.test.mjs` to match.

**Other notes (not changed):**
- `backend/library.js` `BANI_NAMES` has no entry for `ਸੋਹਿਲਾ ਸਾਹਿਬ` (bani 23). A Kirtan Sohila timings file without the `[BaniDB bani 23]` tag would not be linked. This is a small code gap, not a content error.
- The live re-check of everything else is still `node scripts/check-banidb.js`.

## SIGN-OFF LIST (for a granthi or Punjabi teacher, about 15 minutes)

For each item, please approve the suggested answer or give your correction.

1. **Where the Mool Mantar ends.** The app has `ੴ ਸਤਿ ਨਾਮੁ ਕਰਤਾ ਪੁਰਖੁ ਨਿਰਭਉ ਨਿਰਵੈਰੁ ਅਕਾਲ ਮੂਰਤਿ ਅਜੂਨੀ ਸੈਭੰ ਗੁਰ ਪ੍ਰਸਾਦਿ ॥`, which is the first line of Ang 1 exactly. *Doubt:* some sampradas recite the Mool Mantar on to `... ਨਾਨਕ ਹੋਸੀ ਭੀ ਸਚੁ ॥੧॥`. *Suggested:* keep it ending at ਗੁਰ ਪ੍ਰਸਾਦਿ, and add one line saying that some traditions continue to ਹੋਸੀ ਭੀ ਸਚੁ.
2. **Mool Mantar roman.** Ik Oankaar, Sat, Naam, Kartaa, Purakh, Nirbhau, Nirvair, Akaal, Moorat, Ajooni, Saibhang, Gur, Parsaad. *Doubt:* the spellings `Saibhang` and `Parsaad` (others write Saibhan, Prasaad). *Suggested:* approve as is.
3. **Mool Mantar meanings** (written for this app). For example: ਪੁਰਖੁ "The being who is present in all"; ਸਤਿ ਨਾਮੁ "whose Name is true"; ਸੈਭੰ "Exists by itself; made by no one"; ਗੁਰ ਪ੍ਰਸਾਦਿ "known by the Guru's grace". The notes also say the end sihari and aunkar of ਸਤਿ ਨਾਮੁ ਪੁਰਖੁ ਨਿਰਵੈਰੁ ਮੂਰਤਿ ਪ੍ਰਸਾਦਿ are not said. *Suggested:* approve.
4. **The Mool Mantar in the quick check.** The check asks the learner to "Put the words in order" (for example ਸਤਿ / ਨਾਮੁ / ਕਰਤਾ in still bubbles) and "What does this word mean?". *Doubt:* is putting Gurbani in order as a quiz respectful? *Suggested:* keep it as a reading check (the bubbles are still and there are no points for speed), but never in a game. That is how it works now.
5. **Gurbani words in the quick check.** The check builds ਵਾਹਿਗੁਰੂ from the letter bubbles ਵਾ ਹਿ ਗੁ ਰੂ and asks the meaning of the 15 words. *Suggested:* keep it, with still bubbles. These words are no longer in any game.
6. **Gurbani spellings.** The "Gurbani words" step shows ਸਿੱਖ, ਸੰਗਤ and ਅਰਦਾਸ in today's spelling, but Gurbani writes ਸਿਖ, ਸੰਗਤਿ and ਅਰਦਾਸਿ. ਖਾਲਸਾ and ਸਤਿ are already written as in Gurbani. *Suggested:* keep today's spelling (the page says "words you will meet in Gurbani and at the Gurdwara"), and add a note to ਸਿੱਖ: "In Gurbani: ਸਿਖ".
7. **"Hear it" on Gurbani.** The phone's own Punjabi voice reads ਵਾਹਿਗੁਰੂ and the Mool Mantar aloud (`say:` on those pages). *Doubt:* a phone voice may say the end sihari and aunkar that the notes say are silent, which would be wrong pronunciation of Gurbani. *Suggested:* hide "Hear it" on the Gurbani and Mool Mantar pages until there is a licensed recording by a Giani.
8. **ੴ as a logo.** `backend/admin.html`, lines 217 and 229, uses `ੴ` as the dashboard's logo mark (decoration, admin only). *Suggested:* replace it with a plain "SS" mark.
9. **Vowel names in Gurmukhi.** The app writes `ਲਾਂਵ` (lavan) and `ਦੁਲਾਂਵ` (dulavan). *Doubt:* school books usually write `ਲਾਂ` and `ਦੁਲਾਵਾਂ`. *Suggested:* change them to ਲਾਂ and ਦੁਲਾਵਾਂ. The others (ਮੁਕਤਾ, ਕੰਨਾ, ਸਿਹਾਰੀ, ਬਿਹਾਰੀ, ਔਂਕੜ, ਦੁਲੈਂਕੜ, ਹੋੜਾ, ਕਨੌੜਾ, ਬਿੰਦੀ, ਟਿੱਪੀ, ਅੱਧਕ) are fine.
10. **Tonal letters ਘ ਝ ਢ ਧ ਭ.** The app says, for example, ਘ is "g with a falling tone". *Doubt:* at the start of a word these sound close to ਕ ਚ ਟ ਤ ਪ with a low tone (ਘਰ ≈ "kàr"). *Suggested:* keep the simple line and add "At the start of a word it sounds close to ਕ said with a low tone", with the same pattern for the others.
11. **ਤਿੱਤਲੀ (butterfly).** This spelling is used in word w59, as the example word for ਤ, and as ਤਿੱਤਲੀਆਂ in passage p8. *Doubt:* dictionaries spell it ਤਿਤਲੀ (titli), with no addak. *Suggested:* change it to ਤਿਤਲੀ / ਤਿਤਲੀਆਂ, roman titli / titliaan.
12. **The Gurmukhi name of Letter Pop:** `ਅੱਖਰ ਫੋੜੋ`. *Doubt:* ਫੋੜਨਾ means to smash or burst, and ਫੋੜਾ means a boil, so the name sounds odd. *Suggested:* `ਅੱਖਰ ਚੁਣੋ` ("choose the letter").
13. **Cousins on the father's side** (family tree). The children of the father's elder brother (ਤਾਇਆ) are called ਚਚੇਰਾ ਭਰਾ / ਚਚੇਰੀ ਭੈਣ, the same as the children of the younger brother. *Suggested:* use ਤਏਰਾ ਭਰਾ / ਤਏਰੀ ਭੈਣ for the ਤਾਇਆ's children, or approve ਚਚੇਰਾ as the general word.
14. **The look-alike tip for ਸ and ਮ:** "Look at the top left. ਮ has a small closed loop there. ਸ has an open curl." *Doubt:* it depends on the font. *Suggested:* a teacher checks it against Noto Sans Gurmukhi in the app, then approves it.
15. **ਗੁਰਦੁਆਰਾ shown with 🚩** (word w161). This is meant as the Nishan Sahib, but 🚩 is red and also means "warning". *Suggested:* keep it, since no better emoji exists, or show no emoji for this word.
