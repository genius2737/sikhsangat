# TV app (LG and Samsung)

A small app for the TV with one feature: Subliminal Affirmation, small and faint affirmations shown one at a time in changing places on the screen, silent unless you choose a quiet voice. It is made for LG TVs (webOS) first and Samsung TVs (Tizen) second.

LG and Samsung TVs do **not** run Android apps (.apk files). They run web apps packed in their own format: `.ipk` for LG and `.wgt` for Samsung. So the TV app is a small set of web files (`tv/app/`): no server needed to run it, no accounts, and it works offline. The same files are also served on the website at `/tv`, so a TV's web browser can open it today.

Android TV and Google TV (Sony, TCL, Hisense, Chromecast with Google TV, ...) get the same files inside a small Android app: see [TV-ANDROID.md](TV-ANDROID.md).

## The TV app is separate from the phone app

The TV app has its **own** lists, settings and timer. Nothing is shared with the phone app's Subliminal Affirmation: not lists, favourites, progress or settings. The only link between them is **Send to TV**, which sends a *copy* of one phone list to the TV (see below).

## What it does

- **Pick a list** and a **timer** (5, 10, 15, 30 or 60 minutes), then **Start**. **Pause** and **Stop** are always on screen.
- **Size, visibility, speed and sound** (a button on the main screen) sets how the words look and sound. Every setting is a button: nothing to type.
- **Lists**: your own lists made on the TV (**My affirmations**), the TV's own lists (edited in the dashboard), and any lists sent from a phone with Send to TV. Lines that look like Gurbani are never used.

### Subtle mode (the default)

The words use the same timing and look as the phone app's Subliminal Affirmation in its Silent mode:

- **Small**: the letters are 3.5% of the screen's height by default (38 px at 1080p, 25 px at 720p, 76 px at 4K). **Size** goes from 2.5% to 8% in steps.
- **Faint**: 25% visible by default, cream on the dark blue screen. **Visibility** goes from 10% to 90% in steps.
- **Soft**: each word fades in over 0.6 seconds, stays for 1.5 seconds, fades out over 0.6 seconds, then the screen rests with nothing on it.
- **One at a time, in changing places**: the screen is split into 9 places inside the TV's safe area (clear of the bar at the bottom). Every 9 words visit all 9 places in a shuffled order, never the same place twice in a row, and each word is moved a little inside its place.
- **Speed**: a new word every 10 seconds (Slow), 7 seconds (Normal, the default) or 4.5 seconds (Quick), the phone app's speeds.
- A preview on the settings screen shows the chosen size and visibility.

The app shows words and, if you choose, reads them aloud. It makes no claim about what they do.

### Sound: Silent, or an optional Quiet voice

