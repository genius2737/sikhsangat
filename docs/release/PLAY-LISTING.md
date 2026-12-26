# Google Play listing (English)

Our own words, drafted 23 December 2026. Every feature named here is on by default in `MVP_ON` (backend/server.js) or
in `DEFAULT_CONFIG` (src/content.tsx) on this branch. If the owner switches one off before release, take its sentence
out. Do not add a feature that is off. Character counts were measured with `node` (see the end of this file).

Rules kept (Google Play metadata policy and docs/DESIGN-RULES.md): no emoji, no words in capitals for emphasis, no
"best" or "number one", no ranking or price claims, no other app's name, no testimonials, no sacred symbol in the
graphics.

## App name (30 max)

```
Sangat Saathi
```

## Short description (80 max)

```
Hukamnama, Nitnem, Simran and kirtan: a calm companion for daily Sikh practice.
```

## Full description (4000 max)

```
Sangat Saathi is a quiet companion for daily Sikh practice. It brings Gurbani, kirtan and learning together in one calm, simple app, with no ads.

Gurbani, read with care
- Today's Hukamnama, with its Ang and meaning.
- Your Nitnem banis, with Ardas at the close, in Gurmukhi with transliteration and translation.
- Sri Guru Granth Sahib Ji by Ang, with the place you stopped kept for you.
- Gutkas and Pothi Sahib: every bani in one place, grouped in folders, with a side list to jump to any pauri or shabad.
- Gurbani text and translations come from BaniDB and are shown as given.

Amritvela and Simran
- An Amritvela routine: your own morning Nitnem in order, one bani after another, resumed where you stopped today.
- A Gurbani alarm that wakes you with the kirtan you choose.
- A Simran counter with your own daily goal.
- Reminders for Nitnem, at the times you set.
- A dark night theme made for early mornings.

Kirtan and listening
- A large kirtan library, streamed with permission, to browse by ragi and raag.
- Live Gurbani radio from official broadcasters, played inside the app.
- Paath audio: recordings of each bani, with the text following along.
- Katha, videos and Sikh history, collected in their own folders.
- Download recordings to listen offline.
- Continue where you left off, from Home or Listen.

Learn and grow
- Learn Gurmukhi step by step, with the full Barakhadi chart.
- Sing Kirtan: sing along with the kirtan lines lit in time, and practise at a slower speed. Your practice stays on your phone.
- A Pangti of the day from today's Hukamnama.

For the family and the Sangat
- Sakhis and the lives of the ten Gurus, in plain words, with the sources they draw on.
- Baby names, with the first letter of today's Hukamnama for Naam Karan.
- A Gurdwara finder: find Gurdwaras near you or in any city, with maps and directions inside the app.

Made with respect
- No ads and no account needed.
- What you save stays on your phone: favourites, progress, Simran counts and reminders.
- Your location is used only when you search for Gurdwaras or ask the way to one, and is never saved.
- Gurbani from BaniDB. Map data © OpenStreetMap contributors.

New sections are added over time, once they have been checked.
```

## Category and tags

- Category: **Books & Reference** (alternative: Lifestyle).
- Tags (Play offers a fixed list; pick up to five that exist there): Religion, Reference, Music, Education.
- Contact email: [owner's support email]. Website: [owner's site]. Privacy policy: [published URL of
  docs/release/PRIVACY-POLICY.md].

## Graphics

- App icon 512 x 512: export `docs/release/art/icon.svg`.
- Feature graphic 1024 x 500: export `docs/release/art/feature-graphic.svg` (install Mukta Mahee first).
- Phone screenshots: from a real production build only (docs/release/RELEASE-CHECKLIST.md, section 5). Suggested set:
  Home with Today, Hukamnama, a Nitnem bani, Simran, Kirtan library, Amritvela routine, Gurdwara finder, Learn
  Gurmukhi.

## Release notes for version 1.0.0 (500 max)

```
First release. Hukamnama, Nitnem with Ardas, Sri Guru Granth Sahib Ji by Ang, Amritvela routine and Gurbani alarm, Simran, kirtan library and Gurbani radio, Sakhis and the Gurus, Learn Gurmukhi, baby names and a Gurdwara finder.
```

## Punjabi and Hindi listings

Not drafted here as finished text. Play lets you add translated listings (Main store listing > Manage translations).
Any Punjabi (pa) or Hindi (hi) text must be written or checked by a native reader before it is entered: see
docs/NEEDS-HUMAN-release.md. Do not use machine translation for the store text.

## Character counts

Measured on this file's text blocks with Node (`[...text].length`, which counts each Unicode character once):

| Field | Limit | Count |
|---|---|---|
| App name | 30 | 13 |
| Short description | 80 | 79 |
| Full description | 4000 | 2205 |
| Release notes | 500 | 228 |

Count again after any change to the text.
