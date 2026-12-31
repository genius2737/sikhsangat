# Letters and meanings on every reading page

One choice for the whole app, made on the page itself and remembered on the phone (`src/reading`):

- **Letters:** Gurmukhi (on), Hindi letters, English letters (`roman` in the code). Gurmukhi alone stays on, hiding it is asked about first, and it comes back by itself when the last other one goes. While it is hidden every page says so, with one press back to the usual reading.
- **Shahmukhi was taken out on 29 December 2026** (owner: only Hindi, English and Punjabi). Letters saved before that day are mended once (`openLetters` in `choice.ts`): Gurmukhi on, Shahmukhi gone, the rest as it was. A choice saved since carries `v: 2` and is not touched.
- **Meanings:** three buttons always in sight, ਪੰਜਾਬੀ, हिंदी, English, each pressed on or off (since 31 December 2026; before, they waited in a closed row and the owner did not find the Hindi). The letters open from the button above them. With the last one off there is none.
- Until the person chooses, the page shows Gurmukhi and one meaning, the one in the app's language.
- Everything comes from BaniDB as it is. What BaniDB does not have for a text is said once above it in plain words; for a missing Hindi meaning the words show in Hindi letters instead, and the page says that too. A meaning only some lines lack is said as well. Nothing is translated here.

The rule is `src/reading/choice.ts` (tested in `choice.test.mjs`), the buttons on the page are `src/reading/LanguageChooser.tsx`, and the choice is kept in `sangat.letters.v1` and `sangat.meanings.v1` on the phone. Choices made earlier in Settings, the Granths reader or the karaoke are carried over once.

## Pages that show Gurbani

| Page | File | How |
|---|---|---|
| All readers below | `src/Reader.tsx` | The row stands above the text; the same chips are in the Text panel |
| Banis of Nitnem, Gutkas, Pothi Sahib, Sidh Gosht | `app/bani/[id].tsx` | Reader |
| Sri Guru Granth Sahib by Ang | `app/sggs.tsx` | Reader |
| Granths: Dasam pages and Zafarnama, Vaaran Bhai Gurdas, Kabit Savaiye, Bhai Nand Lal, Rehatnama, bani lengths, Amrit Keertan | `app/granths/read.tsx` | Reader |
| Hukamnama, with SGPC's audio | `app/hukamnama.tsx` | Reader |
| Sangrand (Barah Maha) | `app/sangrand.tsx` | Reader |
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

- `feat_three_scripts` (on): the Gurmukhi line can be hidden while other letters are on.
- `feat_karaoke_scripts` (on): the letters and meanings under the recordings lit word by word.
- `feat_quote_meaning_toggle` (on): the choice on the Pangti page.
- `feat_meanings_punjabi` (off): meanings right under the Gurmukhi, Punjabi first; the Hindi and English letters after them, or above them while the Gurmukhi is hidden.
- `feat_meaning_by_section` (off): Settings can hold a separate meaning choice for the Pangti and for Nitnem.
