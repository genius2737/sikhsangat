# Audio checks that need a real phone (audio audit, Dec 2026)

None of these can be checked in Node or a desktop browser. Each says what to do and what should happen. Write the
phone (model, Android or iOS version) and the result next to each.

## Background play and the lock screen

1. Play a Library kirtan, lock the phone, wait 5 minutes. Expected: it keeps playing; the lock screen shows the title,
   the ragi and Play/Pause with Back 10 s / Forward 10 s.
2. Play a radio station marked "Plays here", lock the phone. Expected: it keeps playing; the lock screen shows it as
   live (no seek bar).
3. Android 13 or later, first play after install: the app asks for notifications (media controls live in a
   notification). Say No, then play: does audio still play in the background? Say Yes: do the controls show?
4. Sleep timer 15 min with the screen locked. Expected: playback pauses at 15 min (give or take a few seconds), even
   though the app was in the background.

## Interruptions

5. While a recording plays, ring the phone from another phone. Expected: the audio pauses for the call. After the
   call: it stays paused (the app shows Paused, and Play goes on from the same place). Write down whether it resumes
   by itself on this phone; the app does not ask it to.
6. While a radio station plays, take a call, end it, press Play. Expected: the station reconnects and plays live.
7. Play kirtan, then start a video in another app. Expected: the kirtan pauses (the app plays alone: "doNotMix"),
   and the app shows Paused, not Playing.
8. Alarm or timer from the Clock app going off during playback: what happens, and does the app show the right state?

## Headphones and Bluetooth

9. Wired headphones out while playing. Expected: playback pauses (the phone's usual rule) and the app shows Paused.
10. Bluetooth headphones: Play/Pause and next-track buttons on the headphones. Expected: Play/Pause works; note what
    the next-track button does.
11. Sing along (Library kirtan with lines, Sing and record) and the Sing screen (More > Sing Kirtan) with Bluetooth
    headphones: does the music keep playing through the headphones once the microphone opens? On iPhone, does it move
    to the earpiece or get quieter? (Recording switches the phone's audio mode.) Is Voice earlier / later needed, and
    how much?
12. Sing screen: start singing, then press Pause on the headphones (or the lock screen) after the result, while
    hearing your take back. Expected (fixed in this audit): your voice stops with the music.

## Stream failures on a phone

13. The three SGPC live kirtan streams (`live.sgpc.net:8442/8443/8444`) on an Android phone: they send an incomplete
    certificate chain (docs/AUDIO-AUDIT.md, first part). Do they play, or show "Couldn't play"?
14. Airplane mode on while a recording plays. Expected: after its buffer runs out, "Buffering…", then a Try again
    offer (15 s) or "Couldn't play" with Retry; turning airplane mode off and pressing Retry plays again.
15. A radio station that fails: the app tries twice by itself ("Trying again…"), then shows the message. Press Play
    again: it should try twice by itself again (fixed in this audit).

## Leaks and the microphone

16. Sing screen: Start singing and leave the screen at once with Back (within a second). Expected: the phone's
    microphone indicator (green or orange dot) goes off within a second or two and stays off (fixed in this audit).
17. Play 30 recordings one after another with Next (Library album or Kirtan library), then check that memory and
    battery use stay normal (Android: Settings > Battery; iPhone: Settings > Battery).
