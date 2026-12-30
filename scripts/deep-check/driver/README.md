# Pressing every dashboard button

    node /root/w/tools/9/run.mjs <repo folder> --out=/tmp/buttons

One command, no browser, nothing leaves this computer. It makes a new private data folder with plain test data, starts the
REAL server of that repo folder on it, opens the REAL page (`/admin`) in jsdom (a page in Node, packages in
`/root/w/tools/node_modules`), and presses the buttons as the owner and again as a helper. Every group of pages has its own
server and its own copy of the data; four groups run side by side. About five minutes on a free computer, up to thirty when
it is busy.

It ends with 1 when a button does not work or a group stopped early, else with 0.

## What it writes (in --out)

- `buttons.csv`: every button, box and link, as owner, as helper, the result and what happened
- `buttons.json`, `summary.json`: the same, and the counts (how many were pressed)
- `<group>-<owner|helper>.json`: what one group saw
- `asked-of-the-stand-in.json`: every address the server or the page wanted from another site; a local stand-in answered

## Options

    --only=news,people    some groups (the file names in specs/); `sweep` needs the others beside it
    --as=owner            one person only (owner, helper)
    --jobs=4              how many groups side by side
    --seed=/tmp/keep      keep the test data there and use it again
    --before=/tmp/old     results of an earlier run on older code: a button that failed there and works now is "Fixed now"
    --port=7300           first port
    SHOW=1                print each fault as it is found

## After the join

    SHOW=1 node /root/w/tools/9/run.mjs /root/w/<joined copy> --out=/tmp/after-join

A button that is new since the checks were written (Undo and History for points, the radio check, the Library counts) needs
nothing: group `sweep` presses, once, every control that was seen and that no check has pressed, answers its question No
and then Yes, and reports it when the page breaks, stays busy, the server breaks, or nothing happens. It does not know what
the button should do, so give it a check of its own in `specs/` when that matters.

A check that fails after the join is one of three things: a real fault, words that were changed on purpose (then change the
words in `specs/`), or test data that no longer fits (`seed.mjs`).

## Files

- `server.mjs`, `block.cjs`: start the server with every way out closed
- `standin.mjs`: the stand-in for BaniDB, SGPC, the papers, the AI model, the push service and the map (from the repo's own samples)
- `seed.mjs`: the test data ("Test story 1"); Gurbani rows come only from the repo's own files
- `dash.mjs`: the page; `check.mjs`: one check, `sweep`, and the name each button is counted under; `lists.mjs`: the checks every list shares
- `fixes.json`: a fault, and in plain words what fixed it. `known.json`: what cannot be proved here, or is not a fault, and why

One check: `c.check({ open, el, as, fill, value, key, ask, inBox, writes, proof, ... })`. With `writes` it is pressed with
the server gone, with the sign-in ended, twice, answered No and Yes, and looked at again after a reload.

## What it cannot show

jsdom has no layout, sound or pictures. Whether a button is covered, cut off or too small, whether a sound is heard, and
the browser's own file and colour windows need eyes. Other sites are never asked.
