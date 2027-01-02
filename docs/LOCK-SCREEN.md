# Next and Previous on the lock screen and headsets

For kirtan, paath, katha and everything else that plays from a list in the app. The code is written and its logic is
tested on a computer. **It has not run on a phone yet**: it needs a new Android build and a new iPhone build, then the
list below.

## What the phone shows

| What plays | Buttons on the lock screen and in the notification |
|---|---|
| A recording in a list (kirtan, Nitnem folder, Sehaj Paath, an album) | Previous, Play / Pause, Next |
| The first in the list | Play / Pause, Next |
| The last in the list | Previous, Play / Pause (with Repeat all, Next too) |
| One recording on its own | Back 10 s, Play / Pause, Forward 10 s, as before |
| Live radio | Play / Pause |

- Next and Previous do exactly what the two buttons in the app's player do, with Shuffle, Repeat all and tracks that
  would not play counted in. Previous goes to the start of a track that has played more than 3 seconds, and to the one
  before it otherwise.
- The position bar stays for every recording. A phone has room for one pair of buttons beside Play / Pause, so in a
  list the 10 second buttons are only inside the app. Paath keeps its Back and Forward by seconds inside the app.
- Headsets, iPhone: two presses are Next, three presses are Previous (iOS does this itself).
- Headsets, Android: Next and Previous keys work, and two presses on a one-button headset are Next. **Three presses on a
  one-button wired headset are not Previous on Android**: Android's media library reads the third press as Play / Pause.
  Most Bluetooth headsets send a real Previous key for three presses, and that works.
- The website is as it was: the browser's own Next and Previous (`src/listen/mediaSession.ts`).

## How it works

`src/listen/PlayerProvider.tsx` tells `src/listen/trackButtons.ts` when a track starts and when the list changes. That
file decides which buttons exist and passes them to a small native helper, `modules/sangat-track-buttons`. A press comes
back as an event and runs the app's own Next or Previous. A second copy of the same press within 0.3 s is ignored, also
when the track has just moved on by itself. No timer is used, because Android stops the app's timers with the screen off.

- **Android.** The sound, the media session and the notification are expo-audio's, and stay the only ones. The helper
  takes expo-audio's session through its public classes, gives it the same player with "next" and "previous" added, and
  allows the two commands that expo-audio's session refuses. No package is patched.
  On Android 12 and older the lock screen draws the notification's own buttons, and expo-audio cannot put Next there. So
  on those phones the helper shows expo-audio's notification again, with the same id, with the right buttons. They may
  be missing for a moment after a press.
  Play from the lock screen, the notification or a headset is also told to the app, which calls play itself: expo-audio
  asks the phone for the sound (audio focus) only then. Without it a call, or another music app, did not stop the
  recording (seen on emulators, 27 December 2026). expo-audio also gives the sound back whenever its player loads (after a
  jump, on a slow line) and does not ask again, so the app calls play once more when the sound goes on (`soundHold`). A Pause
  that falls just before that extra play is not lost: the phone's report of it stops the recording again.
  After Next on a busy phone, late reports of the track before (also of the app's own pause of it) are not taken for the new one (`change`);
  on Android 16 the new track once stayed paused (2 January 2027).
  expo-audio also gives every other player of the app (a lesson's voice, a bell) an empty media session. While a track was just
  starting, the phone could send a headset's Pause to one of those, and the recording went on (seen on Android 14, 29 December
  2026). The helper closes the empty ones while a recording has the lock screen (`IdleSessions.kt`).
  Pause and then Play of a headset within a moment: on a busy phone the recording could stay paused, because the app took its late word of
  the Pause for a new one (emulators, 31 December 2026 to 3 January 2027; the calls that "stopped" it after that found it quiet already).
  From 1.0.20 on the helper tells of the press before the player tells that it plays, and `soundHold` decides by that order
  (`src/listen/trackButtons.ts`; its test goes through 1,364 orders in which the app can hear of up to five presses).
  Positive affirmations run beside kirtan. The phone gives a headset's key to one session of the app: while the app sounds, to the one
  that said "playing" last. The words alone said so too, so a Pause meant for the kirtan could go to them and be lost (from 1.0.20 on
  mended, `BgVoiceService.kt`, `tellPhone`). Who gets the key now:

  | What is on | Pause and Play of a headset |
  |---|---|
  | Kirtan, and only the words of the affirmations (or a voice behind it: Very soft, Whisper, Completely silent) | the kirtan |
  | Kirtan, and the affirmations' voice | the kirtan; the voice has stopped for it and stays stopped |
  | Only the words, nothing heard | the recording that played last, if there is one |
  | Only the voice | the voice, like Pause and Resume in its notification |
  | The voice, and a recording that rests in the small player | the recording: the phone's own voice speaks outside the app, so for the phone the app is quiet |

  A call stops the kirtan in every one of these cases. The sound mode of expo-audio is one for all its players, and in the mixing mode that the
  affirmations use, a recording does not ask the phone for the sound, and so hears of no call. On Android that mode is therefore on only for
  the moment in which a sound of the affirmations starts (`BackgroundVoice.tsx`, `mixed`).

  The lock screen's own buttons belong to the recording in every case; the affirmations have only their notification. On the website the
  same rule holds (`BackgroundVoice.tsx`).
- **iPhone.** iOS has one command centre for the app. expo-audio never uses its Next and Previous, so the helper does,
  and turns them on and off. The helper also clears expo-audio's old handlers before each track: expo-audio adds new
  ones every time without removing the old, so (read in its code) a headset's Play / Pause would have acted twice from
  the second track on.
- **If the helper is missing or cannot work** (Expo Go, an older build): Back 10 s and Forward 10 s, as before.
- No new package, permission, service or question to the person. `app.json` is unchanged: the background sound mode and
  the playback service were already there.

## What was checked, and what was not

Checked on a computer: which button exists when, the order of the calls, one press one jump (`npm run test:lock-screen`);
Expo finds the helper for both phones, and the Android and iPhone projects are made without an error
(`npx expo prebuild` in a copy). The Kotlin passes a Kotlin compiler's check against the real expo-audio 57.0.5 and the
real Media3 1.9.0 source, with stand-ins for Android's own classes.

Not checked: a full Android build (no Android SDK here). The Swift was only read against expo-audio's source (no Swift
here). Nothing was heard or pressed on a phone.

