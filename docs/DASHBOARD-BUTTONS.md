# Dashboard: every button pressed, and Punjabi on every page

## Buttons

`npm run test:admin-press` opens the dashboard in a real browser on a server with a throwaway data folder and presses one
of each kind of button, switch, tab and list on every page, and again inside each window that opens. For each it notes
what happened (a request, a window, a message, a change on the page). It fails when the page throws or the server answers
5xx, and it names anything that did nothing at all.

- 25 Dec 2026: 915 kinds pressed with the dashboard in English and the same 915 in Punjabi, then the pages that are empty
  on a new server (Library, Kirtan Pothi, Kirat, Feedback, the two private lists) with test rows in them. No error. The
  only four that did nothing are lists with a single choice (Speeches and Paath: the section box).
- One of each kind is pressed, not every row: "Edit" of the first Sakhi stands for all of them.
- Not pressed: Sign out, Sign out everywhere, Export and Import (they end the session or open a file window), and what
  needs the internet, such as reading the news feeds or playing a real recording.
- What happens under trouble (a double press, a lost server, an ended sign-in, two people at once) is
  `backend/dashbuttons.test.js`, part of `npm test`.

## Punjabi

The language button at the foot of the menu puts the dashboard's own words in Punjabi on every page: the menu, headings,
buttons, field labels, column heads, choices and the common messages (`backend/adminwordspage.js`). The Review queue page
is wholly in Punjabi (`backend/adminwords.js`). Longer explanations and the switch descriptions stay in English.

What the owner typed is never changed: table rows, boxes and the app preview are left alone, and a choice keeps its value.
Every Punjabi line is a DRAFT that no Punjabi reader has checked; the message after choosing Punjabi says so.
To add a line, put the English and its Punjabi in `PA` in `backend/adminwordspage.js`.
