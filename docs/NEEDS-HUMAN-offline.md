# Needs a human: offline audit (feature/more-offline)

These need a real phone or a native reader. I have not guessed at them. See docs/OFFLINE-AUDIT.md.

## Real phone (Android and iPhone)

1. **Airplane mode on a first start.** Fresh install, airplane mode on, open the app. The splash should go away within
   about 8 s and show the bundled content. Before this branch a stalled body could keep the splash up forever.
2. **Slow network.** Use a slow-network profile (Android developer options or a throttling proxy). Open a Nitnem bani
   you have opened before. The text should appear within about 3 s, not after about 30 s. Do the same with a Granths
   bani and today's Hukamnama on a day you already opened it. An older Hukamnama should show its own date.
3. **Coming back to the front.** Leave the app in the background for more than 5 minutes, change a switch in the
   dashboard, then bring the app back. The change should show without restarting the app.
4. **Kirtan library offline.** Open Listen > Kirtan once online, then go offline and open it again. The raga and ragi
   lists should show at once with "You are offline. The saved list is shown." and Try again. Tap a raga: the note
   should change to "The list could not be loaded", still with Try again.
5. **Long bani first open.** On a low-end Android phone, time the first open of Sukhmani Sahib and Jaap Sahib in the
   reader, from tap to text. The reader is not virtualised on purpose (section 3 of the audit). If it takes more than
   about 2 s, the reader needs a different design. Please report the phone model and the time.
6. **Gurdwara finder.** Search a city while offline. The message should have Try again, and tapping it after going
   online should repeat the same search.

## Native Punjabi and Hindi reader

`src/kirtanlibrary/logic.ts` has a new `retry` label. It copies the Granths screens' Try again
(`src/sources/strings.ts`):

| Language | Text | Please check |
| --- | --- | --- |
| Punjabi | ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ | Reads naturally on a button |
| Hindi | फिर कोशिश करें | Reads naturally on a button |

The Kirtan library's offline note (`offline`: "You are offline. The saved list is shown.") now shows only when a saved
list really is on screen. Otherwise the existing `error` text shows. No other new Punjabi or Hindi text was added.
