# Worker report: Gurdwara follow and visited (feat_gurdwara_follow)

Branch: feature/anhad-gurdwara

## Done
- Switch `feat_gurdwara_follow`, on by default: `DEFAULT_CONFIG` in src/content.tsx, the dashboard setting and the on-by-default list in backend/server.js.
- Storage logic, pure and tested: `src/gurdwaras/mine.ts` (follow, unfollow, mark visited with a day, unmark, sorted lists, tolerant reading of saved text, cap of 500). Test: `npm run test:gurdwara-follow` (13 tests, passing; it also runs inside backend `npm test`).
- Phone-only storage: `src/gurdwaras/mineHooks.ts` keeps one shared copy in memory and saves it in AsyncStorage (`sangat-saathi:gurdwaras:mine:v1`). No account, nothing is sent to a server. Each saved place keeps its own name, address and coordinates, so the list opens offline.
- Gurdwara cards (`PlaceCard.tsx`): Follow / Unfollow and Mark visited / Unmark visited buttons, and a "Visited on <date>" line.
- My Gurdwaras screen (`app/my-gurdwaras.tsx`): Following and Visited sections with the visit date, Map, Share, Unfollow and Unmark visited. Linked from the top of the Gurdwara finder when the switch is on.
- Punjabi and Hindi words added to `src/chrome/strings.ts` (the existing `ct()` pattern); the strings test now also covers app/my-gurdwaras.tsx and app/gurdwaras.tsx. `npm run test:chrome-i18n` passes.

## Left to do / needs a person
- Native Punjabi and Hindi reader: all new strings in the block "My Gurdwaras" in src/chrome/strings.ts are unread drafts (like the rest of that file). Add them to docs/NATIVE-READER-PACK.html when that pack is next built.
- Phone check: tap Follow and Mark visited on a card, close the app, open My Gurdwaras in flight mode; confirm Unfollow and Unmark on both screens. Map needs a connection (OpenStreetMap), the rest does not.
- Mark visited records today's date only; there is no date picker for an earlier visit (nothing half done: it is simply not offered).

## Checks
- `npm run test:gurdwara-follow`, `test:gurdwaras`, `test:chrome-i18n`: pass.
- Backend `npm test`: `backend/test.js` could not complete here. Its server did not answer within the test's 15 s wait (ECONNREFUSED); server.js passes `node --check`, and starting the server on this disk takes over 30 s. Tests that ran before it (adminprobe, structure) and appconfig passed. Re-run on a faster disk.
- Root `npm run typecheck`: see the last line of the final answer.
