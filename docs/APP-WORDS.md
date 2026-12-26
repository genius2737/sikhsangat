# App words

Any word the app shows can be changed in the dashboard: **Names > App words**. Tabs, tiles, screen titles, buttons,
messages, the names of the Granths and of every bani, in English, Punjabi and Hindi.

## For the owner

1. Search the word in any of the three languages, or pick a part of the app.
2. Press **Edit**, write your word, press **Save**. The original stays beside it.
3. The app shows it within five minutes, everywhere that word stands, and keeps it with no internet.
4. **Back to the original**, **Undo** (one minute) and **History** take it back.

Good to know:

- One row is one English word. Changing "Save" changes it on every screen. When some screens word it another way in
  Punjabi or Hindi, the row says so, and your word replaces those too.
- Words in `{ }` are filled in by the app (`Ang {n}`), so they must stay. The page refuses a word without them.
- The app has the English name of a bani, its Gurmukhi name and its Hindi name in one row. Only the name changes: the
  text, the number, links and saved places stay, and Search finds the old name and the new one.
- A name given in the **Structure editor** is kept in the Granths and Gutkas lists; the row shows it.
- Gurbani and its meanings are never in this list.

## A native reader's file, there and back

**Names > App words > For a Punjabi or Hindi reader.** Download the reading page (one file that works on a phone with no
internet) or the table (CSV), send it, and load the filled file in the same place. The page first says what would change and
what is left out and why; Save changes it all in one step, and one Undo takes it all back. It covers App words and the
Punjabi and Hindi of the lists (Sakhis, Gurus, Calendar names, Learn, Baby names and the rest). How a reader works through it:
[owner-pack/readers-sheet.md](owner-pack/readers-sheet.md). Code: `backend/readerpack.js`, test `backend/readerpack.test.js`. The
same pack without a server: `npm run words:reader-pack` (docs/native-reader-pack.csv, docs/NATIVE-READER-PACK.html).

## Not in this list

- The rows of the dashboard's own lists (Sakhis, Gurus, Calendar, Radio, Learn, Kirtan library, official links): change
  them in their list. The app's name and its line are in App settings. The welcome tour is in Welcome texts.
- Names BaniDB sends (writers, headings of Amrit Keertan): rename a heading in the Structure editor.
- The 100 ready affirmation lines, the TV app, the desktop program and the phone's own permission boxes.
- The note over the Punjabi and Hindi privacy page that says the translation is a draft.
- Text a screen already holds when the words arrive can keep the old word until that screen is opened again.

## For the people who build it

- `babel/appWords.js` finds the words in the code. The app's build uses it to pass each one through `src/words/own.ts`;
  `scripts/words/list.mjs` uses the same rules to write `backend/app-words.json`, the list the dashboard shows. So a word
  added later is on the list and can be changed without wiring.
- After adding or changing a word: `npm run words:list`, and commit the file. `scripts/words/list.test.mjs` (part of
  `npm test`) fails while it is out of date. After joining branches, run it once again rather than merging the file.
- Words looked up by their English go through the functions of `src/words/words.ts`. A new table with a function of its
  own asks `sayWord` in `src/words/own.ts`, as `src/harmhome/strings.ts` does. A word outside every rule can be written as
  `plain('Words here')`.
- The changes are in `DATA_DIR/word-edits.json` (`backend/appwords.js`), only the changed words, and go out with
  `/api/content` as `words`. With nothing changed the content is the same as before.
- Tests: `npm run test:app-words`, and in a browser `npm run test:app-words-web`.
