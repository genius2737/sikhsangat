# Needs a person: audit83

1. **SoundCloud console errors (item g), real browser.** On the website, open an Amritvela SoundCloud recording and a
   SoundCloud link in the in-app player (`feat_inapp_external_player`). Open the browser console and note each error and
   which frame it comes from. Errors from inside `w.soundcloud.com` are SoundCloud's own and cannot be changed by us.
   Report any error that comes from the top page (our app). Code reading found no cause there
   (`docs/AUDIT83-RECHECK.md`).
2. **Offline page (item h), real browser.** With `feat_web_offline` on, in Chrome or Edge DevTools: go offline,
   clear site data, then load the site. Our "You are offline" page with Try again should show, not the browser's own
   page. Check it once in light mode and once in dark mode.
3. **Offline page in Punjabi and Hindi.** The new offline page is English only, because no native reader has written or
   checked Punjabi or Hindi text for it. If it should follow the app's language, a native Punjabi and a native Hindi reader
   need to supply the two lines ("You are offline" / "Sangat Saathi needs the internet to open this time. Connect to the
   internet, then tap Try again." / "Try again").
4. **Affirmations "Transparency" buttons (item d, wording only).** In Background voice > Everywhere, the transparency
   stepper's buttons are named "Quieter" and "Louder" (`V.quieter`, `V.louder` in `src/affirmations/bgvoiceText.ts`).
   They work, but those words describe sound, not how faint the words look. Better words (for example "Fainter" and
   "Stronger") need Punjabi and Hindi from a native reader before they can replace these.
