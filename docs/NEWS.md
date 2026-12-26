# News and news alerts

Two switches (App settings in the dashboard, and the Feature check page):

- `feat_news`, **off** by default: the News screen. It shows headlines from Punjabi and Sikh papers, and each one opens the paper's own page.
- `feat_news_alerts`, **on** by default since 26 Dec 2026, and waiting for News: a person asks to be told of new stories, of all
  papers or of the ones they choose. See Alerts below.

Code: `backend/news.js` (feeds, important alerts, routes), `backend/alerts.js` (who is told what, and when), `backend/newspush.js`
(Expo push and Web Push), `app/news.tsx`, `src/news/logic.ts`, `src/alerts`, `public/news-sw.js`. Dashboard: **News and alerts**.
Tests: `npm run test:alerts` and `npm run test:news` (also part of `cd backend && npm test`). They use fixture feeds in `scripts/samples/news/` (invented
headlines), a fake model and fake push services.

## Sources

Each paper was checked on 2026-11-25 with a web search and by fetching its site and feed. Only feeds that were live and
current were included. The owner can switch each one off in the dashboard.

| Source | Language | Feed | Result |
|---|---|---|---|
| SGPC (official) | Punjabi, English | https://sgpc.net/feed/ | Live. This is the committee's own site, so it is the official source. |
| Rozana Spokesman | Punjabi | https://www.rozanaspokesman.com/rss_feed/ | Live |
| Nawan Zamana | Punjabi | https://nawanzamana.in/?feed=rss2 | Live |
| Sikh Siyasat News | English | https://sikhsiyasatnews.net/feed/ | Live |
| Sikh Press Association | English | https://www.sikhpa.com/feed/ | Live (added 2026-12-01: HTTP 200, RSS, newest item 21 Nov 2026) |
| Sikh Coalition | English | https://www.sikhcoalition.org/feed/ | Live (added 2026-12-01: newest item 30 Nov 2026) |
| UNITED SIKHS | English | https://www.unitedsikhs.org/feed/ | Live (added 2026-12-01: newest item 26 Nov 2026) |
| Khalsa Vox | English | https://khalsavox.com/feed/ | Live (added 2026-12-01: newest item 1 Dec 2026) |

Checked and left out (the dashboard lists them with the reason):

| Paper | Why |
|---|---|
| Ajit | The site advertises no RSS feed; /rss and /feed return 404. |
| Jagbani | The site advertises no RSS feed; it has only a news sitemap. |
| Punjabi Tribune | The site advertises no RSS feed; /feed returns 403. |
| Punjabi Jagran | The site advertises no RSS feed; it has only sitemaps. |
| Sikh24 | The feed answers, but nothing new has been posted since July 2021. |
| SikhNet | No RSS feed for its news (/news/feed and /rss.xml return 404; 2026-12-01). |
| World Sikh News | The site did not answer (2026-12-01). |
| Babushahi | No RSS feed (/rss.php returns 404; 2026-12-01). |
| The Sikh Foundation | The feed answers, but its newest item was from September 2026 (2026-12-01). |

Papers without a feed are not scraped. If one starts a feed, add it to `SOURCES` in `backend/news.js`, then add a fixture and a test.

## What is kept and shown

- **Headlines only**: the title, a short plain-text snippet (at most 180 characters, cut at a word), the link, the source
  and the time. The server never keeps or shows article text or images. It also drops markup, tracking parameters, links
  to other sites and the "The post … appeared first on" line.
- Every item names its paper. A tap shows the paper's own page **inside the app** (the in-app viewer,
  docs/OPEN-INSIDE-APP.md). Where the page cannot be shown there (the paper forbids framing on the web, or it fails
  to load on a phone), the viewer shows **our own story card**: the headline, the snippet, the paper's name and the
  date and time, with no button that leaves the app (`src/news/StoryCard.tsx`; owner request v4, part 3b). On the website a news alert's tap opens that story on our own card (`app/news-item.tsx`), with Read full story under it. There are no editorial labels; topics
  (Gurdwaras and Panth, Punjab, Sikhs abroad, Other news) are worked out from plain words in the headline.
