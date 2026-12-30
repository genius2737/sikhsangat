# TV app (LG and Samsung)

A small app for the TV with one feature: Subliminal Affirmation, small and faint affirmations shown one at a time in changing places on the screen, silent unless you choose a quiet voice. It is made for LG TVs (webOS) first and Samsung TVs (Tizen) second.

LG and Samsung TVs do **not** run Android apps (.apk files). They run web apps packed in their own format: `.ipk` for LG and `.wgt` for Samsung. So the TV app is a small set of web files (`tv/app/`): no server needed to run it, no accounts, and it works offline. The same files are also served on the website at `/tv`, so a TV's web browser can open it today.

Android TV and Google TV (Sony, TCL, Hisense, Chromecast with Google TV, ...) get the same files inside a small Android app: see [TV-ANDROID.md](TV-ANDROID.md).

## The TV app is separate from the phone app

The TV app has its **own** lists, settings and timer. Nothing is shared with the phone app's Subliminal Affirmation: not lists, favourites, progress or settings. The only link between them is **Send to TV**, which sends a *copy* of one phone list to the TV (see below).

## What it does

- **Pick a list** and a **timer** (5, 10, 15, 30 or 60 minutes) or **Run continuously** (see [Running all day](#running-all-day)), then **Start**. **Pause** and **Stop** are one key press away.
- **Size, visibility, speed and sound** (a button on the main screen) sets how the words look and sound. Every setting is a button: nothing to type.
- **Lists**: your own lists made on the TV (**My affirmations**), the TV's own lists (edited in the dashboard), and any lists sent from a phone with Send to TV. Lines that look like Gurbani are never used.

### Subtle mode (the default)

The words use the same timing and look as the phone app's Subliminal Affirmation in its Silent mode:

- **Small**: the letters are 3.5% of the screen's height by default (38 px at 1080p, 25 px at 720p, 76 px at 4K). **Size** goes from 2.5% to 8% in steps.
- **Faint**: 25% visible by default, cream on a black screen. **Visibility** goes from 10% to 90% in steps.
- **Soft**: each word fades in over 0.6 seconds, stays for 1.5 seconds, fades out over 0.6 seconds, then the screen rests with nothing on it.
- **One at a time, all over the screen**: the whole screen inside the TV's 5% safe edge is split into 20 places (5 across, 4 down). Every 20 words visit all 20 places in a shuffled order, never the same place twice in a row, and each word lands anywhere inside its place, so over time the words cover the whole screen evenly.
- **The bar** (Pause, Stop, the list and the time) fades after 4 seconds and is gone after 10; any key brings it back. Stop is still one press away (Back or red) when the bar is hidden.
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
- Kept **on this TV only** (in the app's storage), never sent anywhere. Limits: 20 lists, 100 affirmations a list, 140 letters each, 40 letters a name. Lines that look like Gurbani are refused, with a plain message. The rule is the phone app's (`tv/app/js/gurbani.js`, also used by the server): Gurmukhi, Devanagari and English letters. A line already in a list on the TV stays there, marked "Not shown", so it can be changed.
- Your lists show first on the main screen, under "My affirmations". A list with no affirmations yet is not offered for playing.

**Typing with the remote**: an on-screen keyboard in **English, Hindi and Punjabi**, with the same layouts as the in-app keyboard on the phone and in the dashboard (`backend/keyboard.js`; the TV's copy `tv/app/data/keys.js` is made by `npm run tv:keys`). Arrows move between keys and OK types; **Shift** (one letter), **123** (numbers and signs), the language button (EN, हि, ਪੰ), **Space**, **Delete**, **Clear**, **Save** and **Cancel**. Back cancels. A USB or Bluetooth keyboard plugged into the TV types straight in too.

**Typing on the phone instead**: easier for long lists. Use **Send to TV** on the phone (below); the list appears on the TV under "Sent from your phone" after **Refresh lists**, and **Copy the chosen list here** turns it into one of your own lists if you want to change it on the TV.

### Safety

- Never more than **3 words a second**, whatever the speed (checked twice: by the timing and by a guard that refuses a 4th word within one second). The fastest speed is one word every 4.5 seconds.
- Soft fades (0.6 seconds), small and faint cream words on a black screen: never hard flashes or bright strobing.
- A **first-run warning** about moving and flashing images, which needs OK, and works even if the TV's browser runs none of the app's JavaScript (see [The Before you start notice](#the-before-you-start-notice)). It can be shown again from Settings.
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

The warning's **OK, I understand** is the one exception to the list above: it is a native form button, and the browser presses it itself (see below). The app never cancels Enter, Space, keypress or keyup on that screen; it only steps in, 0.4 seconds later, if the browser did not send the form (a TV that sends only a keyup, or the focus not on the button).

### The Before you start notice

The notice is a genuine photosensitivity warning. The person acknowledges it once, on purpose; it is never skipped silently and never closes by itself. Its words must stay exactly as they are (the tests compare them word for word).

**It works with zero JavaScript.** The OK button is a plain HTML form:

```html
<form method="get" action="/tv">
  <input type="hidden" name="ack" value="1">
  <button type="submit" autofocus>OK, I understand</button>
</form>
```

A focused submit button is pressed by Enter, the remote's OK (DPAD centre), Space and a pointer click in every browser, old LG webOS and Samsung Tizen WebKit included, whether or not any script ran. The notice itself is in the HTML without `hidden`, so it shows with no script too. Under the button: "Press OK on your remote."

- **Served by the backend** (`GET /tv`, `backend/tvgate.js`): `/tv?ack=1` sets the cookie `tv_ack=1` (one year, `SameSite=Lax`, `Path=/tv`) and renders the page without the notice. With the cookie, the notice is left out. Without it, it shows again, even if the TV's own storage says it was seen. The page tells the app what it decided (`data-gate="server" data-ack="0|1"` on `<html>`). The server adds `<base href="/tv/">`, so `/tv` with no ending slash loads its styles with no script.
- **On a plain web host** (the shared preview's `serve.js`) **and in the TV apps** (`.ipk`, `.wgt`, Android TV): there is no server to set the cookie, so the form comes back to the same page with `?ack=1` and the app's script reads it (and sets `tv_ack` itself where cookies work). The app then takes `?ack=1` out of the address, so a bookmark or reload never stands in for the OK.
- **Settings > Show the flashing warning again** clears the cookie and shows the notice until OK is pressed again.
- **Back** on the notice still asks to leave, and Back, red and Stop still stop a session at any time.

**Debug box (`?debug=1`).** A TV has no developer tools, so the page carries a small inline ES5 script in its `<head>` that catches `window.onerror`, `onunhandledrejection` and files that fail to load, and writes each message, file and line into a large box at the bottom of the screen. When the app has started it shows `js:ok build:<id>` (the id `copy-app.js` writes into `config.js`; `dev` when run from `tv/app` directly). If the app never starts it says so after 8 seconds. It is **off by default** (owner v5, 2 Dec 2026): only `?debug=1` shows it, and then it shows during a session too. It never takes the focus or a click.

**No old copies.** The `/tv` page is sent with `Cache-Control: no-store`. `copy-app.js` gives every script and the stylesheet a content-hashed name (`js/app.2608289226.js`), cached for a year by the backend; other files (fonts, icons) are checked every time. The site has no service worker that caches pages (`news-sw.js` only shows news alerts).

**Old browsers.** Every script `/tv` loads is hand-written ES5: no arrow functions, `const`/`let`, template literals, classes, optional chaining, `??` or `await`, and no `type="module"` (a webOS browser below Chromium 61 would skip a module script). There is no bundler or transpiler, so there is no build target to get wrong; the tests parse every script as ES5 (`acorn`, `ecmaVersion: 5`) to keep it so.

**What the 2026-11 report was.** On a real LG TV the notice showed with a focus ring on OK, OK did nothing and Back worked. The notice is `hidden` in the old HTML and only the app's own script could show it, so the script did run on that TV: the bundle parsed (it is ES5, checked) and the cause was not a parse failure. The press reached no working handler: either the TV's OK never arrived as an event the app acted on, or the app cancelled the browser's own press (it called `preventDefault` on Enter and handled the press itself). The native form takes the app out of the path: the browser presses the button, and the server or the page's first lines handle `?ack=1`. The debug box shows any error that does happen, on the TV itself.

**Browsers tested.** Headless Chromium (Playwright 1.65) at 1280x720, 1920x1080 and 4K, with JavaScript on, with **JavaScript disabled** (Enter, Space and a click each send the form), and with `app.js` replaced by a syntax error (the debug box shows the error, file and line; OK still works). **Not yet tried on a real LG or Samsung TV after this change**: open `/tv/?debug=1` on the TV and look at the debug box.

The screen is kept awake during a session where the TV allows it: Samsung (`tizen.power`) and browsers with the Screen Wake Lock API. On LG webOS there is no web call for this; if your LG TV's screen saver starts during a long session, press any arrow key. If the TV switches to another app, the session pauses.

## Running all day

For leaving the words on for as long as the TV is on.

### Run continuously

On the main screen, under Timer, choose **Run continuously**, then **Start**:

- It never stops by itself (unless you set a sleep timer). **Back**, the **red** button or **Stop** stop it at once, as always; the bar is hidden after 10 seconds, but those keys work without it.
- **Kept awake**: it asks the TV to keep the screen on: Samsung `tizen.power`, the Screen Wake Lock in browsers that have it (asked again whenever the TV lets it go, for example after the page was hidden), and Android TV's keep-screen-on flag. **LG webOS has no web call for this**: see the LG notes below.
- **Carries on by itself**: the session is saved as it starts. If the page reloads, the browser or app crashes, or the TV is turned off and on and the app is opened again (by you, or by the TV, see below), the same list carries on without a question. On Android TV, if the page's renderer crashes, the app rebuilds its screen and the session carries on.
- **Not tied to the network**: the words play from the lists saved on the TV. While running it checks for new lists every 6 hours and again when the network comes back; an edited list is picked up without stopping. With no network it just keeps going.
- If the TV switches to another app, the words pause; when you come back to the app they carry on by themselves.
- A watchdog (one timer, every 10 seconds) restarts the words if a TV browser ever loses the page's timer.
- **Memory stays flat**: nothing is kept that grows over time (no growing lists, timers or screen elements). See the soak test below.

In **Settings, Running all day**:

- **Sleep timer**: Off (the default), 1, 2, 4 or 8 hours. When it ends the words stop, the screen keeps only a small faint note on black that moves every minute, and the TV is let go (its own screen saver or sleep can take over). The time counts from Start, by the TV's clock, so it survives a reload; a sleep timer that ended while the TV was off stays ended.
- **Gentle dim at night**: from 22:00 to 06:00 (the TV's clock) the words are half as visible, easing down over an hour from 21:00 and back up by 07:00. Never fainter than 5%, never a sudden change.

### Start when the TV turns on

**Android TV, Google TV and Android set-top boxes** (the Sangat Saathi TV app, see [TV-ANDROID.md](TV-ANDROID.md)):

- **Start when the TV turns on** is **on by default**, with no question or permission prompt in the app. It can be turned off in Settings. When the TV (or box) turns on, the app opens; if **Run continuously** was chosen, the words start by themselves.
- **It works after the app has been opened once.** Android does not let an app that was never opened start by itself.
- **Display over other apps**: on Android 10 and later, many TVs only let an app open itself at power-on if it may "display over other apps". This is a one-time Android system setting that an app cannot turn on by itself and that only you can allow: **Settings, Apps, Special app access, Display over other apps, Sangat Saathi TV, Allow** (on some TVs: Settings, Apps, Sangat Saathi TV, Permissions). The Settings screen shows these steps once, as a plain note; the app never waits for it and works without it.
- **Some devices block automatic start**, including some Jio set-top boxes and some Android TV boxes: they never tell apps that they turned on, or do not let them open. Nothing in an app can change that. The app checks after every restart and says plainly in Settings what happened at the last power-on: started by itself; told but not allowed to open (usually fixed by the Display over other apps setting); or never told (this box blocks it); or not tried yet.
- How it works: a `BOOT_COMPLETED` receiver (`BootReceiver.java`, permission `RECEIVE_BOOT_COMPLETED`, granted at install with no prompt) opens the app with `?boot=1`; the app stays in the TV launcher (Leanback launcher) as before. `AutoStart.java` keeps three times (first opened, power-on seen, opened at power-on) and works out the status from them.
- **Not tried on a real TV or a Jio box yet**: the APK builds and passes Android lint, and the page side is tested in a browser with a stand-in for the Android bridge, but starting at power-on has not been checked on hardware.

**LG webOS and Samsung Tizen TVs** (the `.ipk` / `.wgt` apps or the TV's browser): a web app cannot start itself when the TV turns on. What you can try, depending on the model (these menus differ between models and years, and many models do not have them, so nothing here is promised):

- **Samsung**: Settings, General, Smart Features (on some models: Settings, General, Start Screen Option), **Autorun Last App**: on. If Sangat Saathi TV was the app on screen when the TV was turned off, the TV opens it again at power-on, and a continuous session carries on by itself.
- **LG**: consumer webOS TVs have no setting to open a chosen app at power-on. With **Quick Start+** on (Settings, General, Devices, TV Management or Additional Settings, depending on the year), the TV goes into standby instead of turning fully off, and may come back to the app that was open; this is not guaranteed. LG business and hotel TVs (with an installer menu) often have an auto-launch app setting; see that TV's own manual.
- **Any TV**: many TVs turn themselves off after about 4 hours without a remote key press. To run all day, turn off **Auto Power Off** (LG: Settings, General, Eco or OLED Care / Energy Saving; Samsung: Settings, General, Eco Solution, Auto Power Off). Also the screen saver: if an LG TV's screen saver starts, any arrow key brings the words back.

### Screen care and the hardware

- **Software cannot damage the TV's mainboard** or other electronics: the app only draws on the screen like any other app or channel, and the TV controls its own power, heat and brightness.
- **The real concerns** when anything is left on a TV for many hours are **burn-in (image retention) on OLED TVs**, from bright things that stay in one place, and **heat and wear**: a TV that is on all day gets warm and uses its panel and backlight for those hours.
- **How this app reduces them**: the words sit on **black**, which on an OLED TV means those pixels are off, so almost all of the screen rests. The words are faint (25% by default) and small, each shows for about 2.7 seconds, and they **move all over the screen** (20 places, a new one each time, evenly over hours), so no spot is lit over and over. **No fixed element stays**: the bar disappears after 10 seconds, "Paused" moves every 20 seconds, and the sleep timer's note moves every minute. The sleep timer and the night dim cut the hours and the brightness further. Never more than 3 changes a second, no strobing, and the first-run warning and Stop are unchanged.
- **What you can do too**: lower the TV's brightness or use its energy saving mode, keep the TV's own OLED care (pixel refresh, screen shift) turned on, keep its vents clear, and let it switch off (sleep timer) for some hours each day. An OLED TV runs its pixel refresh while in standby, so turning it off now and then helps.
- **Nothing is guaranteed**: these steps lower the risk; they cannot rule it out on every panel. Check your TV maker's advice on long static use.

### Soak test

`npm run test:tv-soak` (`tv/tests/soak.test.mjs`) plays one continuous session in headless Chromium and records memory, screen elements, event listeners and CPU:

1. **Compressed time**: Playwright's clock runs the page's own timers through **24 hours** of Quick words (every 33 ms frame, every word, every watchdog tick), sampling after every simulated half hour with a forced garbage collection.
2. **Real time**: a few minutes on the real clock (`TV_SOAK_REAL_MINUTES`, default 2), sampling CPU (the page's own task time over wall time) and memory every 15 seconds.

It fails if memory, screen elements or listeners grow, if the session ever stops by itself, or if more than 3 words show in a second. Results are written to `tv-soak.json` next to the screenshots. The numbers from the run for this change are in [Soak results](#soak-results) below.

### Soak results

From the run for this change (`TV_SOAK_HOURS=24 TV_SOAK_REAL_MINUTES=10 npm run test:tv-soak`, headless Chromium on a
Windows PC, Run continuously with Quick words and Silent):

- **Compressed time, 24 hours** (about 19,200 words, run in 31 s of machine time): still playing at the end, never
  stopped by itself. JS heap after a forced garbage collection: 1.43 MB at the start, 1.66 MB at 2 h, 1.67 MB from 4 h
  to 20 h, 1.68 MB at 24 h (it settles in the first hour, then stays flat). DOM nodes 549 to 550 and event listeners
  29 the whole time. Never more than 3 words a second.
- **Real time, 10 minutes**: CPU 0.28% to 0.49% of one core (average 0.35%); JS heap 1.34 to 1.39 MB; 549 DOM nodes.
- **Not done**: a 12-hour run on the real clock (an earlier 60-minute real-time run was stopped because the PC was
  low on memory), and any run on a real TV. A TV's processor is slower than a PC's, so its CPU share will be higher;
  the flat memory is what matters for running all day.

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

- **Served by our own backend at `/tv`** with nothing built in: the page asks the address it came from (30 Dec 2026), so TV codes and the dashboard's TV lists work without a build step.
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
- `backend/tvgate.js`: `/tv` on the backend (the notice decided on the server, the `tv_ack` cookie, cache headers). `TV_WEB_DIR` points it at a folder made by `copy-app.js`; without it, `tv/app` as it is.
- `backend/tvsync.js`: the TV lists collection rules and Send to TV. `src/affirmations/tv.ts`: the phone's Send to TV.
- Web: `rebuild.ps1` copies the app into the web export at `/tv` on every rebuild.

## Tests

`npm run test:tv`:

- `backend/tvgate.test.js` (in `npm test`): `/tv` on the real backend with no browser: the notice not hidden, the GET form, its warning word for word, `?ack=1` setting `tv_ack` for a year and leaving the notice out, the cookie keeping it away and its absence bringing it back, `no-store` on the page and a year on hashed files, nothing outside the TV folder served, and every script parsing as ES5 with no module scripts.
- `tv/tests/gate.test.mjs` (in `npm run test:tv`): the notice in headless Chromium with **JavaScript disabled** (Enter, Space and a click each send the form; the cookie keeps it away; without it, it is back), with `app.js` broken (the debug box names the error, file and line; OK still works) and a script that fails to load, and with JavaScript on (the debug box off by default and js:ok with the build id under `?debug=1`, Back, the notice back without the cookie even when the TV saw it before, Settings > Show the warning again clearing the cookie, the debug box off the session screen, red stopping a session, `?debug=0`).
- `backend/tvsync.test.js`: the TV lists collection (dashboard, import, export, hidden lists, not sent to the phone), Send to TV (copy, replace, edit, plain text, limits, Gurbani left out, rate limit, deleting, admin counts, the 30-day expiry).
- `tv/tests/logic.test.mjs`: the 3-a-second cap at every speed, soft fades, the subtle defaults (size, visibility, the phone app's timing), the 20 changing places and even cover of the whole screen over 24 hours, the black OLED-safe screen with no fixed element left lit, Run continuously (resume after a reload or power-on, the sleep timer, the night dim), the Android start-with-the-TV notes, Silent is silent, the Quiet voice levels and caps, editing your own lists (add, edit, delete, reorder, rename, limits, Gurbani refused), typing, the keyboard layouts being up to date, the Android overlay payload, no tones, Gurbani rules (same answers as the phone and the backend), no claims in any TV text, the built-in lists, settings, codes, keys, focus moves, plain ES5 scripts, no audio files or outside links.
- `tv/tests/phone.test.mjs`: the phone's Send to TV.
- `tv/tests/browser.test.mjs`: the app in headless Chromium at **1280x720 and 1920x1080** (and 4K once) with keys only, against a real backend: the warning, focus (the arrow path to each button is worked out with the page's own arrow rule), choosing, words over time (small: 3.5% of the screen's height at both sizes; faint: 25% at most; a new place each time; no two in the same place in a row; on black), the cap even with a speed forced too fast, pause, stop (Back, red, Stop), Silent making no sound at all, the Size, Visibility, Speed and Quiet voice settings and the plain limits text, **My affirmations** (a new list typed on the on-screen keyboard in English and Punjabi, add, edit, reorder, delete, play it, kept after a reload), Send to TV from the phone showing up and being copied into My affirmations, **Run continuously** (the sleep timer and night dim set with keys, the web TV's plain "cannot start by itself" note, the bar gone after 10 seconds and back on a key, the wake lock asked for once, carrying on after a reload, words still coming with the network gone, the sleep timer ending on a faint note on black, red stopping it for good), settings, deleting, exit, offline use, and no console errors. It also opens `/tv` on fresh TVs at 1280x720 and 1920x1080 and, with **Tab and Enter only** (no mouse), closes the warning, opens My affirmations, types and saves a list, sets Size and Visibility, and starts the words; then presses the warning's OK with each other input (Space, keyCode 13 only, `Accept`, keyup only, keypress only, a click, a real mouse click, pointerup, touchend, a real tap), checking each sends the form exactly once, that a lone keyup right after loading does not skip the warning, that lost focus comes back, and that clicks work on Settings, Start and the lists. Screenshots go to `C:\SGGS_Work\audit\after\` (`TV_SHOTS_DIR` to change; `TV_SKIP_BROWSER=1` skips this part).

`npm run test:tv-android`: the Android wrapper's key names, the manifest (now with the boot receiver and `RECEIVE_BOOT_COMPLETED`), start-when-the-TV-turns-on being on by default with no prompt, its status rule (started, blocked, never told, not tried), and in Chromium with a stand-in bridge: the Settings note and toggle, `?boot=1` starting a continuous session, a reload carrying it on, and red stopping it for good.

`npm run test:tv-soak`: see [Soak test](#soak-test).

**Tested only in a browser so far**: everything above ran in desktop Chromium. It has not yet been tried on a real LG or Samsung TV, in a Jio set-top box's browser or on a real Android TV: the remote's key codes, how small and faint words look on a real TV across a room, the on-screen keyboard's Hindi and Punjabi letters in the TV's own fonts, Back leaving the app, the TV's speech voice, the background sound, keeping the screen awake, and the `.ipk` and `.wgt` installs all need a check on real TVs. The `.ipk` was built with the real LG CLI; the `.wgt` was built unsigned (no Tizen Studio here).
