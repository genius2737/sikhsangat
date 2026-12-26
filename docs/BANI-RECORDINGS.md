# Recordings of every bani and Granth: what is there and what is not

Made by `node scripts/audit/bani-recordings.mjs`; run it again after a change, do not edit by hand.

How a reading page finds its recordings is one rule for the whole app (`src/readaudio/logic.ts`), used by every reader: banis, Gutkas and Pothi Sahib, the Granths, Sri Guru Granth Sahib by Ang, Sangrand and Kirtan Pothi.

- **Library**: recordings of that very bani that play in the reader. "with words" means the words light up as they are read. The numbers are from the last audit on the owner's PC (docs/bani-audio/bani-audio-audit.csv).
- **Sehaj Paath**: Giani Mehnga Singh reads the whole of Sri Guru Granth Sahib, Ang 1 to 1430, in 143 recordings. A page of it offers the recording that reads its Angs, when the server has that file. "by its Angs" needs the bani to stand in one place in the Granth, without a gap.
- **Official pages**: recordings on SikhLive.com that open inside the app. One stands under a bani only when its title names that bani and no other.
- **Waiting**: recordings found and listed, but not shown until the owner has the permission and approves them (dashboard, Paath audio and Vaaran and Granth audio). Nothing here approves them.

Where nothing is there, the page says so once, in plain words, and shows no Play button.

## Banis (104)

- 22 have a recording of their own.
- 70 more are part of Sri Guru Granth Sahib and have only the Sehaj Paath recording of their Angs.
- 12 have no recording of their own yet, and the page says so: Gur Mantar, Akal Ustat (Chaupai), Laavan, Chandi Charitar, Chandi di Vaar, Shastar Naam Mala, Ardas, Bhagauti Astotar, Bhagauti Astotar (Hazoor Sahib), Baarah Maha Savaiye, Dukh Bhanjani, Ugardanti.

