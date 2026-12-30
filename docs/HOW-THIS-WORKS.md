# How this works (`feat_howto`)

A button on every page that has slides. One press, and slides move by themselves: one for each thing a person can press or do there.

- **Where the button is.** A line "How this works" at the top of a page until its slides were opened once, or until the line is closed on any page. From then on the question mark in the top bar, beside Search, opens the same. Kept on this phone only (`src/howto/store.ts`).
- **The slides.** `src/howto/pages/*.ts`, one file for each part of the app; the shape is explained in `src/howto/make.ts`. The title is the word on the button in the app, as the code has it, so the two always read the same in Punjabi and Hindi (`node scripts/howto/say.mjs "Listen live"` says what the app has). A slide with `on: [...]` shows only while those switches are on.
- **The drawings.** `src/howto/Picture.tsx` draws buttons, rows, boxes and a player in the app's own colours and words. No picture files. Never Gurbani: a text is drawn as plain bars.
- **A new page or a changed button:** change its slides in the same commit, then `node scripts/howto/routes.mjs`, `npm run words:list` and `npm run test:howto`.
- **Words:** in the dashboard under App words, "How this works". Punjabi and Hindi are drafts until a native reader has checked them.
- **The website** reads in the player and the slides of one part of the app when a page's slides are opened (`src/page/areas/howto.ts`, `src/howto/pages/load.web.ts`): 20 to 45 KB. The first script holds just the list of pages. A new file of slides gets a line in `load.ts`, `load.web.ts` and `index.ts`.
- **Proof.** `scripts/howto/proof/*.json` has a line for each slide: where the thing stands on the real page and what a press does, checked by `scripts/howto/prove.mjs`. A line with a `note` was not pressed (it needs a phone, a sign-in, the internet or data the test copy does not have).
- **Empty pages.** The history pages that wait for the owner's approval have no slides until something in their list is approved (`LIST_OF` in `src/howto/logic.ts`).
- **The film "See how the app works".** One video of the whole app in English, Hindi and Punjabi. Dashboard, App settings, Branding: paste a YouTube link for each language. Home shows the row "See how the app works" only once all three are there; it opens `src/howto/Film.tsx`, which plays the film inside the app, in the app's own language first, with the other two one tap away. After it was opened once the row moves to the end of Home. Easy mode has it too.
- **The switch** `feat_howto` is on (owner, 30 December 2026). Off, no button and no slide is anywhere.
