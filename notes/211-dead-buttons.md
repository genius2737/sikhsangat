# Job 211: controls that did nothing

Swept with `scripts/dead-controls-sweep.mjs` on the web build at 390 and 1280 px: every screen, every switch on, fresh
data. 111 screens or steps, about 2,400 presses. A second run skips screens already done.

## Fixed here

| Screen | Control | Was | Now |
|---|---|---|---|
| Search | "Gurbani from" and type chips | old results stayed | results and counts follow the chip; second press clears; "Clear filter" on an empty result; kept on back |
| Daily Hukamnama (web) | Remind me when it arrives | nothing at all | says reminders need the phone app (existing text) |
| Guru Granth Sahib | Previous on Ang 1, Next on the last Ang | looked live | greyed |
| Kirtan Pothi | Clear and Delete on the letter pad, nothing typed | looked live | greyed |
| Kirtan Pothi Shabad, bad or missing link | Try again | could never work | "Kirtan Pothi" button that opens the Pothi |

## Already fixed in another open PR (not repeated)

- Welcome tour step 3, "Amritvela and Nitnem reminder" switch does nothing on the web: PR #235.

## For the owner to decide (kept as they are)

| Screen | Control | What happens | Question |
|---|---|---|---|
| Readers (bani, Ang, Hukamnama, Sangrand) | a line of Gurbani | a tap does nothing; press and hold copies it | should a tap do something, or a line say "press and hold to copy"? (new words) |
| Seva calendar | Earlier month, Later month | greyed when there is no month to show, without saying why | add one line? (new words) |
| Simran | Undo last tap, Reset today | greyed while the count is 0 | fine as it is? |
| Calendar month grid | days with no event | cannot be pressed | should a tap say "no events" on screen? |
| Search, "A · Amrit Keertan" | the chip | BaniDB's word search has nothing for Amrit Keertan; the screen offers a button to Amrit Keertan | keep the chip? |

## Greyed by design, the screen already says why

Affirmation volume buttons (no sound or voice chosen), new list and new gutka "Create" (no name typed), Favourites
"Export" (nothing saved), locked Learn steps, Learn "Repeat" on a first page, welcome tour "Back" on step 1.

## Silent in the sweep but working

- Affirmations "Previous line" on the first line starts that line again.
- Harmonium "Full screen, sideways" uses the browser's full screen, which a headless browser cannot show.
- Harmonium keys and "Pump mode" on a phone sit under the "Turn your phone sideways" cover until "Play upright anyway".

## Words for the native check

No new Punjabi or Hindi words. The web reminder message now shown on Daily Hukamnama exists in English only:
"Reminders need the Sangat Saathi app on your phone. A web page cannot send reminders while it is closed."

## Not checked

- Admin: only the sign-in and first preview screen were swept; two "More" buttons there could not be reached. The other
  dashboard pages were not swept.
- Long lists: only the first 4 of identical rows and at most 70 controls per screen.
- Screens that need saved data or a signed-in account were seen empty. No real phone, no sound by ear.
