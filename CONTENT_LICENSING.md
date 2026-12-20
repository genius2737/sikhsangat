# Content and licensing notes

This is practical guidance, not legal advice.

**Original here:** app name, layout, colours, code and all written text (the sakhi retellings, guru summaries, baby-name meanings).

**Gurbani text:** loaded at runtime from the BaniDB public API. Check BaniDB's current terms, credit it in the app (already shown in readers and settings) and consider contacting them if you expect heavy traffic.

**Gurdwara finder:** OpenStreetMap data via Overpass. Credit "© OpenStreetMap contributors" (already shown). Respect Overpass usage limits, or host your own instance at scale.

**Audio (radio, kirtan):** none is bundled. Recordings and live streams belong to their artists and broadcasters. Add only URLs you own or have written permission to stream.

**Library (SikhLive.com):** the owner has permission from SikhLive.com to stream its audio in the app. The app and server store only text (title, artist, album, source page, credit, licence note) and the https link; each track is streamed from SikhLive.com and never copied into the app package, the server or git. "Save for offline" downloads one track to that person's phone only when they tap it, and they can delete it. The import keeps the CSV's `Credit` and `LicenceNote` on every track, and the app credits SikhLive.com under each list. Keep the permission reply as proof, and do not commit the CSV or any audio.

**Saved pages (SikhNet, Gurmat Veechar, Sri Guru Granth Darpan, sikh-history.com):** the owner reports (20 Dec 2026) that his permission from these four sites covers copying their text into Sangat Saathi and showing it there. `backend/scripts/save-pages.js` saves the pages the app's content links to, on the owner's own PC, into the server's data folder (`backend/data/saved_pages`, never committed). The app shows them in its own reader with the site's name, the date saved and the original address on every page. Keep the permission replies as proof. Gurbani in those pages is kept exactly as the page has it. See docs/SAVED-PAGES.md.

**Do not copy** from sikhworld.app or any other app: their text, images, icons, audio, logos, layouts or name. Add your own photos, or use ones with a clear open licence.

**Dates:** the starter calendar entries are placeholders. Verify every date with a trusted source (such as your local committee) before publishing.

**Respect:** the app shows Gurbani. Keep it free of ads next to sacred text, and have a knowledgeable member of the Sangat review the content before release.
