# Which Gurbani lines may stand alone on a card

The Pangti of the day (`app/daily-quote.tsx`: card and wallpaper), the status cards (`app/status-cards.tsx`) and the
daily Pangti reminder (which carries no line; it opens the Pangti screen) all choose their line through
`src/dailyquote/alone.ts`. It holds lines back. It never changes a word of Gurbani or of a meaning.

## The granthi's list (dashboard: Daily and news > Pangti lines)

One row per line, pasted as BaniDB writes it:

- **no**: the line is never offered alone.
- **yes**: the line may be offered alone. It counts only with the name of the granthi who approved it. On a day (or in a
  bani) that has approved lines, only those are offered.

The names and notes stay in the dashboard; the app is sent only the line and the answer.

**The list starts empty. No line has been approved by a granthi yet**, and nothing in the app says one has.

## Lines a person chooses, and the closing lines (status cards, 31 Dec 2026)

This page is about a line the app itself picks to stand alone. The closing lines of the Hukamnama stand on their card as a
verse, so they are not held back. When a person chooses lines, only the granthi's **no** counts, and only for a line chosen
alone: the page then asks for a line beside it. docs/STATUS-CARDS.md has the rest.

## Until the list is filled: the block

A line is held back when its own words, or the English, Punjabi or Hindi meaning BaniDB gives with it:

1. name a caste, a birth or a trade (`birth`);
2. name another community (`community`);
3. use harsh words: hell, a cursed or shamed person, an animal used as an insult (`harsh`);
4. stop in the middle of a sentence (`unfinished`).

If every line of the day's Hukamnama is held back, no card is made; the screen says so. Every card has **Read the full
shabad** (or **the full bani**) under it, and so does that message.

## For a granthi

- Read the word lists in `src/dailyquote/alone.ts` (`LISTS`): what is missing, and what should not be there.
- The block works on words. It cannot tell when a line needs its shabad for another reason (a question answered in the
  next line, words spoken by the person being taught). Only the list can.
- Approve lines (yes, with your name) or hold them back (no).