## What is still needed

1. An Android build: `eas build --platform android --profile preview`. Expo Go cannot show this.
2. An iPhone build (needs an Apple developer account).
3. The list below on both phones.

## The list to tick

Write the phone and its version here: ______________________

First open a kirtan list with at least three recordings and play the first one. Use the same list again for a paath
(Nitnem folder) at the end.

**Lock screen**
- [ ] Lock the phone. The title is the one that plays. There is Play / Pause and Next, and no Previous.
- [ ] Press Next. The second one plays and the title changes. Now there is Previous too.
- [ ] Let it play for 10 seconds and press Previous: it starts again. Press Previous again at once: the first one plays.
- [ ] Press Pause, then Play. Drag the position bar: the sound follows.

**Notification** (Android; on iPhone, Control Center)
- [ ] The same buttons, and they do the same. There is only one player shown, not two.
- [ ] On Android 12 or older: the buttons are Previous, Play / Pause, Next. Press Pause and Play a few times: they stay.

**Bluetooth headset**
- [ ] Next on the headset moves one track, not two. Previous too.
- [ ] Play / Pause works, also after five tracks.

**Wired headset with one button**
- [ ] One press: Pause, and again Play. Two presses: Next.
- [ ] iPhone: three presses: Previous. (On Android this is not expected to work.)

**Car (Bluetooth)**
- [ ] The car shows the title. Next and Previous on the wheel or the screen move one track.

**Screen off for 10 minutes**
- [ ] Lock the phone, let it play for 10 minutes, then press Next on the headset without waking the screen. The next one
      plays with sound.
- [ ] Let a track end by itself with the screen off: the next one starts, and the title is right.

**A phone call in between**
- [ ] A call comes in: the sound stops. After the call press Play on the lock screen, then Next: both work.

**The last track**
- [ ] On the last one there is no Next. Turn on Repeat all in the app: Next is there, and goes to the first.
- [ ] Turn on Shuffle: Next is there on every one, and Previous goes back to what was played.

**One recording on its own** (play one from Search)
- [ ] Back 10 s and Forward 10 s, and both work. Two presses on a headset do nothing.

**Radio**
- [ ] Only Play / Pause. Next on a headset does nothing.
- [ ] Go from the radio back to a kirtan list: Next is there again.

**With Positive affirmations** (if it is on)
- [ ] Start its background sound: the lock screen shows it, with no kirtan Next. Play kirtan again: Next is back.

## When expo-audio is updated

The helper is written against expo-audio 57.0.5 and Media3 1.9.0, and `npm run test:lock-screen` fails on any other.
Before changing the numbers in that test and in `modules/sangat-track-buttons/android/build.gradle`, look in the new
expo-audio at: `AudioControlsService.kt` (is there still one session per `setActiveForLockScreen`, and is the
notification's id still the player's hash code), `AudioMediaSessionCallback.kt` (which commands are allowed) and
`ios/MediaController.swift` (does it now use next and previous track, and does it still add handlers every time). If
expo-audio has its own Next and Previous by then, use those and delete the helper.
