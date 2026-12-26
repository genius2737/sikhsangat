# Letters and meanings on every reading page

One choice for the whole app, made on the page itself and remembered on the phone (`src/reading`):

- **Letters:** Gurmukhi, Roman, Hindi letters. Any one, two or all three. One always stays on.
- **Meanings:** Punjabi, Hindi, English. None, one, two or all three ("All three" is one press).
- Until the person chooses, the page shows Gurmukhi and one meaning, the one in the app's language.
- Everything comes from BaniDB as it is. What BaniDB does not have for a text is said once above it in plain words; for a missing Hindi meaning the words show in Hindi letters instead, and the page says that too. Nothing is translated here.

The rule is `src/reading/choice.ts` (tested in `choice.test.mjs`), the row on the page is `src/reading/LanguageChooser.tsx`, and the choice is kept in `sangat.letters.v1` and `sangat.meanings.v1` on the phone. Choices made earlier in Settings, the Granths reader or the karaoke are carried over once.

## Pages that show Gurbani

| Page | File | How |
|---|---|---|
| All readers below | `src/Reader.tsx` | The row stands above the text; the same chips are in the Text panel |
| Banis of Nitnem, Gutkas, Pothi Sahib, Sidh Gosht | `app/bani/[id].tsx` | Reader |
| Sri Guru Granth Sahib by Ang | `app/sggs.tsx` | Reader |
| Granths: Dasam pages and Zafarnama, Vaaran Bhai Gurdas, Kabit Savaiye, Bhai Nand Lal, Rehatnama, bani lengths, Amrit Keertan | `app/granths/read.tsx` | Reader |
| Hukamnama | `app/hukamnama.tsx` | Reader |
| Sangrand (Barah Maha) | `app/sangrand.tsx` | Reader |
| Today's Hukamnama with audio | `app/daily-hukamnama.tsx` | The row above the lines |
| Pangti of the day, and saved Pangtis | `app/daily-quote.tsx` | The row under the card; the picture has room for the first meaning only |
| Kirtan Pothi shabad | `app/pothi/shabad.tsx` | The row above the text (Kirtan Pothi is off by default) |
| Kirtan karaoke lines (player, karaoke page, Sing) | `src/library/KirtanLines.tsx` | The row on the player's card |
| Paath and bani recordings lit word by word | `src/library/SyncedText.tsx` | The row on the player's card (`feat_karaoke_scripts`) |
| Search in Granths and Banis | `src/sources/components.tsx` | The row above the results |
| First-letter search of Sri Guru Granth Sahib | `src/sggs/Search.tsx` | The row above the results |
| Find a shabad | `src/sggs/ShabadSearch.tsx` | The row above the results |
| Search | `app/search.tsx` | The row above the results when Gurbani lines are found |
| Kirtan Pothi, find | `app/pothi/index.tsx` | The row above the results |
| Ask a question, the lines it quotes | `app/ask.tsx` | The row above the lines |

In lists the Gurmukhi line always stays, because it is what the person looks for and presses.

## Pages of our own words

These are written in English, Punjabi and Hindi. "Read in" on the page lets the person choose one, two or all three; with two or more each stands under the name of its language. It is one choice for all these pages (`sangat.wordLangs.v1`); until it is made they follow the app language. A page not written in a chosen language yet says so.

| Page | File |
|---|---|
| About Sikhism | `app/about-sikhism.tsx` |
| Personalities and martyrs | `app/personalities.tsx` |
| Historical Gurdwaras | `app/historic-gurdwaras.tsx` |
| Sikh terms | `app/terms.tsx` |
| Sakhis: the list (first chosen language) and each story (all chosen) | `app/sakhis.tsx`, `app/sakhi/[id].tsx` |
| Each Guru's page: essence, life, teachings | `app/guru/[id].tsx` |

## Switches

- `feat_three_scripts` (on): the Gurmukhi line can be hidden while Roman or Hindi letters are on.
- `feat_karaoke_scripts` (on): the letters and meanings under the recordings lit word by word.
- `feat_quote_meaning_toggle` (on): the choice on the Pangti page.
- `feat_meanings_punjabi` (off): meanings right under the Gurmukhi, Punjabi first; the letters after them.
- `feat_meaning_by_section` (off): Settings can hold a separate meaning choice for the Pangti and for Nitnem.
