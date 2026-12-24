# Bani audio: what was found, and what is still missing

Checked 24 December 2026. Scope: every row of `docs/bani-audio/bani-needs-recording.csv`, all Dasam Granth banis
(Chandi di Var, Akal Ustat, Bachittar Natak and the rest), Bhai Gurdas Ji's Vaaran and Kabit Savaiye, and the Saloks
and Shabads of Sheikh Farid Ji.

How it was done: SikhNet's own catalogue (`src/data/seed/sikhnet_play_links.json`, read 13 Dec 2026) and web searches
gave the candidates. Each candidate's SikhNet Play page was then opened (HTML only), and its title, reciter, length and
track number were read from the page's own track record. BaniDB (`GET /v2/banis/:id`) gave each bani's verse count and
pages, so a recording is only filed under a bani whose length and pages fit it. No audio was downloaded, uploaded or
copied, and no Gurbani text was typed or changed.

## Added: 24 Paath audio rows for 16 banis, all pending

They are in `src/data/seed/bani_audio.json`, added the same way as the earlier rows (see docs/PAATH-AUDIO.md). Each one
is a link to the official SikhNet Play track page, credited "SikhNet Play" and naming the reciter. They are all
**pending**: none shows in the app until the owner has the permission and presses Approve in the dashboard. The new rows
have no `stream` value, so the dashboard's Play opens the official page; the app opens that page in both cases.

| Bani (BaniDB id) | Reciter | SikhNet Play track page | Length |
|---|---|---|---|
| Shabad Hazare Patshahi 10 (5) | Giani Bhai Mehtab Singh | play.sikhnet.com/track/shabad-hazare-p-10 | 6:27 |
| Shabad Hazare Patshahi 10 (5) | Bhai Ram Singh Dhupia (Hazur Sahib) | play.sikhnet.com/track/shabad-hazare-patshahi-10 | 6:15 |
| Shabad Hazare Patshahi 10 (5) | Nihung Santhia (Dussehra paath 2019) | play.sikhnet.com/track/13-shabad-hazare-patsahi-10-dussehra-mahattam-paath-2019 | 5:35 |
| Tav-Prasad Savaiye, Deenan ki (7) | Bhai Ram Singh Dhupia (Hazur Sahib) | play.sikhnet.com/track/savaiya-deenan | 3:47 |
| Phunhe Mahalla 5 (17) | Bhagat Jaswant Singh | play.sikhnet.com/track/siri-guru-granth-sahib-190-funhey-mahalla-5-ang1361 | 15:23 |
| Chaubole Mahalla 5 (18) | Bhagat Jaswant Singh | play.sikhnet.com/track/siri-guru-granth-sahib-191-choubolay-mahalla-5-ang1363 | 4:54 |
| Shastar Naam Mala (19) | Giani Bhai Mehtab Singh | play.sikhnet.com/track/shastar-naam-mala | 4:50 |
| Shastar Naam Mala (19) | Bhai Ram Singh Dhupia (Hazur Sahib) | play.sikhnet.com/track/shastar-naam-mala-0 | 4:30 |
| Shastar Naam Mala (19) | Nihung Santhia (Dussehra paath 2019) | play.sikhnet.com/track/16-shastar-naam-mala-dussehra-mahattam-paath-2019 | 3:56 |
| Aarti Aarta (22) | Jathedar Baba Maan Singh (Guru Nanak Dal) | play.sikhnet.com/track/aarti-aarta | 28:15 |
| Aarti Aarta (22) | Nihung Santhia (Dussehra paath bhog 2018) | play.sikhnet.com/track/21-aarti-aarta-bhog-dussehra-mahatam-paath-2018 | 20:03 |
| Ardas (24) | Bhai Ram Singh Dhupia (Hazur Sahib) | play.sikhnet.com/track/ardaas-5 | 5:40 |
| Akal Ustat (29) | Bhai Sadha Singh | play.sikhnet.com/track/akal-ustat | 57:54 |
| Akal Ustat (29) | Giani Bhai Mehtab Singh | play.sikhnet.com/track/akaal-ustat-0 | 60:36 |
| Salok Mahalla 9 (30) | Bhagat Jaswant Singh | play.sikhnet.com/track/siri-guru-granth-sahib-202-salok-mahalla-9-ang1426 | 27:08 |
| Salok Mahalla 9 (30) | Bhai Pichora Singh | play.sikhnet.com/track/salok-mahala-9-0 | 15:24 |
| Ramkali Sadd (46) | Bhagat Jaswant Singh | play.sikhnet.com/track/siri-guru-granth-sahib-126-raag-ramkalee-ang923-sadd | 7:55 |
| Ugardanti (53) | Giani Bhai Mehtab Singh | play.sikhnet.com/track/ugardanti | 16:26 |
| Salok Sheikh Farid Ke (78) | Bhagat Jaswant Singh | play.sikhnet.com/track/siri-guru-granth-sahib-193-salok-sheikh-farid-ke-ang1377 | 49:29 |
| Asa di Vaar (90) | Bhai Gurmeet Singh Shant (kirtan) | play.sikhnet.com/track/asa-di-vaar-12 | 96:46 |
| Asa di Vaar (90) | Bhai Nirmal Singh (kirtan) | play.sikhnet.com/track/asa-di-vaar-24 | 79:03 |
| Ramkali ki Vaar Mahalla 3 (99) | Bhagat Jaswant Singh | play.sikhnet.com/track/siri-guru-granth-sahib-130-raag-ramkalee-ang947-ramkalee-ki-vaar-m3 | 76:21 |
| Ramkali ki Vaar Mahalla 5 (100) | Bhagat Jaswant Singh | play.sikhnet.com/track/siri-guru-granth-sahib-131-raag-ramkalee-ang957-ramkalee-ki-vaar-m5 | 69:42 |
| Ramkali ki Vaar, Rai Balvand and Satta (101) | Bhagat Jaswant Singh | play.sikhnet.com/track/siri-guru-granth-sahib-132-raag-ramkalee-ang966-ramkalee-ki-vaar-rai-balvand | 16:04 |

