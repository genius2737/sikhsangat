// What the owner's folders on L: hold, looked through name by name on 28 Dec 2026 (used by own-recordings.js).
// RAGIS: one folder, one ragi. PAATH: a file name (inside its folder) -> the bani it reads, by BaniDB number, its reciter and its
// part. Only what a file or folder name says is written here; '' means the name does not say who reads. Nobody has listened.
// Looked through again on 29 Dec 2026: MORE holds the recordings of other kinds (katha, a second Sehaj Paath, simran, banis BaniDB has
// no number for). Not here on purpose: ringtones, film and stage songs, affirmation mixes, very small phone copies with no ragi named.
const GUR = 'Gurmat', APP = 'Gurbani App Data', SIS = 'Gurmat/Sisganj Audio/_1 111111111  ver2 16NNNN', SH = 'Gurmat/Sisganj Audio/SHLIST STUUUUU1';
const N = {
  guriqbal: 'Bhai Guriqbal Singh Ji (Mata Kaulan Ji, Amritsar)', gurpreet: 'Bhai Gurpreet Singh Ji (Amritvela Trust)', lakhwinder: 'Bhai Lakhwinder Singh (Hazoori Ragi)',
  nirmal: 'Nirmal Singh Khalsa (Hazoori Ragi Amritsar)', kanpuri: 'Bhai Manpreet Singh Kanpuri', vadala: 'Bhai Baldev Singh Vadala', darshan: 'Prof. Darshan Singh Jee',
  niranjan: 'Bhai Niranjan Singh Jee Jawaddi Kalan Valeh', ravinder: 'Ravinder Singh (Hazoori Ragi Sri Darbar Sahib Amritsar)', jodhpuri: 'Surinder Singh JodhPuri',
  riar: 'Joginder Singh Riar (Ludhiane Wale)', tejinder: 'Bhai Tejinder Singh KhanneWale', anoop: 'Anoop Singh (Una Sahib Wale)', harjinder: 'Harjinder Singh (Srinagar Wale)',
};
// kind: how a title is made from the file name (own-recordings.js, TITLES).
const RAGIS = [
  { dir: `${APP}/Bhai Nirmal Singh Khalsa`, ragi: N.nirmal },
  { dir: `${APP}/Bhai Baldev Singh Vadala`, ragi: N.vadala },
  { dir: `${APP}/Bhai Lakhwinder Singh`, ragi: N.lakhwinder, kind: 'sgpc' },
  { dir: `${APP}/Bhai Manpreet Singh Kanpuri/SGPC`, ragi: N.kanpuri, kind: 'sgpc' },
  { dir: `${APP}/Bhai Manpreet Singh Kanpuri`, ragi: N.kanpuri, kind: 'heera' },
  { dir: `${APP}/Bhai Guriqbal Singh Ji`, ragi: N.guriqbal, kind: 'guriqbal', least: 5e6 },
  { dir: `${APP}/Bhai Gurpreet Singh (Amritvela Trust)`, ragi: N.gurpreet, kind: 'amritvela' },
  { dir: `${GUR}/Amrit Vela`, ragi: N.gurpreet, kind: 'amritvela' },
  { dir: `${GUR}/Gurbani Download/AmritVela Kirtan`, ragi: N.gurpreet, kind: 'amritvela' },
  { dir: `${SH}/z/000NEW MP3  NEWWWWWWW SH LIST/APNE SATGUR KAI BALIHARE LAKHWNDR S`, ragi: 'Bhai Lakhwinder Singh' },
  { dir: `${SH}/z/000NEW MP3  NEWWWWWWW SH LIST/MP3 - 302 EH MANN SUNDAR APNA {BHAI RAVINDER SINGH JI}`, ragi: N.ravinder },
];
// Names in local-library.json (scripts/scan-gurmat.mjs read them from the tags) that are one person of the Kirtan library.
const SAME = {
  'prof darshan singh khalsa': N.darshan, 'bhai gurpreet singh mumbai wale': N.gurpreet, 'sant niranjan singh ji': N.niranjan, 'sant nairanjan singh (jawadi)': N.niranjan,
  'bhai ravinder singh ji': N.ravinder, 'bhai ravinder singh (hazoori ragi)': N.ravinder, 'joginder singh riar': N.riar, 'anoop singh': N.anoop, 'sant anoop singh': N.anoop,
  'bhai tajinder singh ji khanne wale': N.tejinder, 'bhai tejinder singh khanne wale': N.tejinder, 'manpreet singh kanpuri (ludhiane wale)': N.kanpuri, 'bhai harjinder singh (sri nagar wale)': N.harjinder,
};
// Files the tags gave no ragi, whose own name does.
const NAMED = [[/amritvela|gurpreet singh rinku|naya saal guru de naal|dukh nivaran narayane|dhan baba nanak - mahaan/i, N.gurpreet], [/surinder singh ji jodhpuri/i, N.jodhpuri], [/niranjan singh/i, N.niranjan]];
// Files whose tags or names give no clean title: [file, ragi, title].
const M = 'Mohinderjeet Singh (Delhi Wale)', NK = 'Ragi not known';
const FIX = [
  [/Dam Dam Sada Samal Da/, NK, 'Dam Dam Sada Samalda'], [/Vada Ter darbar/, N.niranjan, 'Vada Tera Darbar'], [/bhai jagpal s man bairagi/, 'Bhai Jagpal Singh', 'Man Bairagi'],
  [/Anoop Singh - Simran/, N.anoop, 'Simran'], [/KK1-Kirtan Hoa Rain Sabai/, NK, 'Kirtan Hoa Rain Sabai'], [/GOBIND HUM AISE APR/, NK, 'Gobind Hum Aise Apradhi'], [/Man Mahi Man Mahi Mere Gobinda/, NK, 'Man Mahi Man Mahi Mere Gobinda'],
  [/Satgur Paas Benantiyan/, N.tejinder, 'Satgur Paas Benantiyan'], [/BinBaganSatsang/i, N.jodhpuri, 'Bin Bhagan Satsang Na Labhey'],
  [/Mohinderjeet Singh \(Delhi Wale\) - \.mp3$/, M, 'Shabad (title not known), recording 6'], ...[1, 2, 4, 5].map((n) => [new RegExp(`Mohinderjeet Singh \\(Delhi Wale\\) - \\(${n}\\)`), M, `Shabad (title not known), recording ${n}`]),
  [/OnDemand\.mp3$/, M, 'Shabad (title not known), recording 7'], [/OnDemand2\.mp3$/, M, 'Shabad (title not known), recording 8'], [/OnDemand3\.mp3$/, M, 'Shabad (title not known), recording 9'],
  [/Tu Hi Tu Hi {2}AmritVela/, N.gurpreet, 'Tu Hi Tu Hi'], [/Nindo Nindo Mokau/, N.gurpreet, 'Nindo Nindo Mokau Log Nindo - 22nd Nov 2015'],
];
const NOT_KNOWN = 'Ragi not known';
// Not kirtan: stage and film songs, talks, ringtones.
const NOT_KIRTAN = /gurdas mann|daler mehndi|chaar sahibzaade|vya?khy?a|viyakhia|katha\b(?!.*(amritvela|chaliya|ikoankaar))|birthday|haryaval|mahamari|whatsapp status|dasvandh di jugti|importance of path|importance of sri|shaheedi asthan|must listen/i;

