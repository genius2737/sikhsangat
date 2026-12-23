# Kirat QA: what needs a person

Found during the Kirat quality check (`docs/KIRAT-QA.md`). None of these were guessed.

1. **On a real phone (Android and iPhone):** send a post, then open Kirat > My posts. Check that it shows "Waiting for
   approval", that Change loads the words into the form, that the changed post goes back to waiting, and that Delete asks
   first and then removes it. Close and reopen the app: My posts must still list the post (the key is kept in AsyncStorage).
2. **On a real phone:** the Post to Kirat and My posts buttons sit side by side on the Kirat screen. Check they wrap cleanly
   on a small screen and with large text.
3. **Owner decision:** an author who loses their phone cannot manage their posts any more (no accounts in Kirat). Is "use
   Report to ask for take-down" enough, or should the admin have a way to hand a new key to a verified author?
4. **Owner decision:** opening posts (with their phone numbers) is limited to 120 an hour per internet address. People
   behind one shared address (a gurdwara's Wi-Fi) share that limit. Is 120 right?
5. **Punjabi and Hindi readers:** the new English words (My posts, the states "Waiting for approval", "Public", "Ended", "Not
   approved", "No longer on Kirat", and the edit and delete messages in `src/kirat/logic.ts` TEXT) have no Punjabi or Hindi
   version yet, like the rest of Kirat.

## Found in the Kirat review of 23 Dec 2026

6. **Owner decision:** an ardas request is refused as holding a phone number when it gives a date written as year-month-day
   (for example "passed on 2026-12-23"): eight digits joined by dashes match the phone check (`PHONE_IN_TEXT` in
   backend/kirat.js and src/kirat/logic.ts). "23 December 2026" is accepted. The check was left strict because it guards
   privacy. Should dates be allowed, or should the message mention dates?
7. **Owner decision:** My posts keeps the keys of the newest 30 posts from a phone (`MINE_MAX`). The 31st post silently
   drops the key of the oldest, even if that post (a business, which never ends) is still public. Raise the limit, or warn?
8. **Owner decision:** the author's own reads, changes and deletes share 30 an hour per internet address
   (`OWNER_PER_HOUR`). My posts loads again each time it is shown, so one busy author, or several behind one mobile
   network address, can reach it. The app now says so plainly instead of "check your connection". Is 30 right?
9. **New English words without Punjabi or Hindi:** `TEXT.mineLimited` in src/kirat/logic.ts.
