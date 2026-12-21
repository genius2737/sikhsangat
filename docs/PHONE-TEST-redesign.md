# Phone test: the redesign preview (about 45 minutes)

One person, one Android phone and one iPhone. Do all of it on the Android phone first. On the iPhone, do the checks
marked **both**.

Address: **https://sangat-saathi.genius2737.workers.dev** (dashboard: the same address with **/admin**).

This is the web preview, not the store app. Reminders, lock screen behaviour and the back button can differ in the
installed app, which needs its own test (docs/PHONE-TEST.md).

## Before you start

1. Wi-Fi on, volume about half, phone fully charged enough for 45 minutes.
2. Write down: phone model, Android or iOS version, browser, date.
3. Open the address in a **private / incognito tab** for checks 1 to 6, so the app starts as new.

## Install (a shortcut on the home screen)

- **Android (Chrome):** open the address, tap the three dots, tap **Add to Home screen** (or **Install app**).
- **iPhone (Safari):** open the address, tap **Share**, tap **Add to Home Screen**.

Expected: an icon appears on the home screen and opens the app. Do this after check 6.

## Checks

In "What I saw" write **OK**, or what happened. Add a screenshot for anything wrong.

### A. First start (7 minutes)

| # | Do this | You should see | Phones | What I saw |
|---|---------|----------------|--------|------------|
| 1 | Open the address in a private tab. | Within a few seconds a first screen with the name and an arch, never a long blank page. Then the welcome tour. Note how many seconds until you can tap. | both | |
| 2 | Tap **Next** through all the steps without changing anything, then go back to the start with **Back**. | 9 steps: language, text size, reminders, Nitnem, Listen, Simran, Pothi, Learn, respect. A step counter. No Back on step 1. Nothing cut off, no sideways scrolling. | both | |
| 3 | On step 1 choose ਪੰਜਾਬੀ, then हिन्दी, then English. | The tour changes language at once. | both | |
| 4 | On step 2 tap Larger and Smaller. | The sample line grows and shrinks. It never overlaps and ॥ is never alone on a line. | both | |
| 5 | Reload, then tap **Skip**. | The tour ends and the Welcome screen shows, with the full greeting in two lines. | both | |
| 6 | Look at the buttons, then tap **Continue as guest**. | Continue as guest and Sign in with username. Google (and Apple on iPhone) show only once their keys are on the server; until then there is no Google button at all. No Apple button in a browser. Guest opens Home. | both | |

### B. Home, More and language (6 minutes)

| # | Do this | You should see | Phones | What I saw |
|---|---------|----------------|--------|------------|
| 7 | Scroll Home from top to bottom and back. | Greeting, date, Today's Hukamnama, continue reading, Simran today, story, Explore tiles. | both | |
| 8 | Open **More** and scroll to the end quickly, then slowly. | Arch-shaped tiles in five groups. No row cut in half, no blank band, every tile has its own picture. | both | |
| 9 | Settings > **App language**: pick ਪੰਜਾਬੀ. Look at Home, then a bani. | Home's Seva card and the reader's bottom bar are in Punjabi only. Many other words stay English for now; that is known. | both | |
| 10 | Set the language back. Settings > **Dark mode** on. Look at Home, More, a bani, Settings. | Everything readable, no white boxes, no dark text on dark. Leave it on for check 11, then switch it off. | both | |

### C. Nitnem and reading (7 minutes)

| # | Do this | You should see | Phones | What I saw |
|---|---------|----------------|--------|------------|
| 11 | **Nitnem**: tap All, Morning, Evening, Night. Open Japji Sahib. | Banis grouped by time of day, Gurmukhi name first. The text loads. Vowel signs are not cut off. | both | |
| 12 | Tap **A+** several times, then **A−**. | The text size changes. ॥ and verse numbers never sit alone on a line. | both | |
| 13 | Turn on English, then the Hindi meaning. | Each meaning has its language name above it, with space between them. Lines do not touch. English With Capital Letters is how the source (BaniDB) writes it. | both | |
| 14 | Close the bani halfway down, open Home. | "Continue reading" shows it and returns to the same place. | both | |

