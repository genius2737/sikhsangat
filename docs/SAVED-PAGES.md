# Saved pages

Owner request, 20 Dec 2026. SikhNet (www.sikhnet.com news stories and other pages), Gurmat Veechar text pages, Sri Guru
Granth Darpan and sikh-history.com refuse to be shown inside other sites, so on the website their pages could not open
inside Sangat Saathi. The owner reports that his permission from these four sites covers copying their text into the
app and showing it there. So their pages are saved on the server and shown in the app's own reader.

## What the person sees

- A row, link or search result that points to a saved page opens the **saved page** in the app's own reader
  (`app/saved-page.tsx`), on the website and in the phone app.
- Every saved page shows, at the top, **where it is from** ("From Sri Guru Granth Darpan (gurugranthdarpan.net), saved
  on 20 Dec 2026. The text belongs to Sri Guru Granth Darpan.") and, at the end, its **original address** as text.
- Text size: A- and A+ in the header (kept on the device).
- Links inside a saved page stay in the app: another saved page opens in the reader; audio, an official player or a
  SikhNet Play page opens in the app's player or screen; any other page opens in the phone app's viewer, and on the
  website it is plain text (it would only end on a "cannot be shown" card).
- Offline: the last 12 saved pages opened on a device open again without the internet.
- On the website, a row from these four sites is listed **only when its page has a saved copy**. The website's lists
  leave out every link they cannot show (`deadOnWeb`, `isDeadHere` in `src/links/useWebDead.ts`); the saved-pages store
  registers its check there (`setSavedCopyCheck(savedHas)`), so a saved page is not dead, and the lists that use it
  (official links and History, Search, Vyakhya) are worked out again when the list of saved pages arrives. On the
  website History's intro says that its topics open saved copies once Sikh History pages are saved. The phone app lists
  every row either way.

## What is saved now

Every page on those four sites that the app's content links to, read from the server's own data folder (dashboard rows
included). In the starter content that is the 122 Sikh History topics (sikh-history.com), the written vyakhya of every
Ang (Darpan, 1430 pages, plus its home page) and Gurmat Veechar's home page (its other links are audio files, which
already play in the app's player). The starter content has no SikhNet news story or other www.sikhnet.com page (its
SikhNet links are SikhNet Play pages and audio, which play in the app's player). Any such page added later, in the
dashboard or the data folder, is saved the next time the saver runs.

The switch `feat_saved_pages` (on) turns it all off: `/api/saved-pages` answers 404 and links work as before.

## Saving the pages (on the owner's PC)

The sites may refuse cloud machines, so the pages are fetched from the owner's PC:

    node backend/scripts/save-pages.js --data "L:\Gurbani App Data\sangat-saathi-work\data\backend"

Options: `--delay 1200` (pause between pages, at least 500 ms), `--site sikhnet|gurmatveechar|darpan|sikh-history`,
`--limit 50`, `--refresh` (fetch saved pages again), `--list` (show what would be fetched, no network).

- It reads the content lists the app shows (the data folder's copy of each, or the starter copy when the data folder has
  none) and takes every address on the four sites that is a page. A written-vyakhya row for every Ang
  (`https://gurugranthdarpan.net/{ang4}.html`) means Angs 1 to 1430.
- One page at a time, sites in turn, a pause between pages, a User-Agent naming the app, redirects only to the same
  four sites. A busy site or a dropped connection gets one more try.
- It keeps the part of each page that holds its text (`backend/pagetext.js`): headings, paragraphs, lists, quotes and
  the pictures inside that text from the same sites. Menus, headers, footers, forms and link lists are left out. Text,
  Gurbani included, is kept exactly as on the page; only runs of spaces become one space.
- A page the site sends to another page (a missing page sent to the home page, say) is not saved under the old address.
- It resumes where it stopped: saved pages are not fetched again; failed pages are tried again next time. Ctrl+C stops
  after the current page.
- It writes only in `<data>/saved_pages`: `index.json`, `pages/<id>.json`, `img/<file>`, `failures.json` and
  `last-run.txt` (the summary and the list of failed pages). The running server picks up new pages by itself.

A page that fails (the site refuses it, it no longer exists, it has too little readable text, or it is not a web page)
is left out and listed in `last-run.txt` with the reason. On the website its row stays hidden until it is saved.

## Server

`backend/savedpages.js`: `GET /api/saved-pages` (the saved keys), `GET /api/saved-pages/page?url=` (one page, 404
`{ reason: 'not-saved' }` when there is none), `GET /api/saved-pages/img/<file>` (a saved picture). The page key
(`savedKey`) is the same in the app (`src/savedpages/logic.ts`); `src/savedpages/logic.test.mjs` checks they agree.

Tests: `npm run test:saved-pages` (also part of `cd backend && npm test`).
