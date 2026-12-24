# Voice recording list (for Hear it)

The Voice Tutor reads lessons with the phone's Hindi or Indian English voice. That voice cannot say Punjabi
correctly, so real Punjabi sounds come only from **recordings made by a Punjabi speaker for this app**. When a file
below exists in `assets/voice/` and is listed in `src/voice/recordings.ts`, a **Hear it** button appears next to that
letter, sign, word or note name. Until then no button shows. **None exist yet.**

## How to record

- Own recordings only. Never copy audio from another app, site or video, and never use text-to-speech.
- One clip per file, said once, clearly and at a natural, slightly slow speed, with half a second of quiet before and after.
- A quiet room, the phone 20 to 30 cm from the mouth. Mono, 44.1 kHz, AAC (`.m4a`), about 64 kbps. Keep each file under 50 KB.
- Use the exact file name. Then add a line to `src/voice/recordings.ts`, for example
  `'letter-04-sassa.m4a': require('../../assets/voice/letter-04-sassa.m4a'),`
- Gurbani and the words of the first lines of Gurbani are **not** on this list and are not recorded for the tutor (they have their own places in Record the letters, under Gurbani, for a respected reader):
  learners hear them from a Giani or a teacher.
- The names, sounds and example words come from `src/data/gurmukhi.ts` (needs review by a Punjabi speaker:
  see docs/CONTENT-REVIEW.md). If the speaker finds a mistake there, fix it first, then re-run this list.

This file is made by `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/voice-recording-list.mjs`; do not edit it by hand.

## Letters (41)

Say the letter's name as it is said in Punjabi (for example "sassa"). The 35 letters in order, then the six letters with a dot at the foot.

| # | Gurmukhi | Say | Notes | File name |
|---|---|---|---|---|
| 1 | ੳ | the letter's name, oorha | carries u / oo / o | `letter-01-oorha.m4a` |
| 2 | ਅ | the letter's name, airha | carries a / aa / ai / au | `letter-02-airha.m4a` |
| 3 | ੲ | the letter's name, eerhi | carries i / ee / e | `letter-03-eerhi.m4a` |
| 4 | ਸ | the letter's name, sassa | s as in "sun" | `letter-04-sassa.m4a` |
| 5 | ਹ | the letter's name, haha | h as in "hat" | `letter-05-haha.m4a` |
| 6 | ਕ | the letter's name, kakka | k as in "skip" | `letter-06-kakka.m4a` |
| 7 | ਖ | the letter's name, khakha | kh, a k with a puff of air | `letter-07-khakha.m4a` |
| 8 | ਗ | the letter's name, gagga | g as in "go" | `letter-08-gagga.m4a` |
| 9 | ਘ | the letter's name, ghagga | g with a falling tone (tonal) | `letter-09-ghagga.m4a` |
| 10 | ਙ | the letter's name, nganga | ng as in "sing" | `letter-10-nganga.m4a` |
| 11 | ਚ | the letter's name, chachcha | ch as in "chair" | `letter-11-chachcha.m4a` |
| 12 | ਛ | the letter's name, chhachha | chh, a ch with a puff of air | `letter-12-chhachha.m4a` |
| 13 | ਜ | the letter's name, jajja | j as in "jam" | `letter-13-jajja.m4a` |
| 14 | ਝ | the letter's name, jhajja | j with a falling tone (tonal) | `letter-14-jhajja.m4a` |
| 15 | ਞ | the letter's name, njanja | ny, a nasal n made near the palate | `letter-15-njanja.m4a` |
| 16 | ਟ | the letter's name, tainka | t with the tongue curled back | `letter-16-tainka.m4a` |
| 17 | ਠ | the letter's name, thattha | curled-back t with a puff of air | `letter-17-thattha.m4a` |
| 18 | ਡ | the letter's name, dadda | d with the tongue curled back | `letter-18-dadda.m4a` |
| 19 | ਢ | the letter's name, dhadda | curled-back d with a falling tone (tonal) | `letter-19-dhadda.m4a` |
| 20 | ਣ | the letter's name, naana | n with the tongue curled back | `letter-20-naana.m4a` |
| 21 | ਤ | the letter's name, tatta | t with the tongue on the teeth | `letter-21-tatta.m4a` |
| 22 | ਥ | the letter's name, thattha | tooth t with a puff of air | `letter-22-thattha.m4a` |
| 23 | ਦ | the letter's name, dadda | d with the tongue on the teeth | `letter-23-dadda.m4a` |
| 24 | ਧ | the letter's name, dhadda | tooth d with a falling tone (tonal) | `letter-24-dhadda.m4a` |
| 25 | ਨ | the letter's name, nanna | n as in "net" | `letter-25-nanna.m4a` |
| 26 | ਪ | the letter's name, pappa | p as in "spin" | `letter-26-pappa.m4a` |
| 27 | ਫ | the letter's name, phappha | ph, a p with a puff of air | `letter-27-phappha.m4a` |
| 28 | ਬ | the letter's name, babba | b as in "bat" | `letter-28-babba.m4a` |
| 29 | ਭ | the letter's name, bhabba | b with a falling tone (tonal) | `letter-29-bhabba.m4a` |
| 30 | ਮ | the letter's name, mamma | m as in "moon" | `letter-30-mamma.m4a` |
| 31 | ਯ | the letter's name, yayya | y as in "yes" | `letter-31-yayya.m4a` |
| 32 | ਰ | the letter's name, rara | r, a light tapped r | `letter-32-rara.m4a` |
| 33 | ਲ | the letter's name, lalla | l as in "lamp" | `letter-33-lalla.m4a` |
| 34 | ਵ | the letter's name, vava | v, softly between v and w | `letter-34-vava.m4a` |
| 35 | ੜ | the letter's name, rarha | rh, a flapped r with the tongue curled back | `letter-35-rarha.m4a` |
| 36 | ਸ਼ | the letter's name, sassa pair bindi | sh as in "shoe" | `letter-sassa-pair-bindi.m4a` |
| 37 | ਖ਼ | the letter's name, khakha pair bindi | kh from the back of the throat | `letter-khakha-pair-bindi.m4a` |
| 38 | ਗ਼ | the letter's name, gagga pair bindi | a soft g from the back of the throat | `letter-gagga-pair-bindi.m4a` |
| 39 | ਜ਼ | the letter's name, jajja pair bindi | z as in "zoo" | `letter-jajja-pair-bindi.m4a` |
| 40 | ਫ਼ | the letter's name, phappha pair bindi | f as in "fan" | `letter-phappha-pair-bindi.m4a` |
| 41 | ਲ਼ | the letter's name, lalla pair bindi | l with the tongue curled back | `letter-lalla-pair-bindi.m4a` |

