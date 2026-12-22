# Worker report: making the risky switches safe

Part: `feat_sikh_news`, `feat_titles_i18n` and `feat_chrome_i18n` were marked not safe to switch on. For each one, this
report gives why, what changed, the tests that cover it, and what still needs a phone or a native reader. No switch was
turned off and no default was changed: `feat_chrome_i18n` is still on, the other two are still off and can now be
switched on in App settings.

## feat_sikh_news (Sikh news only)

Why it was not safe:
- Words were matched inside other words ("sikh" inside a longer word, an allow word inside another word), so unrelated
  stories passed. Finding repeats split Punjabi words in the middle, so two papers' Punjabi versions of the same story
  were not seen as the same story.
- Words that other faiths and everyday news also use (kirtan, langar, turban, Vaisakhi, shaheedi, panth) let in Hindu
  bhajan-kirtan and bhandara stories. "Gutka" on its own (chewing tobacco) counted as a Sikh word.
- Sikh place names that are also towns, districts or election seats (Nankana, Kartarpur, Anandpur Sahib, Fatehgarh
  Sahib, Chamkaur, Patna Sahib) let in police and election news ("BJP retains Patna Sahib").
- The owner's own item could be dropped as a repeat of a paper's headline.
- Filter settings were read again for every headline.
- A topic picked on the phone before the switch changed had no tab any more, so the list was empty and no tab was lit.
- Hindi and Punjabi headlines had too little line height.

What changed (commits bff1570, e43dacf, f910ae0): `backend/sikhnews.js` (whole-word matching, Punjabi-aware repeat
finding, a "shared word" rule that needs a Gurmukhi headline or a Punjab place and no other faith's words, a pilgrimage or
sangat word for town names, own items never dropped), `backend/news.js` (settings read once per list), `src/news/logic.ts`
(`shownTopic`: a stale topic falls back to All), `app/news.tsx` (headline line height for its script), `docs/NEWS.md`.
Tests: `backend/sikhnews.test.js`, `src/news/logic.test.mjs` (`npm run test:news`, all pass).

Still needs checking:
- **Native reader**: the Punjabi and Hindi word lists in `backend/sikhnews.js` (Sikh words, shared words, other faiths'
  words, pilgrimage words) were written without a native reader.
- **Owner, on live feeds**: run the dashboard's News page for a few days with the switch on and read the "passes the
  filter and why" column. A word list cannot be proved complete by tests; real headlines will show words that are missing.
- **Phone**: a Punjabi and a Hindi headline in the list, to see that no vowel sign is cut.

## feat_titles_i18n (track, album and ragi titles in the chosen language)

Why it was not safe:
- The public app showed machine-made Punjabi and Hindi spellings (from a Roman-to-Gurmukhi/Devanagari guess) as if
  they were real titles. Machine spellings of names are often wrong, and a wrong spelling of a ragi's name or a shabad's
  title is a real harm.
- A machine-made title was not marked on screen, and a title list that failed to load was kept failed for the session.
- The dashboard offered kinds (folder, raag, category) that no screen shows, so the owner could type titles nobody would see.
- The ragi page and the album page (`app/library/artist.tsx`, `app/library/album.tsx`) showed the English names only,
  while the ragi list and the track rows used the typed titles, so the same ragi had two names a tap apart. Their headers
  used a fixed English style, so a typed Gurmukhi title would have had too little line height.

What changed:
- Commits 8753710 and e4d8bf9: the public server sends only the titles the owner typed (`titles.publicMap`); machine
  spellings are sent, and shown with the "machine suggestion" line, only on the preview server (`REVIEW_BUILD=1`).
  The app shows a machine title only when the answer says `machine: true` (`showsMachine`, `shownTitle`). A failed
  load is tried again.
