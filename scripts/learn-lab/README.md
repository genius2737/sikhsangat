# Learn lab

Opens the real pages of Learn Gurmukhi / Punjabi and Learn Harmonium in Node, with no phone, no browser and no network, presses every button, goes through every lesson, and draws pages as pictures. For checks only: nothing here is part of the app, and its packages are kept in this folder, not in the app's package.json.

First time: `cd scripts/learn-lab && npm install` (the app's own `npm ci` must have run too).

| Command | What it does |
|---|---|
| `node press.mjs ../..` | Every page and button, every step and level from first page to result, in English (adult), Punjabi (senior) and Hindi (small child). About a minute and a half. Writes `out/<repo>/press.txt` and `.json` |
| `node press.mjs ../.. --only harm-steps --lang en` | One part: `learn-steps`, `harm-steps`, `rounds`, `keys`, `days`, `explore` |
| `node shot.mjs ../.. out/new --only learn-home,h7-learn --lang pa --dark --age seniors --width 390` | Pictures of the pages named in `scenes.mjs`: the first screen and the whole page |
| `node one.mjs ../.. "/harmonium/play?id=ex-h9-octave" en seniors` | One playing page, step by step |
| `node sheet.mjs out.png 4 a.png b.png` | Pictures side by side |

What it reports: `crash`, `error`, `stuck` (nothing leads on), `route` (no such page), `dead` (a press that changes nothing), `noname`, `small` (under 48), `outside`, `overflow`, and words still in English.

Known and fine: the two Gurbani steps keep their English notes until a Giani has read them; "tried already" and "hidden by a hint" bubbles repeat the same kind line, so they show as `dead`; games opened by hand before their words are taught say that there is nothing to practise yet.

What it cannot check: real sound, the microphone, touch, scrolling by finger, the look of a real phone's fonts.