| No. | Bani | Library | Sehaj Paath | Official pages | Waiting |
|---|---|---|---|---|---|
| 1 | Gur Mantar (ਗੁਰ ਮੰਤ੍ਰ) | none | no | none |  |
| 2 | Japji Sahib (ਜਪੁਜੀ ਸਾਹਿਬ) | 30 (13 with words) | by its Angs | 8 | 9 |
| 3 | Shabad Hazare (ਸ਼ਬਦ ਹਜ਼ਾਰੇ) | 2 (2 with words) | no | none |  |
| 4 | Jaap Sahib (ਜਾਪੁ ਸਾਹਿਬ) | 16 | no | 7 | 10 |
| 5 | Shabad Hazare Patshahi 10 (ਸ਼ਬਦ ਹਜ਼ਾਰੇ ਪਾਤਿਸ਼ਾਹੀ ੧੦) | none | no | 2 | 3 |
| 6 | Tav-Prasad Savaiye (ਤ੍ਵ ਪ੍ਰਸਾਦਿ ਸਵੱਯੇ (ਸ੍ਰਾਵਗ ਸੁੱਧ)) | 14 (1 with words) | no | 5 |  |
| 7 | Savaiye (Deenan) (ਤ੍ਵ ਪ੍ਰਸਾਦਿ ਸਵੱਯੇ (ਦੀਨਨ ਕੀ)) | none | no | 1 | 1 |
| 8 | Akal Ustat (Chaupai) (ਅਕਾਲ ਉਸਤਤ ਚੌਪਈ) | none | no | only the whole Dasam banis | 2 |
| 9 | Chaupai Sahib (ਬੇਨਤੀ ਚੌਪਈ ਸਾਹਿਬ) | 13 (1 with words) | no | 9 | 11 |
| 10 | Anand Sahib (ਅਨੰਦੁ ਸਾਹਿਬ) | 30 (13 with words) | by its Angs | 8 | 10 |
| 11 | Laavan (ਲਾਵਾਂ) | none | no | none | 1 |
| 12 | Chandi Charitar (ਅਥ ਚੰਡੀਚਰਿਤ੍ਰ) | none | no | only the whole Dasam banis | 2 |
| 13 | Chandi di Vaar (ਚੰਡੀ ਦੀ ਵਾਰ) | none | no | only the whole Dasam banis | 2 |
| 14 | Kuchaji (ਕੁਚਜੀ) | none | by its Angs | none | 1 |
| 15 | Suchaji (ਸੁਚਜੀ) | none | by its Angs | none | 1 |
| 16 | Gunvanti (ਗੁਣਵੰਤੀ) | none | by its Angs | none | 1 |
| 17 | Phunhe Mahalla 5 (ਫੁਨਹੇ ਮਹਲਾ ੫) | none | by its Angs | none | 1 |
| 18 | Chaubole (ਚਉਬੋਲੇ) | none | by its Angs | none | 1 |
| 19 | Shastar Naam Mala (ਸ਼ਸਤ੍ਰ ਨਾਮ ਮਾਲਾ) | none | no | only the whole Dasam banis | 3 |
| 21 | Rehras Sahib (ਰਹਰਾਸਿ ਸਾਹਿਬ) | 11 | no | 6 | 10 |
| 22 | Aarti (ਆਰਤੀ) | none | by its Angs | none | 2 |
| 23 | Kirtan Sohila (ਸੋਹਿਲਾ ਸਾਹਿਬ) | 13 (6 with words) | by its Angs | 5 | 6 |
| 24 | Ardas (ਅਰਦਾਸ) | none | no | none | 5 |
| 25 | Bhagauti Astotar (ਸ੍ਰੀ ਭਗਉਤੀ ਅਸਤੋਤ੍ਰ (ਪੰਥ ਪ੍ਰਕਾਸ਼)) | none | no | only the whole Dasam banis |  |
| 26 | Bhagauti Astotar (Hazoor Sahib) (ਸ੍ਰੀ ਭਗਉਤੀ ਅਸਤੋਤ੍ਰ (ਸ੍ਰੀ ਹਜ਼ੂਰ ਸਾਹਿਬ)) | none | no | only the whole Dasam banis |  |
| 27 | Baarah Maha (ਬਾਰਹ ਮਾਹਾ ਮਾਂਝ) | 1 (1 with words) | by its Angs | 1 |  |
| 28 | Baarah Maha Savaiye (ਬਾਰਹ ਮਾਹਾ ਸਵੈਯਾ) | none | no | none | 1 |
| 29 | Akal Ustat (ਅਕਾਲ ਉਸਤਤ) | none | no | 1 | 4 |
| 30 | Salok Mahalla 9 (ਸਲੋਕ ਮਹਲਾ ੯) | none | by its Angs | none | 2 |
| 31 | Sukhmani Sahib (ਸੁਖਮਨੀ ਸਾਹਿਬ) | 8 (5 with words) | by its Angs | 5 | 3 |
| 32 | Sukhmana Sahib (ਸੁਖਮਨਾ ਸਾਹਿਬ) | none | by its Angs | none | 1 |
| 33 | Bavan Akhri (ਬਾਵਨ ਅਖਰੀ) | 1 (1 with words) | by its Angs | 1 |  |
| 34 | Sidh Gosht (ਸਿਧ ਗੋਸਟਿ) | 2 (2 with words) | by its Angs | 2 |  |
| 35 | Dakhni Oankar (ਦਖਣੀ ਓਅੰਕਾਰੁ) | 2 (2 with words) | by its Angs | 2 |  |
| 36 | Dukh Bhanjani (ਦੁਖ ਭੰਜਨੀ ਸਾਹਿਬ) | none | no | none | 1 |
| 38 | Raagmala (ਰਾਗ ਮਾਲਾ) | 2 (2 with words) | by its Angs | 3 |  |
| 39 | Bavan Akhri (Kabir Ji) (ਬਾਵਨ ਅਖਰੀ ਕਬੀਰ ਜੀਉ ਕੀ) | none | by its Angs | none |  |
| 40 | Ghoriaan (ਘੋੜੀਆ) | none | by its Angs | none |  |
| 41 | Karhale (ਕਰਹਲੇ) | none | by its Angs | none |  |
| 42 | Birharre (ਬਿਰਹੜੇ) | none | by its Angs | none |  |
| 43 | Patti Likhi (ਪਟੀ ਲਿਖੀ) | none | by its Angs | none |  |
| 44 | Patti Mahalla 3 (ਪਟੀ ਮਹਲਾ ੩) | none | by its Angs | none |  |
| 45 | Ruti Mahalla 5 (ਮਹਲਾ ੫ ਰੁਤੀ) | none | by its Angs | none |  |
| 46 | Ramkali Sadd (ਰਾਮਕਲੀ ਸਦੁ) | none | by its Angs | none | 1 |
| 47 | Thitti (Kabir Ji) (ਥਿਤੰੀ ਕਬੀਰ ਜੀ ਕੰੀ) | none | by its Angs | none |  |
| 48 | Thitti Mahalla 1 (ਥਿਤੀ ਮਹਲਾ ੧) | none | by its Angs | none |  |
| 49 | Thitti Mahalla 5 (ਥਿਤੀ ਮਹਲਾ ੫) | none | by its Angs | none |  |
| 50 | Gauri Vaar (Kabir Ji) (ਗਉੜੀ ਵਾਰ ਕਬੀਰ ਜੀਉ ਕੇ) | none | by its Angs | none |  |
| 51 | Bilaval Mahalla 3 Vaar Sat (ਬਿਲਾਵਲੁ ਮਹਲਾ ੩ ਵਾਰ ਸਤ) | none | by its Angs | none |  |
| 52 | Vanjara (ਵਣਜਾਰਾ) | none | by its Angs | none |  |
| 53 | Ugardanti (ਉਗ੍ਰਦੰਤੀ) | none | no | only the whole Dasam banis | 1 |
| 55 | Raag Sri Raag (Kabir Ji) (ਰਾਗੁ ਸਿਰੀਰਾਗੁ (ਕਬੀਰ ਜੀਉ ਕਾ)) | none | by its Angs | none |  |
| 56 | Raag Gauri (ਰਾਗੁ ਗਉੜੀ) | none | by its Angs | none |  |
| 57 | Raag Asa (ਰਾਗੁ ਆਸਾ) | none | by its Angs | none |  |
| 58 | Raag Gujri (ਰਾਗੁ ਗੂਜਰੀ) | none | by its Angs | none |  |
| 59 | Raag Sorath (ਰਾਗੁ ਸੋਰਠਿ) | none | by its Angs | none |  |
| 60 | Raag Dhanasri (ਰਾਗੁ ਧਨਾਸਰੀ) | none | by its Angs | none |  |
| 61 | Raag Jaitsri (ਰਾਗੁ ਜੈਤਸਰੀ) | none | by its Angs | none |  |
| 62 | Raag Todi (Bhagat Bani) (ਰਾਗੁ ਟੋਡੀ (ਬਾਣੀ ਭਗਤਾਂ ਕੀ)) | none | by its Angs | none |  |
| 63 | Raag Tilang (Bhagat Bani, Kabir Ji) (ਰਾਗੁ ਤਿਲੰਗ (ਬਾਣੀ ਭਗਤਾ ਕੀ ਕਬੀਰ ਜੀ)) | none | by its Angs | none |  |
| 64 | Raag Suhi (ਰਾਗੁ ਸੂਹੀ) | none | by its Angs | none |  |
| 65 | Raag Bilaval (ਰਾਗੁ ਬਿਲਾਵਲੁ) | none | by its Angs | none |  |
| 66 | Raag Gond (ਰਾਗੁ ਗੋਂਡ) | none | by its Angs | none |  |
| 67 | Raag Ramkali (Sadd) (ਰਾਗੁ ਰਾਮਕਲੀ (ਸਦੁ)) | none | by its Angs | none |  |
| 68 | Raag Mali Gaura (ਰਾਗੁ ਮਾਲੀ ਗਉੜਾ) | none | by its Angs | none |  |
| 69 | Raag Maru (ਰਾਗੁ ਮਾਰੂ) | none | by its Angs | none |  |
| 70 | Raag Kedara (ਰਾਗੁ ਕੇਦਾਰਾ) | none | by its Angs | none |  |
| 71 | Raag Bhairo (ਰਾਗੁ ਭੈਰਉ) | none | by its Angs | none |  |
| 72 | Raag Basant (ਰਾਗੁ ਬਸੰਤੁ) | none | by its Angs | none |  |
| 73 | Raag Sarang (ਰਾਗੁ ਸਾਰੰਗ) | none | by its Angs | none |  |
| 74 | Raag Malar (ਰਾਗੁ ਮਲਾਰ) | none | by its Angs | none |  |
| 75 | Raag Kanra (ਰਾਗੁ ਕਾਨੜਾ) | none | by its Angs | none |  |
| 76 | Raag Prabhati (ਰਾਗੁ ਪ੍ਰਭਾਤੀ) | none | by its Angs | none |  |
| 77 | Salok Bhagat Kabir Ji (ਸਲੋਕ ਭਗਤ ਕਬੀਰ ਜੀਉ ਕੇ) | 1 (1 with words) | by its Angs | 1 |  |
| 78 | Salok Sheikh Farid Ji (ਸਲੋਕ ਸੇਖ ਫਰੀਦ ਕੇ) | 1 (1 with words) | by its Angs | 1 | 1 |
| 79 | Savaiye Sri Mukhvak Mahalla 5 (1) (ਸਵਯੇ ਸ੍ਰੀ ਮੁਖਬਾਕੵ ਮਹਲਾ ੫ - ੧) | none | by its Angs | none | 1 |
| 80 | Savaiye Sri Mukhvak Mahalla 5 (2) (ਸਵਯੇ ਸ੍ਰੀ ਮੁਖਬਾਕੵ ਮਹਲਾ ੫ - ੨) | none | by its Angs | none | 1 |
| 81 | Savaiye Mahalle Pehle Ke (ਸਵਈਏ ਮਹਲੇ ਪਹਿਲੇ ਕੇ) | none | by its Angs | none | 1 |
| 82 | Savaiye Mahalle Dooje Ke (ਸਵਈਏ ਮਹਲੇ ਦੂਜੇ ਕੇ) | none | by its Angs | none | 1 |
| 83 | Savaiye Mahalle Teeje Ke (ਸਵਈਏ ਮਹਲੇ ਤੀਜੇ ਕੇ) | none | by its Angs | none | 1 |
| 84 | Savaiye Mahalle Chauthe Ke (ਸਵਈਏ ਮਹਲੇ ਚਉਥੇ ਕੇ) | none | by its Angs | none | 1 |
| 85 | Savaiye Mahalle Panjve Ke (ਸਵਈਏ ਮਹਲੇ ਪੰਜਵੇ ਕੇ) | none | by its Angs | none | 1 |
| 86 | Sri Raag Ki Vaar Mahalla 4 (ਸਿਰੀਰਾਗ ਕੀ ਵਾਰ ਮਹਲਾ ੪) | none | by its Angs | none |  |
| 87 | Vaar Majh Ki (ਵਾਰ ਮਾਝ ਕੀ) | none | by its Angs | none |  |
| 88 | Gauri Ki Vaar Mahalla 4 (ਗਉੜੀ ਕੀ ਵਾਰ ਮਹਲਾ ੪) | none | by its Angs | none |  |
| 89 | Gauri Ki Vaar Mahalla 5 (ਗਉੜੀ ਕੀ ਵਾਰ ਮਹਲਾ ੫) | none | by its Angs | none |  |
| 90 | Asa di Vaar (ਆਸਾ ਦੀ ਵਾਰ) | none | by its Angs | 5 | 2 |
| 91 | Gujri Ki Vaar Mahalla 3 (ਗੂਜਰੀ ਕੀ ਵਾਰ ਮਹਲਾ ੩) | none | by its Angs | none |  |
| 92 | Raag Gujri Vaar Mahalla 5 (ਰਾਗੁ ਗੂਜਰੀ ਵਾਰ ਮਹਲਾ ੫) | none | by its Angs | none |  |
| 93 | Bihagre Ki Vaar Mahalla 4 (ਬਿਹਾਗੜੇ ਕੀ ਵਾਰ ਮਹਲਾ ੪) | none | by its Angs | none |  |
| 94 | Vadhans Ki Vaar Mahalla 4 (ਵਡਹੰਸ ਕੀ ਵਾਰ ਮਹਲਾ ੪) | none | by its Angs | none |  |
| 95 | Raag Sorath Vaar Mahalle 4 Ki (ਰਾਗੁ ਸੋਰਠਿ ਵਾਰ ਮਹਲੇ ੪ ਕੀ) | none | by its Angs | none |  |
| 96 | Jaitsri Ki Vaar (ਜੈਤਸਰੀ ਕੀ ਵਾਰ) | none | by its Angs | 1 | 1 |
| 97 | Vaar Suhi Ki (ਵਾਰ ਸੂਹੀ ਕੀ) | none | by its Angs | none |  |
| 98 | Bilaval Ki Vaar Mahalla 4 (ਬਿਲਾਵਲੁ ਕੀ ਵਾਰ ਮਹਲਾ ੪) | none | by its Angs | none |  |
| 99 | Ramkali Ki Vaar Mahalla 3 (ਰਾਮਕਲੀ ਕੀ ਵਾਰ ਮਹਲਾ ੩) | none | by its Angs | none | 1 |
| 100 | Ramkali Ki Vaar Mahalla 5 (ਰਾਮਕਲੀ ਕੀ ਵਾਰ ਮਹਲਾ ੫) | none | by its Angs | none | 1 |
| 101 | Ramkali Ki Vaar (Rai Balvand and Satta) (ਰਾਮਕਲੀ ਕੀ ਵਾਰ (ਰਾਇ ਬਲਵੰਡਿ ਤਥਾ ਸਤੈ)) | none | by its Angs | none | 2 |
| 102 | Maru Vaar Mahalla 3 (ਮਾਰੂ ਵਾਰ ਮਹਲਾ ੩) | none | by its Angs | none |  |
| 103 | Maru Vaar Mahalla 5 Dakhne (ਮਾਰੂ ਵਾਰ ਮਹਲਾ ੫ ਡਖਣੇ) | none | by its Angs | none | 1 |
| 104 | Basant Ki Vaar (ਬਸੰਤ ਕੀ ਵਾਰ) | none | by its Angs | 3 | 1 |
| 105 | Sarang Ki Vaar Mahalla 4 (ਸਾਰੰਗ ਕੀ ਵਾਰ ਮਹਲਾ ੪) | none | by its Angs | none |  |
| 106 | Vaar Malar Ki Mahalla 1 (ਵਾਰ ਮਲਾਰ ਕੀ ਮਹਲਾ ੧) | none | by its Angs | none |  |
| 107 | Kanre Ki Vaar Mahalla 4 (ਕਾਨੜੇ ਕੀ ਵਾਰ ਮਹਲਾ ੪) | none | by its Angs | none |  |

