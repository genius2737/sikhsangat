# Kirtan karaoke line timing: grade A and grade B (8 Dec 2026)

**Short answer.** Of 312 recordings, **150 are A and 162 are B**. The app plays both the same way; only the list says "grade A" or "grade B". But B is not empty of meaning: on a typical B recording a line is lit for less of the time. Some B could become A with a method already in the repo, but **nothing here was checked by ear**, so an A is not proof of better timing. Nothing was published.

## What decides the grade

An automatic check in `scripts/kirtan-sync/kirtan-lines.cjs` (`GRADE`). One speech model listens to the recording; there is **no second timing method** to agree with. A needs all five. Missing any one gives B (if the B limits pass), else C, which is never shown.

| Check | In plain words | A needs | B needs |
| --- | --- | --- | --- |
| conf | how clearly the model hears the letters of the matched lines (0 is perfect) | -0.8 or higher | -1.1 or higher |
| cover | share of the singing it hears that falls on a lit line | 55% or more | 35% or more |
| control | the chosen shabad fits this many times better than unrelated shabads | 4 or more | 2.5 or more |
| margin | how well the next best shabad fits, compared with the chosen one | 0.5 or less | 0.7 or less |
| lines | number of times a line is lit | 6 or more | 4 or more |

Each single lit line must pass the same minimum test in A and in B.

## Counts

| | A | B |
| --- | --- | --- |
| Recordings | 150 | 162 |
| Time with a line lit (median) | 42% | 29% |
| Longest stretch with no line lit (median) | 80 s | 127 s |

The time not lit includes instrumental music, so it is not all missed singing.

| Why B (one recording can fail several) | B recordings | Only reason | What the listener may see |
| --- | --- | --- | --- |
| cover | 104 | 47 | Yes. More singing with no lit line: the last line stays on screen, dimmed |
| conf | 83 | 37 | Perhaps. Higher chance that a line lights early, late or wrongly. Not measured |
| control | 34 | 11 | Perhaps. Higher chance the whole shabad is wrong. Not measured |
| margin | 26 | 1 | Perhaps. Another shabad fits nearly as well |
| lines | 6 | 2 | Yes. Very few lines light at all |

98 B recordings fail one check, 40 fail two, 21 fail three, 3 fail four. All 312 stored grades match today's rule.

**About the label.** The player always says the timing comes from "an automatic audio check (not listened through)". The exact words "Timing not verified" appear only when `feat_karaoke_library` is on; it is off by default and not set in the I: copy of the app's config.

## Experiment: 10 B recordings, redone on a copy

10 B recordings picked at random (seed 60). Same grading code and limits. CPU, one at a time.

- **default:** the recording as it is, 1 s context between model pieces.
- **5 s:** `TIMING_CONTEXT_S=5`, already in `scripts/timing/engine.py`.
- **voice only:** instruments removed first (`scripts/timing/separate.py`).

Grade, with the share of time a line is lit.

| Recording | now (B, failed) | lit now | default | 5 s | voice only |
| --- | --- | --- | --- | --- | --- |
| 7ce305082980 | conf | 30% | B 34% | A 43% | B 21% |
| 760c03f64d5f | cover | 17% | B 20% | B 15% | A 46% |
| e96875aa49c8 | cover | 38% | B 31% | A 46% | B 39% |
| 42d6d45f3561 | conf | 48% | A 51% | A 54% | A 59% |
| 6f613ca87170 | cover | 22% | B 15% | B 16% | A 32% |
| 59642befe8d8 | control | 47% | A 40% | A 39% | A 53% |
| bd8714a8cb80 | conf, cover | 23% | B 19% | B 18% | B 31% |
| b785c2fdba9c | control | 38% | C 32% | A 60% | A 47% |
| 87a70653c0cf | conf, cover, margin | 18% | C 11% | C 15% | C 10% |
| 0b976dec3581 | cover | 17% | B 17% | B 22% | A 43% |

| Of 10 | default | 5 s | voice only |
| --- | --- | --- | --- |
| A | 2 | 5 | **6** |
| B | 6 | 4 | 3 |
| C | 2 | 1 | 1 |
| Median time lit (now 27%) | 26% | 31% | 41% |
| Average minutes per recording, this busy PC | not compared | 6 | 11 |

What to keep in mind:

