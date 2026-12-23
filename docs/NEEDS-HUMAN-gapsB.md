# Needs a human: gapsB (quote meaning pills, Saved quotes, meaning language by section)

Three switches, all off by default: `feat_quote_meaning_toggle`, `feat_saved_quotes`, `feat_meaning_by_section`.
The pure logic and the settings storage are tested (`npm run test:quote-meaning`, also in `cd backend && npm test`).
These items could not be checked by code alone.

## A native Punjabi reader and a native Hindi reader

Screen words only (never Gurbani or a meaning of Gurbani). They are drafts; please correct them in place.

- `src/dailyquote/logic.ts`, `TEXT`: `screenLanguage`, `meaningMissing`, `saveQuote`, `savedQuote` (the `pa` and `hi` values).
- `src/dailyquote/MeaningSettings.tsx`, `TEXT`: every `pa` and `hi` value (title, Pangti of the day, Same as now and its
  note, the note for a chosen language, Nitnem, Same as all reading, Own choice for Nitnem, and both Nitnem notes).

## A real phone

- Pangti of the day with `feat_quote_meaning_toggle` on: the English, Punjabi and Hindi pills sit in one row under the card
  and wrap cleanly on a small phone; a disabled pill reads clearly as unavailable, and TalkBack or VoiceOver says
  "no meaning in that language" for it.
- With `feat_saved_quotes` on: Save Pangti, then the Saved screen shows it under "Saved quotes"; close and reopen the app
  and it is still there; Remove asks first and then takes it out; Open Ang goes to that Ang (with Guru Granth Sahib on).
- With `feat_meaning_by_section` on: in Settings choose "Own choice for Nitnem", switch a meaning, open a Nitnem bani and
  check it shows those meanings while a Gurbani reader outside Nitnem keeps the shared choice. A meaning switched in the
  Nitnem bani's Text panel stays in Nitnem only. The Amritvela routine's Nitnem steps (and its Ardas) follow Nitnem's choice.

## The data

- Which Hukamnama lines BaniDB actually gives a Punjabi meaning for (the pill is disabled when it does not): to be looked
  at on a few real days against the live API. Nothing is ever translated or written by the app.
