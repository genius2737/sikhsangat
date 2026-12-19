> **19 Dec 2026:** SikhNet Play links no longer come to this screen: they open the Recordings screen and play in the
> app's own player (docs/OPEN-INSIDE-APP.md, 19 Dec 2026). The "Open on SoundCloud" / "Open on SikhNet" button is
> removed: a track that cannot play says so, with Try again and a search of the app. The switch is always on.

# Outside audio plays inside the app (job 99, 13 Dec 2026)

Switch **feat_inapp_external_player** (default OFF; dashboard: Feature switches). Code: `src/inapp/`, hooked into `app/view.tsx`,
the one screen every outside link already goes through (`openLink`).

## What it does (switch on)
- **SoundCloud** (Amritvela and every other SoundCloud row): our screen shows the title, a credit line ("Plays in SoundCloud's own
  player. Not made by Sangat Saathi."), SoundCloud's **official widget**, and our own **Previous / Play-Pause / Next** (56-64 px, named for
  screen readers) driven by the widget's documented postMessage / Widget API. Back is the header's Back. Nothing autoplays, nothing is
  downloaded, scraped or proxied. English, Punjabi, Hindi (pills at the top).
- **SikhNet Play** (`play.sikhnet.com/track|album|playlist|artist`): phones show the page in the app's WebView (only play.sikhnet.com may load).
  **The website does not frame it**: its CSP allows four official players only (2 Dec 2026 rule). **Not changed.** To frame SikhNet on the web
  the owner would have to add `https://play.sikhnet.com` to `CSP_FRAME_SRC` in `backend/mediaresolve.js` (and the same on the dashboard/TV
  pages); that is a decision for the owner, and a framing of the whole site, so it is left alone.
- **Cannot play**: when the widget reports an error or stays silent for 12 s (or SoundCloud has no widget for the page, or SikhNet on the web):
  "This track cannot play inside the app" with the reason, **Try again** (where a retry makes sense) and ONE clearly labelled secondary
  button, **Open on SoundCloud** / **Open on SikhNet** ("This opens outside Sangat Saathi."). It is the only way out; `src/inapp/openOutside.ts`
  is the only code that opens another site and only for https on soundcloud.com / sikhnet.com. A test checks no other call exists.

## What cannot work in-app, and why (for the owner's decision about hosting the files himself)
1. **Background play with the screen off**: a WebView or frame is paused by Android/iOS when the app goes to the background or the screen
   locks (some Android versions keep it going, not promised). Our own player (`src/listen`) does background play only for audio files we
   can stream ourselves.
2. **Lock-screen / notification controls** and headset buttons: only for our own player. SoundCloud's widget does not expose them.
3. **Our queue, mini player, sleep timer, volume memory, "continue playing"**: the widget is SoundCloud's player, not ours.
4. **Previous / Next** only skip inside a SoundCloud playlist or profile. A single track has nothing to skip to.
5. **Track title**: from the widget (`getCurrentSound`) when it answers, otherwise the link's own title.
6. **Embedding is the owner's, not ours, to grant**: a track whose owner switches embedding off cannot play here (SoundCloud then errors).
7. **SikhNet on the web** cannot be framed without the CSP change above. SikhNet page behaviour inside a phone WebView was not tested against
   the real site (not to touch their audio); stand-ins only.
Hosting the files ourselves (with the trust's / SikhNet's written permission, docs/AUDIO-HOSTING.md) would give all of 1-3.

## New Punjabi and Hindi strings (need a native reader; not checked)
Every line of `TEXT` and `openOn` in `src/inapp/logic.ts`.

## Undo
Switch the feature off (dashboard, or `feat_inapp_external_player: 'off'`): links go through the ordinary viewer exactly as before. To remove:
revert the PR; nothing else uses `src/inapp`.
