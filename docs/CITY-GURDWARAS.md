# Gurdwaras by city: the owner's own checked list

The Gurdwaras page asks OpenStreetMap, which anyone can edit. In some cities the well-known Gurdwaras are missing there or have no proper name (critique H18: a search for Hyderabad gave four, none of them by name). The dashboard list **Gurdwaras by city** (Stories and reading) is the place for your own.

- It starts **empty**. The app and the code carry no Gurdwara, address or coordinates of their own for it.
- Each row: city, name, name in Gurmukhi (optional), address, latitude and longitude, and **who checked it, and when**. A row without that is refused. That note stays in the dashboard; the app gets the rest.
- To get the numbers for the place: find it on openstreetmap.org and put it in the middle of the map; the address bar then ends in the zoom, the latitude and the longitude (`#map=18/latitude/longitude`).
- In the app the rows show above the map results under "Checked by us": those within the chosen distance, and, when a city was typed, all of that city's. They show even when the map does not answer. The same Gurdwara is then left out of the map results.
- To hide a row, set "Show in app?" to no.

**Left for the owner:** the list itself, starting with Hyderabad.

The word Gurdwara: the map has it as Grudwara, gurudwara, Gurduara and more. The app shows "Gurdwara" for these (`shownName` in `src/gurdwaras/logic.ts`) and puts "Name on the map: ..." under it. Nothing is changed on the map itself, and no other word of a name is touched.

Code: `src/gurdwaras/checked.ts`, `app/gurdwaras.tsx`, collection `city_gurdwaras` in `backend/server.js`. Tests: `src/gurdwaras/logic.test.mjs`, `backend/citygurdwaras.test.js`.
