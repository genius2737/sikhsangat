# Handoff: Ten Gurus (`feature/gurus`)

`feat_gurus` is still **off**. Nothing outside the files below was touched.

## What changed
- `backend/server.js` (gurus SCHEMA only): new optional fields `born` (text), `place` (text), `summary` (textarea, blank line = new paragraph) and `teachings` (textarea, one per line). The admin form is built from SCHEMA, so the fields appear there with no `admin.html` change. The admin list columns stay Name / Years / Guruship.
- `backend/test.js`: asserts the new fields are optional, saved trimmed, and present on all ten seed Gurus.
- `src/data/seed/gurus.json`: summaries and teachings written in our own words, plus birth date and place. Guru Tegh Bahadur Sahib Ji's `gurgaddi` changed from 1665 to 1664 (recognised at Bakala in 1664), so the guruships now run back to back from 1469 to 1708.
- `src/gurus/logic.ts` (pure, Node-tested), `hooks.ts` (`useGurus`), `Timeline.tsx` (`TimelineStrip`, `LifeBar`).
- `app/gurus.tsx`: navy header with a 1469–1708 strip (one band per guruship, numbered where it fits) and numbered cards. Each card has a small bar showing the lifetime, with the guruship in marigold.
- `app/guru/[id].tsx`: name, years, timeline with this Guru highlighted, born / place / guruship facts, life summary, key teachings, related sakhis (only when `feat_sakhis` is on), Previous / Next Guru, All Gurus.
- Related sakhis match on the sakhi `guru` field, ignoring case and the words Sri, Shri, Dev, Ji and Sahib. "Guru Nanak" matches "Guru Nanak Dev Ji".
- Guruship is worked out from `gurgaddi` (or birth year for the founder) up to the year of passing in `years`, so no extra field is needed.

## Tests
- `cd backend && npm test`
- `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/gurus/logic.test.mjs` (Node 22.18+)

## Changes needed in files this branch may not edit
1. **package.json**: add a script next to `test:simran`:
   `"test:gurus": "node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/gurus/logic.test.mjs"`
2. **backend/admin.html** `FEATURE_INFO.feat_gurus`: update the text to
   `'The ten Gurus: timeline, life summaries, key teachings and related sakhis.'`
3. **app/_layout.tsx** (optional): the `gurus` entry's title `'The Gurus'` is now hidden, because the screen sets `title: ''` with a navy header, as Sakhis does. `guru/[id]` needs no entry because it sets its own options.
4. **Existing servers**: `backend/data/gurus.json` is copied from the seed only once. A server that already has it will not get the new fields. Either re-enter them in the admin, or export, copy the four fields from `src/data/seed/gurus.json`, then import.
5. **Sakhis seed** (sakhis branch): no sakhis are tagged yet for Guru Angad Dev Ji, Guru Arjan Dev Ji, Guru Har Rai Sahib Ji, Guru Tegh Bahadur Sahib Ji or Guru Gobind Singh Ji. On those pages "Related sakhis" stays hidden until some are added. "Water for Everyone" is tagged Bhai Kanhaiya Ji, so it doesn't show on Guru Gobind Singh Ji's page.

## Please verify (dates and facts)
- Birth dates differ between the Julian, Bikrami and Nanakshahi calendars. The seed gives commonly cited Julian-era dates and marks the less certain ones "approx.": Guru Nanak (April 1469; Gurpurab is kept in Kartik), Guru Hargobind (June 1595), Guru Har Rai (1630), Guru Har Krishan (July 1656), Guru Tegh Bahadur (1 April 1621), Guru Gobind Singh (December 1666).
- Exact dates shown without "approx." that still need a check: Guru Angad 31 March 1504, Guru Amar Das 5 May 1479, Guru Ram Das 24 September 1534, Guru Arjan 15 April 1563.
- Guru Tegh Bahadur's gurgaddi year (1664, not 1665).
- Guru Nanak's experience at the Bein, "around 1499 (approx.)".
- Ages at gurgaddi: Guru Amar Das about 73, Guru Hargobind about 11, Guru Har Rai about 14, Guru Har Krishan about 5, Guru Gobind Singh about 9.
- Birthplace spellings, e.g. Matte di Sarai / Sarai Naga, Basarke, Guru ki Wadali.
- Guru Har Rai sending medicine for Shah Jahan's son (given as "tradition says").
- The existing essence for Guru Angad says "Standardised the Gurmukhi script". The summary uses the softer "gave shape and wide use to", which is safer historically. Consider aligning the two.
