# Needs a person: BaniDB checks

From the BaniDB check (docs/BANIDB-VERIFY.md). The scripts prove the app shows exactly what BaniDB sends. The
points below are about whether that is right for readers, which no script can decide. Nothing here was guessed.

1. **Bani versions (for a Gurbani teacher or granthi).** The Granths screen offers BaniDB's versions of a bani under
   the names in `src/sources/strings.ts`: "SGPC", "Medium", "Taksal" and "Buddha Dal (longest)". These come from
   BaniDB's flags `existsSGPC`, `existsMedium`, `existsTaksal` and `existsBuddhaDal`. Please confirm that these names
   are how the sangat knows these versions. For Rehras Sahib (bani 21) and Chaupai Sahib (bani 9), please also
   confirm that the line counts BaniDB gives are what you would expect for each version (2026-12-23: Rehras s 309,
   Chaupai s 104; `npm run verify:banidb` prints every count).
2. **Hindi transliteration (for a native Hindi reader).** Where BaniDB gives a Devanagari transliteration of a
   Gurbani line, the Reader shows it as it is. Please read a few lines of Japji Sahib and of today's Hukamnama with
   Hindi turned on, and note any line that reads wrongly. Any fault goes to BaniDB; do not correct it in the app.
3. **On a phone.** Please open Granths, then Rehras Sahib, on a real phone. Switch between the versions it offers
   and check that the "Buddha Dal (longest)" version is longer than SGPC. The node checks prove the line counts;
   this check is for the switch on the screen.
