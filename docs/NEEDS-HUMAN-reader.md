# Needs a person: reader audit

Things from the reader audit (docs/READER-AUDIT.md) that code and the live BaniDB API cannot settle. Nothing here was
guessed or changed in the app.

## Needs a real phone

1. **Larivaar on a long line at the largest text size (48).** In Larivaar a line has no spaces at all (BaniDB's own
   larivaar text is the same, checked on 887 lines). The longest joined line in the 22 Angs checked is 66 characters
   (Ang 1353). On the web the line wraps (React Native Web sets `word-wrap: break-word` on Text). On Android and iOS
   the system has to break inside the run of letters. Please open Ang 1353, turn on Larivaar, press A+ up to 48, and
   check on one Android phone and one iPhone that:
   - no line runs off the right edge;
   - no break falls inside a conjunct (for example a letter and its pairin below it are never split across lines);
   - no vowel sign or tippi/bindi is left at the start of a line on its own.
2. **Next Ang opens at the top on a phone.** The reader now scrolls itself to the top when an Ang with no saved place
   opens (before, it relied on the scroll view moving back up when the old text was taken away; the web build did not,
   and opened the next Ang part way down). On one Android phone and one iPhone: scroll Ang 4 to the middle, tap Next,
   and check Ang 5 starts at its first line.
3. **Auto-scroll place kept on Next.** Start Auto-scroll on an Ang, let it run to the middle, tap Next, then Previous:
   the first Ang should open where Auto-scroll had reached. Do this on one Android phone (the web journey covers the
   browser).
4. **Slow auto-scroll on a low-density Android screen (an older phone or an Android TV box).** Android rounds each
   scroll step to whole pixels, so Slow (0.6 per tick) moves 1 px per tick at density 1. That moves, but please check
   it looks smooth and not jumpy.

## Needs a Gurbani teacher

5. **Larivaar and the closing marks.** The app joins everything in Larivaar, including the space before ॥ and the
   verse numbers (॥੧॥), exactly as BaniDB's larivaar field does. Please confirm that is how a reader expects Larivaar
   to look, or say if the marks should keep a space before them.
