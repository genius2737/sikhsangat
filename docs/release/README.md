# Release documents and art

Start with RELEASE-CHECKLIST.md. It lists every file here and what to do with it.

## The mark

A navy disc with twelve small gold lights in a ring around one larger light at the centre: the sangat sitting together
around what they share. It is plain geometry (thirteen circles on a disc), drawn for this app. It has no lettering, no
Khanda, no Ik Onkar, no figure, no book and no flame, so it can never be read as a sacred symbol used for decoration
(CLAUDE.md, docs/DESIGN-RULES.md). It is not traced from or modelled on any other app's icon.

Geometry (1024 grid, centre 512, 512):

| Part | Size | Colour |
|---|---|---|
| Background (icon.svg and feature graphic only) | full square | paper `#F5EFE4` |
| Disc | radius 300 | navy `#12303F` (`light.navy` in src/theme.ts) |
| Centre light | radius 56 | soft gold `#E3C06E` (`accent` in src/theme.ts) |
| Twelve lights | radius 26 each, on a circle of radius 190, every 30 degrees from the top | soft gold `#E3C06E` |

Gold on navy is 7.9:1 contrast and navy on paper 12.1:1 (WCAG formula, measured with node), so the lights stay clear at 48 px. The disc radius 300 sits inside Android's
adaptive-icon safe circle (66 of 108 dp, radius 313 on this grid), so no launcher mask clips it. No gradients and no
shadows (docs/DESIGN-RULES.md).

The twelve outer centres are (512 + 190 sin a, 512 - 190 cos a) for a = 0, 30, ... 330 degrees: 95 = 190 x sin 30 and
164.54 = 190 x cos 30, which gives the numbers in the files.

## Files

| File | Background | Export to |
|---|---|---|
| `art/icon.svg` | paper | `assets/icon.png` 1024 x 1024; Play icon 512 x 512 |
| `art/adaptive-foreground.svg` | see-through | `assets/adaptive-icon.png` 1024 x 1024 (app.json already sets the paper background colour) |
| `art/monochrome.svg` | see-through, one colour | `assets/monochrome-icon.png` 1024 x 1024 (optional, see the checklist) |
| `art/splash.svg` | see-through, mark edge to edge | `assets/splash-icon.png` 1024 x 1024 (app.json draws it 200 px wide on paper) |
| `art/feature-graphic.svg` | paper | Play feature graphic 1024 x 500, no transparency |

## Export

No new package is needed in the project. On the owner's PC, either:

- **Inkscape** (free): `inkscape docs/release/art/icon.svg --export-type=png --export-width=1024 --export-filename=assets/icon.png`
  and the same for each file with its width (512 for the Play icon, 1024 x 500 is the feature graphic's own size).
- **A browser**: open the SVG in Edge or Chrome, and use a screenshot at the right size; Inkscape is more exact.

For the feature graphic, install the Mukta Mahee font from `assets/fonts` first, so the words use the app's own font.
For the Play icon and the feature graphic, save without transparency.

After replacing the PNGs in `assets/`, build the app and look at the icon on a real phone (checklist, section 2).
