---
name: Sangat Saathi
description: A manuscript page at Amritvela. Warm white, soft gold, deep navy ink.
colors:
  paper: "#FBF8F1"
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
  chip: "12px"
  card: "18px"
  sheet: "28px"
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
Not a dashboard: no grid of tiles, no stat blocks, no box around every line.

## Colors

Warm white paper and deep navy ink carry the page. Soft gold is for the one main action, the chosen state and
ornament. Deep gold is for icons. Sage and gold washes mark a quiet band. Dark mode is night navy with parchment ink
(not pure white), for reading before dawn. Gold is never body text. The admin's accent colour still applies.

## Typography

- **Tiro Gurmukhi** (Tiro Typeworks, SIL OFL): headings and Gurbani. One literary design across Gurmukhi and Latin;
  `Tiro Devanagari Hindi` is its Hindi partner. One weight: hierarchy comes from size and space.
- **Mukta Mahee / Mukta** (Ek Type, SIL OFL): interface and translations, Gurmukhi, Latin and Devanagari drawn as one
  family, so Punjabi, English and Hindi look equally cared for.
- Files and licences are in `assets/fonts/`. Gurmukhi line height is at least 1.9 (`GURMUKHI_LINE`).

## Layout

- Space steps 4, 8, 12, 16, 24, 36, 56. Tight inside a group, wide between groups, more above a heading than below.
- Separate with space first, then a hairline, then a wash. A card only for a thing you could pick up: one reading to
  continue, one player, one sheet.
- Each screen has its own shape: Home is a morning page (Hukamnama first, large); Nitnem is a day in order; readers
  are text with controls tucked away; More and Settings are plain grouped lists.
- Wide web keeps a centred column (`src/layout.ts`).

## Elevation & Depth

Flat. One calm shadow (`shadow`) only for things that float: sheets and menus. No gradients.

## Shapes

Soft corners (12, 18, 28) and pills for actions. The pointed arch from the pictures may crown a page or sheet.

## Components

`Screen`, `Card` (rare), `ListGroup` and `ListItem` (rows with hairlines, no box), `SectionTitle`, `Button`, `Pill`,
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
- Do use whitespace and hairlines before boxes.
- Don't draw a Guru or any Sikh historical figure, or Guru Granth Sahib Ji as ornament.
- Don't use a Khanda, Ik Onkar or Gurbani as decoration, a logo or a loading sign.
- Don't add emoji, streaks, a mascot, gradients, or a small label above a heading.
- Don't copy art, icons or layouts from another app or artist.
