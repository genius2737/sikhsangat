# Map points of the Historical Gurdwaras: checked against a page of each one

Checked 26 December 2026. All 26 rows of `src/data/seed/historic_gurdwaras.json` were compared with a page that gives the
place of that Gurdwara: Wikipedia (WP), World Gurudwaras, worldgurudwaras.com (WG), or SikhiWiki (SW). "Off" is the distance
between our earlier point and the page's.

**11 points were moved.** Five were more than 500 m off, among them Muktsar by 20.8 km (its latitude was 30.2867; Wikipedia's
page of the town has nearly the same wrong latitude, 30.29, in its box and 30.483 in its text). The other six stood on the
middle of the town, or on another Gurdwara nearby, and now stand on the Gurdwara itself.

| Gurdwara | Earlier point | Off | Point now | Page |
|---|---|---:|---|---|
| Darbar Sahib, Sri Muktsar Sahib | 30.2867, 74.5262 | 20.8 km | 30.4733, 74.5141 | WG, Tuti Gandi Sahib |
| Fatehgarh Sahib | 30.6634, 76.3803 | 1.7 km | 30.6522, 76.3931 | WG |
| Rori Sahib, Eminabad | 32.0420, 74.2601 | 1.2 km | 32.0475, 74.2489 | WP |
| Patalpuri Sahib, Kiratpur | 31.1866, 76.5676 | 1.0 km | 31.1779, 76.5635 | WG |
| Ber Sahib, Sultanpur Lodhi | 31.2145, 75.1948 | 960 m | 31.2165, 75.1850 | WP |
| Baoli Sahib, Goindwal | 31.3655, 75.1406 | 450 m | 31.3635, 75.1448 | WG |
| Harimandir Ji Patna Sahib | 25.5929, 85.2295 | 350 m | 25.5960, 85.2300 | WP |
| Sacha Sauda | 31.7494, 73.8001 | 260 m | 31.7509, 73.8022 | WG |
| Baba Bakala Sahib | 31.5547, 75.2659 | 200 m | 31.5557, 75.2642 | WG |
| Katalgarh Sahib, Chamkaur | 30.8972, 76.4116 | 160 m | 30.8980, 76.4129 | WG |
| Khadur Sahib | 31.4242, 75.0982 | 150 m | 31.4253, 75.0992 | WG |

**15 points stay as they were** (0 to 155 m from the page): Harmandir Sahib, Akal Takht, Damdama Sahib, Hazur Sahib, Sis Ganj,
Rakab Ganj, Tarn Taran, Kartarpur, Dera Sahib and Panja Sahib (WP); Bangla Sahib, Nankana Sahib and Janam Asthan Guru Ram Das Ji
(WG); Kesgarh Sahib (SW). Paonta Sahib's own page gives no numbers: Wikipedia's page of the town is 360 m away, and a listing
made from OpenStreetMap (gurdwara-sahib.pages.dev) is 24 m away.

**Less sure, worth a look on a satellite map**

- Fatehgarh Sahib: Wikipedia's page of the Gurdwara says 30.6261, 76.3966, about 3 km further south. It was not used: the town's
  page (30.6472, 76.3931), OpenStreetMap's (30.65, 76.39) and Rauza Sharif, which stands just north of the Gurdwara (30.6550, 76.3919),
  all agree with the point taken.
- Rori Sahib: Wikipedia's page "Gurdwara Rori Sahib" without "Eminabad" is another one, at Jahman near Lahore.
- Patna Sahib, Ber Sahib, Rori Sahib, Patalpuri Sahib and Sacha Sauda rest on one page each. OpenStreetMap's own search and Wikidata could not be opened.

**Two new rows, 27 December 2026.** Sri Darbar Sahib, Dera Baba Nanak: 32.0341, 75.0263 (WG; WP's page of the town is about 300 m away). Gurdwara Sri
Hemkund Sahib: 30.7002, 79.6160 (WP; the Google map its page refers to is about 300 m away; SW's point, 30.6408, 79.6929, is some 10 km off and was not used).

## How a server that already has the rows gets them

`backend/startersync.js` (`MOVED`) runs at every start of the server. A row whose two numbers are still exactly the ones we first
shipped takes the new point, and its "Map point:" line changes with it. A point the owner changed or emptied is left as it is,
and so are the owner's words, sources and approval. Tests: `backend/startersync.test.js`, which also checks that a starter
Gurdwara whose town is in `backend/gurdwaracities.js` stands within 12 km of it.

## The towns list

`backend/gurdwaracities.js` keeps town middles rounded to about 1 km. All rows were read through and none looked wrong. Those that belong to
a Gurdwara above were also compared with its checked point by the test. No other starter file has map points.