const JAR = 'Bhai Jarnail Singh', HAR = 'Bhai Harbans Singh Jagadhri', GTS = 'Giani Thakur Singh', BARU = 'Anahad Bani Jatha (Akal Academy, Baru Sahib)';
// WHOLE: under 300 KB, and still the whole bani: two minutes of speech at 16 kbps (Basant ki Vaar has three pauris, Laavan four).
const WHOLE = [/A018-BASANT KI VAAR ANG-1193\.mp3$/, /A020-LAAWAN ANG-773-774\.mp3$/];
const P = (dir, rows) => rows.map(([file, bani, title, reciter = '']) => ({ file: `${dir}/${file}`, bani: [].concat(bani), title, reciter }));
const PAATH = [
  ...P(`${GUR}/Paths`, [
    ['06.Baraha_Maha.mp3', 27, 'Barah Maha'], ['07.Sukhmani_Saheb By Satnam Singh Ji Sethi.mp3', 31, 'Sukhmani Sahib', 'Bhai Satnam Singh Sethi'],
    ['08.Asa_Di_War-Bhai_Satnam_Singh(Amritsar_Wale)_&_Sathi.mp3', 90, 'Asa di Vaar', 'Bhai Satnam Singh (Amritsar Wale)'], ['Bhai Ravinder Singh - Asa Di Vaar.mp3', 90, 'Asa di Vaar', 'Bhai Ravinder Singh'],
    ['Bhai Surinder Singh Ji Jodhpuri - Asa Di War.mp3', 90, 'Asa di Vaar', 'Bhai Surinder Singh Jodhpuri'], ['Bhai Tarlochan Singh Ragi - Ardas.mp3', 24, 'Ardas', 'Bhai Tarlochan Singh Ragi'],
    ['Chaupai Sahib movie (sung by Bhai Jasvinder Singh).MP3', 9, 'Chaupai Sahib (sung)', 'Bhai Jasvinder Singh'], ['Japji Sahib Kirtan Audio.mp3', 2, 'Japji Sahib (sung)'], ['rehraas_sahib_(anand_sahib_path).mp3', 21, 'Rehras Sahib'],
    ['BHAI GURIQBAL SINGH JI/FULL ANAND SAHIB JI - BHAI GURIQBAL SINGH JI.mp3', 10, 'Anand Sahib', 'Bhai Guriqbal Singh'], ['BHAI GURIQBAL SINGH JI/FULL NITNEM PATH JAPJI SAHIB BY BHAI GURIQBAL SINGH JI AMRITSAR.mp3', 2, 'Japji Sahib', 'Bhai Guriqbal Singh'],
    ['BHAI GURIQBAL SINGH JI/FULL PATH TAV PARSAD SAVAYIE CHAUPAI SAHIB - BHAI GURIQBAL SINGH JI.MP3', [6, 9], 'Tav-Prasad Savaiye and Chaupai Sahib', 'Bhai Guriqbal Singh'],
    ['Bhai Harbans Singh Ji Jagadri/Anand Sahib - Bhai Harbans Singh.mp3', 10, 'Anand Sahib', HAR], ['Bhai Harbans Singh Ji Jagadri/Chaupai Sahib - Bha Harbans Singh.mp3', 9, 'Chaupai Sahib', HAR],
    ['Bhai Harbans Singh Ji Jagadri/Jap Sahib - Bhai Harbans Singh.mp3', 4, 'Jaap Sahib', HAR], ['Bhai Harbans Singh Ji Jagadri/Japji Sahib - Bhai Harbans Singh.mp3', 2, 'Japji Sahib', HAR],
    ['Bhai Harbans Singh Ji Jagadri/Tav Prasad Savaiye - Bhai Harbans Singh.mp3', 6, 'Tav-Prasad Savaiye', HAR],
    ['Bhai Niranjan Singh Jee Jawaddi Kalan/01 - Niranjan Singh - Asa Di Vaar Part 1 - SikhSangeet.Com.mp3', 90, 'Asa di Vaar, Part 1', 'Bhai Niranjan Singh Jawaddi Kalan'],
    ['Bhai Niranjan Singh Jee Jawaddi Kalan/02 - Niranjan Singh - Asa Di Vaar Part 2 - SikhSangeet.Com.mp3', 90, 'Asa di Vaar, Part 2', 'Bhai Niranjan Singh Jawaddi Kalan'],
    ['Bhai Niranjan Singh Jee Jawaddi Kalan/Bhai Niranjan Singh - Japji Sahib.mp3', 2, 'Japji Sahib', 'Bhai Niranjan Singh Jawaddi Kalan'], ['Bhai Niranjan Singh Jee Jawaddi Kalan/Bhai Niranjan Singh - Rehraas Sahib.mp3', 21, 'Rehras Sahib', 'Bhai Niranjan Singh Jawaddi Kalan'],
    ['Bhai Niranjan Singh Jee Jawaddi Kalan/Niranjan Singh - Sukhmani Sahib.mp3', 31, 'Sukhmani Sahib', 'Bhai Niranjan Singh Jawaddi Kalan'],
  ]),
  // Banis of the Akal Academy children's jatha, saved as sound from their videos.
  ...P(`${GUR}/Baru Sahib Path Videos/BARU SA HIB mp3 nitnem singing OKKKKKOKOKOKKKKK`, [
    ['1Japji Sahib by Akal Academy - Anahad Bani Jatha Gurdwara Baru Sahib! - YouTube [Low quality].mp3', 2, 'Japji Sahib (sung)', BARU], ['2Jaap Sahib by Akal Academy - Anahad Bani Jatha Gurdwara Baru Sahib!_HD [Low quality].mp3', 4, 'Jaap Sahib (sung)', BARU],
    ['3Tva Parsad Swaiye by Akal Academy - Anahad Bani Jatha Gurdwara Baru Sahib! [Low quality].mp3', 6, 'Tav-Prasad Savaiye (sung)', BARU], ['4Chaupai Sahib by Akal Academy - Anahad Bani Jatha Gurdwara Baru Sahib! [Low quality].mp3', 9, 'Chaupai Sahib (sung)', BARU],
    ['5Anand Sahib by Akal Academy - Anahad Bani Jatha Gurdwara Baru Sahib! - YouTube [Low quality].mp3', 10, 'Anand Sahib (sung)', BARU]]),
  ...P(GUR, [['02 Salok Kabir Ji.mp3', 77, 'Salok Bhagat Kabir Ji'], ['Maskin ji Rehraas Sahib.mp3', 21, 'Rehras Sahib', 'Giani Sant Singh Maskeen'], ['Salok Mahalla 9 Bhai Harjinder Singh ji.mp3', 30, 'Salok Mahalla 9', 'Bhai Harjinder Singh'],
    ['Gurbani Download/1 Nitnem/Asa Di Vaar and Dakhni Onkaar - Bhai Jarnail Singh.mp3', 90, 'Asa di Vaar and Dakhni Oankar', JAR],
    ['Gurbani Download/SUKHMANI SAHIB JI BY BHAI GURIQBAL SINGH JI/SUKHMANI SAHIB JI With Sangat BY BHAI GURIQBAL SINGH JI.MP3', 31, 'Sukhmani Sahib, with the Sangat', 'Bhai Guriqbal Singh'],
    ['Shabads/Darshan Singh Khalsa/Prof Darshan Singh  Khalsa - Asa Di Vaar.mp3', 90, 'Asa di Vaar', 'Prof. Darshan Singh']]),
  ...P(SIS, [
    ['01-Japji Sahib 16minutes Z600.mp3', 2, 'Japji Sahib, 16 minutes'], ['02-Jaap Sahib 16minutes Z600.mp3', 4, 'Jaap Sahib, 16 minutes'], ['03-Tav Parsad Savaiye 3minutes Z600.mp3', 6, 'Tav-Prasad Savaiye, 3 minutes'],
    ['04-Chaupai Sahib 5minute Z600.mp3', 9, 'Chaupai Sahib, 5 minutes'], ['05-Anand Sahib 12minutes Z600.mp3', 10, 'Anand Sahib, 12 minutes'], ['26-Rehraas Sahib 21minutes Z600.mp3', 21, 'Rehras Sahib, 21 minutes'], ['27-Kirtan Sohila 4minutes Z600.mp3', 23, 'Kirtan Sohila, 4 minutes'],
    ['06-FAST Sukhmani Sahib 16KBPS GIANI THAKUR SINGH JI 77MINUTES Z600.mp3', 31, 'Sukhmani Sahib, 77 minutes', GTS], ['07-Salok Mehela Nava SM9 BHAI HARJINDER SINGH .mp3', 30, 'Salok Mahalla 9, short copy', 'Bhai Harjinder Singh'],
    ['Aarti Z600.mp3', 22, 'Aarti'], ['ASA DI WAR SURJAN SINGH JI OK .mp3', 90, 'Asa di Vaar', 'Bhai Surjan Singh'], ['DUKH BHANJANI SAHIB b satwndrs.mp3', 36, 'Dukh Bhanjani Sahib', 'Bhai Satvinder Singh'], ['OK 0001A-ardas 13.mp3', 24, 'Ardas'],
    ['00-Asa ki vaar b satwinder s ok re modified.mp3', 90, 'Asa di Vaar', 'Bhai Satvinder Singh'],
    ['000SUKHMANI SAHIB SANGATI ROOP/00000SUKHSANGAT B TEJPAL S.mp3', 31, 'Sukhmani Sahib, with the Sangat', 'Bhai Tejpal Singh'], ['My music/A sm9 BhaiGuriqbalSingh Ji 03 .mp3', 30, 'Salok Mahalla 9', 'Bhai Guriqbal Singh'],
    ['000SUKHMANI SAHIB SANGATI ROOP/000001SUKHMANI SAHIB1.mp3', 31, 'Sukhmani Sahib, with the Sangat, Part 1'], ['000SUKHMANI SAHIB SANGATI ROOP/000002SUKHMANI SAHIB2.mp3', 31, 'Sukhmani Sahib, with the Sangat, Part 2'],
    ['0ASA DI WAR [BHAI NIRMAL SINGH JI]/01 ASA DI WAR VOL.1.mp3', 90, 'Asa di Vaar, short copy, Part 1', 'Bhai Nirmal Singh Khalsa'], ['0ASA DI WAR [BHAI NIRMAL SINGH JI]/02 ASA DI WAR VOL.2.mp3', 90, 'Asa di Vaar, short copy, Part 2', 'Bhai Nirmal Singh Khalsa'],
    ['nitnem singing kirtan/1JapjiSahib.mp3', 2, 'Japji Sahib (sung), short copy'], ['nitnem singing kirtan/2JaapSahib.mp3', 4, 'Jaap Sahib (sung)'], ['nitnem singing kirtan/3Savaiyae.mp3', 6, 'Tav-Prasad Savaiye (sung)'], ['nitnem singing kirtan/4BentiChaopaiee.mp3', 9, 'Benti Chaupai (sung)'],
    ['nitnem singing kirtan/5AnandSahib.mp3', 10, 'Anand Sahib (sung)'], ['nitnem singing kirtan/0RAEHRASSAHIB Singing.mp3', 21, 'Rehras Sahib (sung)'], ['nitnem singing kirtan/0KirtanSahelaSahibDodra.mp3', 23, 'Kirtan Sohila (sung, Dodra)'],
    ['My music/A09 Dukh Bhanjani Sahib.mp3', 36, 'Dukh Bhanjani Sahib'], ['My music/KK3-1Asa Ki Vaar Jodhpuri.mp3', 90, 'Asa di Vaar, short copy, Part 1', 'Bhai Surinder Singh Jodhpuri'], ['My music/KK3-2Asa Ki Vaar Jodhpuri.mp3', 90, 'Asa di Vaar, short copy, Part 2', 'Bhai Surinder Singh Jodhpuri'],
  ]),
  ...P(`${SIS}/1BANI BEANT`, [
    ['00jap ji sahib VCD Singing only in kirtan   [Low quality].mp3', 2, 'Japji Sahib (sung), from a video CD'], ['0000 final AKAL USTAT DERA.mp3', 29, 'Akal Ustat'], ['06-Ardaas Z600.mp3', 24, 'Ardas, 2nd recording'], ['07-Baramaha Majh Mahala Punjva Z600.mp3', 27, 'Barah Maha Majh'], ['08-Chaupai Sahib - Pranvo Aad Ek Ong Kara Z600.mp3', 8, 'Akal Ustat Chaupai'],
    ['12-Raagmala Z600.mp3', 38, 'Raagmala'], ['14-Salok Mahala Nauva Z600.mp3', 30, 'Salok Mahalla 9'], ['15-Shabad Hazare M5 8Minutes Z600.mp3', 3, 'Shabad Hazare'], ['16-Shabad Hazare Patsahi Dasvin Z600.mp3', 5, 'Shabad Hazare Patshahi 10'],
    ['17-Shastra Naam Mala Z600.mp3', 19, 'Shastar Naam Mala'], ['18-Swaiyee - Deenan Ki Pritpal Kare Z600.mp3', 7, 'Savaiye Deenan'], ['21-CHAUBOLE MAHHALA-5 ANG-1363-1364 Z600.mp3', 18, 'Chaubole'], ['22-DakhniOnkar Z600.mp3', 35, 'Dakhni Oankar'],
    ['23-RAMKALI KI VAAR (SATTA & BALWAND) ANG-966-968 Z600.mp3', 101, 'Ramkali ki Vaar (Satta and Balwand)'], ['25-SidhGosth Z600.mp3', 34, 'Sidh Gosht'], ['A08Nitnem Aarti Giani Thakur Singh Ji  Z600.mp3', 22, 'Aarti', GTS],
    ['Aarti (aarrttii)  bhai harjinder singh shri ngr.mp3', 22, 'Aarti (sung)', 'Bhai Harjinder Singh (Srinagar Wale)'], ['11bhai amritpal singh sangroor wale kirtan singing 01.SUKHMANI SAHIB.mp3', 31, 'Sukhmani Sahib (sung)', 'Bhai Amritpal Singh (Sangrur Wale)'],
  ]),
  ...P(`${SIS}/atoz Nitnem Bhai Jarnail Singh Ji 16KBPS 37 bani`, [
    ['A006-SHABAD HAZARE (AAD).mp3', 3, 'Shabad Hazare'], ['A007-BAARAH MAAH (MAAJH) ANG-133.mp3', 27, 'Barah Maha Majh'], ['A008-SHABAD HAZARE (DASAM).mp3', 5, 'Shabad Hazare Patshahi 10'], ['A009-SUYIE (DINAN KI PARTPAL).mp3', 7, 'Savaiye Deenan'],
    ['A010-SUKHMANI SAHIB (ASHATTPADI 1-12) ANG-262-279.mp3', 31, 'Sukhmani Sahib, Part 1 (Ashtpadi 1 to 12)'], ['A011-SUKHMANI SAHIB (ASHATTPADI 13-24) ANG-279-296.mp3', 31, 'Sukhmani Sahib, Part 2 (Ashtpadi 13 to 24)'],
    ['A012-ASHA DI VAAR ANG-462-475.mp3', 90, 'Asa di Vaar'], ['A013-DAKHNHI OANKARANG-929-938.mp3', 35, 'Dakhni Oankar'], ['A014-SIDH GOSHATT ANG-938-946.mp3', 34, 'Sidh Gosht'], ['A015-BAWAN AKHRI ANG-250-262.mp3', 33, 'Bavan Akhri'],
    ['A016-JAITSRI KI VAAR ANG-705-710.mp3', 96, 'Jaitsri ki Vaar'], ['A017-RAMKALI KI VAAR (SATTA & BALWAND) ANG-966-968.mp3', 101, 'Ramkali ki Vaar (Satta and Balwand)'], ['A018-BASANT KI VAAR ANG-1193.mp3', 104, 'Basant ki Vaar'], ['A020-LAAWAN ANG-773-774.mp3', 11, 'Laavan'],
    ['A021-RAAGMALA ANG-1429-1430.mp3', 38, 'Raagmala'], ['A022-SUKHMANA SAHIB.mp3', 32, 'Sukhmana Sahib'], ['A023-DAKHNHAY KI VAAR M-5 ANG-1094-1102.mp3', 103, 'Maru Vaar Mahalla 5 (Dakhane)'], ['A027-FUNHE MAHHALA-5 ANG-1361-1363.mp3', 17, 'Phunhe'],
    ['A028-CHAUBOLE MAHHALA-5 ANG-1363-1364.mp3', 18, 'Chaubole'], ['A029-SALOK BHAGAT KABIR JIO KE ANG-1364-1377.mp3', 77, 'Salok Bhagat Kabir Ji'], ['A030-SALOK SEKH FARID KE ANG-1377-1384.mp3', 78, 'Salok Sheikh Farid Ji'],
    ['A031-SAVAYIE SRI MUKHBAAKIA MAHHALA-5 ANG-1385-1389.mp3', [79, 80], 'Savaiye Sri Mukhbakya Mahalla 5 (both parts)'], ['A032-SAVAYIE MAHHALAY PAIHLE KE ANG-1389-1390.mp3', 81, 'Savaiye Mahalle Pahile ke'], ['A033-SAVAYIE MAHHALAY DOOJAY KE ANG-1391-1392.mp3', 82, 'Savaiye Mahalle Duje ke'],
    ['A034-SAVAYIE MAHHALAY TEEJE KE ANG-1392-1396.mp3', 83, 'Savaiye Mahalle Tije ke'], ['A035-SAVAYIE MAHHALAY CHAUTHAY KE ANG-1396-1406.mp3', 84, 'Savaiye Mahalle Chauthe ke'], ['A036-SAVAYIE MAHHALAY PANJVAY KE ANG-1406-1409.mp3', 85, 'Savaiye Mahalle Panjve ke'],
    ['A041-SALOK MAHHALA-9 ANG-1426-1429.mp3', 30, 'Salok Mahalla 9'], ['A043-AARTI.mp3', 22, 'Aarti'],
  ].map((r) => [...r, JAR])),
  ...P(`${APP}/Bhai Nirmal Singh Khalsa/Gurbani Updesh`, [['Asa Di Vaar 1.mp3', 90, 'Asa di Vaar, 1st recording', 'Bhai Nirmal Singh Khalsa'], ['Asa Di Vaar 2.mp3', 90, 'Asa di Vaar, 2nd recording', 'Bhai Nirmal Singh Khalsa']]),
  ...P(`${APP}/Bhai Gurpreet Singh (Amritvela Trust)`, [
    ['JapJi Sahib Path by Mata Ji (22Oct2020 Day3 CHALIYA 2020).mp3', 2, 'Japji Sahib', 'Mata Ji (Amritvela Trust)'], ['JapJi Sahib-RenSabai Kirtan Diwaan.mp3', 2, 'Japji Sahib, Rain Sabai', 'Bhai Gurpreet Singh (Amritvela Trust)'],
    ['Chaupai Sahib - Sangat Roopi.mp3', 9, 'Chaupai Sahib, with the Sangat', 'Bhai Gurpreet Singh (Amritvela Trust)'], ['Chaupai Sahib (22Oct2020 Day3 CHALIYA 2020).mp3', 9, 'Chaupai Sahib, 22 Oct 2020', 'Bhai Gurpreet Singh (Amritvela Trust)'],
    ['Chaupai Sahib-Ab Rachhaa Mayree Tum Karo.mp3', 9, 'Chaupai Sahib (Ab Rachhaa Mayree Tum Karo)', 'Bhai Gurpreet Singh (Amritvela Trust)'], ['Chaupie Sahib 11X.mp3', 9, 'Chaupai Sahib, 11 times', 'Bhai Gurpreet Singh (Amritvela Trust)']]),
  ...P(`${APP}/Bhai Guriqbal Singh Ji/Official Archive`, [['now path sri sukhmani sahib by bhai guriqbal singh ji bibi kaulan ji [Bzp6oY7O7UU].mp3', 31, 'Sukhmani Sahib', 'Bhai Guriqbal Singh']]),
];
// Kirtan in the Sisganj folder whose own name says the ragi (the others there are very small copies with no ragi named).
const K = (rows, ragi) => rows.map(([file, title]) => ({ file: `${SIS}/${file}`, title, ragi }));
const KIRTAN = [
  ...[1, 2, 3, 4, 5, 6].map((n) => ({ file: `${SIS}/000000SM9 b surinder s patel ngr singing 128/Track ${n}.mp3`, title: `Salok Mahalla 9, Track ${n}`, ragi: 'Bhai Surinder Singh (Patel Nagar)' })),
  ...K([['0ASA DI WAR [BHAI NIRMAL SINGH JI]/05 SUN SUN NAAM TUMHARA PREETAM.mp3', 'Sun Sun Naam Tumhara Preetam'], ['0ASA DI WAR [BHAI NIRMAL SINGH JI]/06 SAAS SAAS SIMRON GOBIND.mp3', 'Saas Saas Simron Gobind'],
    ['0ASA DI WAR [BHAI NIRMAL SINGH JI]/07 MERE SAHIBA MERE SAHIBA.mp3', 'Mere Sahiba Mere Sahiba'], ['0ASA DI WAR [BHAI NIRMAL SINGH JI]/08 AUKHI GHARI NA DEKHAN DEYEE.mp3', 'Aukhi Ghari Na Dekhan Deyee']], N.nirmal),
  ...K([['11111KR/000 BEST REAL Maha Mohni Tudh Na Viaape By Bhai Harjinder Singh Ji Sri Nagar Wale.mp3', 'Maha Mohni Tudh Na Viaape'], ['atoz 40 SIMRAN MIX RAGI/Bhai_Harjinder_Singh_SriNagarWale_-_Naam_Simran.mp3', 'Naam Simran'],
    ['11111KR/BESTTTT NEWWW HARJINDER SINGH SAI TUM KARHO DAYA Sayi Tum Karo Daya.mp3', 'Tum Karo Daya Mere Sai']], N.harjinder),
  ...K([['11111KR/TERE BHAROSE PYARE BHAI SURINDER SINGH JODHPURI PAPA .mp3', 'Tere Bharose Pyare']], N.jodhpuri),
  ...K([['atoz 40 SIMRAN MIX RAGI/00BhaiRavinderSinghJi Naam Simran .mp3', 'Naam Simran'], ['My music/KK1-002 AAP NITAANAN TAN HAI PYARA [BHAI RAVINDER SINGH JI].mp3', 'Aap Nitaanan Tan Hai Pyara'], ['My music/KK3-Main Chaare Kunda Bhaalia Artist Ravinder Singh.mp3', 'Main Chaare Kunda Bhaalia'],
    ['My music/KK3-Aukhi gharii na dekhan deyin BhaiRavinderSinghDarbarSahib.mp3', 'Aukhi Ghari Na Dekhan Deyee']], N.ravinder),
  ...K([['atoz 40 SIMRAN MIX RAGI/WAHEGURU SIMRAN [SANT ANOOP SINGH JI].mp3', 'Waheguru Simran'], ['My music/KK1-000Anoop Singh - Hum Apradhi Sad Bhoolte.mp3', 'Hum Apradhi Sad Bhoolte'], ['My music/KK1-BIGHAN NA KOU LAGTA SANT ANOOP SINGHG.mp3', 'Bighan Na Kou Lagta'], ['My music/KK1-Bhai_Anoop_Singh_-_Kaho_Nanak_Parab_Bakhsh_Karijy.mp3', 'Kaho Nanak Prabh Bakhsh Karije']], N.anoop),
  ...K([['222BHAI MANPREET SINGH SIMRAN NEW LIVE/001-Naam Abhiyaas Samagam.mp3', 'Naam Abhiyaas Samagam'], ['1BANI BEANT/BHAI MANPREET SINGH KANPURI Recording 1.mp3', 'Shabad (title not known), recording 1'], ['My music/KK1-T DinRatiAaradhoPyaroNimakhNaKijayDila Bh.Manpreet Singh Ji (Kanpuri)_2.mp3', 'Din Raati Aaradho Pyaro Nimakh Na Kijai Dhila'], ['My music/KK3-bhai manpreet singh ham hoveh lale goley  .mp3', 'Ham Hoveh Lale Gole'], ['My music/KK3-rajan k raja BhaiManpreetSingh Sabh rajan ke raja.mp3', 'Sabh Rajan Ke Raja']], N.kanpuri),
  ...K([['My music/KK1-01 - Bhai Guriqbal Singh - Gun Gopal Nidh Gaayan -  [Low quality].mp3', 'Gun Gopal Nidh Gaayan']], N.guriqbal),
  ...K([['11111KR/lakh khushiyan -joginder singh ji.mp3', 'Lakh Khushiyan Patshahiyan']], N.riar),
  ...K([['My music/KK1-BhaloBhaloReKirtaniya  BhaiAmarjeetSinghPatiala ACD [Low quality].mp3', 'Bhalo Bhalo Re Kirtaniya'], ['My music/KK1-Chaliya Pat Syon Janam Sawar BhaiAmarjeetSinghPatiala ACD [Low quality].mp3', 'Chaliya Pat Syon Janam Sawar'], ['My music/KK1-KonMuaReKaunMuaa BhaiAmarjeetSinghPatiala ACD [Low quality].mp3', 'Kaun Mua Re Kaun Mua']], 'Bhai Amarjeet Singh (Patiala Wale)'),
  ...K([['My music/KK3-bhai amarjit singh taan - ham nahi changey bura nahi.mp3', 'Ham Nahi Changey Bura Nahi Koye']], 'Amarjit Singh Taan'),
  ...K([['2222DRIVING16KBPS/4DRIVING daily BESTTTTTTT 13 to TYO SO NA NATH ANATHA NA MOSURA bhai jasbeer jasbir singh ponta sahib.mp3', 'To So Na Nath Anath Na Mosar']], 'Bhai Jasbir Singh (Paonta Sahib)'),
  ...K([['atoz 40 SIMRAN MIX RAGI/SIMRAN JAGJIT SINGH.MP3', 'Simran']], 'Jagjit Singh'),
  ...[['Sant Niranjan singh Blessings simran.mp3', 'Simran (Blessings)'], ['Sant Niranjan singh Joy Simran.mp3', 'Simran (Joy)'], ['sikhifm_-_sant_niranjan_singh(expressing_love).mp3', 'Simran (Expressing Love)']]
    .map(([f, title]) => ({ file: `${GUR}/Simrans/Simran/${f}`, title, ragi: N.niranjan })),
];
// Left out by name: a second copy of a paath above.
const SKIP = [/KK1-00jap ji sahib VCD/];
// Names he does not want in the app (owner, 28 and 29 Dec 2026): these are never listed, wherever the file is.
const NOT_WANTED = /jasjeet kaur|harj[ie]e?t kaur|(?:dil|gul)bagh singh|gurbachan singh(?: ji)? dayalpuri|909deli080sun/i;