### D. Listening (10 minutes)

| # | Do this | You should see | Phones | What I saw |
|---|---------|----------------|--------|------------|
| 15 | More > **Paath audio**. Open a bani, play a recording, tap **Read** / **Follow along**. | The recording plays or opens in its official player. Follow along starts, pauses and changes speed. Where a recording has timing, the line or word lights as it is read; note by ear if it is early or late. | both | |
| 16 | More > **Kirtan library**, open a raga, play a track with karaoke. Seek forward and back. | The lit line follows the singing. Note any line that is clearly wrong. | both | |
| 17 | More > **Radio**, play a station. Switch the screen off for one minute, then on. | Sound keeps playing with the screen off and the app shows the right state when you return. Write down if it stops. | both | |
| 18 | More > **Amritvela Trust**. | The player shows, or says the channel is not live. Nothing opens the YouTube app. | both | |

### E. Simran, Seva, other screens (7 minutes)

| # | Do this | You should see | Phones | What I saw |
|---|---------|----------------|--------|------------|
| 19 | **Simran**: tap the counter 15 times, Undo, Add 10, Reset today (then Cancel). | The count is right each time, with a progress line. Reset asks first. | both | |
| 20 | More > **Seva and streak**, then **Sangat leaderboard**. | You are **not** on the board unless you turn on "Show me on the board". It asks for a nickname (3 to 20 letters or numbers, not your real name). Join, see your nickname, then leave. | both | |
| 21 | More > **Gurdwaras** > **Find nearby**. | A card "Use your location?" comes first, with Continue and Type a city instead. Only after Continue does the phone ask. | both | |
| 22 | Settings > switch on the Amrit Vela reminder. | A short explanation may show first (Continue / Not now), then a clear message that reminders need the installed app. Nothing crashes. Write down which of these you saw. | both | |
| 23 | More > **Learn Harmonium** > Play the harmonium. Turn the phone sideways. | The keyboard fills the screen sideways, keys are easy to hit, sound plays, Back works. On iPhone a "turn your phone" message is fine if it does not rotate by itself. | both | |

### F. Accessibility, offline, Back, dashboard (8 minutes)

| # | Do this | You should see | Phones | What I saw |
|---|---------|----------------|--------|------------|
| 24 | Phone settings: largest text size. Open Home, More, a bani. Then put it back. | No text cut off or overlapping, no sideways scrolling. | both | |
| 25 | Turn on **TalkBack** (Android) or **VoiceOver** (iPhone: ask Siri "turn on VoiceOver"). Swipe through **Home**, **a bani** and **Simran**. Turn it off. | Every button says what it is, in a sensible order. The Simran count is spoken. Pictures are not read out. | both | |
| 26 | With the app open on a bani, turn on aeroplane mode. Move between screens. Do not reload. | The app stays usable. Saved things show; others say they cannot load or the server cannot be reached, with a way to try again. No endless spinner, no blank screen. | both | |
| 27 | Open More > Sakhis > a story, then use the phone's **Back** button (iPhone: swipe from the left edge) three times. | One step back each time: story, list, More. | both | |
| 28 | Open the address with **/admin**, sign in with your dashboard password, open three pages and search a list. | Asks for sign-in first. Menus and tables fit the phone or scroll inside themselves; buttons are easy to hit. Change nothing. | one phone | |

## Send the results back

Copy this, fill it in, and send it with your screenshots:

```
Phone:                      (for example Samsung A54)
Android / iOS version:
Browser:
Date:
Seconds until the first screen could be tapped (check 1):

Problems (one per line):
Check number | what I did | what I saw | screenshot file name

Anything else:
```

Write only the check numbers that were not OK. Do not send passwords or other people's names.
