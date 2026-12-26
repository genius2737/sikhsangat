# Gurdwaras by city: the owner's own checked list

The Gurdwaras page asks OpenStreetMap, which anyone can edit. In some cities the well-known Gurdwaras are missing there or have no proper name (critique H18: a search for Hyderabad gave four, none of them by name). The dashboard list **Gurdwaras by city** (Stories and reading) is the place for your own.

- It starts **empty**. The app and the code carry no Gurdwara, address or coordinates of their own for it.
- Each row: city, name, name in Gurmukhi (optional), address, latitude and longitude, and **who checked it, and when**. A row without that is refused. That note stays in the dashboard; the app gets the rest.
- To get the numbers for the place: open the Gurdwara on Google Maps or openstreetmap.org, copy the address of the page and paste it into **Find the numbers for me** in the form. The two numbers are filled in and a small map shows the pin to check. (A short `maps.app.goo.gl` link holds no numbers: open it first, then copy the long address.)
- In the app the rows show above the map results under "Checked by us": those within the chosen distance, and, when a city was typed, all of that city's. They show at once, before the map answers, and even when it does not. The city may be typed in any of its known spellings. The same Gurdwara is then left out of the map results.
- To hide a row, set "Show in app?" to no.

**Left for the owner:** the list itself, starting with Hyderabad.

## The search and the maps (26 Dec 2026)

- **Where is the town?** The app knows the middle of about 140 cities and their common spellings (`backend/gurdwaracities.js`, positions rounded to 2 decimals), then the towns of your own list, then asks our server, then OpenStreetMap itself.
- **Which Gurdwaras are there?** Your own list and the Historical Gurdwaras of the place show at once. The app then asks our server (`GET /api/gurdwaras/near`), which keeps what OpenStreetMap answered for each area (a point rounded to about 1 km, and the distance) and gives it at once for a week; an older answer is still given at once and read again behind it. Nobody's name, address or exact place is kept. If the server is off, slow or limited, the phone asks OpenStreetMap itself, as before.
- **The common cities are read ahead**, one a minute, so the first search there is quick too (`GURDWARA_WARM=off` on the server stops this).
- **On this page of the dashboard:** the Google map switch, which map opens first, how many areas are kept, Read the common cities now, and Clear.
- **Limits:** 40 new areas or towns per visitor and 200 in all every 10 minutes, 3000 a day; kept answers are never limited. With no `PROXY_KEY` on the live setup all visitors count as one.
- Google's map: docs/OPEN-INSIDE-APP.md.

The word Gurdwara: the map has it as Grudwara, gurudwara, Gurduara and more. The app shows "Gurdwara" for these (`shownName` in `src/gurdwaras/logic.ts`) and puts "Name on the map: ..." under it. Nothing is changed on the map itself, and no other word of a name is touched.

Code: `src/gurdwaras/checked.ts`, `src/gurdwaras/find.ts`, `src/gurdwaras/maps.ts`, `app/gurdwaras.tsx`, `app/gurdwara-map.tsx`, `backend/gurdwarafind.js`, `backend/admingurdwaras.js`, collection `city_gurdwaras` in `backend/server.js`. Tests: `src/gurdwaras/*.test.mjs`, `backend/citygurdwaras.test.js`, `backend/gurdwarafind.test.js`, `scripts/gurdwaras-web.test.mjs`.