// ---------- other kinds: katha, a second Sehaj Paath, simran, and banis BaniDB has no number for (own-recordings.js, "more") ----------
// One row, one folder (or the files of it that `only` matches): kind, by (who speaks or reads; '' not known), series, and how a title is
// made: 'part' (Part 1, 2 ... by the numbers in the names, from the lowest), 'ang' (0066 0014-Pankti-01), 'plain', or a function.
const VBN = `${GUR}/Sisganj Audio/000 ATOZ BANTA SINGH MP3 HALF GB VBN`, GB = `${GUR}/Sisganj Audio/B GGGGGG`, KS = `${GUR}/Sisganj Audio/_4 00GTS SGGS KATHA 4GB CARD 4444444 UP/KATHA SGGS  ONLY 44444  NNNNN`;
const MAS = 'Giani Sant Singh Maskeen', BANTA = 'Baba Banta Singh (Munda Pind Wale)', GURIQBAL = 'Bhai Guriqbal Singh (Mata Kaulan Ji, Amritsar)', PINDER = 'Bhai Pinderpal Singh';
const maskeen = (n) => n.replace(/_/g, ' ').replace(/^giani sant singh (ji )?maskeen\s*-\s*/i, '').replace(/^(\d) - (.*)$/, '$2, Part $1').replace(/-0(\d)$/, ', Part $1').replace(/JapJi Sahib Pauri(s?) (\d+)(?: and (\d+))?/, (m, x, a, b) => (b ? `Pauri ${a} and ${b}` : `Pauri ${a}`)).replace(/^JapJi Sahib Salok$/, 'Salok');
const nitnem = (n) => n.replace(/^\d\d-|_\d$/g, '').replace(/-Pauri-0*(\d+)-0*(\d+)$/, ', Pauri $1 to $2').replace(/-Pauri-0*(\d+)-Salok$/, ', Pauri $1 to the Salok').replace(/-Mool Mantra-Pauri-0*(\d+)$/, ', Mool Mantar to Pauri $1').replace(/-Part-0*(\d+)$/, ', Part $1').replace(/-Introduction$/, ', Introduction');
const katha = (by, dir, series, title = 'part', rest = {}) => ({ kind: 'katha', by, dir, series, title, ...rest });
const MORE = [
  // Nine talks he has twice: the fuller copies of the numbered volumes come first, so the smaller ones of the same talk are left out (twice).
  katha(MAS, `${GUR}/GURBANI VICHAR {MP3-247} GYANI SANT MASKIN JI`, 'Gurbani Vichar', 'plain'),
  katha(MAS, `${GUR}/Maskin ji`, 'Japji Sahib Katha', maskeen, { only: /JapJi_Sahib/ }),
  katha(MAS, `${GUR}/Maskin ji`, 'Gurbani Vichar', maskeen, { not: /Can Cure Cancer|Dharam Arth Kaam|Dhaul Dharam|Khalsa Mero Roop|Mann Tu Jot|Mann Mere Bin|Adhyatmik|Chaar Varan|Main Aaya Dooron|Kartoot Pashu/ }),
  ...[['01-SukhmaniSahibKatha GTS 73 PARTS', 'Sukhmani Sahib Katha'], ['02-JapJiSahib 81 PART', 'Japji Sahib Katha'], ['03-JAAPSahib 24 PART', 'Jaap Sahib Katha'], ['04-SAWAIYE 2 AND 2 PART', 'Tav-Prasad Savaiye Katha'], ['05-CHOPAISAHIB 2 PART', 'Chaupai Sahib Katha'],
    ['06-AnandSahib 12 PART', 'Anand Sahib Katha'], ['07-REHRASSAHIB 8 PART', 'Rehras Sahib Katha'], ['08-KIRTANSOHILA 1 PART', 'Kirtan Sohila Katha'], ['09-ASAKIVAAR 33 PART', 'Asa di Vaar Katha'], ['12-BawanAkhri 30 PART', 'Bavan Akhri Katha'],
    ['13-S.Hajaaree 10 AND 5 PART', 'Shabad Hazare Katha'], ['14-Bareh maha 13 PART', 'Barah Maha Katha'], ['15-WaheguruGurmanterHai 9 PART', 'Waheguru Gurmantar Hai'], ['16-REHET PYARI MUJH KAO 18 PART', 'Rehat Pyari Mujh Ko'],
    ['17-RehetmaryadaGaniThakurSinghji 20 PART', 'Rehat Maryada'], ['18-END OF WORLD 3 PART', 'End of the World'], ['19 MukteeNaamaa 6 PART', 'Mukti Nama'], ['19-BABA DEEP SINGH JI 2', 'Baba Deep Singh Ji'], ['20-MATA SAHIB KAUR JI 4', 'Mata Sahib Kaur Ji'], ['21-Guru ArjunDev Ji 5', 'Guru Arjan Dev Ji di Shaheedi'],
    ['22-AatamGiaan 33 PART', 'Aatam Gian']].map(([d, series]) => katha(GTS, `${GB}/${d}`, series)),
  katha(GTS, `${GB}/12-JAP JI SAHIB MAHATAM 3 ok`, 'Japji Sahib da Mahatam', (n) => `Part ${/Part\.(\d)/.exec(n)[1]}`, { only: /Mahatam\.Part\.\d/ }),
  katha(GTS, KS, 'Sri Guru Granth Sahib Ji Katha (Ang 1 to 51)', 'ang'),
  katha(GTS, `${GUR}/Sisganj Audio/2Steek Sukhmani Sahib Giani Thakur Singh Ji SHORT GTS`, 'Sukhmani Sahib Steek'),
  katha(GTS, `${SIS}/NITNEM SATEEK GTS 16kbps SHORT VYAKHYA`, 'Nitnem Steek', nitnem, { least: 1e5 }),
  katha(GTS, `${SIS}/11MP3 NEW GTS 14 DVD SET AVI  DVD Decrypter`, 'Katha, 14 DVDs', (n) => { const m = /^(\d+)(?:.*?part\s*(\d)\s*of\s*(\d))?/i.exec(n); return `DVD ${Number(m[1])}${m[2] && m[3] !== '1' ? `, Part ${m[2]}` : ''}`; }, { least: 2e6 }),
  katha(GTS, `${SIS}/GTS LATEST`, 'Katha, October 2015', (n) => (/16\.10/.test(n) ? '16 Oct 2015' : '17 Oct 2015')),
  katha(GTS, `${SIS}/My music`, 'Mehandipur Samagam', (n) => `Part ${/vol (\d)/.exec(n)[1]}`, { only: /Mehandipur samagam vol \d/ }),
  katha(BANTA, `${VBN}/KATHA JAAP SAHIIB B BANTA SINGH`, 'Jaap Sahib Katha, Gurdwara Bangla Sahib', (n) => `Day ${Number(/day\s*(\d+)/i.exec(n)[1])}`),
  katha(BANTA, `${VBN}/BHAI BABA BANTA SINGH CHOPAI SAHIB G BANGLA SAHIB`, 'Chaupai Sahib Katha, Gurdwara Bangla Sahib', (n) => `Day ${Number(/day\s*(\d+)/i.exec(n)[1])}`, { only: /CHAUPAI SAHIB JI - DAY/ }),
  katha(BANTA, `${VBN}/BHAI BABA BANTA SINGH CHOPAI SAHIB G BANGLA SAHIB`, 'Other talks', (n) => n.replace(/\(Ph[^)]*\)|\(?video\)?|\[[^\]]*\]/gi, ' ').replace(/(?:jathedar )?baba banta singh(?: ji)?(?: mundapind| nihang singh)?/i, ' ').replace(/^\s*katha\s+on\s/i, 'Katha on ').replace(/munda pind wale\s*@\s*gurudwara\s+bangla\s+sahib\s*\(\s*delhi\s*\)\s*/i, 'Gurdwara Bangla Sahib, Delhi, ').replace(/^\s*[-–]\s*/, '').trim()),
  katha(BANTA, `${VBN}/MP3 KATHA OF SAWAIYE BY Baba Banta Singh Ji Munda Pind Wale`, 'Savaiye Katha'),
  katha(BANTA, `${VBN}/ZAFARNAMA MP3 10 PARTS BHAI BANTA SINGH JI MP3`, 'Zafarnama Katha, Gurdwara Bangla Sahib', (n) => `Day ${(/day\s*(\d+)/i.exec(n) || [0, 1])[1]}`),
  katha(PINDER, `${SIS}/GIANI PINDER PAL SINGH JI Guru Teg Bahadar Sahib Ji SM9 NOT`, 'Saka Guru Teg Bahadur Sahib Ji', (n) => `Part ${Number(/Part\.(\d\d)/.exec(n)[1])}`),
  katha(N.darshan, `${GUR}/Shabads/Darshan Singh Khalsa`, 'Gurbani Kirtan and Vyakhya', (n) => `Part ${/2$/.test(n) ? 2 : 1}`, { only: /Kirtain Te Viyakhia/ }),
  katha(GURIQBAL, `${APP}/Bhai Guriqbal Singh Ji/Official Archive`, 'Katha', (n) => TALKS.find(([re]) => re.test(n))[1], { only: /Dayalta Mildi|saka sirhin|Dasvandh di Jugti|Importance of/ }),
  katha('', `${GUR}/Paths/Nitnem Paths Vayakhya`, 'Nitnem Vyakhya', 'plain', { only: /Full Vyakhya/ }),
  // Sehaj Paath, the whole of Sri Guru Granth Sahib Ji in 66 parts: "01(1-23)" -> "Ang 1 to 23".
  { kind: 'sehaj', by: 'Bhai Pishora Singh', dir: `${SIS}/SGGS SEHEJ PATH B PISHORA S G 66 FILES ATOZ VZ`, series: 'Sehaj Paath, 66 parts', title: (n) => n.replace(/^\d+\((\d+)-(\d+)\).*$/, 'Ang $1 to $2') },
  // Banis (or parts of Sri Guru Granth Sahib Ji) that BaniDB has no number for, so they cannot stand on a bani's page.
  { kind: 'paath', by: JAR, dir: `${SIS}/atoz Nitnem Bhai Jarnail Singh Ji 16KBPS 37 bani`, series: 'Banis by Ang', only: /A019|A024|A025|A026|A037|A038|A039|A040/, title: (n) => BY_ANG[/A0\d\d/.exec(n)[0]] },
  { kind: 'paath', by: '', dir: `${SIS}/1BANI BEANT`, series: 'Banis by Ang', only: /24-SALOK SAIHASKRITI|11-Mudavani/, title: (n) => (/^24/.test(n) ? 'Salok Sahaskriti (Ang 1353 to 1360)' : 'Mundavani Mahalla 5 (Ang 1429)') },
  ...[['Gupt Singh', '', /^Gupt Singh - Simran/, 'Simran'], ['Gurdwara Langar Sahib, Hazoor Sahib', '', /^Gurdwar Langer Sahib/, 'Naam Simran, live']].map(([by, d, only, title]) => ({ kind: 'simran', by, dir: `${GUR}/Simrans${d}`, series: 'Naam Simran', only, title: () => title })),
  { kind: 'simran', by: '', dir: `${GUR}/Simrans/NAAM SIMRAN`, series: 'Naam Simran', title: (n) => n.replace(/^(\d)-(.*)$/, '$2 $1') },
  { kind: 'simran', by: '', dir: `${GUR}/Simrans/Simran`, series: 'Naam Simran', only: /simran_singh(ni)?\./, title: (n) => (/ni$/.test(n) ? 'Simran, Singhni' : 'Simran, Singh') },
  { kind: 'simran', by: 'International Kirtan Council', dir: `${GUR}/Gurbani Download/7 Simran`, series: 'Naam Simran', only: /International Kirtan Council/, title: () => 'Waheguru Simran' },
  ...[['Bhai Ranjit Singh (Dhadrian Wale)', /02_MoolMantar-DhadrianWale/], ['Bhai Baldev Singh', /Bhai Baldev Singh - Mool Mantra/], ['Baba Nihal Singh (Harianvela Wale)', /Baba Nihal Singh Harianvela/]].map(([by, only]) => ({ kind: 'simran', by, dir: `${SIS}/1BANI BEANT`, series: 'Mool Mantar', only, title: () => 'Mool Mantar' })),
];
const TALKS = [[/Dayalta Mildi/, 'Guru di Dayalta Mildi Kive Hai'], [/saka sirhin/, 'Saka Sirhind'], [/Dasvandh/, 'Dasvandh di Jugti'], [/Path Sri Japuji/, 'Importance of the Paath of Sri Japji Sahib (Ghaziabad)'], [/Importance/, 'Importance of Sri Japji Sahib (Amritsar)']];
const BY_ANG = { A019: 'Barah Maha Tukhari (Ang 1107 to 1110)', A024: 'Raag Jaijavanti Mahalla 9 (Ang 1352)', A025: 'Salok Sahaskriti (Ang 1353 to 1360)', A026: 'Gatha Mahalla 5 (Ang 1360 to 1361)',
  A037: 'Salok Vaaran te Vadhik, Mahalla 1 (Ang 1410 to 1412)', A038: 'Salok Vaaran te Vadhik, Mahalla 3 (Ang 1413 to 1421)', A039: 'Salok Vaaran te Vadhik, Mahalla 4 (Ang 1421 to 1424)', A040: 'Salok Vaaran te Vadhik, Mahalla 5 (Ang 1424 to 1426)' };
module.exports = { SKIP, NOT_WANTED, WHOLE, MORE, FIX, RAGIS, SAME, NAMED, NOT_KNOWN, NOT_KIRTAN, PAATH, KIRTAN, SCAN: [GUR, APP], names: N };