- **Polite polling**: every 30 minutes, never less than 10 minutes apart for one feed. Each read sends ETag and
  If-Modified-Since and a plain User-Agent, and honours Retry-After. After an error the wait grows, up to 6 hours.
- Headlines are kept for 14 days at most (400 items); the app gets the newest 150.

## Calm view and quick start (round 3, 21 Dec 2026)

- **Calm view, on by default** (14 Dec review: "Sikh news mixes political headlines"): headlines about parties,
  elections, ministers and political rows are left out, so Gurdwara, Gurpurab, seva, kirtan and community news come
  first. It is a plain word test on the headline (`calmKind` in `src/news/logic.ts`, English, Punjabi and Hindi words,
  tested with sample titles), so it can miss some; the owner's own items always stay. News of Sikh institutions stays
  even when it names a party or an election in passing: the SGPC and its elections, the DSGMC and Gurdwara committees,
  and every statement of the Akal Takht, a Takht or a Jathedar. It is left out only when it is about state or national
  politics (Vidhan Sabha, Lok Sabha, a bypoll, seat sharing) or, for the SGPC and committees, a named party fighting
  ("Akali Dal slams AAP government over SGPC polls"). Under the list's heading the
  app says how many it left out, with **Show all**; the switch is also in **Choose what you see**, kept on the phone.
  Since 24 Dec 2026 (M36) it also leaves out headlines about crime, violence and separatism (`isHarsh`), except a
  remembrance or a Sikh institution's own word on it, and judges **by source as well**: from a paper of whose current
  headlines at least half (of 4 or more) are left out by these words, only its community news stays (`heavySources`,
  worked out afresh from each list; no paper is named in the code).
  The Punjabi and Hindi words need a native reader's check.
- **Before it is opened** (24 Dec 2026): Home and More fetch the list quietly when the one saved on the phone is missing
  or over 3 hours old (`src/news/feed.ts`), so the first opening of News finds it there.
- **Quick start** (review: "loads after about 10 seconds"): the list saved on the phone shows at once when the screen
  opens, with "Checking for new headlines…", and the new list replaces it when it comes. Offline, the saved list stays
  with its note as before.

## Easy to find (owner request v4, part 3a)

While News is on (and the build has a server), Home shows a **News** card under Today's Hukamnama and a News tile at
the start of Explore, on phones and on the desktop web alike. More keeps its News card.

## The owner's own items and hiding headlines (part 3d)

On the dashboard's News and alerts page:

- **Your own news**: a headline, a few lines of text, an optional https link and a topic. It shows in the app's list
  under the name *Sangat Saathi*, newest first with the papers' headlines; a tap opens our own card with the full text
  (`app/news-item.tsx`). Edit and Delete are next to each item; at most 200 items.
