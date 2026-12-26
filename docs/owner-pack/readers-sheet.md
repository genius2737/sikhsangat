# For the Punjabi reader and the Hindi reader

Every Punjabi and Hindi word of the app's own is a computer's draft that no reader has checked. You do not have to find people who read everything: **the first four parts, 444 lines, are what
people see every day. That is a little over an hour.**

## You: send the file (5 minutes)

1. Dashboard > Names > **App words** > at the foot: **For a Punjabi or Hindi reader**.
2. Choose the language. **Download the reading page** (best: one file, works on a phone or computer with no internet) or **Download the table** (for Excel).
3. Send the file by email or WhatsApp with the text below. One person for each language is enough to begin.

No server at hand? The same pack for both languages is in the app's code: `docs/NATIVE-READER-PACK.html` and `docs/native-reader-pack.csv` (made new on 27 December 2026; the old one was of 11 December and had
3,564 lines, today there are 8,579 Punjabi and 7,165 Hindi).

> Sat Sri Akal. You read [Punjabi / Hindi] well, and I ask for your seva. This file holds the words of my free app Sangat Saathi. A computer wrote them.
> Open it and read each line: press **OK** when it is good, or write the better words below it. Leave what you did not read. The most important words come first, so please begin at the top and stop when you like.
> Do not correct Gurbani; write me a note instead. Words in { } must stay as they are. At the end press **Save my answers** and send me the file it saves.

## The reader: in which order

| Turn | Parts | Lines, Punjabi | Lines, Hindi | About |
|---|---|---|---|---|
| 1 | Seen everywhere · Home, tabs and menu · Names of banis and Granths · Welcome tour | 444 | 444 | 1 hour |
| 2 | Hukamnama · Nitnem and reading · Settings | 1,071 | 1,069 | 3 hours |
| 3 | Kirtan, Library and Radio · Simran, alarm and affirmations · Search and News · Calendar · Gurdwaras and history | 1,551 | 1,550 | 5 hours |
| 4 | Sakhis · The ten Gurus · Sikh terms · About Sikhism · Personalities · Historical Gurdwaras (longer texts; also a person who knows history) | 324 | 284 | 4 hours |
| 5 | Punjabi only: Learn Gurmukhi words (182), sentences (72), passages (8, with their titles 16 lines), names of the Calendar days (94) | 364 | | 1 hour |
| 6 | The rest: Learn Gurmukhi and Harmonium screens, Kirat, Family tree, Baby names, Everywhere else, Privacy policy (last) | 4,825 | 3,818 | when there is time |

The hours are a guess: 10 seconds for a short line, more for the stories. The work can be split: two readers can take different parts, and each file is loaded on its own.

What to write in the last column (or the box):
- **OK** (or ਠੀਕ, ठीक): the words are good.
- **Better words**: they take the place of the old ones, whole. Write them as they should stand, not a remark about them.
- **Nothing**: not read.
- A question or a remark: in the message to the owner, not in the file.

In Excel: do not delete a column or the first line, and save as **CSV UTF-8**. Any other kind loses the Punjabi and Hindi letters; the dashboard says so and changes nothing.

## Please look twice at these (an earlier check was unsure)

The numbers are those of the file of 27 December; if they moved, search for the English.

| Line | English | Question |
|---|---|---|
| P0405 | Finish | The Punjabi says "complete". Is it right on a button? |
| P0414, P0428, P0429 | A gentle reminder…, Keep Gurbani in a clean place…, Do not share Gurbani text casually… | Does "ਤੇ" (on) need its apostrophe? Does P0429 say "casually"? |
| P0431, H0431 | Waheguru Ji Ka Khalsa, Waheguru Ji Ki Fateh | Please check the whole greeting. |
| P0434 to P0436, H0434 to H0436 | Sign in with Google, Apple, username | There is no verb. Better words? |
| P0440, H0440 | To list Gurdwaras close to you… | Is "ਥਾਂ" / "जगह" clear for "your location"? |
| H0410 | Choose a size that is easy on the eyes… | Is this natural Hindi? |
| H0414, H0415, H0438 | reminder | Does "याद" sound like "a memory"? |
| H0416 | Nitnem | नित्यनेम or नितनेम? |

## You: load the answers (5 minutes)

1. The same place in the dashboard: **Load the filled file**.
2. It first shows what would change, how many were OK, and what is left out and why (for example a word you changed yourself after the file was made, or a missing { }).
3. Press **Save**. The app shows the words within five minutes. **Undo** takes all of them back in one step.

"OK" does not mark a row of a list as checked. For Learn words, Baby names, Sikh terms and the history lists, set **Review** to checked in that list (or in the Review queue) with the reader's word for it.

This way back was tried on 27 December 2026 from end to end in a browser: the page downloaded from the dashboard, answered at phone size, its file loaded and saved. The tests are in `backend/readerpack.test.js`. It was not tried with Excel itself, nor
on a real phone: load a file with two or three answers first.

Not in the file: names BaniDB sends, the harmonium lesson boxes in the dashboard, the dashboard's own Punjabi, the voice tutor's spoken lines, the TV app and the Windows program.
