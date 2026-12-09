# Design rules (owner request v5, part 2.9)

These rules apply to every screen of the app, the website, the TV page and the dashboard. A change that breaks one of
them is not merged. The Design canvas is still the source of truth for layouts; this page holds the rules that do not
change from screen to screen.

## Colour and type (job 69, 9 December 2026)

All values live in `src/theme.ts`; DESIGN.md explains them. Warm white paper, soft gold, deep navy ink; dark mode is
night navy with parchment ink for reading before dawn. Soft gold is for the one main action, the chosen state and
ornament, never for body text (`icon` is the deep gold for icons and small marks).

- Use the theme keys, never a new hex value in a screen.
- Tiro Gurmukhi for headings and Gurbani, Mukta Mahee / Mukta for interface text, translations and Hindi
  (`fonts` in `src/theme.ts`, files and licences in `assets/fonts`).
- **Gurmukhi line height: at least 1.9 times the font size.** Use `GURMUKHI_LINE(size)`. The vowel signs above and
  below the letters need the room, or lines touch.
- Text follows the person's text size setting. Never fix a height that cuts text off.

## Touch

- **Every tap target is at least 48 x 48 px** (`MIN_TOUCH` in `src/ui.tsx`). A small icon gets padding or `hitSlop`
  up to 48.
- Every control has an accessible name.

## Surfaces

- **No gradients.** Separate things with space first, then a 1 px rule line (`line`), then a wash (`sunk`, `sand`).
- **One calm shadow** (`shadow` in `src/theme.ts`), only for things that float above the page: sheets, menus, the
  mini player if a screen job chooses. Never on lists or ordinary cards.
- Rounded corners from `radius`.

## Content

- **No emoji**, anywhere: in the app, notifications, the dashboard, the store listing or the docs.
- **Never use a sacred symbol as decoration**: no Khanda, no Ik Onkar (ੴ) and no Gurmukhi Gurbani as a logo, icon,
  watermark, bullet, background or loading sign. Gurbani appears only as Gurbani, to be read, with respect.
- No figurative images of the Gurus or of any Sikh historical figure. Illustrations of architecture, objects and the
  sangat (faceless, heads covered, shown with respect) are allowed, only from `src/art` in its one style. Guru Granth
  Sahib Ji is never drawn as a decorative object.
- **No streaks.** Practice is not a game: no "days in a row" counters, no broken-streak messages, no badges for
  keeping one up. Progress may be shown plainly (for example "12 of 40 pauris read").
- Our own words only. Nothing copied from another app or website. No photos, audio or articles without permission.
- Nothing autoplays, and nothing opens outside the app (docs/OPEN-INSIDE-APP.md).

## Known departures (2 December 2026): need the owner

These were in the app before the rules were written down. They are listed here rather than changed silently.

| Where | What | Suggested change |
|---|---|---|
| `app/(tabs)/simran.tsx` (lines 69 and 119), `src/simran/logic.ts` `streak` | Simran shows "N day streak" and "Reach your goal today to start a streak" | Show "Goal reached on N of the last 7 days", or nothing |
| `app/harmonium/index.tsx`, `src/harmonium/hooks.ts` `practiceStreak` | Learn Harmonium practice streak and "Two in a row end the streak" | Show practice days this week, with no streak |
| `backend/admin.html` | The dashboard uses soft shadows on cards and focus rings | Rule lines only, if the owner wants the dashboard to follow the app's rules too |

Fixed on 2 December 2026:

- The dashboard's brand mark was ੴ. It is now a plain "S".
- The mini player's shadow was removed.
- `MIN_TOUCH` went from 44 to 48.
- Gurmukhi line height is 1.9 in Nitnem and in the Affirmations list.
