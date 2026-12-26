# Needs a person: gapsA (Live kirtan row, Dasam Granth tile, Panj Takht group)

All three switches are off by default: `feat_home_live_kirtan`, `feat_home_dasam`, `feat_panj_takht`.

## 1. Panj Takht: entries for the five Takhts

The Panj Takht chip on Historical Gurdwaras only gathers entries that already exist. It finds them by id
(`src/review/panjTakht.ts`, `PANJ_TAKHT_IDS`) and writes no history of its own.

On 22 Dec 2026 the starter list (`src/data/seed/historic_gurdwaras.json`) has an entry with history and sources for all
five, so no Takht is missing:

| id | Entry name in the list |
| --- | --- |
| `hg-akal-takht` | Sri Akal Takht Sahib |
| `hg-kesgarh` | Takht Sri Kesgarh Sahib |
| `hg-damdama` | Takht Sri Damdama Sahib |
| `hg-patna` | Takht Sri Harimandir Ji Patna Sahib |
| `hg-hazur-sahib` | Takht Sachkhand Sri Hazur Abchalnagar Sahib |

For the owner:

- The live list is the one in the dashboard, not this file. If any of these rows is deleted there, its id changes, or
  its history is emptied, that Takht no longer shows in the group. Nothing takes its place. To bring it back, add
  reviewed text in the dashboard under the same id.
- The history text of these five entries was there before this work. Please have it reviewed like the rest of
  Historical Gurdwaras before switching `feat_historic_gurdwaras` and `feat_panj_takht` on.
- The group lists the Takhts in the order the list has them. If you want a set order, choose it and it can be set in
  `panjTakht`.

## 2. Punjabi and Hindi for two new Home words

Both are on in the app, and showed in English on a Punjabi or Hindi Home. Since 26 Dec 2026 they are drafts like every
other word (`src/chrome/pageStrings.ts`, listed in `docs/NATIVE-READER-LIST.md`): please have a native reader check them.

- `Live kirtan`: the small heading on the Radio and Amritvela Trust rows on Home.
- `Dasam Granth`: the Explore tile on Home. The screen it opens is titled with the existing source name, "Dasam Bani"
  (ਦਸਮ ਬਾਣੀ / दसम बाणी, from `src/sources/strings.ts`). Please confirm whether the tile should say "Dasam Granth" or
  match that title.

The rest of the words on these rows ("Radio", "SikhNet and Gurdwara channels", "Amritvela Trust", "Watch their live
kirtan") are the ones More already uses, with their existing Punjabi and Hindi.

## 3. Check on a phone

- With `feat_home_live_kirtan` on, Home shows the rows with Continue listening. Tap each one: Radio opens the Radio
  screen and Amritvela Trust opens the Amritvela screen. Turn Radio off, then Amritvela off, and check that each row
  goes away.
- With `feat_home_dasam` and `feat_sources` on, check the Dasam Granth tile in Explore on a narrow phone and a wide
  screen, then tap it to check that the Dasam Bani screen opens.
- With `feat_historic_gurdwaras` and `feat_panj_takht` on, check that the Panj Takht chip wraps cleanly beside All,
  India and Pakistan on a small phone, and that a screen reader reads it as "The Panj Takht".
