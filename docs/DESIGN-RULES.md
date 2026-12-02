# Design rules (owner request v5, part 2.9)

These rules apply to every screen of the app, the website, the TV page and the dashboard. A change that breaks one of
them is not merged. The Design canvas is still the source of truth for layouts; this page holds the rules that do not
change from screen to screen.

## Colour: warm paper and ink

| Role | Light | Dark | In code (`src/ui.tsx`) |
|---|---|---|---|
| Paper (page background) | #F5EFE4 | #0C1718 | `bg` |
| Reading paper | #FBF7EE | #0F1D1F | `reader` |
| Card | #FFFFFF | #13262A | `card` |
| Ink (text) | #12303F | #F2EBDD | `ink` |
| Soft ink (secondary text) | #4F6470 | #9DB0B1 | `sub` |
| Rule lines | #E4DAC8 | #22393D | `line` |
| Navy (hero blocks) | #12303F | #12303F | `navy` |
| Marigold (accent, never body text) | #F2B134 | #F2B134 | `accent` |
| Deep marigold (icons only) | #C26A0A | #F2B134 | `icon` |

- Text is ink on paper, or paper on navy. Marigold is for accents and the one main action, not for paragraphs.
- Use the theme keys, never a new hex value in a screen.

## Type

- Fraunces for headings, DM Sans for text, Noto Sans Gurmukhi for Gurmukhi (`fonts` in `src/ui.tsx`).
- **Gurmukhi line height: at least 1.9 times the font size.** Use `GURMUKHI_LINE(size)` from `src/ui.tsx`. The vowel
  signs above and below the letters need the room, or lines touch.
- Text follows the person's text size setting. Never fix a height that cuts text off.

## Touch

- **Every tap target is at least 48 x 48 px** (`MIN_TOUCH` in `src/ui.tsx`). A small icon gets padding or `hitSlop`
  up to 48.
- Every control has an accessible name.

## Surfaces

- **No shadows and no gradients.** Separate things with a 1 px rule line (`line`) or a change of surface (card on
  paper, paper on navy).
- Rounded corners from `radius` in `src/ui.tsx`.

## Content

- **No emoji**, anywhere: in the app, notifications, the dashboard, the store listing or the docs.
- **Never use a sacred symbol as decoration**: no Khanda, no Ik Onkar (ੴ) and no Gurmukhi Gurbani as a logo, icon,
  watermark, bullet, background or loading sign. Gurbani appears only as Gurbani, to be read, with respect.
- No figurative images of the Gurus.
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