- This round (commit "Titles in your language: ..." below): `titles.SHOWN_KINDS` = track, album, ragi. The dashboard is
  sent only those kinds, and `titles.ownerChange` refuses a new title of another kind (an old one can still be cleared).
  The ragi page shows the ragi's and each album's typed title; the album page shows the album's and the ragi's typed
  title; each in `typo()` so Gurmukhi gets its 1.9 line height and Hindi its face. Screen-reader labels use the same
  names. The dashboard's Id field now says what to type for each kind (a ragi's id is the one in its page address).
- Tests: `backend/titles.test.js`, `src/titles/logic.test.mjs` (`npm run test:titles`).

Still needs checking:
- **Native reader**: every Punjabi and Hindi title the owner types. The app shows them exactly as typed.
- **Phone**: Settings > App language > Punjabi, then Listen > Library > a ragi > an album, with a few typed titles:
  the names on the list, the ragi page, the album page, the player and the mini player should match, and no vowel
  sign should be cut on the large page titles.

## feat_chrome_i18n (Punjabi and Hindi words on the main screens)

Why it was not safe:
- Many `<Text>` lines showed translated words in a fixed English style (`type.small` is 1.4 line height), so Gurmukhi
  vowel signs were cut (DESIGN-RULES needs at least 1.9) and Hindi was set in a face with no Devanagari letters.
- Words passed through helpers or conditions were not checked, so a screen could show half Punjabi and half English.
- This round: the tab bar's labels (Mukta Mahee) and every screen's header title (Tiro Gurmukhi) used a fixed face for
  every language. Neither face has Devanagari letters, so with Hindi chosen the phone drew those words in its own
  system font, unlike the rest of the screen.

What changed:
- Commit 2df0086: every `<Text>` that shows `ct()` words uses `typo()`, which picks the Gurmukhi or Devanagari face and
  line height. Tests in `src/chrome/strings.test.mjs` scan every screen that uses `useChrome` for a translated line in a
  fixed style, and for a `ct()` with a condition whose words are not all written.
- This round: `chromeFace(lang, face, hindiFace)` in `src/chrome/strings.ts`. The tab bar labels and header titles
  (`app/(tabs)/_layout.tsx`, and the stack header in `app/_layout.tsx`) take Mukta and Tiro Devanagari Hindi when the
  language is Hindi (both also draw Latin, for a word still waiting for its Hindi). Punjabi keeps Mukta Mahee and Tiro
  Gurmukhi, which draw Gurmukhi. Test added in `src/chrome/strings.test.mjs` (`npm run test:chrome-i18n`).

Still needs checking:
- **Native reader**: all 236 Punjabi and Hindi strings in `src/chrome/strings.ts`, and the 87 waiting in
  `PENDING_NATIVE` (drafts in `docs/NATIVE-CHECK-217.csv` and `docs/NATIVE-CHECK-SCREEN-NAMES.csv`).
- **Phone (Android and iPhone), Punjabi and Hindi**: the bottom tab bar. Its height is fixed (64 + safe area) and the
  label has no line height of its own; Gurmukhi labels (ਘਰ, ਨਿਤਨੇਮ, ਸਿਮਰਨ) use the font's own line height. Check that
  no vowel sign (sihari, bihari, hora, kanaura, aunkar under the letter) is cut at the top or bottom of the label, also
  at larger app text. I did not give the label a 1.9 line height because 12 x 1.9 = 23 px would not fit under the
  32 px icon in the bar's height without making the bar taller; that is a design choice for the owner after a phone look.
- **Phone**: the header title of Nitnem, Simran, Hukamnama and the Learn screens in Hindi, now in Tiro Devanagari Hindi.

## Checks run

- `npm run typecheck`: passes.
- `npm run test:titles`, `npm run test:chrome-i18n`, `npm run test:news`: pass.
- `cd backend && npm test`: passes (exit 0). On a first run, two Kirat tests ("POST /api/kirat/posts is rate limited per
  address", "reports are rate limited per address") failed under the load of the full suite. They pass alone
  (`node backend/kirat.test.js`) and passed on the second full run. They depend on timing, and this part did not touch
  Kirat. The Kirat owner should look at them.
- Not run: nothing on a real phone or in a device simulator. The phone checks above are still open.