- **Hide** next to any headline (a paper's or your own) takes it out of the app at once; **Show** puts it back. The
  hidden list is kept in `news-settings.json`. Every add, edit, delete, hide and show is in the audit log.
- **Undo** (Changes, or History on this page) takes back your own items, hidden headlines, sources, the Sikh filter, Pause all
  and the gallery (a deleted photo for 24 hours; "for good" keeps no copy). Approve and Reject of an alert can be taken back
  until it is sent; one put back after its sending time waits as Held and is never sent by the Undo. An alert that went to
  phones cannot be taken back, and Changes says so.

## Photo Gallery (part 3e)

Under News in the app (`app/news-gallery.tsx`; its row on the News screen shows once there is a photo, M40), and on the dashboard's News and alerts page.

- Only the dashboard sign-in (the owner or an admin) can add a photo. **Each needs a credit or permission note**; the
  server refuses a photo without one.
- JPEG, PNG or WebP only, at most 3 MB, checked by the file's first bytes (not by its name). At most 300 photos.
  Files are kept in `DATA_DIR/news-gallery/`, the list in `news-gallery.json`.
- Served by our own server (`GET /api/news/gallery/:id`, `nosniff`, no scripts). Photos are never taken from the
  papers' feeds or stories.
- It starts empty.

## Alerts (26 Dec 2026)

A person switches them on under the News page's own **News alerts** row, which always says what is on now ("On: SGPC
(official)"). They pick **All papers** or papers one by one from a searchable list, and change or stop it at any time. The
Hukamnama pages have a **Hukamnama alert** row of the same kind; Settings, Reminders has both. Nothing has to be set up on the
server: it makes its own Web Push key once (`DATA_DIR/remind-vapid.json`, the one the calendar reminders use).

How `backend/alerts.js` keeps it calm:

- The new stories of one look (feeds are read every 30 minutes) are **one** alert: "Paper: 3 new stories" and the newest
  headline. At least an hour between two alerts of one person, and at most `news_alerts_per_day` in their own day (6; the News
  page of the dashboard changes it). What is over the limit is part of the next alert, for up to a day.
- **Quiet from 22:00 to 06:00 in the person's own time zone** unless they turn that off; what comes then waits for 06:00.
- The dashboard's hidden headlines and switched-off papers, the Sikh filter, and the person's own hidden sources, hidden topics
  and calm view all count. The calm view's words are copied into `backend/newscalm.js`; `src/news/logic.test.mjs` fails when the
  two differ. One story told by two papers alerts once (with Sikh news on).
- **Never old, never twice**: a feed's first read alerts nobody, nor does a story published over 12 hours before it was first
  seen. Up to where each person has been told is saved before anything goes out, so a restart repeats nothing. A send that fails
  is tried 5 times, over about an hour and a half.
- The owner's own items wait 5 minutes, so they can be corrected or deleted first.
- **The Hukamnama**: once a day, when this server has the day's text; never Gurbani in the notification. This alert and the
  daily reminder at a fixed time switch each other off, and the SGPC's daily Hukamnama post is left out of the news alerts of
  somebody who has it, so there is never a second alert for one Hukamnama.

What cannot work says so in place of a switch: an iPhone or iPad browser (add the app to the Home Screen first), a browser that
blocks notifications for the website, and a phone build without an Expo project number (`extra.eas.projectId` in app.json, or
`EXPO_PUBLIC_EAS_PROJECT_ID` at build time), where the daily Hukamnama reminder at a fixed time still works. The papers without
a feed (Ajit, Jagbani and the others above) cannot be chosen, because nothing of theirs is read.

Dashboard, News and alerts page and Daily Hukamnama page: how many people (all papers, each paper), the daily limit, the last
sends with how they went, and **Send a test to this browser**, a real push to the browser the dashboard is open in.

## Important alerts (chosen by a model)

Offered in the app as "Important news only" while the server has `ASK_AI_KEY`. The model is asked only while somebody has
chosen it. (Until 26 Dec 2026 these were the only alerts.)

There is no approval queue. The server sends new headlines in batches to a small, fast Anthropic model (`ASK_AI_KEY`;
model `ASK_AI_NEWS_MODEL`, default `claude-haiku-5-5`). Each request uses a fixed set of rules and a JSON schema. The
model reads only headlines, snippets and paper names, never links. Headlines are passed to it as data, not as instructions.

The only things that can become an alert:

- official announcements of Sri Akal Takht Sahib, the SGPC or Sri Darbar Sahib
- a change of a Gurpurab or Sangrand date
- an emergency affecting Gurdwaras or the safety of Sikhs
- a major community event

Never an alert: opinion, politics, crime gossip, rumours or anything inflammatory. A fixed word list (English and Punjabi)
also stops these after the model, even if the model says yes.

**Corroboration**: a headline from the official source (SGPC) can be sent on its own. Anything else needs the same
happening in **2 independent papers**. A one-paper candidate waits up to 24 hours for a second paper, then expires, unless
the owner approves it.

**The alert text is only the original headline (body) and the source name (title)**, with the paper's link. The AI's
own words (the reason it gives) appear only in the dashboard log and are never sent.

**If unsure, send nothing**: if there is no key, a model error, a refusal, a cut-off answer or invalid JSON, no alert is
chosen. The audit log records why.

## Guardrails

- At most **2 alerts a day** (counted per IST day). Send now cannot exceed this.
- **Quiet hours 22:00 to 06:00 IST**: an alert that becomes due then waits until 06:00.
- **No duplicates**: the same happening, link or headline within 48 hours is never sent twice.
- **10 minute cancel window**: a ready alert waits 10 minutes before it goes out, so the owner can Reject it.
- **Pause all** switch in the dashboard: nothing goes out while it is on, and Send now is refused.
- **Audit log** with every step, who did it (system or owner) and why.
- The dashboard page is a log with **Approve**, **Reject** and **Send now** for each alert. Send now still respects Pause
  all, quiet hours, the daily limit and duplicates.

## Delivery

- **Phone app**: Expo push (`https://exp.host/--/api/v2/push/send`), with `EXPO_ACCESS_TOKEN` only if the Expo account asks for
  one. The build needs an EAS project id, and for Android its own FCM key in the Expo project. Android channel `news`
  (`reminders` for the Hukamnama). A tap opens the paper's page in the in-app viewer, News, or the Hukamnama.
- **Web**: Web Push with VAPID (RFC 8291 encryption and RFC 8292 tokens, written in plain Node with no packages), through
  the service worker `public/news-sw.js`. A browser has one push address for the whole website (`src/alerts/webpush.ts`), so
  alerts and calendar reminders share it and none of them takes it away.
- Tokens that the push service reports as gone (Expo `DeviceNotRegistered`, web 404 or 410) are deleted.

## Privacy

- The page's choices are kept on the phone. With an alert on, the server has the **anonymous push address**, the choice (papers,
  what is hidden, calm view, quiet nights), the time zone, the language, and up to where the person has been told
  (`news-push.json`). Everything off deletes the row (`DELETE /api/alerts`). The IP address is used only in memory, to limit
  changes. The dashboard sees counts only.

