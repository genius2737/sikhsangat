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