## Vowel signs (10)

Say the sign's name, a short pause, then ਕ with the sign (for example "kanna ... kaa").

| # | Gurmukhi | Say | Notes | File name |
|---|---|---|---|---|
| 1 | ਕ | the name "mukta", then ਕ said with its short a | no vowel sign | `vowel-mukta.m4a` |
| 2 | ਕਾ | the sign's name, kanna, then ਕਾ | aa as in "father" | `vowel-kanna.m4a` |
| 3 | ਕਿ | the sign's name, sihari, then ਕਿ | i as in "sit" | `vowel-sihari.m4a` |
| 4 | ਕੀ | the sign's name, bihari, then ਕੀ | ee as in "see" | `vowel-bihari.m4a` |
| 5 | ਕੁ | the sign's name, aunkar, then ਕੁ | u as in "put" | `vowel-aunkar.m4a` |
| 6 | ਕੂ | the sign's name, dulainkar, then ਕੂ | oo as in "moon" | `vowel-dulainkar.m4a` |
| 7 | ਕੇ | the sign's name, lavan, then ਕੇ | e as in "they" | `vowel-lavan.m4a` |
| 8 | ਕੈ | the sign's name, dulavan, then ਕੈ | ai as in "hair" | `vowel-dulavan.m4a` |
| 9 | ਕੋ | the sign's name, hora, then ਕੋ | o as in "go" | `vowel-hora.m4a` |
| 10 | ਕੌ | the sign's name, kanaura, then ਕੌ | au as in "saw" | `vowel-kanaura.m4a` |

## Other signs (7)

Say the sign's name, a short pause, then the sign on its letter.

| # | Gurmukhi | Say | Notes | File name |
|---|---|---|---|---|
| 1 | ਕਾਂ | the sign's name, bindi, then ਕਾਂ | A dot at the top right that makes the vowel nasal (through the nose). | `sign-bindi.m4a` |
| 2 | ਕੰ | the sign's name, tippi, then ਕੰ | A small curve on top that adds an n or m sound. | `sign-tippi.m4a` |
| 3 | ਕੱ | the sign's name, adhak, then ਕੱ | A small mark on top that doubles the next letter: say it twice as firmly. | `sign-adhak.m4a` |
| 4 | ਪ੍ਰ | the sign's name, pairin rara, then ਪ੍ਰ | A small r joined under a letter, so the two sounds run together, as in "pr". | `sign-pairin-rara.m4a` |
| 5 | ੜ੍ਹ | the sign's name, pairin haha, then ੜ੍ਹ | A small h joined under a letter. It gives the word a tone rather than a clear h sound. | `sign-pairin-haha.m4a` |
| 6 | ਸ੍ਵ | the sign's name, pairin vava, then ਸ੍ਵ | A small v joined under a letter. Rare today; found mostly in older and formal words. | `sign-pairin-vava.m4a` |
| 7 | ਸ਼ | the sign's name, pair bindi, then ਸ਼ | A dot at the foot of a letter changes its sound: ਸ s becomes ਸ਼ sh, ਜ j becomes ਜ਼ z, ਫ ph becomes ਫ਼ f. | `sign-nukta.m4a` |

