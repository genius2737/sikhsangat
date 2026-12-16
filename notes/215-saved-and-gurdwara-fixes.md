# Job 215: Saved and Gurdwara fixes (Duet 15 Dec, High 7 and 8 plus Mediums)

Base: redesign/base with #206 (folders), #207 (Nitnem folder) and #221 (Gurdwara details) merged in. Merge those first.
No new feat_ switch: these are bug fixes. Folder choices stay under feat_fav_folders, details under feat_gurdwara_details.

## Saved
- A saved Hukamnama keeps its date, Ang and lines (as BaniDB sent them) and opens that shabad.
- Old saves keep their key. Their lines are fetched from BaniDB for the saved date the first time Saved is opened.
  Limit: the old key used the phone's date, so outside India it can be one day away from what was on screen.
  The screen says "BaniDB's text for the date you saved". The bare key "hukamnama" has no date and still opens today's.
- The folder sheet saves as it opens; each choice is kept at once; "Not in a folder" added.
- One wording: Save / Saved, heart icon. The Pothi shabad heart keeps its own "Favourite" list while folders are off.

## Gurdwaras
- Root cause of the mosque: OpenStreetMap itself tags "Jama Masjid Jaan Mohammad" religion=sikh. Names are now checked.
- Unnamed and duplicate entries removed, also from results saved by the old version.
- The map was asked for only 120 entries in no distance order, so near ones could be cut off: now 600.
- Seconds counter, Cancel after 5 s. Timings and langar in Details, only when the map has them.
- Not changed: the dashboard's map test lists unfiltered map entries (only its query limit was matched).

## Punjabi / Hindi needing a native check
- Saved folders title: ਸੰਭਾਲੇ ਹੋਏ / सहेजे गए
- Gutkas heading: ਸੰਭਾਲੇ ਹੋਏ / सहेजे गए
- Gutkas heart: "<name> ਸੰਭਾਲੋ", "<name> ਸੰਭਾਲੇ ਹੋਏ ਵਿੱਚੋਂ ਹਟਾਓ" / "<name> सहेजें", "<name> सहेजे गए से हटाएं"
- Gutkas help line: "ਸੰਭਾਲਣ ਲਈ ਦਿਲ ਦਬਾਓ" / "सहेजने के लिए दिल दबाएं"

## Tested
- Typecheck; unit tests (gurdwaras 20 with the Amritsar fixture, saved Hukamnama 6, favourites, gutkas, store).
- Backend npm test; web journeys 26/26.
- Browser pass at 390 and 1280 px, light and dark, no console errors (map answers from the fixture, BaniDB live).
- Not tested: a real phone, real location, Android storage limits.

## Undo
Revert this PR. Saved keys are unchanged; the extra copies on the phone are then simply ignored.
