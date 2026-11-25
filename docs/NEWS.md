# News and news alerts

Two switches, both **off** by default (App settings in the dashboard, and the Feature check page):

- `feat_news`: the News screen. It shows headlines from Punjabi and Sikh papers, and each one opens the paper's own page.
- `feat_news_alerts`: rare, important alerts chosen by a small AI model, with strict guardrails. The owner can stop any alert.

Code: `backend/news.js` (feeds, alerts, routes), `backend/newspush.js` (Expo push and Web Push), `app/news.tsx`,
`src/news/logic.ts`, `src/news/push.ts`, `public/news-sw.js`. Dashboard: **News and alerts**.
Tests: `npm run test:news` (also part of `cd backend && npm test`). They use fixture feeds in `scripts/samples/news/` (invented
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

Checked and left out (the dashboard lists them with the reason):

| Paper | Why |
|---|---|
| Ajit | The site advertises no RSS feed; /rss and /feed return 404. |
| Jagbani | The site advertises no RSS feed; it has only a news sitemap. |
| Punjabi Tribune | The site advertises no RSS feed; /feed returns 403. |
| Punjabi Jagran | The site advertises no RSS feed; it has only sitemaps. |
| Sikh24 | The feed answers, but nothing new has been posted since July 2021. |

Papers without a feed are not scraped. If one starts a feed, add it to `SOURCES` in `backend/news.js`, then add a fixture and a test.

## What is kept and shown

- **Headlines only**: the title, a short plain-text snippet (at most 180 characters, cut at a word), the link, the source
  and the time. The server never keeps or shows article text or images. It also drops markup, tracking parameters, links
  to other sites and the "The post … appeared first on" line.
- Every item names its paper and opens the paper's own page in the browser. There are no editorial labels; topics
  (Gurdwaras and Panth, Punjab, Sikhs abroad, Other news) are worked out from plain words in the headline.
- **Polite polling**: every 30 minutes, never less than 10 minutes apart for one feed. Each read sends ETag and
  If-Modified-Since and a plain User-Agent, and honours Retry-After. After an error the wait grows, up to 6 hours.
- Headlines are kept for 14 days at most (400 items); the app gets the newest 150.

## AI alerts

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

- **Phone app**: Expo push (`https://exp.host/--/api/v2/push/send`). Set `EXPO_ACCESS_TOKEN` if the Expo project
  requires one. The app needs an EAS project id (`extra.eas.projectId` in app config, or `EXPO_PUBLIC_EAS_PROJECT_ID`);
  without one, the screen says alerts are not available. Android uses a `news` notification channel. A tap opens the
  paper's page.
- **Web**: Web Push with VAPID (RFC 8291 encryption and RFC 8292 tokens, written in plain Node with no packages), through
  the service worker `public/news-sw.js`. Make keys with `node backend/newspush.js keys` and set `VAPID_PUBLIC_KEY`,
  `VAPID_PRIVATE_KEY` and `VAPID_SUBJECT` (`mailto:` or `https:`).
- Keys come **only from environment variables** and are never written to files or shown in the dashboard. While a
  channel has no key, it is off. While there is no push key at all, the app does not offer alerts.
- Tokens that the push service reports as gone (Expo `DeviceNotRegistered`, web 404 or 410) are deleted.

## Privacy

- The app's choices (topics, sources, alerts on or off) are kept **on the phone only**.
- With alerts on, the only thing sent to the server is an **anonymous push token** (Expo token or browser push
  subscription), stored with the day it was added. Turning alerts off deletes it (`DELETE /api/news/push`). Nothing else
  about the person is stored. The address is used only in memory, salted daily, to limit sign-ups.

## Environment variables

| Name | What |
|---|---|
| `ASK_AI_KEY` | Anthropic API key (shared with Ask Sangat Saathi). Without it no alert is chosen. |
| `ASK_AI_NEWS_MODEL` | Model for choosing alerts; default `claude-haiku-5-5`. |
| `EXPO_ACCESS_TOKEN` | Expo push access token (phone alerts). |
| `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` | Web Push keys (web alerts). |
| `NEWS_FIRST_POLL_MS` | Delay before the first read after start (default 20 s). |
| `NEWS_FEEDS_OVERRIDE`, `NEWS_AI_URL`, `NEWS_EXPO_URL` | For tests only. |

## Endpoints

- `GET /api/news`: sources, topics, headlines, and what alerts are offered (`404` while `feat_news` is off).
- `POST /api/news/push`: `{kind:'expo', token}` or `{kind:'web', subscription}` (`404` while alerts are off or there is no push key).
- `DELETE /api/news/push`: `{token}` or `{endpoint}`.
- Dashboard (signed in): `GET /api/admin/news`, `PUT /api/admin/news/settings` (`{sources:{id:bool}, paused}`),
  `POST /api/admin/news/fetch`, `POST /api/admin/news/alerts/:id/approve|reject|send`.

Files in `DATA_DIR` (never committed): `news.json`, `news-settings.json`, `news-alerts.json`, `news-push.json`.
