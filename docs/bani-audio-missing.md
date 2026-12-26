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

## Third pass, 26 December 2026

Looked at: SikhNet Play (catalogue and pages), SikhLive.com, the Damdami Taksaal's own site (damdamitaksal.com), Gurmat Veechar's
archive, and web search in English, Punjabi and Hindi spellings. YouTube refused our reader. Nothing was downloaded or listened to.

**Added, all pending** (with ten Nitnem rows, see [nitnem-ragis.md](nitnem-ragis.md)):

| Bani (BaniDB id) | Reciter | Page | Length |
|---|---|---|---|
| Laavan (11) | Bhai Jarnail Singh (Damdami Taksal) | damdamitaksal.com, Bani, Bhai Jarnail Singh, Sundar Gutka, 18 Laawan | not on that page; the same recording at Gurmat Veechar: 2:26 |
| Akal Ustat Chaupai (8) | Parminder Singh (Australia) | play.sikhnet.com/track/akal-ustat-chaupai | 3:33 |
| Kuchaji (14) | Parminder Singh (Australia) | play.sikhnet.com/track/kuchajji | 7:28 |
| Suchaji (15) | Parminder Singh (Australia) | play.sikhnet.com/track/suchajji | 4:37 |
| Gunvanti (16) | Parminder Singh (Australia) | play.sikhnet.com/track/gunwanti | 3:18 |

`backend/baniaudio.js` learned Laavan, Kuchaji, Suchaji and Gunvanti, only as the whole title, so "Laavan Anand Karaj" and the like still match nothing.

**Found, but the owner's test keeps the name out** ("Chandi Di Vaar", "Savaiye Mahalle Pehle Ke", "Sri Mukhvak Savaiye", "Sukhmana Sahib"):

| Bani | Reciter | Page | Length |
|---|---|---|---|
| Chandi di Vaar (13) | Giani Partap Singh (Sri Hazoor Sahib) | play.sikhnet.com/track/chandi-di-vaar-618-dussehra-path-mahatam | 19:07 |
| Savaiye Mukhvak (79, 80) and Savaiye Mahalle 1 to 5 (81 to 85) | Giani Bhupinder Singh | damdamitaksal.com, Bani, Giani Bhupinder Singh, tracks 29 to 34 (one page each; 34 seen only as a link) | not given |
| Sukhmana Sahib (32) | Bhai Jarnail Singh | Gurmat Veechar, Gurbani Ucharan, Bhai Jarnail Singh, Beant Banis | 45:52 |

Gurmat Veechar is an archive, not the reciter's or the institution's own site, so nothing from it is in Paath audio. The same folder has Phunhe, Chaubole, the Savaiye, Salok
Mahalla 9 and Aarti by the same reciter. More of the Taksaal's own pages: Salok Mahalla 9 (track 19) and Akaal Ustat by Giani Palwinderpal Singh Buttar.

**Still nothing official:** Gur Mantar (1; Gurmat Veechar has only three long Sarbloh Granth sessions), Ath Chandi Charitar (12), Sri Bhagauti Astotar (25, 26; only the 1:53 track below), Baareh Maha Savaiya
(28; only the 1:13 track below), Birharhe (42), Ruti (45), and the bhagat bani and Vaaran listed under "Not found". Dukh Bhanjani Sahib (36): only the two Surinder Singh Matharoo pages below;
podcasts and videos of it by others name no reciter's or label's own page we could open.

### Missing parts of the long katha series

Read from the SikhNet catalogue (parts inside a joined track such as "Pauri 08-09" are not missing):

| Series | Missing | Found |
|---|---|---|
| Bhai Pinderpal Singh, Ramkali Ki Vaar, parts 1 to 10 | 7 | **Yes**: Gurmat Veechar has parts 01 to 11, so 7 and also 11: gurmatveechar.com/audios/Katha/02_Present_Day_Katha/Bhai_Pinderpal_Singh_%28Ludhiane_wale%29/Ramkali_Ki_Vaar_Viakhya/Bhai.Pinderpal.Singh--Ramkali.Ki.Vaar.Part.07.mp3 (58.94 MB) |
| Giani Pooran Singh, Kalki Avtar Katha, 1 to 62 | 52 | No. Gurmat Veechar goes from 51 to 53 as well, so it was probably never published or the numbers skip |
| Giani Sant Singh Maskeen, Ghallughara 1984, 1 to 19 | 16 | No: the SikhNet album page has the same gap |
| Gyani Sahib Singh (Markanda), Japji pauris | 23, 24 | No. The album page has three tracks called only "Jap Ji Sahib" (5:45, 27:00, 11:26), which may be them: listen |
| Giani Hardip Singh, Sahiskriti Saloks, 1 to 21 | 5, 6 | No |
| Giani Sant Singh Maskeen, Jaap Sahib Katha (Vyakhya list) | 03 | No: the archive's folder has 01, 02, 04, 05, 06, 07 |
| Dr Surjeet Singh, Bhai Veer Singh Ji, 1 to 84 | 11 to 14, 31 | No |
| Bhai Sahib Singh, Gurbani Veechaar, 1 to 18 | 3 to 7 | No |
| Veer Bhupinder Singh, Sohela Vichar, 1 to 61 | 16 to 22, 29 to 33, 36 to 47, 50 to 56 | Not searched part by part |