## Environment variables

| Name | What |
|---|---|
| `ASK_AI_KEY` | Anthropic API key (shared with Ask Sangat Saathi). Without it "Important news only" is not offered. |
| `ASK_AI_NEWS_MODEL` | Model for choosing alerts; default `claude-haiku-5-5`. |
| `EXPO_ACCESS_TOKEN` | Optional: Expo push access token (phone alerts). |
| `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` | Optional: Web Push keys of your own. Without them the server makes a pair itself. |
| `NEWS_FIRST_POLL_MS` | Delay before the first read after start (default 20 s). |
| `NEWS_FEEDS_OVERRIDE`, `NEWS_AI_URL`, `NEWS_EXPO_URL` | For tests only. |

## Endpoints

Added for owner request v4 (see also the header of `backend/news.js`): `GET /api/news/gallery`,
`GET /api/news/gallery/:id`, `POST /api/admin/news/own`, `PUT|DELETE /api/admin/news/own/:id`,
`PUT /api/admin/news/hide/:id`, `POST /api/admin/news/gallery`, `PUT|DELETE /api/admin/news/gallery/:id`. Tests:
`backend/newsown.test.js`.

- `GET /api/news`: sources, topics, headlines, and what alerts are offered (`404` while `feat_news` is off).
- `GET /api/alerts`: what is offered, and the key. `POST /api/alerts`: one phone's or browser's whole choice. `DELETE /api/alerts`:
  everything off (see the head of `backend/alerts.js`). `POST` and `DELETE /api/news/push` stay for older apps (important alerts only).
