# Handoff: Baby names (`feature/baby-names`)

`feat_names` is still **off**. Turn it on in the admin once the items below are wired and the meanings are reviewed.

## What changed
- `app/names.tsx`: navy header with search (name, meaning or Gurmukhi), "All names" / "My shortlist" pills, gender pills (All, Boys, Girls, Unisex), a sticky A to Z strip that jumps to each letter (letters with no names are dimmed and disabled), and pull to refresh when a backend is set.
  - Boys and Girls **include unisex names**, because most Sikh names are given to both. Unisex shows only `U` names.
- `src/names/`: `logic.ts` (pure, tested), `hooks.ts` (`useNames`), `NameRow.tsx` (row with a heart toggle), `NameDetail.tsx` (sheet with meaning, Gurmukhi, pronunciation, add to or remove from shortlist, share).
- Shortlist uses the existing favourites store with keys `name:<id>`, in the order they were added. Keys for names the admin deleted are ignored. Share sends plain text through the system share sheet.
- Schema `names` has two new optional text fields, `gurmukhi` and `pronunciation`. The admin form is generated from the schema, so it shows them with no `admin.html` change. The gender label now says "M boy, F girl, U unisex".
- Seed: 70 names (ids n1 to n70). Each has a meaning, gender, Gurmukhi spelling and pronunciation. Existing ids n1 to n20 are kept.
- Tests: `backend/test.js` covers the new fields, clearing them, gender validation and the seed size. `src/names/logic.test.mjs` covers cleaning, sorting, filters, sections, shortlist and share text.

## Needs wiring in files this branch may not edit
1. **`app/favorites.tsx`**: `name:<id>` keys currently fall through to the `ang` branch, so they show as "Ang n5" and open `/sggs`. Suggested change:
   ```tsx
   import { useNames } from '@/names/hooks';
   import { idFromFavKey } from '@/names/logic';
   // in the component:
   const names = useNames();
   // in open():
   else if (kind === 'name') router.push('/names');
   // in label():
   kind === 'name' ? (names.find((n) => n.id === idFromFavKey(k))?.name ?? 'Baby name') : ...
   ```
   Hide a `name:` key whose name was deleted, or label it "Baby name (removed)".
2. **`package.json`**: add a test script next to `test:simran`:
   `"test:names": "node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/names/logic.test.mjs"`
3. **`docs/CHANGELOG.md`**: add a short entry from this note when it's merged.
4. **`app/_layout.tsx`**: the `names` screen still sets `title: 'Baby names'`. The screen overrides it with a blank navy header (same as Sakhis), so no change is needed unless you want the title back.

## Content to review
A Punjabi speaker should check these before `feat_names` is turned on. Pronunciations are rough English guides (capitals are the stressed part, "u" as in "but").
- **Chardi Kala** (n20): a Sikh ideal more than a given name. Consider removing it.
- **Satnam** (n52): a name of God that is also widely used as a given name. Keep it only if that feels right for the sangat.
- **Inderpal** (n15): "Indra" is the Hindu lord of the heavens. The meaning given is "Protector; guardian of the heavens".
- **Karamjit** (n30): *karam* can mean grace (Gurbani) or deeds. The meaning given is "Victorious through grace and good deeds".
- **Sukhmani** (n42): "Jewel of peace". Some read *mani* as "mind".
- **Ekam** (n34): "Oneness; the One". It is also the first day of the lunar fortnight.
- **Compound names**: these follow the standard readings, but check Jasmeet ("Friend of God's praise"), Ishmeet, Sukhjeet ("Victory of peace") and Gurnaaz ("Pride of the Guru").
- **Gurmukhi spellings to check**: ਭਾਵਲੀਨ (Bhavleen, also written ਭਵਲੀਨ), ਜਸਕੀਰਤ / ਗੁਰਕੀਰਤ (ਕੀਰਤ praise, not ਕਿਰਤ labour), ਸਤਿਨਾਮ, ਫ਼ਤਿਹ, ਮਿਹਰ, ਮਹਿਕ, ਮਹਿਤਾਬ, ਜ਼ੋਰਾਵਰ, ਗੁਰਬਖ਼ਸ਼, ਗੁਰਨਾਜ਼, ਇਕਜੋਤ.
- **Genders**: most of these names are used for both boys and girls with Singh or Kaur. Several are marked M or F (for example Ranjit, Arshdeep, Mehar, Simran, Noor). Change them in the admin if you'd rather list them as unisex.
