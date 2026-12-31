---
name: Sangat Saathi
description: A manuscript page at Amritvela. Cream paper, soft gold, deep navy ink.
colors:
  paper: "#F5EFE4"
  paper-reading: "#FDFAF3"
  sunk: "#F4EEE0"
  card: "#FFFDF8"
  ink: "#172A3D"
  ink-soft: "#52606C"
  rule: "#E9E0CC"
  gold-soft: "#E3C06E"
  gold-wash: "#F6EBCB"
  gold-deep: "#85601C"
  gold-ornament: "#BE9546"
  sage-wash: "#E8EDE2"
  night-paper: "#0F1520"
  night-ink: "#EBE3D0"
  night-rule: "#283244"
typography:
  display: { fontFamily: "Tiro Gurmukhi", fontSize: "34px", lineHeight: "44px" }
  title: { fontFamily: "Tiro Gurmukhi", fontSize: "25px", lineHeight: "34px" }
  heading: { fontFamily: "Tiro Gurmukhi", fontSize: "20px", lineHeight: "28px" }
  reading: { fontFamily: "Mukta Mahee", fontSize: "18px", lineHeight: "30px" }
  body: { fontFamily: "Mukta Mahee", fontSize: "16px", lineHeight: "25px" }
  label: { fontFamily: "Mukta Mahee", fontSize: "15px", fontWeight: 500, lineHeight: "21px" }
  gurmukhi: { fontFamily: "Tiro Gurmukhi", fontSize: "22px", lineHeight: "42px" }
rounded:
  tile: "40px"
  tile-base: "14px"
  card: "16px"
  control: "14px"
  field: "12px"
  chip: "12px"
  sheet: "24px"
  mark: "8px"
  edge: "3px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  xxl: "36px"
  xxxl: "56px"
---

# Design system

Code: `src/theme.ts` (all values), `src/ui.tsx` (components), `src/art/` (icons and pictures). A screen never writes a
colour, a font name or a shadow of its own. The dashboard copies the palettes in `backend/admin.html`.

## Overview

A manuscript page at Amritvela: quiet, warm, unhurried. The reading is the page; everything else sits in its margins.
Not a dashboard: no stat blocks, no box around every line. Places to go are arch tiles; groups of rows are one raised
paper card.

## Colors

Cream paper and deep navy ink carry the page. Soft gold is for the one main action, the chosen state and
ornament. Deep gold is for icons. Sage and gold washes mark a quiet band. Dark mode is night navy with parchment ink
(not pure white), for reading before dawn. Gold is never body text. The admin's accent colour still applies.
Every text colour has the surfaces it may sit on (`TEXT_ON` in `src/theme.ts`), and each of those pairs reaches 4.5:1
in light, dark and both polish palettes, with any admin accent: words on a gold fill are the navy ink, never white;
secondary text on navy is `onNavySub`, never `sub`; icons used as small text reach 4.5:1 too.
Marks that are not text, such as the calendar's event dots, reach 3:1 on what they sit on (`dotColor` in
`src/calendar/logic.ts`: the page, a card and its pressed wash, or the navy header).

## Typography

- **Tiro Gurmukhi** (Tiro Typeworks, SIL OFL): headings and Gurbani. One literary design across Gurmukhi and Latin;
  `Tiro Devanagari Hindi` is its Hindi partner. One weight: hierarchy comes from size and space.
- **Mukta Mahee / Mukta** (Ek Type, SIL OFL): interface and translations, Gurmukhi, Latin and Devanagari drawn as one
  family, so Punjabi, English and Hindi look equally cared for.
- Files and licences are in `assets/fonts/`. Gurmukhi line height is at least 1.9 (`GURMUKHI_LINE`).

## Layout

- Space steps 4, 8, 12, 16, 24, 36, 56. Tight inside a group, wide between groups, more above a heading than below.
- Separate with space first, then a hairline, then a wash. A raised paper card holds a block you could pick up: one
  reading to continue, one player, one group of rows. Rows inside a card keep thin dividers, never a box each.
- Each screen has its own shape: Home is a morning page (Hukamnama first, large); Nitnem is a day in order, each bani
  an arch tile; readers are text with controls tucked away; More is arch tiles in groups; Settings is raised cards of rows.
- Wide screens (`src/layout.ts`, one source of the numbers, tested by `npm run test:layout`). A phone is unchanged.
  A website window under 1024 px keeps the app in a centred page (960 px) with the bottom bar's buttons lined up with
  the screen's column, never wider than it. From 1024 px, on a website or a tablet held sideways (`feat_desktop_menu`,
  on), a side menu (248 px) stands at the left on every screen in place of the bottom bar, with the bar's own places,
  icons and names and More last. The first-run screens and the harmonium's playing screens (keys sized to the window)
  have no menu. With the menu the tab bar is hidden, so the mini player sits at the bottom edge on the tabs too. Reading screens then read in a column of about 820 px; a grid of tiles may take the
  wider tile column (`<Screen grid>`, up to 1040 px, three tiles across). A reader's Sections pane stands beside the
  text only when the screen has room for the pane and a 640 px text column (`paneBeside`), else it is a sheet; a
  Hukamnama and a short text (one shabad, one Ang) have no Sections pane.