## Example words (125)

The everyday example words used on the letter, vowel-sign and sign pages. Say each word once.

| # | Gurmukhi | Say | Notes | File name |
|---|---|---|---|---|
| 1 | ਉੱਪਰ | the word uppar | up, above | `word-uppar.m4a` |
| 2 | ਉੱਲੂ | the word ulloo | owl | `word-ulloo.m4a` |
| 3 | ਓਹ | the word oh | that, he/she | `word-oh.m4a` |
| 4 | ਅੰਬ | the word amb | mango | `word-amb.m4a` |
| 5 | ਅੱਗ | the word agg | fire | `word-agg.m4a` |
| 6 | ਆਲੂ | the word aaloo | potato | `word-aaloo.m4a` |
| 7 | ਇੱਕ | the word ikk | one | `word-ikk.m4a` |
| 8 | ਇੱਟ | the word itt | brick | `word-itt.m4a` |
| 9 | ਏਥੇ | the word ethe | here | `word-ethe.m4a` |
| 10 | ਸੇਬ | the word seb | apple | `word-seb.m4a` |
| 11 | ਸੂਰਜ | the word sooraj | sun | `word-sooraj.m4a` |
| 12 | ਸੰਗਤ | the word sangat | congregation | `word-sangat.m4a` |
| 13 | ਹੱਥ | the word hatth | hand | `word-hatth.m4a` |
| 14 | ਹਵਾ | the word havaa | wind | `word-havaa.m4a` |
| 15 | ਹਾਥੀ | the word haathi | elephant | `word-haathi.m4a` |
| 16 | ਕੰਨ | the word kann | ear | `word-kann.m4a` |
| 17 | ਕਿਤਾਬ | the word kitaab | book | `word-kitaab.m4a` |
| 18 | ਕਮਰਾ | the word kamraa | room | `word-kamraa.m4a` |
| 19 | ਖੇਤ | the word khet | field | `word-khet.m4a` |
| 20 | ਖੰਡ | the word khand | sugar | `word-khand.m4a` |
| 21 | ਖਿੜਕੀ | the word khirhki | window | `word-khirhki.m4a` |
| 22 | ਗਾਂ | the word gaan | cow | `word-gaan.m4a` |
| 23 | ਗੀਤ | the word geet | song | `word-geet.m4a` |
| 24 | ਗੱਡੀ | the word gaddi | car, cart | `word-gaddi.m4a` |
| 25 | ਘਰ | the word ghar | home | `word-ghar.m4a` |
| 26 | ਘੜੀ | the word gharhi | clock, watch | `word-gharhi.m4a` |
| 27 | ਘਾਹ | the word ghaah | grass | `word-ghaah.m4a` |
| 28 | ਚਾਹ | the word chaah | tea | `word-chaah.m4a` |
| 29 | ਚੰਨ | the word chann | moon | `word-chann.m4a` |
| 30 | ਚਿੜੀ | the word chirhi | sparrow | `word-chirhi.m4a` |
| 31 | ਛੱਤ | the word chhatt | roof | `word-chhatt.m4a` |
| 32 | ਛਤਰੀ | the word chhatri | umbrella | `word-chhatri.m4a` |
| 33 | ਛੇ | the word chhe | six | `word-chhe.m4a` |
| 34 | ਜਲ | the word jal | water | `word-jal.m4a` |
| 35 | ਜੁੱਤੀ | the word jutti | shoe | `word-jutti.m4a` |
| 36 | ਜੰਗਲ | the word jangal | forest | `word-jangal.m4a` |
| 37 | ਝੰਡਾ | the word jhandaa | flag | `word-jhandaa.m4a` |
| 38 | ਝੀਲ | the word jheel | lake | `word-jheel.m4a` |
| 39 | ਝੂਲਾ | the word jhoolaa | swing | `word-jhoolaa.m4a` |
| 40 | ਟੋਪੀ | the word topi | cap | `word-topi.m4a` |
| 41 | ਟਮਾਟਰ | the word tamaatar | tomato | `word-tamaatar.m4a` |
| 42 | ਟਾਹਣੀ | the word taahni | branch | `word-taahni.m4a` |
| 43 | ਠੰਢ | the word thandh | cold weather | `word-thandh.m4a` |
| 44 | ਠੀਕ | the word theek | fine, right | `word-theek.m4a` |
| 45 | ਠੋਡੀ | the word thodi | chin | `word-thodi.m4a` |
| 46 | ਡੱਬਾ | the word dabbaa | box | `word-dabbaa.m4a` |
| 47 | ਡੰਡਾ | the word dandaa | stick | `word-dandaa.m4a` |
| 48 | ਡਾਕ | the word daak | post, mail | `word-daak.m4a` |
| 49 | ਢੋਲ | the word dhol | drum | `word-dhol.m4a` |
| 50 | ਢਿੱਡ | the word dhidd | belly | `word-dhidd.m4a` |
| 51 | ਢੱਕਣ | the word dhakkan | lid | `word-dhakkan.m4a` |
| 52 | ਪਾਣੀ | the word paani | water | `word-paani.m4a` |
| 53 | ਖਾਣਾ | the word khaanaa | food | `word-khaanaa.m4a` |
| 54 | ਰਾਣੀ | the word raani | queen | `word-raani.m4a` |
| 55 | ਤਾਰਾ | the word taaraa | star | `word-taaraa.m4a` |
| 56 | ਤੋਤਾ | the word totaa | parrot | `word-totaa.m4a` |
| 57 | ਤਿੱਤਲੀ | the word tittli | butterfly | `word-tittli.m4a` |
| 58 | ਥਾਲੀ | the word thaali | plate | `word-thaali.m4a` |
| 59 | ਥੈਲਾ | the word thailaa | bag | `word-thailaa.m4a` |
| 60 | ਥੱਲੇ | the word thalle | below | `word-thalle.m4a` |
| 61 | ਦੁੱਧ | the word duddh | milk | `word-duddh.m4a` |
| 62 | ਦਿਨ | the word din | day | `word-din.m4a` |
| 63 | ਦੰਦ | the word dand | tooth | `word-dand.m4a` |
| 64 | ਧੁੱਪ | the word dhupp | sunshine | `word-dhupp.m4a` |
| 65 | ਧਰਤੀ | the word dharti | earth | `word-dharti.m4a` |
| 66 | ਧਾਗਾ | the word dhaagaa | thread | `word-dhaagaa.m4a` |
| 67 | ਨੱਕ | the word nakk | nose | `word-nakk.m4a` |
| 68 | ਨਦੀ | the word nadi | river | `word-nadi.m4a` |
| 69 | ਨਾਮ | the word naam | name | `word-naam.m4a` |
| 70 | ਪੱਤਾ | the word pattaa | leaf | `word-pattaa.m4a` |
| 71 | ਪਿੰਡ | the word pind | village | `word-pind.m4a` |
| 72 | ਪੰਛੀ | the word panchhi | bird | `word-panchhi.m4a` |
| 73 | ਫੁੱਲ | the word phull | flower | `word-phull.m4a` |
| 74 | ਫਲ | the word phal | fruit | `word-phal.m4a` |
| 75 | ਫਿਰ | the word phir | again, then | `word-phir.m4a` |
| 76 | ਬਿੱਲੀ | the word billi | cat | `word-billi.m4a` |
| 77 | ਬੱਦਲ | the word baddal | cloud | `word-baddal.m4a` |
| 78 | ਬੱਕਰੀ | the word bakkri | goat | `word-bakkri.m4a` |
| 79 | ਭਰਾ | the word bharaa | brother | `word-bharaa.m4a` |
| 80 | ਭੈਣ | the word bhain | sister | `word-bhain.m4a` |
| 81 | ਭਾਂਡਾ | the word bhaandaa | pot, dish | `word-bhaandaa.m4a` |
| 82 | ਮਾਂ | the word maan | mother | `word-maan.m4a` |
| 83 | ਮੱਖੀ | the word makkhi | fly | `word-makkhi.m4a` |
| 84 | ਮੀਂਹ | the word meenh | rain | `word-meenh.m4a` |
| 85 | ਯਾਰ | the word yaar | friend | `word-yaar.m4a` |
| 86 | ਯਾਦ | the word yaad | memory | `word-yaad.m4a` |
| 87 | ਯਤਨ | the word yatan | effort | `word-yatan.m4a` |
| 88 | ਰੋਟੀ | the word roti | flatbread | `word-roti.m4a` |
| 89 | ਰਾਤ | the word raat | night | `word-raat.m4a` |
| 90 | ਰੁੱਖ | the word rukkh | tree | `word-rukkh.m4a` |
| 91 | ਲਾਲ | the word laal | red | `word-laal.m4a` |
| 92 | ਲੂਣ | the word loon | salt | `word-loon.m4a` |
| 93 | ਲੱਤ | the word latt | leg | `word-latt.m4a` |
| 94 | ਵਾਲ | the word vaal | hair | `word-vaal.m4a` |
| 95 | ਵੱਡਾ | the word vaddaa | big | `word-vaddaa.m4a` |
| 96 | ਵੇਲਾ | the word velaa | time, moment | `word-velaa.m4a` |
| 97 | ਘੋੜਾ | the word ghorhaa | horse | `word-ghorhaa.m4a` |
| 98 | ਪਹਾੜ | the word pahaarh | mountain | `word-pahaarh.m4a` |
| 99 | ਕੱਪੜਾ | the word kapprhaa | cloth | `word-kapprhaa.m4a` |
| 100 | ਕਾਰ | the word kaar | car | `word-kaar.m4a` |
| 101 | ਦਿਲ | the word dil | heart | `word-dil.m4a` |
| 102 | ਤੀਰ | the word teer | arrow | `word-teer.m4a` |
| 103 | ਗੁੜ | the word gurh | jaggery | `word-gurh.m4a` |
| 104 | ਸੂਈ | the word sooi | needle | `word-sooi.m4a` |
| 105 | ਮੇਜ਼ | the word mez | table | `word-mez.m4a` |
| 106 | ਪੈਰ | the word pair | foot | `word-pair.m4a` |
| 107 | ਮੋਰ | the word mor | peacock | `word-mor.m4a` |
| 108 | ਕੌਣ | the word kaun | who | `word-kaun.m4a` |
| 109 | ਪੰਜ | the word panj | five | `word-panj.m4a` |
| 110 | ਪ੍ਰੀਤ | the word preet | love, affection | `word-preet.m4a` |
| 111 | ਪ੍ਰਸ਼ਾਦ | the word parshaad | blessed food | `word-parshaad.m4a` |
| 112 | ਸ੍ਰੀ | the word sri | a title of respect | `word-sri.m4a` |
| 113 | ਪੜ੍ਹਨਾ | the word parhhnaa | to read | `word-parhhnaa.m4a` |
| 114 | ਕੱਲ੍ਹ | the word kallh | yesterday, tomorrow | `word-kallh.m4a` |
| 115 | ਖੋਲ੍ਹੋ | the word kholhho | open (please) | `word-kholhho.m4a` |
| 116 | ਸ੍ਵਰ | the word svar | vowel, musical note | `word-svar.m4a` |
| 117 | ਸ਼ੇਰ | the word sher | lion | `word-sher.m4a` |
| 118 | ਜ਼ਮੀਨ | the word zameen | land | `word-zameen.m4a` |
| 119 | ਕਾਗ਼ਜ਼ | the word kaagaz | paper | `word-kaagaz.m4a` |
| 120 | ਸ਼ਹਿਰ | the word shehar | city | `word-shehar.m4a` |
| 121 | ਖ਼ੁਸ਼ | the word khush | happy | `word-khush.m4a` |
| 122 | ਖ਼ਬਰ | the word khabar | news | `word-khabar.m4a` |
| 123 | ਬਾਗ਼ | the word baag | garden | `word-baag.m4a` |
| 124 | ਬਰਫ਼ | the word baraf | snow, ice | `word-baraf.m4a` |
| 125 | ਹਫ਼ਤਾ | the word haftaa | week | `word-haftaa.m4a` |

## Sa Re Ga Ma names (7)

The seven note names as said or sung in Punjabi, one per file (spoken, not sung on a pitch).

| # | Gurmukhi | Say | Notes | File name |
|---|---|---|---|---|
| 1 | ਸਾ | the note name Sa, as sung in Punjabi |  | `sargam-sa.m4a` |
| 2 | ਰੇ | the note name Re, as sung in Punjabi |  | `sargam-re.m4a` |
| 3 | ਗਾ | the note name Ga, as sung in Punjabi |  | `sargam-ga.m4a` |
| 4 | ਮਾ | the note name Ma, as sung in Punjabi |  | `sargam-ma.m4a` |
| 5 | ਪਾ | the note name Pa, as sung in Punjabi |  | `sargam-pa.m4a` |
| 6 | ਧਾ | the note name Dha, as sung in Punjabi |  | `sargam-dha.m4a` |
| 7 | ਨੀ | the note name Ni, as sung in Punjabi |  | `sargam-ni.m4a` |

Total: 190 files.