- **The grade is fragile.** Redoing with default settings already moved 4 of 10 (2 up to A, 2 down to C). The original model runner was not where the code expects it, so this run used the repo's runner with the same model file; the two are not identical.
- **The screen would change.** All 30 runs found the same shabad. But of the time a line is lit now, voice only lights the same line for a median 68% (range 31% to 91%), another line for up to 16%, and nothing for the rest. Which is right is unknown without listening.
- **Voice only changes one yardstick.** With the music gone, "cover" is counted over a different set of moments.
- **Do not pick the best of three per recording.** That would raise the number of A without showing better timing.
- 10 recordings is a small sample. "About 6 in 10" could easily be 3 or 9 in 10 over all 162.

## What I suggest (owner decides)

1. Leave the live timing as it is.
2. Listen to a few recordings where voice only differs from now, for example 760c03f64d5f, 0b976dec3581 (became A) and 7ce305082980 (stayed B, much less lit).
3. If voice only is right by ear, run it for all 162 on a copy (about 30 hours at the speed seen here), and check by ear again before publishing.

New timings, not published: `I:\Gurbani App Data\timing-60\<default is ctx1, ctx5, vocals>\<id>\` (`lines.json`, `report.txt`).
To redo: `scripts/kirtan-sync/grade-report.cjs` (counts) and `grade_retry.py` (experiment).

## All B recordings and why

The number after each check is the value measured; the A limit is in the first table.

| id | recording | failed A checks (value) |
| --- | --- | --- |
| 010229b0e52e | Sun Sakhiye Meri Neend Bhali (Bakshish Singh (Patiala Wale) (Hazoori Ragi Sri Darbar Sahib Amritsar)) | conf -0.854, cover 0.511, margin 0.569 |
| 030e7ca82758 | Bhai Bakshish Singh(Puratan) (Bakshish Singh (Puratan) (Ex Hazoori Raagi Darbar Sahib,Amritsar)) | cover 0.485, lines 5 |
| 03924dec010d | Pawat Raliya Joban Baliya (Balbir Singh (Hazoori Ragi Sri Darbar Sahib Amritsar)) | conf -0.828 |
| 03ee44d32c24 | Jup Man Satnam Sadda Satnam (Raag Dnasri Mahalla 4) (Balbir Singh (Hazoori Ragi Sri Darbar Sahib Amritsar)) | conf -0.811, cover 0.457 |
| 0408f9e1590a | Gobind Gopal Laal (Anoop Singh (Una Sahib Wale)) | cover 0.524, control 3.85 |
| 06267336a03f | Raam Raam Bol Raam Raam (Raag Basant, Dhamar) (Avtar Singh Ragi) | conf -0.915 |
| 06f08fecef5b | Mere Lalan Ki Sobha (Raag Kalyaan Mahalla 5) (Balbir Singh (Hazoori Ragi Sri Darbar Sahib Amritsar)) | cover 0.435, margin 0.524 |
| 0773da4a74bf | Bhajj Balbir Brahm Sukh Saagra (Balbir Singh (Hazoori Ragi Sri Darbar Sahib Amritsar)) | cover 0.381 |
| 098bca0120cb | Dukh Tade Jaa Visar Jaavei (Bakshish Singh (Patiala Wale) (Hazoori Ragi Sri Darbar Sahib Amritsar)) | conf -0.867, cover 0.37, margin 0.598 |
| 0afd6c536c35 | So Simre Jin Aap Simraye (Anoop Singh (Una Sahib Wale)) | conf -0.857, cover 0.461 |
| 0b976dec3581 | Sooraj Kiran Mile (Anoop Singh (Una Sahib Wale)) | cover 0.427 |
| 0c3e385adf3d | Beanta Beant Gun Tere (Anoop Singh (Una Sahib Wale)) | cover 0.441 |
| 0e2bf8d17fad | Ulhano Mai Kahoo Na Diyo (Natt Narayan Mohalla 5 Ang 978) (Balbir Singh (Hazoori Ragi Sri Darbar Sahib Amritsar)) | conf -0.864, cover 0.478 |
| 0f75f4367867 | Chaadh Re Mann Baura (Aaisi Marni Jo Mare) | conf -0.809 |
| 103a3a58a20c | Ona Pyara Rabb (Bakshish Singh (Patiala Wale) (Hazoori Ragi Sri Darbar Sahib Amritsar)) | conf -0.834 |
| 1238c54d99cb | Daras Tere Ki Pyaas (Anoop Singh (Una Sahib Wale)) | conf -0.959, cover 0.403 |
| 157ba57967a0 | Bhai Bakshish Singh(Puratan) (Bakshish Singh (Puratan) (Ex Hazoori Raagi Darbar Sahib,Amritsar)) | cover 0.511 |
| 1ef853440b04 | Wadh Sukh Rainarhiye Priya Prem Laga (Bakshish Singh (Hazoori Ragi)) | conf -0.906, cover 0.541, control 3.33 |
| 21ded506fbee | So Manga Daan Gusaiyaa (Ashupreet Kaur) | conf -0.801 |
| 232225215582 | Aisaa Gyaan Bichaar Mana (Raag Bhairon, Teen Taal) (Avtar Singh Ragi) | conf -0.874 |
| 24e4f4422df4 | Ram Ko Naam Japo Din Raati (Amrik Singh Zakhmi) | conf -0.803, cover 0.517 |
| 2600bb886093 | Aate Pritam Man Mohna (Raag Bihagra Mahalla 5) (Balbir Singh (Hazoori Ragi Sri Darbar Sahib Amritsar)) | cover 0.432 |
| 2622e684ffc1 | Man Bedhaya Dayal Seti Meri Mayi (Bilawal Mohalla 1 Ang 795) (Balbir Singh (Hazoori Ragi Sri Darbar Sahib Amritsar)) | conf -0.897, cover 0.435 |
| 26b9e0e41ca3 | Mereh Jeeariya Pardesia (Raag Aasa Mahalla 1) (Balbir Singh (Hazoori Ragi Sri Darbar Sahib Amritsar)) | conf -0.899, cover 0.507 |
| 26cece04728a | Bhai Bakshish Singh(Puratan) (Bakshish Singh (Puratan) (Ex Hazoori Raagi Darbar Sahib,Amritsar)) | conf -0.814 |
| 28bc81125212 | Ek Hi Ek Anek Hoye Bisthareo (Baawli) | control 3.97 |
| 2b52320ae767 | Jap Man Jaganath Jagdisro (Raag Sarang Mahalla 4) (Balbir Singh (Hazoori Ragi Sri Darbar Sahib Amritsar)) | cover 0.398 |
| 306910339406 | Udeeni Udeeni (Anoop Singh (Una Sahib Wale)) | conf -0.843, cover 0.464 |
| 330e1d501a2c | Har Bin Reh Na Saka (Anoop Singh (Una Sahib Wale)) | cover 0.446 |
| 34aa142bf130 | Sunho Mere Meeta (Anoop Singh (Una Sahib Wale)) | conf -0.957, cover 0.486 |
| 34f3cbb5b438 | Mohe Na Bisaro Main Jann Tera (Anoop Singh (Una Sahib Wale)) | conf -0.822 |
| 388df2eeffcd | Paap Kamavdeya Tera Koi Na Beli Ram (Anoop Singh (Una Sahib Wale)) | conf -0.833 |
| 39cadeb96644 | Mela Sanjogi Raam (Anoop Singh (Una Sahib Wale)) | conf -0.826 |
| 3a79f0ba295d | Saayia (Anoop Singh (Una Sahib Wale)) | conf -0.909 |
| 3b90124115f1 | Man Kahan Bisariyo Raam Naam (Basant Mohalla 9 Basant Hindol) (Balbir Singh (Hazoori Ragi Sri Darbar Sahib Amritsar)) | conf -0.896, control 3.03 |
| 3c736b8f234f | Dhann Dhann Karoh (Balbir Singh (Hazoori Ragi Sri Darbar Sahib Amritsar)) | cover 0.496 |
| 419a1fda5116 | Bin Har Bhajan Naahi Chhutkara (Bakshish Singh (Patiala Wale) (Hazoori Ragi Sri Darbar Sahib Amritsar)) | conf -0.86, margin 0.509 |
| 41a5896adc2d | Khair Deejei Bandgi (Bakshish Singh (Patiala Wale) (Hazoori Ragi Sri Darbar Sahib Amritsar)) | cover 0.472 |
| 42284811b917 | Koi Bole Raam Raam (Anoop Singh (Una Sahib Wale)) | cover 0.469 |
| 42d6d45f3561 | Aisa Prabh Tyaag Avar Kat Laagh (Anoop Singh (Una Sahib Wale)) | conf -0.802 |
| 43827e062897 | Waddi Teri Wadyaee (Raag Soohi Mahalla 3) (Balbir Singh (Hazoori Ragi Sri Darbar Sahib Amritsar)) | cover 0.491 |
| 44338fa24b39 | Kar Kirpa Karho Prabh Daat (Anoop Singh (Una Sahib Wale)) | conf -0.806, control 3.46 |
| 450fce0fc279 | Panch Sakhi Mil Mangal Gaya (Bakshish Singh (Patiala Wale) (Hazoori Ragi Sri Darbar Sahib Amritsar)) | cover 0.413 |
| 4604ddd3c6c1 | Teri Kudrat Tu Hi Jaanei (Bakshish Singh (Patiala Wale) (Hazoori Ragi Sri Darbar Sahib Amritsar)) | conf -0.84, cover 0.526, margin 0.625 |
| 488f69cb1a9b | Ke Tere Kimat Na Paya (Anoop Singh (Una Sahib Wale)) | conf -0.835, cover 0.426, margin 0.508 |
| 4afcc7b1ad38 | Tu Mero Pearo Ta Kaisi Bhukha (Amrik Singh Zakhmi) | conf -0.826 |
| 4cd484166461 | Bhai Bakshish Singh(Puratan) (Bakshish Singh (Puratan) (Ex Hazoori Raagi Darbar Sahib,Amritsar)) | cover 0.453, control 2.91, margin 0.651 |
| 4f31e48d6fae | Saajan Tere Charan Ki (Raag Maroo Mahalla 5) (Balbir Singh (Hazoori Ragi Sri Darbar Sahib Amritsar)) | cover 0.375 |
| 5015a7b585a5 | Mouko Tu Na Bisare (Anoop Singh (Una Sahib Wale)) | cover 0.469 |
| 52fc4483e0da | Bhai Bakshish Singh(Puratan) (Bakshish Singh (Puratan) (Ex Hazoori Raagi Darbar Sahib,Amritsar)) | control 2.68 |
| 541180b6f93e | Tujh Bin Ghari Na Jivna (Anoop Singh (Una Sahib Wale)) | conf -0.816 |
| 547b02f71113 | Gur Bin Ghor Andhaar (Anoop Singh (Una Sahib Wale)) | cover 0.392 |
| 5513af471b54 | Saajanrda Mera Saajanrda (Bakshish Singh (Patiala Wale) (Hazoori Ragi Sri Darbar Sahib Amritsar)) | cover 0.461, margin 0.567, lines 5 |
| 55149ca0cf4c | Apne Karam Ki Gat Main Kya Janu (Gond Sri Kabir Ji Ang 870) (Balbir Singh (Hazoori Ragi Sri Darbar Sahib Amritsar)) | cover 0.37 |
| 5590b7fce410 | Mere Heare Ratan Naam Haar (Amrik Singh Zakhmi) | conf -0.903, cover 0.359 |
| 55ffe9ef4c88 | Bhai Bakshish Singh(Puratan) (Bakshish Singh (Puratan) (Ex Hazoori Raagi Darbar Sahib,Amritsar)) | cover 0.536, control 2.71 |
| 570eed076015 | Bhai Bakshish Singh(Puratan) (Bakshish Singh (Puratan) (Ex Hazoori Raagi Darbar Sahib,Amritsar)) | conf -0.828 |
| 57a8503038e1 | Tu Mera Raakha Sabni Thayi (Maaj Mohalla 5 Ang 103) (Balbir Singh (Hazoori Ragi Sri Darbar Sahib Amritsar)) | conf -0.834, cover 0.431 |
| 59642befe8d8 | Bande Bandagi Ektiaar (Anoop Singh (Una Sahib Wale)) | control 3.88 |
| 5b0b1bc9865b | Haon Kya Salahi (Aisi Preet Karo) | cover 0.484 |
| 5bd00dcc135e | Har Jio Kirpa Karho Tum Peare (Raga Sorath Mahla 3, SGGS Page 603, Raga Sorath Tal Keharva) (Avtar Singh Ragi) | conf -0.888, cover 0.388, margin 0.654 |
| 5dddcef76884 | Bhai Bakshish Singh(Puratan) (Bakshish Singh (Puratan) (Ex Hazoori Raagi Darbar Sahib,Amritsar)) | cover 0.431, control 3.71 |
| 64b41c75b71a | Inhi Loni Dekhde (Anoop Singh (Una Sahib Wale)) | margin 0.632 |
| 67c78f99692a | Ja Kau Muskal Att Baney (Anoop Singh (Una Sahib Wale)) | cover 0.441 |
| 6822eb37ff51 | Jau Tau Prem Khelan Ka Chao (Aaisi Marni Jo Mare) | control 3.02, margin 0.619 |
| 6a3abe63b748 | Sabh Kichh Ghar Mein Baahar Nahi (Anoop Singh (Una Sahib Wale)) | cover 0.518, control 3.91 |
| 6d5118c7adb6 | Bhai Bakshish Singh(Puratan) (Bakshish Singh (Puratan) (Ex Hazoori Raagi Darbar Sahib,Amritsar)) | conf -0.805 |
| 6f613ca87170 | Naam Bina Dukh Pavai (Anoop Singh (Una Sahib Wale)) | cover 0.545 |
| 6f8c8a1e2db5 | Man Preet Charan Kamlare (Anoop Singh (Una Sahib Wale)) | cover 0.39, lines 5 |
| 7050ae2db3eb | Baani Guru Guru Hai Bani (Anoop Singh (Una Sahib Wale)) | lines 4 |
| 713ac88052eb | Mil Mere Preetama Jeeo (Anoop Singh (Una Sahib Wale)) | cover 0.532 |
| 731c8cfe0352 | Bhinni Reinadhiye Chamkan Taare (Anoop Singh (Una Sahib Wale)) | cover 0.549 |
| 760c03f64d5f | Baawre Te Gyan Bichar Na Paya (Aise Kaahe Bhool Parey) | cover 0.434 |
| 767ec2e5c813 | Rangi Le Jihba (Anoop Singh (Una Sahib Wale)) | control 2.54 |
| 778981b2a801 | Mere Ram Rai Jyon Raakhe Tyon Rahiyei (Balbir Singh (Hazoori Ragi Sri Darbar Sahib Amritsar)) | cover 0.435 |
| 77ce9d2ff038 | Deen Bisariyo (Anoop Singh (Una Sahib Wale)) | cover 0.505 |
| 7b154470c7a6 | Merre Man Sev Safal Har Ghall (Pardtaal Raag Nut Narain Mahalla 4) (Balbir Singh (Hazoori Ragi Sri Darbar Sahib Amritsar)) | cover 0.453 |
| 7c345ea463d0 | Rakha Ek Hamara Suaami (Raag Bhairo Mahalla 5) (Balbir Singh (Hazoori Ragi Sri Darbar Sahib Amritsar)) | conf -0.815, cover 0.503 |
| 7ce305082980 | Mann De Ram Liya Hai Mole (Anoop Singh (Una Sahib Wale)) | conf -0.878 |
| 7fdf8296a121 | Peearhey Din Chaar Hai (Anoop Singh (Una Sahib Wale)) | cover 0.539 |
| 802a539a6258 | Roorah Man Har Rango Loraih (Raag Dhodi Mahalla 5 Ghar 4 Dupde) (Balbir Singh (Hazoori Ragi Sri Darbar Sahib Amritsar)) | cover 0.413 |
| 82740c17fbc9 | Waada Tera Darbaar (Amrit Peeo Nirmal Rasna) | cover 0.488 |
| 83fbe17e8aa9 | Man Kunchar Peelak Guru (Raag Gujri Mahalla 2) (Balbir Singh (Hazoori Ragi Sri Darbar Sahib Amritsar)) | conf -0.916, cover 0.45, margin 0.659 |
| 85460d8cfe5a | Sabna Marna Aaaya Vichhora Sabna (Anoop Singh (Una Sahib Wale)) | cover 0.49, control 3.7 |
| 860488f642b2 | Bhaj Man Mere Eko Naam (Anoop Singh (Una Sahib Wale)) | conf -0.83 |
| 87a70653c0cf | Mere Jiara (Anoop Singh (Una Sahib Wale)) | conf -0.947, cover 0.359, margin 0.583 |
| 8cae884536e0 | Ja Gur Dekha Samne (Anoop Singh (Una Sahib Wale)) | conf -0.825 |
| 8fca4959d91e | Bin Naave Jag Kamal Phire (Anoop Singh (Una Sahib Wale)) | cover 0.477 |
| 90a78a2fc254 | Bolahu Bhaiyaa Raam Naam Patit Paavano (Raag Bilaval, Teen Taal) (Avtar Singh Ragi) | control 2.98 |
| 90daa8576782 | Sant Jana Mil Har Jas Gaayo (Balbir Singh (Hazoori Ragi Sri Darbar Sahib Amritsar)) | conf -0.838, cover 0.471 |
| 9248b0127126 | Baleyo Chiraag (Anoop Singh (Una Sahib Wale)) | conf -0.971 |
| 92f14bc92882 | Naraaet Nidas Kahey (Balbir Singh (Hazoori Ragi Sri Darbar Sahib Amritsar)) | control 3.62 |
| 9436e9ab6385 | Sarni Aayo Naath Nidhan (Raag Kedara, Panj Taal) (Avtar Singh Ragi) | conf -0.874, cover 0.362, control 3.08 |
| 94ae7cf84093 | Paath Shri Anand Sahib (Anoop Singh (Una Sahib Wale)) | control 3.4 |
| 963a24ab6c20 | Pritam Dei Milai (Anoop Singh (Una Sahib Wale)) | conf -0.895, cover 0.443 |
| 9c92449bae7a | Sada Sada Japi Tera Naam (AMRIT NAAM NIDHAAN HAI) | cover 0.515 |
| 9d02997fc7da | Eh Ardas Hamari Suami (Anoop Singh (Una Sahib Wale)) | cover 0.469 |
| 9dff06ee0b88 | Tuu Beaant Ko Virla Jaane (Raag Wadhans Mahalla 5) (Balbir Singh (Hazoori Ragi Sri Darbar Sahib Amritsar)) | conf -0.803 |
| 9f9cdc2af0e7 | Koi Bole Ram Ram Koi Khudaye (Anoop Singh (Una Sahib Wale)) | conf -0.816, cover 0.544 |
| a0a7b95f3792 | Merey Jearia Pardesiyan (Anoop Singh (Una Sahib Wale)) | conf -0.924, cover 0.427, margin 0.613 |
| a0bb4c110a84 | Aaj Hoon Samajh Kach Bigrayo Nihi (Anoop Singh (Una Sahib Wale)) | cover 0.508 |
| a108171188d3 | Vaid Bulaya Vedagge (Bakshish Singh (Hazoori Ragi)) | conf -0.817 |
| a31171b3ca5a | Hath Na Laye Kasumbhre (Baba Bolte Te Kahan Gaye) | conf -0.827, cover 0.508, margin 0.68 |
| a38e2f21e2c6 | Jin Ke Banke Ghari Na Aya (Babar Bani) | cover 0.449 |
| a3dd28b5576e | Kavan Sanjog Miloa Prabh Apne (Raag Bilaval Mahalla 5) (Balbir Singh (Hazoori Ragi Sri Darbar Sahib Amritsar)) | conf -0.894 |
| a4455e33876a | Sun Na Prabhu Jio (Anoop Singh (Una Sahib Wale)) | conf -0.928 |
| a56a922d5501 | Ik Din Sowan Hoyenge (Anoop Singh (Una Sahib Wale)) | conf -0.889, cover 0.464, control 3.85, lines 5 |
| a7514dccb102 | Moorakh Man Kaahey Karseh Maana (Raag Maaru Bihag, Keharwa) (Avtar Singh Ragi) | conf -0.903, control 3.25 |
| a78aa7eb4585 | Gobind Milan Ki Aey Teri Baria (Anoop Singh (Una Sahib Wale)) | control 3.67, margin 0.541 |
| a812b760d6e8 | Simar Mana Raam Naam (Amrik Singh Zakhmi) | conf -0.87, cover 0.493, control 2.93, margin 0.681 |
| abea08c99df4 | Gur Gur Karat Sada Sukh Paya (Parbati Mohalla 5 Ang 1341) (Balbir Singh (Hazoori Ragi Sri Darbar Sahib Amritsar)) | cover 0.413 |
| add20c781434 | Tujh Bin Kawan Hamara (Bakshish Singh (Patiala Wale) (Hazoori Ragi Sri Darbar Sahib Amritsar)) | conf -0.821 |
| ae316f17f174 | Sabhei Jea Samaal (Bakshish Singh (Hazoori Ragi)) | cover 0.543 |
| af3e1fcdbf83 | Man Ek Na Chets Moodh Mana (Asa Mohalla 1 Dupde Ang 357) (Balbir Singh (Hazoori Ragi Sri Darbar Sahib Amritsar)) | conf -0.801, cover 0.516, control 2.97, margin 0.52 |
| b46539ac8c95 | Bhai Bakshish Singh(Puratan) (Bakshish Singh (Puratan) (Ex Hazoori Raagi Darbar Sahib,Amritsar)) | control 3.25 |
| b4e3e6558f1e | Anand Bhaya (Anand Kaaraj) | cover 0.451 |
| b550a2997f88 | Gun Naad Sun Anand Baid (Kalyan Mohalla 5 Ang 726) (Balbir Singh (Hazoori Ragi Sri Darbar Sahib Amritsar)) | cover 0.391 |
| b6959c7cad3e | Amrita Pria Bachan Tumhare (Raag Dev Gandhari Mahalla 5) (Balbir Singh (Hazoori Ragi Sri Darbar Sahib Amritsar)) | cover 0.417 |
| b771ff89e379 | Door Praiyo Mann Ka Birha (Anoop Singh (Una Sahib Wale)) | cover 0.547 |
| b785c2fdba9c | Aao Jee Toon Aau Hamarei (Bakshish Singh (Hazoori Ragi)) | control 2.64 |
| b7d3e32c66fc | Tu Mere Pyaro Taan Kaisi Bhukha (Anoop Singh (Una Sahib Wale)) | conf -0.879 |
| b7d9170e44f8 | Gun Gobind Gaayo Nahin (Anoop Singh (Una Sahib Wale)) | cover 0.401, margin 0.691 |
| bd3643618fc7 | Patee Toray Malanee (Balbir Singh (Hazoori Ragi Sri Darbar Sahib Amritsar)) | conf -0.819, cover 0.525, margin 0.539 |
| bd8714a8cb80 | Re Man Kaun Gat Hoye Hai Teri (Balbir Singh (Hazoori Ragi Sri Darbar Sahib Amritsar)) | conf -0.815, cover 0.396 |
| bf6200f5c19b | Kavan Bani Ri Teri Laali (Anand Kaaraj) | conf -0.934, cover 0.442, margin 0.52 |
| c4db37da503b | Satgur Apney Suni Ardaas (Raag Anand Vardhans, Soolfaak) (Avtar Singh Ragi) | conf -0.858, cover 0.486, control 3.24 |
| c566dde999c2 | Mere Lalan (Anoop Singh (Una Sahib Wale)) | cover 0.507 |
| c890f9d6a3c0 | Sanak Sanand Mahes Samaana (Bakshish Singh (Patiala Wale) (Hazoori Ragi Sri Darbar Sahib Amritsar)) | cover 0.462, control 3.15 |
| c97ca03e6c82 | Jaye Mila Tinah Sajanah (Anoop Singh (Una Sahib Wale)) | cover 0.429 |
| ca19a2e792ac | Sabh Aakhu Dhan Dhan Gur Soee (Raag Sorath Mahalla 4) (Balbir Singh (Hazoori Ragi Sri Darbar Sahib Amritsar)) | cover 0.396, margin 0.562 |
| d3332967c83d | Gursikhan Ki Har Dhurh Deh (Anoop Singh (Una Sahib Wale)) | conf -0.899, cover 0.383, margin 0.651 |
| da7d2eb2bd8d | Vyah Hoaa Mere Babla (Anand Kaaraj) | conf -0.812 |
| db922bd1561d | Aape Bah Bidh Rangla (Bakshish Singh (Patiala Wale) (Hazoori Ragi Sri Darbar Sahib Amritsar)) | conf -0.917 |
| dba619825c8a | Jap Gobind Gopal Lal (Raag Ramkali Mahalla 5) (Balbir Singh (Hazoori Ragi Sri Darbar Sahib Amritsar)) | conf -0.827 |
| de2f62b5bd3d | Tu Thakuro Bairagro (Anoop Singh (Una Sahib Wale)) | cover 0.526 |
| deeb8d1ee989 | Soi Soi Deve (Anoop Singh (Una Sahib Wale)) | cover 0.437 |
| df1626c8cfd3 | Sunn Nah Prabhu Jeeyo (Balbir Singh (Hazoori Ragi Sri Darbar Sahib Amritsar)) | control 3.47 |
| dfbbf1b99294 | Sun Sajjan Pritam Meriya (Anoop Singh (Una Sahib Wale)) | cover 0.424 |
| e0b63c2045b1 | Mayee Main Dhan Payo Harnaam (Anoop Singh (Una Sahib Wale)) | conf -0.869, cover 0.402 |
| e1b76010df67 | Kar Kirpa Mere Preetam Swami (Bakshish Singh (Patiala Wale) (Hazoori Ragi Sri Darbar Sahib Amritsar)) | conf -0.862, cover 0.448, margin 0.548 |
| e4b10edd8eab | Dhan Dhan Ramdas Gur (Bakshish Singh (Hazoori Ragi)) | cover 0.449, margin 0.504 |
| e51b123123af | Paati Torei Malini (Bakshish Singh (Hazoori Ragi)) | conf -0.85 |
| e52ae384029c | Bhinee Raindhiye Chamkan Taare (Bakshish Singh (Hazoori Ragi)) | cover 0.528 |
| e52b6ab0b002 | Greh Taa Key Basant Gani (Raag Puratan Basant Bahaar, Teen Taal) (Avtar Singh Ragi) | conf -0.86 |
| e69ec8fa2be4 | Bhai Bakshish Singh(Puratan) (Bakshish Singh (Puratan) (Ex Hazoori Raagi Darbar Sahib,Amritsar)) | conf -0.821, cover 0.472, margin 0.532 |
| e8358974d9a2 | Charan Kamal Parbh Ke Nitt Dhayawo (Balbir Singh (Hazoori Ragi Sri Darbar Sahib Amritsar)) | conf -0.878 |
| e86b88eb736f | Aisi Preet Karo (Aisi Preet Karo) | control 2.96 |
| e96875aa49c8 | Dhan Dhan Ramdas Gur (Amrit Peeo Nirmal Rasna) | cover 0.529 |
| eb1da3ca5949 | Main Andhle Ki Tek (Anoop Singh (Una Sahib Wale)) | cover 0.486, control 2.65 |
| ec43e59ade41 | Hum Apradhi Sad Bhoolte (Anoop Singh (Una Sahib Wale)) | conf -0.814, control 3.96 |
| ef1f24da1bbf | Kou Hai Mero Saajan Meet (Raag Nat, Teentaal) (Avtar Singh Ragi) | conf -0.888, cover 0.512, control 2.53 |
| f0638cf4ae6d | Tohi Mohi Mohi Tohi Antar Kaisa (Raga Siri Bani Bhagat Ravidas, SGGS Page 93, Raga Siri Tal Jhaptal) (Avtar Singh Ragi) | conf -0.806, cover 0.5, control 2.89 |
| f2ae2247c857 | Kaya Jana Kya Hoya Ri Mayee (Bakshish Singh (Hazoori Ragi)) | conf -0.832 |
| f4906ddb8b32 | Din Thode Thake Paayi (Anoop Singh (Una Sahib Wale)) | cover 0.394 |
| f73b0f9950b3 | Meharwan Sahib Mera Meharwan (Raag Tilang Mahalla 5) (Balbir Singh (Hazoori Ragi Sri Darbar Sahib Amritsar)) | conf -0.832, cover 0.543 |
| fa0eb75991e5 | Ja Gur Dekha Samne (Anoop Singh (Una Sahib Wale)) | conf -0.815 |
| fc6df1a12704 | Ek Na Bhariyan Gun Kar Dhovaan (Anoop Singh (Una Sahib Wale)) | conf -0.947, cover 0.474 |
| fcc312fda47f | Rakhwala (Anoop Singh (Una Sahib Wale)) | conf -0.846 |
| fd22fcf5bbb8 | Mere Lal Jeeo (Anoop Singh (Una Sahib Wale)) | lines 5 |
| fed6f5589a58 | Santa Ke Karaj Aap Khaloa (Bakshish Singh (Hazoori Ragi)) | conf -0.812 |
| ff6fbcd4fc28 | Gun Naad Dhan Anand Beid (Bakshish Singh (Patiala Wale) (Hazoori Ragi Sri Darbar Sahib Amritsar)) | conf -0.99 |
| ffe6109ca8ca | Greh Tajj Bann Khand Jaiyai (Balbir Singh (Hazoori Ragi Sri Darbar Sahib Amritsar)) | cover 0.458, control 3.1 |