- **Silent** (the default): no sound at all. Nothing is played or started.
- **Quiet voice**: the words are also read aloud by the TV's own voice (the browser's Web Speech), if the TV has one. **Voice volume** starts very low (5% of the TV's volume) and goes from 2% to 35% in steps. A voice line is never cut off: if the voice is still speaking when the next word shows, that word is not read.
- **Soft tone** (off unless turned on, only with Quiet voice): a soft low rumble made in the app (Web Audio, a low-passed brown noise, nothing above about 900 Hz), always far below the voice and never above 6%. There are no audio files.
- If the TV cannot read aloud or play the tone, the app says so plainly and the words keep showing.
- Older settings (the Flash, Whisper and Silent modes of earlier versions) all become Silent: sound is never turned on by itself.

**Where the sound plays**: through the TV's speakers, only while this page is open and on screen. It cannot be mixed into another app, a TV channel or a video. If the TV switches to another app, the session pauses. The settings screen says this too.

### Over other apps

**A web page cannot draw over another app**, a TV channel or a video: the words show only on the TV app's own screen, while it is open. This is true on LG and Samsung TVs, in a TV's web browser (LG webOS, a Jio set-top box) and on a PC. The settings screen says so.

On **Android TV only**, there is an **experimental Over other apps** mode: see [TV-ANDROID.md](TV-ANDROID.md#experimental-over-other-apps). It is off by default.

### My affirmations (your own lists on the TV)

**My affirmations** on the main screen lists the lists you made on this TV:

- **New list**: type its name, then **Add an affirmation** as many times as you like.
- In a list: choose an affirmation to **edit** it, **Up** and **Down** to reorder it, **Delete** (press OK twice) to remove it. **Rename**, **Move list up** (to reorder the lists) and **Delete this list** (press OK twice).
- **Copy the chosen list here**: makes your own copy of a TV list or a list sent from the phone, to change as you like. The original stays as it was.
- Kept **on this TV only** (in the app's storage), never sent anywhere. Limits: 20 lists, 100 affirmations a list, 140 letters each, 40 letters a name. Lines that look like Gurbani are refused, with a plain message.
- Your lists show first on the main screen, under "My affirmations". A list with no affirmations yet is not offered for playing.

**Typing with the remote**: an on-screen keyboard in **English, Hindi and Punjabi**, with the same layouts as the in-app keyboard on the phone and in the dashboard (`backend/keyboard.js`; the TV's copy `tv/app/data/keys.js` is made by `npm run tv:keys`). Arrows move between keys and OK types; **Shift** (one letter), **123** (numbers and signs), the language button (EN, हि, ਪੰ), **Space**, **Delete**, **Clear**, **Save** and **Cancel**. Back cancels. A USB or Bluetooth keyboard plugged into the TV types straight in too.

**Typing on the phone instead**: easier for long lists. Use **Send to TV** on the phone (below); the list appears on the TV under "Sent from your phone" after **Refresh lists**, and **Copy the chosen list here** turns it into one of your own lists if you want to change it on the TV.

### Safety

- Never more than **3 words a second**, whatever the speed (checked twice: by the timing and by a guard that refuses a 4th word within one second). The fastest speed is one word every 4.5 seconds.
- Soft fades (0.6 seconds), small and faint words on a dark blue screen with cream text: never hard flashes or bright strobing.
- A **first-run warning** about moving and flashing images, which needs OK. It can be shown again from Settings.
- **Stop is always one press away**: Back, the red button or the Stop button.
- Sound is off unless chosen; its levels are capped (voice at most 35%, soft tone at most 6% of the TV's volume), and the tone is low-passed (nothing above about 900 Hz).

### The remote

Only the remote is needed: arrows, OK, Back and the colour buttons. No mouse or touch (a pointer, mouse or tap also works). Typing your own affirmations uses the on-screen keyboard.

| Button | On the main screen | During a session |
|---|---|---|
| Arrows | move between buttons (a thick yellow ring shows where you are) | move between Pause and Stop |
| OK pointer (Magic Remote) | point at a button and press OK | point at Pause or Stop and press OK |
| OK | choose | press the focused button (Pause / Stop) |
| Back | leave the app (on other screens: go back one screen) | stop |
| Green | Start | pause or resume |
| Red | stops the words over other apps (Android TV, when on) | stop |
| Yellow | Refresh lists | |
| Blue | Settings | |
| Play / Pause / Stop | Play starts | pause, resume, stop |
| Tab / Shift+Tab (a keyboard) | next / previous button, round and round | Pause, Stop |

**How OK reaches a button.** TV browsers do not all say "OK" the same way, so every button (the warning's **OK, I understand**, every list, setting, timer and keyboard key, Start, Settings, Pause, Stop) reacts to all of these, and one press counts once even if it arrives as several events:

- a keydown for **Enter** (keyCode 13, which is the OK key on LG webOS and Samsung Tizen), **Space**, or a key named `Accept`, `Select` or `OK` with keyCode 0;
- only a **keyup** or **keypress** for Enter, for a TV that sends no keydown (ignored in the first second after the page opens, so the key that opened `/tv` in the TV's browser cannot skip the warning by itself);
- with the **LG Magic Remote** pointer on screen: pointing at a button focuses it, and OK sends a **click** (or pointerup), which presses it. A touch screen's tap (touchend) works too, and the browser's late "ghost" click after a tap is ignored.

Every button has `tabindex="0"`; the warning's OK button also has `autofocus` and has the focus as soon as the page opens. The focus never leaves the screen's buttons: Tab goes round them, and if the focus drifts to the page (or the browser comes back from another app) it returns to the last button. The thick marigold ring always shows where it is.

Before this fix the app listened only for key presses and cancelled mouse presses, so on an LG TV with the Magic Remote's pointer showing, OK on **OK, I understand** did nothing.

The screen is kept awake during a session where the TV allows it: Samsung (`tizen.power`) and browsers with the Screen Wake Lock API. On LG webOS there is no web call for this; if your LG TV's screen saver starts during a long session, press any arrow key. If the TV switches to another app, the session pauses.

## Send to TV (lists from the phone)

Typing a long list is easier on a phone. So the TV shows a **6-character TV code** on its main screen (letters and numbers, never O, 0, I or 1). On the phone:

1. Open **Subliminal Affirmation**, then **My lists**, then one of your lists.
2. Tap **Send to TV**, type the TV code and tap **Send**.
3. On the TV, press **Refresh lists** (yellow). The list appears under "Sent from your phone".

What happens:

- The phone sends a **copy** of the list's name and lines, as plain text only. No ids, recordings or settings, and no account.
- Changing the copy never changes the phone list, and changing the phone list never changes the copy. To update the TV, send the list again: a list with the same name replaces the old copy.
- To change a list that came from the phone on the TV itself, use **My affirmations**, **Copy the chosen list here**: your copy is kept on the TV.
- The server keeps a copy for **30 days** after it was last sent, then deletes it by itself.
- Limits: 20 lists per TV code, 100 lines per list, 140 letters per line, 40 letters per name; 30 changes an hour from one network and 60 an hour for one code. Tags and angle brackets are removed. Lines that look like Gurbani are left out (the phone says how many).
- The TV fetches its lists when it starts and when you press Refresh, keeps them on the TV, and keeps working offline with what it has. The words shown and spoken are always the current text of the list.
- **Deleting**: on the TV, Settings, **Delete this TV's lists from the server** (press OK twice). Or **Get a new TV code** (this deletes the old code's lists first). If someone asks you to delete their data, open the dashboard, **TV codes**, type their code and press Delete. The dashboard only shows counts, never the lists.

The phone button only shows when the phone app is connected to a server (`EXPO_PUBLIC_API_URL`).

## The dashboard

- **TV: affirmation lists**: the TV's own lists. One affirmation per line. Edit, hide (Show on the TV? no), reorder, import and export like the other collections. The TV reads only this collection (`GET /api/tv_lists`), and uses its built-in copy when it is offline or the server has not answered yet. These lists are not sent to the phone app.
- **TV codes**: how many TV codes and lists are kept, and deleting one code's lists on request.

The starter lists are in `src/data/seed/tv_lists.json`. The TV's built-in copy (`tv/app/data/lists.js`) is made from it: after changing the seed run `npm run tv:lists`.

## The server address

The TV reads its lists from the Sangat Saathi backend. The address is a build setting, because it may change:

- **When building**: `-Api https://your-backend` on the build scripts (it is written into `js/config.js`). For the website it is the backend address in `SHARE-LINK.txt` (see `rebuild.ps1`).
- **Without rebuilding**: open the app once with `?api=https://new-address` at the end of its address (for the website: `https://your-site/tv/?api=https://new-address`). The TV remembers it. **Settings** shows the address in use and has a button to go back to the built-in one.
- **By hand**: edit `js/config.js` in the built files before packaging.
- With no address, the TV uses its built-in lists only.

## Open it in the TV's browser (works now)

On the TV, open the web browser and go to the website's address with `/tv` at the end, for example `https://your-site/tv`. Use the remote's arrows and OK. (A TV browser keeps settings like any web page; if the browser clears its data, the TV gets a new TV code.)

## LG TVs (webOS)

### 1. Developer Mode on the TV (one time)

1. Make a free account at [webostv.developer.lge.com](https://webostv.developer.lge.com) (LG Developer).
2. On the TV, open the **LG Content Store**, search for **Developer Mode** and install it.
3. Open Developer Mode, sign in with your LG Developer account, and turn **Dev Mode Status** ON. The TV restarts.
4. Open Developer Mode again and turn **Key Server** ON. Note the **IP address** and the **passphrase** it shows.
5. Developer Mode lasts about 50 hours at a time: press **Extend** in the Developer Mode app to keep it. When it runs out, apps installed this way stop opening until you extend it again.

The TV and the PC must be on the same home network.

### 2. Build the .ipk

```
powershell -ExecutionPolicy Bypass -File tv\build-webos.ps1 -Api https://your-backend
```

This installs the LG webOS CLI (`@webos-tools/cli`) the first time, into `%LOCALAPPDATA%\sangat-saathi-tv\webos-cli` (not globally), writes `appinfo.json` (id `org.sangatsaathi.tv`, version, icons), runs `ares-package` and puts the file in `tv\dist\org.sangatsaathi.tv_1.0.0_all.ipk`. Change the version in `tv/tv.json` or with `-Version 1.0.1`.

### 3. Install it

```
powershell -ExecutionPolicy Bypass -File tv\install-webos.ps1 -TvIp 192.168.1.50
```

This adds the TV to the CLI (`ares-setup-device`, port 9922, user `prisoner`), asks for the passphrase from step 1 (`ares-novacom --getkey`), installs the `.ipk` (`ares-install`) and starts it (`ares-launch`). The app then appears on the TV's home bar.

**Without the LG SDK**: install [dev-manager-desktop](https://github.com/webosbrew/dev-manager-desktop) (free, open source, Windows/Mac/Linux). Add the TV with its IP address and passphrase, then drag in the `.ipk` (or use Install). It does the same as the script.

## Samsung TVs (Tizen)

Samsung TVs only install **signed** apps, so this needs Samsung's tools and a free Samsung certificate.

1. Install **Tizen Studio** (with the CLI) from [developer.tizen.org](https://developer.tizen.org/development/tizen-studio/download). In its Package Manager, install **Samsung Certificate Extension** and **TV Extensions** (Extension SDK tab).
2. On the TV: open **Apps**, then press **1 2 3 4 5** on the remote (or on the on-screen number pad). In the Developer Mode box turn it **On** and type your PC's IP address. Restart the TV. Note the TV's IP address.
3. In Tizen Studio open **Device Manager**, add the TV by its IP address and connect. Note the **DUID** shown for the TV.
4. In Tizen Studio open **Tools > Certificate Manager**, add a new profile, choose **Samsung** and **TV**, call it `SangatSaathi`, sign in with a Samsung account, and add the TV's DUID to the distributor certificate.
5. Build:

```
powershell -ExecutionPolicy Bypass -File tv\build-tizen.ps1 -Api https://your-backend
```

The script writes `config.xml` (app id `SgSaathiTV.Affirmations`, the remote keys and screen-on permissions), and with Tizen Studio and the `SangatSaathi` profile it makes a signed `tv\dist\SangatSaathiTV.wgt`. Without them it makes `tv\dist\SangatSaathiTV-unsigned.wgt` and says what is missing; that file cannot be installed until it is signed.

6. Install: `C:\tizen-studio\tools\ide\bin\tizen.bat install -n tv\dist\SangatSaathiTV.wgt -t <TV name from "sdb devices">`. The app appears in the TV's Apps.

## Putting it in the TV stores

- **LG**: [LG Seller Lounge](https://seller.lgappstv.com) (LG Content Store). Register as a seller, create the app, upload the `.ipk` built with your final server address, the icons (`tv/app/icon-80.png`, `icon-130.png`, and the 512 px store icon `icon-512.png`), screenshots (`npm run test:tv` saves 1920x1080 ones) and a privacy policy (say what Send to TV keeps and for how long). LG tests the app on real TVs before it is published.
- **Samsung**: [Samsung Apps TV Seller Office](https://seller.samsungapps.com/tv). Register (a company or individual seller account), request the partnership level needed for TV apps, then upload the `.wgt` signed with a **distributor** certificate for publishing, with the same icons, screenshots and privacy policy. Samsung also tests on real TVs.

**Store wording**: store reviewers may object to apps that claim "subliminal" effects, hidden messages or health benefits. The feature is called Subliminal Affirmation in the app; the store description stays neutral: "affirmations shown one at a time, with an optional quiet voice". Keep it that way in the store listing too: no claims that it changes thoughts, habits or health, and say plainly that the words are small and faint, silent by default, with an optional quiet voice.

## Files

- `tv/app/`: the app (`index.html`, `style.css`, `js/logic.js` pure rules, `js/app.js` the page, `js/config.js` the build setting, `data/lists.js` the built-in lists, `data/keys.js` the on-screen keyboard layouts, icons, and the Fraunces and DM Sans fonts under the SIL Open Font License).
- `tv/tv.json`: app ids, title and version. `tv/scripts/`: `copy-app.js` (copies the app and writes the server address), `make-lists.js`, `make-keys.js` (the keyboard layouts from `backend/keyboard.js`), `make-icons.js`.
- `tv/build-webos.ps1`, `tv/install-webos.ps1`, `tv/build-tizen.ps1`: packaging. Output goes to `tv/dist/` (not in git).
- `backend/tvsync.js`: the TV lists collection rules and Send to TV. `src/affirmations/tv.ts`: the phone's Send to TV.
- Web: `rebuild.ps1` copies the app into the web export at `/tv` on every rebuild.

## Tests

`npm run test:tv`:

- `backend/tvsync.test.js`: the TV lists collection (dashboard, import, export, hidden lists, not sent to the phone), Send to TV (copy, replace, edit, plain text, limits, Gurbani left out, rate limit, deleting, admin counts, the 30-day expiry).
- `tv/tests/logic.test.mjs`: the 3-a-second cap at every speed, soft fades, the subtle defaults (size, visibility, the phone app's timing), the 9 changing places, Silent is silent, the Quiet voice levels and caps, editing your own lists (add, edit, delete, reorder, rename, limits, Gurbani refused), typing, the keyboard layouts being up to date, the Android overlay payload, no tones, Gurbani rules (same answers as the phone and the backend), no claims in any TV text, the built-in lists, settings, codes, keys, focus moves, plain ES5 scripts, no audio files or outside links.
- `tv/tests/phone.test.mjs`: the phone's Send to TV.
- `tv/tests/browser.test.mjs`: the app in headless Chromium at **1280x720 and 1920x1080** (and 4K once) with keys only, against a real backend: the warning, focus, choosing, words over time (small: 3.5% of the screen's height at both sizes; faint: 25% at most; a new place each time; no two in the same place in a row), the cap even with a speed forced too fast, pause, stop (Back, red, Stop), Silent making no sound at all, the Size, Visibility, Speed and Quiet voice settings and the plain limits text, **My affirmations** (a new list typed on the on-screen keyboard in English and Punjabi, add, edit, reorder, delete, play it, kept after a reload), Send to TV from the phone showing up and being copied into My affirmations, settings, deleting, exit, offline use, and no console errors. It also opens `/tv` on fresh TVs at 1280x720 and 1920x1080 and, with **Tab and Enter only** (no mouse), closes the warning, opens My affirmations, types and saves a list, sets Size and Visibility, and starts the words; then presses the warning's OK with each other input (Space, keyCode 13 only, `Accept`, keyup only, keypress only, a click, a real mouse click, pointerup, touchend, a real tap), checking each counts exactly once, that a lone keyup right after loading does not skip the warning, that lost focus comes back, and that clicks work on Settings, Start and the lists. Screenshots go to `C:\SGGS_Work\audit\after\` (`TV_SHOTS_DIR` to change; `TV_SKIP_BROWSER=1` skips this part).

**Tested only in a browser so far**: everything above ran in desktop Chromium. It has not yet been tried on a real LG or Samsung TV, in a Jio set-top box's browser or on a real Android TV: the remote's key codes, how small and faint words look on a real TV across a room, the on-screen keyboard's Hindi and Punjabi letters in the TV's own fonts, Back leaving the app, the TV's speech voice, the background sound, keeping the screen awake, and the `.ipk` and `.wgt` installs all need a check on real TVs. The `.ipk` was built with the real LG CLI; the `.wgt` was built unsigned (no Tizen Studio here).