Part 7 is not in the seed. The Vyakhya list shows a row to everybody while it still "needs review", so a new row there would not
wait for the owner. To use it: dashboard, Vyakhya, Add, with the link above (Ang 947 to 968).

### The 6 dead Library links and the cut-short dhadi recording

No row was hidden, removed or changed. The replacement pages were opened; the audio itself was not tried.

| Library row | Working official page | State |
|---|---|---|
| Brahm Da Gyan Part-02, four times under Giani Thakur Singh (6a0404379e3d, c383ce1e7be6, cc69c3f8decf, dd6e47ca9e98) | **Not his katha at all.** SikhLive's page of his Anand Sahib carries a leftover link to a file of another album, and that link leads nowhere (the other three albums most likely the same). The real recording is Sant Singh Maskeen's: sikhlive.com/sant%20maskeen%20ji/MP3--2045-BRAHM%20DA%20GYAN%20%5BGIANI%20SANT%20SINGH%20MASKIN%5D/Brahmgyan1.html (6 parts) | Added to Katha links as "needs review" (`katha-sikhlive-maskeen-brahm-da-gyan`): shown only once the owner sets it to shown |
| Anand Sahib Viakhya Part 11, Giani Thakur Singh (282f8ad5ca26) | SikhLive's page still lists the same address that answered 404. Gurmat Veechar has the whole series, 12 parts: gurmatveechar.com/audios/Katha/02_Present_Day_Katha/Giani_Thakur_Singh_%28Patiala_wale%29/Anand_Sahib/Giani.Thakur.Singh--Anand.Sahib.Viakhya.Part.11.mp3 (9.25 MB) | Ready to paste; not in the seed (see Vyakhya above) |
| "Bhai Nirmal Singh Khalsa - GurmatChanan.com" (92508a50599d), file "Baajigar Dank Bajayee" | play.sikhnet.com/track/baajigar-dank-bajayee: Bhai Nirmal Singh, 12:20 | Ready to paste; the starter Kirtan list takes no waiting rows |
| Parsang Bibi Rajni, Kavishr Jarnail Singh Sabhrawa (b6b6c10023a0; ends at 1,427 of 3,099 s) | The SikhLive page opens and has this one file only. No whole copy of his on an official page. Others tell the same story: Bhai Pinderpal Singh (play.sikhnet.com/album/bibi-rajni, 54:34 and 55:59) and Dhadi Akal Academy (10:07) | Nothing prepared: a different speaker is not a replacement |

## Fourth pass, 27 December 2026: the Vaaran and the Granths

A list of its own, Vaaran and Granth audio (`src/data/seed/granth_audio.json`, docs/PAATH-AUDIO.md): **223 rows, every one pending**. The pages were
opened or their addresses read on the site's own lists; nothing was downloaded, and **nobody has listened to any of them**.

| Text | Rows | What they cover |
|---|---|---|
| Bhai Gurdas Ji's Vaaran | 71 | Vaar 1 to 40, each by two readers: Bhai Bagicha Singh (40) and S. Manjit Singh (31, some with two Vaaran together) |
| Vaar of Bhai Gurdas Singh Ji | 1 | all 28 pauris |
| Dasam Bani | 116 | every page, 1 to 1428: Bhai Onkar Singh (93), Bhai Kabaal Singh (21), and two of the Zafarnama |
| Bhai Nand Lal Ji | 14 | ghazals 1 to 9 and 57, chosen couplets of the Zindagi Nama, one part of the Ganj Nama |
| Rehatname | 4 | Tankhahnama (2), Khalsa Rehitnama, Bhai Prahilad Singh Ji |
| Banis | 17 | 8, 12, 13, 32, 36, 79 to 85, 96, 101, 103, 104 (28 stands with its pages of Dasam Bani). They are here because the owner's test keeps some of these names out of Paath audio, or the source is an archive |

**Listen to these first** (marked "not checked"; each row says for what): Vaar 21, 38 and 39 by Bhai Bagicha Singh, the Vaar of Bhai Gurdas Singh Ji,
the two parts of Nihkalanki Avtar, the Zafarnama in Persian, Chandi Charitar (two short ones), Dukh Bhanjani, Ramkali Ki Vaar, ghazal 57, the
two sung ghazals, the Ganj Nama, the second Tankhahnama, the Khalsa Rehitnama and the Rehatnama of Bhai Prahilad Singh Ji.

**Still nothing:** Gur Mantar (1); a clear version for the two Bhagauti Astotar (25, 26); ghazals 10 to 56 and 58 to 63; the Rubaiyat; a whole Zindagi
Nama or Ganj Nama; Jot Bigas in Persian; the Rehatname of Bhai Daya Singh Ji, Bhai Desa Singh, Bhai Chaupa Singh and Bhai Jeevan Singh Ji, Giani Gian
Singh, and the texts from 43000; the two opening lines before Vaar 1.

**Permission:** Gurmat Veechar (129 rows) says nothing about reuse, so keep its written permission on file. SikhNet pages (5) say all rights reserved. The 89
YouTube videos play only in YouTube's own player.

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

- 1 Gur Mantar (Sarbloh Granth) (15 Suchaji and 32 Sukhmana Sahib were found on 26 Dec 2026, see the third pass);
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