- Dashboard (signed in): `GET /api/admin/news`, `PUT /api/admin/news/settings` (`{sources:{id:bool}, paused}`),
  `POST /api/admin/news/fetch`, `POST /api/admin/news/alerts/:id/approve|reject|send`, `GET /api/admin/alerts`,
  `POST /api/admin/alerts/test`.

Files in `DATA_DIR` (never committed): `news.json`, `news-settings.json`, `news-alerts.json`, `news-push.json`, `alerts.json`.

## Sikh news only (feat_sikh_news, off by default; job 101)

Needs `feat_news` on too. With the switch off, News is exactly as above. With it on:

- **Filter** (`backend/sikhnews.js`): a headline passes if its title or snippet has a Sikh word (Sikh, Sikhi, Gurdwara, SGPC, Akal Takht, Gurbani, Khalsa, kirtan, Gurpurab and more, in English, Punjabi and Hindi), or an allow word of the owner, or it comes from a source that is Sikh by nature (SGPC, Sikh Siyasat, Sikh Press Association, Sikh Coalition, UNITED SIKHS, Khalsa Vox). A deny word always hides it (it matches inside words too); an allow word counts only as a whole word. Punjab or a Punjab city alone never lets a story in. Words other faiths and everyday news share (kirtan, langar, turban, Vaisakhi/Baisakhi, shaheedi, panth) count only in a Gurmukhi headline or beside a Punjab place, and never beside another faith's words (mandir, bhajan, ISKCON, Janmashtami and more), so Hindu bhajan-kirtan or a bhandara is not shown as Sikh news. "Gutka" alone (chewing tobacco) does not count, only "Gutka Sahib"; Sankranti is not a Sikh word. Sikh places that are also a town, a district or an election seat (Nankana, Kartarpur, Anandpur Sahib, Fatehgarh Sahib, Chamkaur, Patna Sahib) count only beside a pilgrimage or sangat word (corridor, pilgrims, jatha, darshan, sangat, jor mel, samagam, kirtan, langar), so "BJP retains Patna Sahib" or "Fatehgarh Sahib police" stays out; Kartarpur Sahib, the Kartarpur corridor and Takht Sri Patna Sahib pass on their own. General papers (Rozana Spokesman, Nawan Zamana) pass only with a Sikh word. News alerts only look at headlines that pass.
- **Five categories** replace the four topics: Sikh news, Sikh history, Gurdwara and SGPC, Diaspora, Events (first match wins). Own items map their old topic.
- **No repeats**: one story told by two papers (80% or more of the same headline words) shows once. The owner's own item is never dropped as a repeat.
- A topic picked on the phone before the switch changed falls back to All, so the list is never empty with no tab lit.
- **Read full story** shows under each headline and opens the in-app reader, or our own story card where the paper cannot be framed (the app never sends a person outside, see docs/OPEN-INSIDE-APP.md).
- **Offline**: the last 60 headlines that loaded are kept on the phone (`CACHE_KEY`) and shown with a "No connection" note when the server cannot be reached.
- **Dashboard** (News and alerts): the switch; Sikh filter (allow and deny words, up to 100 each); Add your own source (https site and feed on the same address, a licence or terms note and a "robots.txt and terms checked" tick are required; at most 20; Remove for sources you added); each source shows its licence and terms note; each recent headline shows whether it passes the filter and why.
- Endpoints: `PUT /api/admin/news/sikh {allow, deny}`, `POST /api/admin/news/sources`, `DELETE /api/admin/news/sources/:id`. Tests: `backend/sikhnews.test.js`.
- **Native check needed**: the Punjabi and Hindi words in `backend/sikhnews.js` were written without a native reader. The app screens have no Punjabi or Hindi text yet (the News screen is English only; it follows `feat_chrome_i18n` when that merges).