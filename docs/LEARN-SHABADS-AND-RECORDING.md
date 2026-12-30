# Shabads in Learn Harmonium, and Record the letters

Two Learn features, both on by default.

## Shabads in Learn Harmonium (`feat_harmonium_shabads`)

Harmonium notes for about five well-known shabads, worked out by the server (`backend/shabadnotes.js`) from real Library
recordings. Nothing is typed in or made up: every note is the ragi's measured pitch.

Where the notes come from:

1. The PC makes a tune guide for each kirtan recording (`scripts/sing/sing-prep.ps1`: Demucs separates the voice, pYIN
   measures it). Deployed guides are in `DATA_DIR/singpitch/<id>.json`.
2. The recording's line timings are in `DATA_DIR/wordsync/<id>.json` (kind `kirtan`, grade A or B).
3. The server takes out the recording's tuning, finds the Sa the lines rest on, turns each 0.1 s of singing into the
   nearest note, folds slides and quick ornaments (under 0.2 s) into the notes around them, moves rare short notes to the
   nearest note the ragi really uses, and keeps the most typical singing of each line (the one closest to the other times
   it is sung). Lengths become beats, in halves, at the recording's own pace.
4. Which shabads: those sung by the most ragis in the Library, each from its clearest recording.

The lessons are worked out by themselves whenever tune guides or timings change (checked at most once a minute), and
kept in `DATA_DIR/harmonium-shabads.json`.

In the app: Learn Harmonium home, Shabads. Each shabad shows its lines in Gurmukhi with the notes, the ragi's Sa (with a
button to set the harmonium to it), Hear the ragi (that line of the recording) and Practise this line / the whole
shabad (the usual play screen: listen, waiting and slow modes). The karaoke card's Play harmonium along links to the
shabad when the recording has notes.

Until a teacher checks it, every shabad says "worked out from a recording, to be checked by a teacher". In the
dashboard, Harmonium shabads: play each line, correct its notes (same notation as the app), the Sa and the pace, then
mark it checked with the teacher's name, or withdraw it (the next shabad takes its place). A corrected, checked or
withdrawn shabad is never replaced by the automatic work.

Limits: the notes follow one ragi's singing, with its ornaments simplified, and the Sa is a computer's guess until a
teacher confirms it. Taal is not marked.

## Record the letters (`feat_gurmukhi_record`, needs `feat_gurmukhi_sound`)

In the dashboard, Gurmukhi sounds, Recorders: make a recorder code for a person (or for yourself). "May publish" puts
their recordings straight into the course; otherwise each waits for Approve on the same page. The code is shown once;
only a hash is kept. Codes can be taken back at any time; recordings stay.

In the app or on the website: Learn Gurmukhi, Settings, Record the letters. Enter the code once (kept on that device until
Sign out). Agree once that the voice is used in Sangat Saathi. Then for each letter, vowel sign, Painti Akhri box and word:
Record (stops by itself after 5 seconds), Hear my recording, Redo, and Use this recording (or Send for approval). Next
not recorded moves on. A recorder can take out their own recordings.

The phone records AAC (.m4a). A browser records WAV (16-bit, 22,050 Hz, silence around the voice trimmed), so every clip
plays on every phone and browser.

## Sound in Learn Gurmukhi

Order of voices: an approved recording; the device's Punjabi voice; the device's Hindi voice reading the same sounds
written in Devanagari (labelled "Hindi computer voice, close to the Punjabi sound"; never for the tonal letters ਘ ਝ ਢ ਧ
ਭ or ਹ under a letter, which Hindi says differently); otherwise "Sound not added yet". The pronunciation tutor's
record-and-compare now works in a browser too; those recordings stay on the device and are never sent.