Bhagat Jaswant Singh's tracks are parts of his reading of the whole of Guru Granth Sahib on SikhNet Play. Only the
parts whose Ang range is the bani's own (from BaniDB) were used.

Before approving the Shastar Naam Mala rows, listen once: BaniDB 19 is only the opening part (Dasam Granth pages 717 to
718). The lengths fit that part, but nobody has listened to check.

To make these rows pass the seed test (`src/paath/audio.test.mjs`: a row's title and link must name its bani),
`backend/baniaudio.js` learned the full names of these banis: Shabad Hazare with "Patshahi 10" or "P 10", Phunhe,
Chaubole, Shastar Naam Mala, Aarti Aarta, Salok Mahalla 9, Ramkali Sadd, Ugardanti, Salok Sheikh Farid, and Ramkali ki
Vaar with M3, M5 or Rai Balvand. New cases are in `backend/baniaudio.test.js`, and every earlier case still holds. A
side effect: with Bani audio fix on, an Approved Library track under "Nitnem and Paths" with one of these names is now
offered for that bani.

## Found, but blocked by a test the owner set

`backend/baniaudio.test.js` says these exact titles must match **no** bani: "Chandi Di Vaar", "Dukh Bhanjani Sahib",
"Sri Mukhvak Savaiye", "Savaiye Mahalle Pehle Ke", "33 Savaiye", "Shabad Hazare" and "Sukhmana Sahib". So a row titled
that way cannot pass the seed test. That test was left as it is. If the owner decides these names may be matched, the
rows below are ready to add:

| Bani (BaniDB id) | Reciter | SikhNet Play track page (opened 24 Dec 2026) | Length |
|---|---|---|---|
| Chandi di Vaar (13) | Giani Bhai Mehtab Singh | play.sikhnet.com/track/chandi-di-vaar | 20:32 |
| Chandi di Vaar (13) | Sant Baba Nihal Singh Ji (Harianvela wale) | play.sikhnet.com/track/chandi-di-var | 22:41 |
| Chandi di Vaar (13) | Nihung Santhia (Dussehra paath 2019) | play.sikhnet.com/track/6-chandi-di-vaar-dussehra-mahattam-paath-2019 | 16:48 |
| Dukh Bhanjani Sahib (36) | Surinder Singh Matharoo | play.sikhnet.com/track/dukh-bhanjani-sahib-0 | 14:50 |
| Dukh Bhanjani Sahib (36) | Surinder Singh Matharoo (faster) | play.sikhnet.com/track/dukh-bhanjani-sahib-fast | 12:34 |
| Savaiye Sri Mukhvak Mahalla 5, both sets (79 and 80) | Bhagat Jaswant Singh | play.sikhnet.com/track/siri-guru-granth-sahib-194-swaiye-mukhbakya-mahalla-5-ang1385 | 28:43 |
| Savaiye Mahalle Pehle Ke (81) | Bhagat Jaswant Singh | play.sikhnet.com/track/siri-guru-granth-sahib-195-swaiye-mahalla-1-kay-ang1389 | 10:30 |
| Savaiye Mahalle Dooje Ke (82) | Bhagat Jaswant Singh | play.sikhnet.com/track/siri-guru-granth-sahib-196-swaiye-mahalla-2-kay-ang1391 | 12:59 |
| Savaiye Mahalle Teeje Ke (83) | Bhagat Jaswant Singh | play.sikhnet.com/track/siri-guru-granth-sahib-197-swaiye-mahalla-3-kay-ang1392 | 28:10 |
| Savaiye Mahalle Chauthe Ke (84) | Bhagat Jaswant Singh | play.sikhnet.com/track/siri-guru-granth-sahib-198-swaiye-mahalla-4-kay-ang1396 | 80:49 |
| Savaiye Mahalle Panjve Ke (85) | Bhagat Jaswant Singh | play.sikhnet.com/track/siri-guru-granth-sahib-199-swaiye-mahalla-5-kay-ang1406 | 24:18 |

The Mukhvak track holds both sets (79, Ang 1385 to 1387, and 80, Ang 1387 to 1389) in one recording.

## Found, but these works have no BaniDB bani id

A Paath audio row needs a BaniDB bani id (1 to 999), and these works have none: the app reads them by source and page
(`src/sources/logic.ts`). Adding them needs a new kind of row (by source and page), which is a design decision for the
owner. The official pages found:

- **Bachittar Natak**: Giani Bhai Mehtab Singh, play.sikhnet.com/track/bachittar-natak (80:33, whole); Nihung Santhia,
  play.sikhnet.com/track/3-selections-sri-bachittar-natak-dussehra-mahattam-paath-2019 (17:27, selections only); Giani
  Partap Singh (Sri Hazoor Sahib), play.sikhnet.com/track/bachitarnatak-318-dussehra-path-mahatam (19:47, part 3 of 18).
- **Chandi Charitar** (the long ones, not BaniDB 12): Giani Bhai Mehtab Singh, play.sikhnet.com/track/chandi-charitar
  (33:54); Nihung Santhia, play.sikhnet.com/track/4-chandi-charitar-ukati-bilas-dussehra-mahattam-paath-2019 (Ukat Bilas,
  59:12) and play.sikhnet.com/track/5-chandi-charitar-doosra-dussehra-mahattam-paath-2019 (the second, 41:56).
- **33 Savaiye**: Giani Bhai Mehtab Singh, play.sikhnet.com/track/33-suyie (11:01); Bhai Ram Singh Dhupia (Hazur
  Sahib), play.sikhnet.com/track/tetti-sawaiye (11:17).
- **Bhai Gurdas Ji's Vaaran**: no complete official reading was found. Partial: the SikhNet playlist "Devotional - Bhai
  Gurdaas Ji", play.sikhnet.com/playlist/devotional-bhai-gurdaas-ji, and Bhai Gurcharan Singh Fakar's "Waara Bhai Gurdas
  Ji" tracks, play.sikhnet.com/artist/bhai-gurcharan-singh-fakar (sung; some are katha). Both pages open.
- **Kabit Savaiye (Bhai Gurdas Ji)**: nothing found. SikhNet's catalogue has only Dasam Granth "Tav Prasad Kabit"
  katha, which is a different work.
- **Shabads of Sheikh Farid Ji** (Asa and Suhi): no reading of the shabads as a set. Kirtan of single shabads, for
  example play.sikhnet.com/track/fareedhaa-galeeeae-chikarr-dhoor-ghar-naal-piaarae-naehau (Bhai Jagjit Singh Yogi and
  Bhai Harpal Singh, 8:00); the artist page play.sikhnet.com/artist/baba-farid-ji. Shabads have no bani id either.

## Moved out of the Paath links list (24 Dec 2026), pending owner approval

`src/data/seed/paath_links.json` had 17 SikhNet `/track/` rows (status "needs review"). Starter link lists may not hold
track or album links (`backend/officiallinks.test.js`), so the rows moved:

- **Into `src/data/seed/bani_audio.json`** (permission pending, shown only after the owner approves): Akaal Ustat (29) by
  Giani Bhai Mehtab Singh and by Giani Parwinderpal Singh Buttar, and Jaap Sahib (4), Dussehra Mahattam Paath 2019, by
  Nihung Santhia. Their titles and links name the bani, which that list requires.
- **Kept here**, because a Paath audio row needs a BaniDB bani id and the seed tests require the title and link to name
  that bani (the Chandi Di Vaar title is refused on purpose, see above). Title, credit and link are unchanged, all
  "SikhNet (play.sikhnet.com)", checked 2026-12-24. Once the owner decides how these are filed (a row kind by source and
  page), they can be added:

| Title | Link |
|---|---|
| Bhai Gurdas Ji Vaaran (Bhai Gurcharan Singh Fakar) | https://play.sikhnet.com/track/vaara-bhai-gurdas-ji-0 |
| Bhai Gurdas Ji Vaaran, Pauri 19 and 20 (Bhai Gurcharan Singh Fakar) | https://play.sikhnet.com/track/vaara-bhai-gurdas-ji-pauri-19-20 |
| Bhai Nand Lal Ji, full recording (Sant Sujan Singh) | https://play.sikhnet.com/track/bhai-nand-lal-ji-full-recording |
| Bhai Nand Lal Ji, Deen Duniya (Bhai Manpreet Singh Mehatpur Wale) | https://play.sikhnet.com/track/deen-duniya-gazal-bhai-nand-lal-ji |
| Bhai Nand Lal Ji, Dil Agar, Diwan-e-Goya (Parminder Singh, Australia) | https://play.sikhnet.com/track/ghazal-dil-agar-bhai-nand-lal-goya-diwan-e-goya |
| Bachittar Natak (Giani Bhai Mehtab Singh) | https://play.sikhnet.com/track/bachittar-natak |
| Bachittar Natak, Dussehra Path Mahatam 3 of 18 (Giani Partap Singh) | https://play.sikhnet.com/track/bachitarnatak-318-dussehra-path-mahatam |
| Selections from Bachittar Natak, Dussehra Mahattam Paath 2019 (Nihung Santhia) | https://play.sikhnet.com/track/3-selections-sri-bachittar-natak-dussehra-mahattam-paath-2019 |
| Chandi Di Vaar (Giani Bhai Mehtab Singh) | https://play.sikhnet.com/track/chandi-di-vaar |
| Chandi Di Vaar, part 1 (Bhai Balbir Singh) | https://play.sikhnet.com/track/chandi-di-vaar-part-1 |
| Chandi Di Vaar, part 2 (Bhai Balbir Singh) | https://play.sikhnet.com/track/chandi-di-vaar-part-2 |
| Selections from Giaan Parbodh, Dussehra Mahattam Paath 2019 (Nihung Santhia) | https://play.sikhnet.com/track/7-selections-giaan-parbodh-dussehra-mahattam-paath-2019 |
| Selections from Chaubis Avtar, Dussehra Mahattam Paath 2019 (Nihung Santhia) | https://play.sikhnet.com/track/8-selections-chaubis-avtar-dussehra-mahattam-paath-2019 |
| Selections from Raam Avtar, Dussehra Mahattam Paath 2019 (Nihung Santhia) | https://play.sikhnet.com/track/9-selections-raam-avtar-dussehra-mahattam-paath-2019 |

## Candidates not added: not sure they fit the bani

| Bani (BaniDB id) | Candidate (page opened 24 Dec 2026) | Why not added |
|---|---|---|
| Akal Ustat Chaupai (8) | Giani Thakur Singh, play.sikhnet.com/track/audioaudio-tagstitle-2 (1:41) | The page's link does not name the bani, so the seed test refuses it. It could be added in the dashboard. |
| Ath Chandi Charitar (12) | none | BaniDB 12 is a 26-verse passage on one page; every Chandi Charitar recording found is a whole Chandi Charitar. |
| Sri Bhagauti Astotar (25, 26) | Giani Bhai Mehtab Singh, play.sikhnet.com/track/bhagauti-ashtoter (1:53) | Which version (Panth Prakash, 54 verses, or Hazoor Sahib, 40) is not said, and 1:53 is short for either. Listen first. |
| Baareh Maha Savaiya (28) | Giani Bhai Mehtab Singh, play.sikhnet.com/track/baarahmaha (1:13) | 1:13 is too short for the 54 verses of BaniDB 28. Listen first. |
| Laavan (11) | Master Darshan Singh, four separate tracks: lavan-har-pehilaree, har-doojaree-laav-sat-guru, har-tejaree-laav-man, har-chotharee-laav-man | No single page holds all four laavan; one row has one link. |
| Kuchaji (14) | Parminder Singh (Australia), play.sikhnet.com/track/kuchajji (7:28); Giani Amolak Singh, play.sikhnet.com/track/kuchajee-jinee-sakhee-sahu-raaviaa-bhai-harpreet-singh-toronto (13:47) | Sung; whether it is the whole bani is not known. The second names another reciter in its title and may be santhya. |
| Gunvanti (16) | Giani Amolak Singh, play.sikhnet.com/track/gunvantee-jo-dheesai-gursikharaa-bhai-harpreet-singh-toronto (5:37) | Names another reciter in its title; reading, santhya or kirtan is not clear. |
| Ghoriaan (40) | Bhai Gagandeep Singh (Sri Ganganagar), play.sikhnet.com/track/ghoriyan (22:15) | Kirtan; whether it is the whole bani is not known. |
| Karhale (41) | Parminder Singh (Australia), play.sikhnet.com/track/karhalay-mann-pardesia (13:46) | Kirtan; whether both karhale are sung is not known. |
| Gauri ki Vaar Mahalla 5 (89) | Bhagat Jaswant Singh, play.sikhnet.com/track/siri-guru-granth-sahib-045-raag-gauri-ang318 (38:11, Ang 318 to 323) | Fits the bani's pages, but the title does not name the bani, so the seed test refuses it. Could be added in the dashboard. |
| Raag Sorath, bhagat bani (59) | Bhagat Jaswant Singh, play.sikhnet.com/track/siri-guru-granth-sahib-088-raag-sorath-ang654 (32:17, Ang 654 to 659) | Same: fits, but the title does not name the bani. Ang 654 is shared with the end of the Vaar, so listen to where it starts. |
| Raag Dhanasri, bhagat bani (60) | Bhagat Jaswant Singh, play.sikhnet.com/track/siri-guru-granth-sahib-093-raag-dhanasri-ang691 (32:10, Ang 691 to 695) | Same as above. |
| Kanre ki Vaar Mahalla 4 (107) | Bhagat Jaswant Singh, play.sikhnet.com/track/siri-guru-granth-sahib-182-raag-kanra-ang1312 (43:41, Ang 1312 to 1318) | Same, and it ends with Bhagat Namdev Ji's shabad of Ang 1318 (BaniDB 75). |

Inside longer Bhagat Jaswant Singh tracks (each opened), where the track starts with the bani but goes on into the
next ones: Bavan Akhri Kabir Ji (39), Thitti Kabir Ji (47) and Gauri Vaar Kabir Ji (50) in track 048 (Ang 340);
Patti Likhi (43) and Patti Mahalla 3 (44) in track 060 (Ang 432); Thiti Mahalla 1 (48) and Vaar Sat (51) in track 115
(Ang 838); Vanjara (52) in track 012 (Ang 81); Thiti Gauri Mahalla 5 (49) in track 042 (Ang 296); Asa di Vaar (90, the
pauris only) in track 064 (Ang 462); Maru Vaar Mahalla 5 (103) in tracks 150 and 151 (Ang 1094). Not added: one row
should be one bani.

## Not found

No official recording of the bani alone was found for these rows of `bani-needs-recording.csv`:

- 1 Gur Mantar (Sarbloh Granth), 15 Suchaji, 32 Sukhmana Sahib (the search found only Sukhmani Sahib);
- 42 Birharhe, 45 Ruti (only shabads that share words with these banis);
- the bhagat bani of each raag: 55 Sri Raag, 56 Gauri, 57 Asa, 58 Gujri, 61 Jaitsri, 62 Todi, 63 Tilang, 64 Suhi,
  65 Bilaval, 66 Gond, 67 Ramkali, 68 Mali Gaura, 69 Maru, 70 Kedara, 71 Bhairau, 72 Basant, 73 Sarang, 74 Malar,
  75 Kanra, 76 Prabhati (each sits inside a longer track of Bhagat Jaswant Singh's reading and SikhNet's own
  page-by-page reading, together with other banis);
- the Vaaran: 86 Sri Raag, 87 Majh, 88 Gauri Mahalla 4, 91 Gujri Mahalla 3, 92 Gujri Mahalla 5, 93 Bihagra,
  94 Vadhans, 95 Sorath, 96 Jaitsri, 97 Suhi, 98 Bilaval, 102 Maru Mahalla 3, 104 Basant, 105 Sarang, 106 Malar (the
  same: only inside longer tracks);
- Kabit Savaiye of Bhai Gurdas Ji (above).

For these, the places to ask stay as in the CSV: SikhLive.com, SikhNet Play (the reciter or SikhNet), Amritvela Trust,
or a local gurdwara or ragi jatha that records its own paath.
