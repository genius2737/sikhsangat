# Content and licensing notes

This is practical guidance, not legal advice.

**Original here:** app name, layout, colours, code and all written text (the sakhi retellings, guru summaries, baby-name meanings).

**Gurbani text:** loaded at runtime from the BaniDB public API. Check BaniDB's current terms, credit it in the app (already shown in readers and settings) and consider contacting them if you expect heavy traffic.

**Gurdwara finder:** OpenStreetMap data via Overpass. Credit "© OpenStreetMap contributors" (already shown). Respect Overpass usage limits, or host your own instance at scale.

**Audio (radio, kirtan):** none is bundled. Recordings and live streams belong to their artists and broadcasters. Add only URLs you own or have written permission to stream. Radio (on by default since 20 Dec 2026) plays only official https streams and official players. The permission note on every starter station row still says "owner to ask", and the same holds for the official links lists (docs/RADIO.md, docs/OFFICIAL-LINKS.md).

**Amritvela Trust:** the owner reports (29 Nov 2026) that the trust has given permission. The app shows only their official YouTube player, and nothing is downloaded or re-hosted. Still to do: file the written proof next to this file and record what it covers. docs/AMRITVELA.md notes that the licence note on the Amritvela recordings list still says "Permission pending", so the two wordings do not match yet.

**Sehaj Paath (Giani Mehnga Singh):** the licence note reads "Shared with the owner's confirmation; source GurmatVeechar.com". Nothing in the repository shows that permission; the owner holds it (docs/SEHAJ-PAATH.md). The recordings are kept on the server (`SEHAJ_AUDIO_DIR`), never in git.

**Daily Hukamnama audio (SGPC, `feat_daily_hukamnama`, off by default):** the app plays SGPC's own link with credit. Audio is never downloaded, stored or proxied. Asking SGPC for permission to link it is the owner's job (docs/DAILY-HUKAMNAMA.md).

**News (`feat_news`, off by default):** headlines from the papers' own feeds, each opening the paper's own page. Any photo the owner adds needs a credit or permission note (docs/NEWS.md).

**Library (SikhLive.com):** the owner has permission from SikhLive.com to stream its audio in the app. The app and server store only text (title, artist, album, source page, credit, licence note) and the https link; each track is streamed from SikhLive.com and never copied into the app package, the server or git. "Save for offline" downloads one track to that person's phone only when they tap it, and they can delete it. The import keeps the CSV's `Credit` and `LicenceNote` on every track, and the app credits SikhLive.com under each list. Keep the permission reply as proof, and do not commit the CSV or any audio.

**Saved pages (SikhNet, Gurmat Veechar, Sri Guru Granth Darpan, sikh-history.com):** the owner reports (20 Dec 2026) that the permission from these four sites covers copying their text into Sangat Saathi and showing it there. `backend/scripts/save-pages.js` saves the pages the app's content links to, on the owner's own PC, into the server's data folder (`backend/data/saved_pages`, never committed). The app shows them in its own reader with the site's name, the date saved and the original address on every page. Keep the permission replies as proof. Gurbani in those pages is kept exactly as the page has it. See docs/SAVED-PAGES.md.

**Do not copy** from sikhworld.app or any other app: their text, images, icons, audio, logos, layouts or name. Add your own photos, or use ones with a clear open licence.

**Dates:** the starter calendar entries are not confirmed yet. Verify every date with a trusted source (such as your local committee), set Checked to "yes" in the dashboard, and only then switch `feat_calendar` on. Home's Today block and "Next up" show only checked dates (docs/AUDIT-FOLLOWUP.md, M12).

**Pictures:** ten old paintings of the Gurus (public domain by age) and seven photos of Gurdwaras (free licences) wait in the Review queue; none shows until the owner approves it (since 29 December 2026, by the owner's word, the approved paintings also show on the Gurus list and at the top of each Guru's page; `feat_pictures`, `src/data/seed/pictures.json` has each one's page, maker, licence and the day it was read). Every other picture, drawing and font the app uses is listed with its licence in `src/credits/records.ts`, which the in-app Credits page shows. One of them is a public-domain (CC0) Khanda drawing from freesvg.org, used on Home and the Guru pages (`src/art/Symbols.tsx`).

**Respect:** the app shows Gurbani. Keep it free of ads next to sacred text, and have a knowledgeable member of the Sangat review the content before release.