## Granths, by page

| Granth | Pages | Recordings | Waiting |
|---|---|---|---|
| Sri Guru Granth Sahib Ji | Ang 1 to 1430 | Sehaj Paath for every Ang the server has the file of; official pages on the Angs below | |
| Dasam Bani | Page 1 to 1428 | none of a single page. The page says so and names recordings of whole Dasam banis (Akal Ustat, Bachittar Natak, Chandi Charitar, Chandi di Vaar, Nehaklank Avtar, Shabad Hazare Patshahi 10). Zafarnama has none | 118 waiting, for all 1428 pages |
| Bhai Gurdas Ji Vaaran | Vaar 0 to 40 | none | 71 waiting, for all 40 Vaaran |
| Bhai Gurdas Singh Ji Vaaran | Vaar 1 to 28 | none | 1 waiting, for all 28 pauris |
| Bhai Nand Lal Ji | section by section | none | 14 waiting, for 522 of 591 sections |
| Codes of Conduct and Other Panthic Sources | section by section | none | 4 waiting, for 27 of 37 sections |
| Amrit Keertan | shabad by shabad | Sehaj Paath by its Angs when the shabad is of Sri Guru Granth Sahib | |

Angs with official pages: Japji Sahib (1 to 8), Sohila Sahib (12 to 13), Baareh Maah (Maajh) (133 to 136), Bavan Akhri (250 to 262), Sukhmani Sahib (262 to 296), Asa Di Vaar (462 to 475), Jaitsri Ki Vaar (705 to 710), Anand Sahib (917 to 922), Dakhni Oankar (929 to 938), Sidh Gosht (938 to 946), Ramkali Ki Vaar (947 to 968), Baareh Maah (Tukhari) (1107 to 1110), Basant Ki Vaar (1193), Salok Bhagat Kabir Ji (1364 to 1377), Salok Sheikh Farid Ke (1377 to 1384), Raagmala (1429 to 1430).

## For the owner to decide

- These titles do not say for certain which text they are, so they stand under no bani: "Shabad Hazare" (there are two), "Savaiye" and "Sawaiyae", "Tetee Savaiyai", and "Ramkali Ki Vaar" (three; it is offered on its Angs). "Chandi Di Vaar" stands with the whole Dasam banis, by the owner's earlier rule.
- The waiting recordings need the permission of their owners first (docs/bani-audio-missing.md).
- Bhai Gurdas Ji's Vaaran, the pages of Dasam Bani (Zafarnama too), Bhai Nand Lal Ji and the Rehatname have recordings only in the waiting list (Vaaran and Granth audio). Nobody has listened to them yet. Kabit Savaiye have none, and are not a text in the app.
