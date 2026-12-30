# Family tree (`feat_familytree`)

Anybody can build their own family tree on their phone. Start with one person (for example a grandfather), then add sons and daughters under anyone, for as many generations as you like, and parents, husband or wife, brothers and sisters. Each person has a contact history: phone, village or city, and a timeline of dated notes ("Spoke on Diwali", "Visited in 2024").

Off by default: `feat_familytree` is not in `MVP_ON` (`backend/server.js`) and is `'off'` in `DEFAULT_CONFIG` (`src/content.tsx`). The app hides the More card and the Home tile while it is off, and the screens show "not switched on yet" if opened from an old link.

## Switching it on
1. Have a Punjabi speaker check the relation names (checklist below).
2. Open the dashboard (`http://localhost:4000/admin` or your server's `/admin`), sign in, go to **App settings**, set **Feature: Family tree (kept on the phone only)** to **on** and press **Save settings**.
3. Phones pick it up on the next content refresh (on launch or within 5 minutes). It appears as **Family tree** on More and in Home > Explore.

Without a backend (`EXPO_PUBLIC_API_URL` unset) the app uses `DEFAULT_CONFIG`, so it stays off. To try it locally, change `feat_familytree: 'off'` to `'on'` in `src/content.tsx` (do not commit that), or run the backend and switch it on in `/admin`.

## Privacy
- All trees are stored on the phone only, in AsyncStorage under `sangat-saathi:familytree:v1` (browser storage on the web). No server, no account, no analytics, no uploads. The first screen says so.
- **Damaged or unreadable trees are never written over** (`src/familytree/saved.ts`, 24 Dec 2026). Beside the trees the phone keeps `:good` (the last copy saved whole; on the web without photos) and, when something was wrong, `:damaged:<time>` (exactly what was found) with a list in `:kept`. The damaged copy is set aside and read back before anything is written; if there is no room for it, or the storage cannot be read, nothing is written and the first page says so. The first page then offers to put the good copy back; trees made meanwhile stay, and a tree changed since is kept beside the good one as "Name (2)". The copies stay until the person deletes them under "Copies kept on this phone". Deleting a tree also removes it from the good copy.
- Photos are picked from the gallery (no camera permission; the camera and microphone permissions are blocked in `app.json`) and copied into the app's own folder `familytree-photos/`. On the web a small photo is kept as a data URI (about 300 KB at most).
- Backup files (`.json`) and the PDF are made on the phone. They only leave it when the person chooses where to send them in the phone's share sheet (on the web: a download and the browser print dialog).
- Backup files do not contain photos. Phone numbers are left off the printed page unless "Show phone numbers on the printed page" is switched on.
- Deleting a tree or removing a person deletes their photo files.

## How it works
- `src/familytree/logic.ts`: pure functions (tested in Node). People have `parents` (at most two) and `spouses` (kept on both sides); children and brothers/sisters are worked out from parents.
  - **No loops**: nobody can become their own ancestor (`canAddParent`); a parent or child cannot also be a husband or wife; a second father or second mother is refused.
  - Several husbands or wives are allowed, each with their own children; a child can have one known parent. Adding the second parent links the two parents as spouses.
  - **Names**: one name is enough, in English or in Gurmukhi (`nameMissing`). The add and edit screens show an **Add name in Gurmukhi** button, and the field opens only when it is tapped (or when a Gurmukhi name is already saved). Someone with only a Gurmukhi name shows it everywhere.
  - **Undo**: Unlink and Delete note work at one tap and then offer Undo until the page is left (`relinkParent`, `relinkSpouse`).
  - Adding a brother or sister when nobody's parents are known adds a parent with no name, so they stay brother and sister. The first father or mother added later takes that one's place, for all of them. Half brothers and sisters are said only when both have two known parents and share one.
  - Imported or saved data is cleaned: unknown links dropped, at most two parents, spouses on both sides, any loop broken, at most 5,000 people, 500 notes each.
- **Tree view** (`app/familytree/tree.tsx`): generations as rows, children grouped under their parents ("Children of A & B"), husband or wife beside them (heart mark). Rows are a virtualised list, so only rows on screen are drawn, and inside a wide generation only the cards within about a screen of what shows are drawn (the rest are same-width spacers, `visibleSlice`). With all 500 people of the test tree open, about 60 cards are drawn instead of 300. Any branch can be folded or opened; a tree with more than 80 people opens with its deepest branches folded so at most 80 show (`autoCollapse`). Pinch with two fingers to zoom on touch screens, or use Bigger and Smaller. "Draw the tree from here" starts the tree from another person.
- **Relation names** (`relationsFrom`): the shortest family path from the selected person, turned into a Punjabi name in Gurmukhi and Roman letters plus an English path ("Father's brother"). Elder or younger is decided from birth years; when it is unknown, or the gender is unknown, both names are shown ("Taya ji / Chacha ji"). Far relations get only the English path. "Show relation names as this person sees them" changes the point of view.
- **Strings**: every English string the screens show is in `src/familytree/strings.ts`. The app has no shared string or translation system yet, so this feature keeps its own table in one file.
- **Accessibility**: Large text and High contrast switches on the first screen (they apply to all family tree screens), buttons at least 56 points high, plain wording, screen-reader labels on every card ("Name, relation, years").

## For the Punjabi speaker: please check
Every relation name is in `TERMS` in `src/familytree/logic.ts` (marked NEEDS REVIEW). Please check the Gurmukhi spelling, the Roman spelling and that each one is the word families use:

| Path | Gurmukhi | Roman | Meaning |
|---|---|---|---|
| F, M | ਪਿਤਾ ਜੀ, ਮਾਤਾ ਜੀ | Pita ji, Mata ji | father, mother |
| S, D | ਪੁੱਤਰ, ਧੀ | Puttar, Dhee | son, daughter |
| H, W | ਪਤੀ, ਪਤਨੀ | Pati, Patni | husband, wife |
| B, Z | ਭਰਾ, ਭੈਣ | Bhra, Bhain | brother, sister |
| F.F, F.M, M.F, M.M | ਦਾਦਾ ਜੀ, ਦਾਦੀ ਜੀ, ਨਾਨਾ ਜੀ, ਨਾਨੀ ਜੀ | Dada ji, Dadi ji, Nana ji, Nani ji | grandparents |
| F.F.F, F.F.M, M.F.F, M.F.M | ਪੜਦਾਦਾ ਜੀ, ਪੜਦਾਦੀ ਜੀ, ਪੜਨਾਨਾ ਜੀ, ਪੜਨਾਨੀ ਜੀ | Pardada ji, ... | great-grandparents |
| S.S, S.D, D.S, D.D | ਪੋਤਾ, ਪੋਤੀ, ਦੋਹਤਾ, ਦੋਹਤੀ | Pota, Poti, Dohta, Dohti | grandchildren |
| S.S.S, S.S.D | ਪੜਪੋਤਾ, ਪੜਪੋਤੀ | Parpota, Parpoti | great-grandchildren |
| F.B> / F.B< and wives | ਤਾਇਆ ਜੀ / ਚਾਚਾ ਜੀ, ਤਾਈ ਜੀ / ਚਾਚੀ ਜੀ | Taya ji / Chacha ji, Tai ji / Chachi ji | father's elder / younger brother |
| F.Z, F.Z.H | ਭੂਆ ਜੀ, ਫੁੱਫੜ ਜੀ | Bhua ji, Phuphar ji | father's sister, her husband |
| M.B, M.B.W | ਮਾਮਾ ਜੀ, ਮਾਮੀ ਜੀ | Mama ji, Mami ji | mother's brother, his wife |
| M.Z, M.Z.H | ਮਾਸੀ ਜੀ, ਮਾਸੜ ਜੀ | Masi ji, Masar ji | mother's sister, her husband |
| cousins | ਚਚੇਰਾ/ਚਚੇਰੀ, ਫੁਫੇਰਾ/ਫੁਫੇਰੀ, ਮਮੇਰਾ/ਮਮੇਰੀ, ਮਸੇਰਾ/ਮਸੇਰੀ + ਭਰਾ/ਭੈਣ | Chachera bhra ... | children of chacha/taya, bhua, mama, masi |
| B.S, B.D, Z.S, Z.D | ਭਤੀਜਾ, ਭਤੀਜੀ, ਭਾਣਜਾ, ਭਾਣਜੀ | Bhateeja, Bhateeji, Bhanja, Bhanji | nephews and nieces |
| H.F/W.F, H.M/W.M | ਸਹੁਰਾ ਜੀ, ਸੱਸ ਜੀ | Sauhra ji, Sass ji | father-in-law, mother-in-law |
| S.W, D.H | ਨੂੰਹ, ਜਵਾਈ | Nooh, Jawai | son's wife, daughter's husband |
| W.B, W.Z | ਸਾਲਾ, ਸਾਲੀ | Saala, Saali | wife's brother, sister |
| H.B>, H.B<, H.Z | ਜੇਠ, ਦਿਓਰ, ਨਣਾਨ | Jeth, Deor, Nanaan | husband's elder / younger brother, sister |
| B.W, Z.H | ਭਰਜਾਈ, ਜੀਜਾ ਜੀ | Bharjai, Jija ji | brother's wife, sister's husband |
| W.Z.H, W.B.W | ਸਾਂਢੂ, ਸਾਲੇਹਾਰ | Saandhu, Salehar | wife's sister's husband, wife's brother's wife |
| H.B>.W, H.B<.W, H.Z.H | ਜਠਾਣੀ, ਦਰਾਣੀ, ਨਣਦੋਈਆ | Jethani, Darani, Nandoiya | husband's brothers' wives, husband's sister's husband |
| S.W.F, S.W.M (and D.H.F, D.H.M) | ਕੁੜਮ, ਕੁੜਮਣੀ | Kurham, Kurhmani | child's parents-in-law |
| S.S.W | ਪੋਤ ਨੂੰਹ | Pot nooh | grandson's wife |
| F.W, M.H, H.S/W.S, H.D/W.D | ਮਤਰੇਈ ਮਾਂ, ਮਤਰੇਆ ਪਿਤਾ, ਮਤਰੇਆ ਪੁੱਤਰ, ਮਤਰੇਈ ਧੀ | Matrei maa, ... | step family |

Questions for the reviewer:
- Is "ਜੀ" right on the elder relations and wrong on the younger ones as used here?
- Should the father's elder brother's children be ਤਯੇਰਾ/ਤਯੇਰੀ rather than ਚਚੇਰਾ/ਚਚੇਰੀ?
- Great-grandparents through a grandmother (F.M.F, M.M.F and so on) and great-grandchildren through a daughter have no name yet; add them if there is a common word.
- After the check, set the changes in `TERMS`, run `npm run test:familytree`, and remove "NEEDS REVIEW" and the in-app note `S.reviewNote` in `src/familytree/strings.ts`.

## Tests
`src/familytree/logic.test.mjs` (`npm run test:familytree`; also run by `cd backend && npm test`): adding generations, one known parent, several spouses, derived and half siblings, linking someone already in the tree, loop prevention, two-parent and same-parent limits, removing people, notes and dates, the relation names (grandparents, uncles and aunts by age, cousins, nephews, grandchildren, in-laws, unknown gender), the generations layout and folding, people not linked, drawing only the cards near the screen, a 500-person tree (layout, folding to 80 or fewer, relation names, all timed), search, export and import (round trip, bad files, loops, limits), saved data and the printable page (escaping, phones). `backend/test.js` checks the switch is off by default and not an MVP switch.

## Not verified
- Not run on a real Android phone or iPhone: pinch to zoom, the gallery picker, saving photos to the app folder, the share sheet for backup files, PDF printing (`expo-print`) and opening a backup file from Files or Drive. The type check covers the code; the web preview was tried (create a tree, add a son, a 500-person tree opening folded, open all branches, scroll far sideways, search).
- The web print uses a new browser window; a pop-up blocker may stop it.
- The relation names need the Punjabi speaker's check above.
