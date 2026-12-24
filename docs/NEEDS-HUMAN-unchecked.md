# Needs a real phone, a look at the screen, or a person (worker "unchecked")

The code and tests for these six features are in `docs/UNCHECKED-AUDIT.md`. Tests cannot settle the points below.

## Real phone (Android and iPhone)

1. **Onboarding reminder switch.** On a fresh install, turn the switch on in the welcome tour, allow notifications, then
   check that the Amrit Vela and Nitnem reminders really arrive at their times with the app closed. Turn it off and
   check that nothing arrives the next day. Also check a phone where notifications were blocked in system Settings
   first: the step should say at once that they are turned off, with no Continue button. This needs Android 13 or
   later, and iOS.
2. **Android: blocked or only refused.** The step trusts `canAskAgain` from `expo-notifications`. Check that Android
   does not report "will not ask again" before it has ever asked. If it did, the tour would wrongly say notifications
   are off.
3. **Gurdwara finder with location.** Allow location and check that the nearest Gurdwara you know is at the top, with a
   sensible distance. Then refuse location: the city box should open with "No problem. Type a city...". Then turn
   location services off: it should open with "Location services are switched off...". On iPhone, a second tap after a
   refusal should go straight to the city box with the "Location is turned off" note.
4. **Paath audio.** On a bani with a Library recording (Japji Sahib, Rehras Sahib), press play and check that it is that
   bani. Then play with flight mode on: a saved copy should play. Without a saved copy you should see "Couldn't play.
   Tap to try again.", and the tap should try again.
5. **Official player frame in dark mode.** Open an official player (a YouTube or SoundCloud row) with dark mode on. While
   it loads, the frame should be the dark card colour, not a white box.

## A look at the screen (dark mode)

6. Go through the main screens with dark mode on: Home, Hukamnama, Nitnem and a bani reader, Simran, Sakhis, Search,
   Learn, Paath audio, Gurdwaras, Settings, the player sheet and the welcome tour. Look for any light box, white strip
   or text that is hard to read. The code scan cannot see text whose background comes from a parent view several
   levels up, pictures, or the inside of third-party players.
7. Search with feat_search_scopes on: tap a scope chip, then a "Gurbani from" chip, and check that the list changes
   both times and that tapping a chosen chip again clears it.

## A native Punjabi reader or a Gurmukhi teacher

8. **Recordings to make first.** These 74 letters, Barakhadi boxes and words have no sound on a phone with only a Hindi
   voice, because they are tonal sounds: ਘ ਝ ਢ ਧ ਭ, each with its nine vowel signs, and 24 words. Then the 27 Gurbani items (the 15 Gurbani words,
   each word of the Mool Mantar and the whole of it), by a respected reader: no computer voice may read them. The full list by key
   is in `docs/UNCHECKED-AUDIT.md` (section 5). On the live server, the dashboard's missing.csv export says which items
   still have no approved recording.
9. **Item names.** In `backend/gurmukhi-sound-items.json`, ਢ (`l19`) and ਧ (`l24`) are both named "dhadda". A teacher
   should say what each one is to be called, so the two can be told apart on screen and in the recording list. Nothing
   was changed here.
10. The Hindi computer voice stands in for Punjabi on the other sounds ("close, but not exact"). A teacher should listen
    on a phone and say whether any of them is misleading enough to be held back until it has a recording.
