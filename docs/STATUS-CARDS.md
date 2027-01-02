# Status cards: a picture of Gurbani

`app/status-cards.tsx`, `src/statuscards/`, switch `feat_status_cards` (on since 31 Dec 2026). The picture is a PNG made on the
device from drawn text (SVG). It costs nothing, and no AI and no paid service has a part in it.

## Which lines it starts with

Read on 31 Dec 2026, in our own words:

- The Sikh Rehat Maryada, Article VII (e), on SGPC's site (https://old.sgpc.net/rehat_maryada/section_three_chap_five.html):
  a Hukam is read from the start of the shabad to its end, which is the line that has the name "Nanak". When it falls on a Vaar,
  the reading runs from the first salok that belongs to the pauri until that pauri is over.
- The pages on Vak at sikhiwiki.org and learnpunjabi.org agree on the end of the reading. Neither speaks of repeating lines.
- One personal blog (sikhvibes.blogspot.com, October 2008) says that the last two lines are read twice to show the end. It is a
  custom told by one writer, not a rule. No source was found that names four lines.

No source says which lines to put on a picture. The rule below is ours, made to follow the first source (`src/statuscards/closing.ts`):

1. The closing verse: every line after the number of the verse before it, when that is two to four lines.
2. If it is one line, the verse before it comes with it, when both together are at most four lines.
3. If the text ends in a Rahao without the name and the verse before has it, both, when they are at most four lines.
4. If it is longer, or has no number, the last two lines. A Vaar's pauri and most chhants come here.

Headings and the scribe's closing word are not lines. A line is always whole, unchanged and in its place. `closing.test.mjs` runs this on
every shabad, salok and pauri in the BaniDB texts saved in the repo. **For a granthi to confirm.**

## Choosing other lines

Up to four lines that stand next to each other, so that no sentence is put together from two places. For a long bani the list
has the lines near the one shown; any other line is reached from the bani itself.

## Make a picture

On the Hukamnama page (that day's closing lines), under More in every Gurbani reader, and in the note after a long press on a line. The line
goes to the page through the phone's store, never in the address, so a link cannot put other words on a card. Where the person has chosen
a meaning in the reader, the card opens with it (the first one, when more are on); "Meaning" on the card changes it.

## The picture

1080 x 1350, or 1080 x 1920 when the text would otherwise be small. The biggest letters that fit are used (letter widths:
`src/sharecard/widths.ts`), Gurmukhi line height 1.95. If the meaning does not fit whole it is left out and the page says so. If the lines
do not fit whole there is no picture, and the page says to choose fewer.