## Elevation & Depth

Depth without shadows. A raised card or tile has a thin line all round and a thicker bottom edge (`edge`, 3 px, in the
stronger line colour `edge` of the palette, light and dark); the rest of the depth is the surface step (paper, card,
sunk, wash). One calm shadow (`shadow`) is kept only for things that float: sheets and menus. No gradients.

## Shapes

Nothing has a sharp corner. Every radius is a token in `src/theme.ts` (`radius`); a screen never writes a number.

| Token | px | Used for |
|---|---|---|
| `tile` | 40 (up to 56 on wide screens, `tileArch`) | the arch top of an entry tile |
| `tileBase` | 14 | the soft base of an entry tile |
| `card` | 16 | raised paper cards, list blocks, notes, pictures and frames |
| `control` | 14 | buttons (soft rounded rectangles, not pills) |
| `field` | 12 | text fields and search boxes |
| `chip` | 12 | chips, tabs, filters, keys |
| `sheet` | 24 | the top corners of bottom sheets, dialogs and bars |
| `mark` | 8 | small marks and badges |
| `round` | full | avatars, icon seats, dots, switches and bars |

Tiles for banis (Nitnem, Paath audio) carry no icon seat: the Gurmukhi name leads and the group heading has the one small mark.

**Entry tile** (`ArchTile` in `ArchGrid`, `src/ui.tsx`): on a phone a flat button, the small icon beside the name, two in a row
(owner, 31 December 2026: it takes less space). On a tablet or a computer a gurdwara arch on top, a soft base, a round icon seat in the gold
wash, the label under it, an optional detail line, the arch growing with
the tile. It is the only way a screen offers a place to go (More, Home, Nitnem, Paath, Granths, Learn). The label sits
well under the curve and keeps the Gurmukhi line height of 1.9, so nothing clips.
Exceptions to the radius floor: thin divider lines, progress bars (half their height) and a full-bleed picture at a
screen edge.

## Components

`Screen`, `ArchGrid` and `ArchTile` (entries), `Card` and `ListGroup` (raised paper cards; `ListItem` rows inside keep hairlines), `SectionTitle`, `Button`, `Pill`,
`SwitchRow`, `ProgressBar`, `GText`, `Icon`, `Divider`. Touch targets are 48 px.

## Motion

`motion` in the theme: 180 ms feedback, 420 ms fades, 900 ms for sky and flame, ease-out. Breathing belongs to Simran
alone. Reduced motion stops all of it.

## Icons

Our own, in `src/art/glyphs.ts`: 24 grid, 1.7 stroke, round ends. `<Icon>` takes the same props as `<Ionicons>`.

## Illustration

One style, **fine line and soft gold wash** (owner's choice, 9 December): a single 1.4 line, flat soft-gold washes inside
it, no gradients, no texture, theme colours only (`artLine`, `artFill`, `artFill2`, `artSky`). Architecture is exactly mirrored. One component per
picture, so an illustrator's drawing can replace any of them without touching a screen.

| Use | Components |
|---|---|
| Home | `HomeMorning` |
| Nitnem, by time of day | `NitnemDawn`, `NitnemNoon`, `NitnemDusk`, `NitnemNight` |
| Simran | `SimranSky` (brightens with the count) |
| Onboarding | `OnboardWelcome`, `OnboardRead`, `OnboardListen`, `OnboardSangat` |
| Empty states | `EmptySaved`, `EmptySearch`, `EmptyOffline`, `EmptyListen` |
| Learn | `LearnPhatti` |
| Sangat | `OnboardSangat`, `SangatKirtan`, `SangatSeva` |
| Ornament | `Divider`, `ArchCrown`, `LeafBorder` |

People: no faces, heads covered, seated cross-legged with no feet drawn, nobody holding or touching a page of Guru
Granth Sahib Ji.

## Do's and Don'ts

- Do put the text first and controls at the edge.
- Do use whitespace and hairlines before boxes, and give a box that earns its place rounded corners and a bottom edge.
- Don't draw a Guru or any Sikh historical figure (the ten old paintings the owner allowed are named in docs/DESIGN-RULES.md), or Guru Granth Sahib Ji as ornament.
- Don't use a Khanda, Ik Onkar or Gurbani as decoration, a logo or a loading sign.
- Don't add emoji, a mascot, gradients, or a small label above a heading.
- Gentle streaks and points are allowed on the Seva and streak screens, Simran and Learn. A streak is shown as a lit diya,
  never as a score, never with red or shaming wording, and a missed day is never punished. (`Diya` in `src/art`.)
- Don't copy art, icons or layouts from another app or artist.
