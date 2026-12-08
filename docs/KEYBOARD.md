# In-app keyboard (`feat_keyboard`)

An on-screen keyboard with English, Hindi (Devanagari) and Punjabi (Gurmukhi) keys for every text box: in the app (phone and web) and in the admin dashboard (desktop and phone). It is behind the switch `feat_keyboard` (`on` or `off`, **off by default**). Switch it on in the dashboard (App settings) after a Punjabi and a Hindi speaker have typed with it on a real phone.

While the switch is off, nothing changes: every box is a plain `TextInput`.

## Three keypads (`feat_keypads`, off by default)

- One switcher, `src/keyboard/LangSwitcher.tsx` (ਪੰਜਾਬੀ, English, हिन्दी), on the Pothi letter keypad (`src/keyboard/LetterPad.tsx`) and on the typing panel; the dashboard panel draws the same three buttons. It replaces the "next language" key.
- Punjabi is the default. The last choice is remembered on the device, on the web too (`sangat-saathi:keyboard:v1`; dashboard `ss-admin-keypad` in this browser). This overrides "Where it is remembered" below.
- Boxes that use the phone's own keyboard get the script's font and, on the web, a `lang` attribute; some show a one-line hint (`<LangHint />`).
- A search typed in Hindi also looks for the Gurmukhi spelling (`toGurmukhi`, `searchAny`). Shown text is never converted.
- The Pothi letter keypad needs `feat_pothi`; the typing panel needs `feat_keyboard` as well.

## What people see

- **A small globe at the right end of every text box.** It opens the in-app keyboard for that box; tapping it again closes the panel and gives the phone's own keyboard back.
- **Settings → Typing → Use the in-app keyboard on every text box** (shown only while the switch is on). Off by default: the phone's own keyboard is used and the globe opens the in-app one when wanted. On: focusing any box opens the in-app keyboard, and the phone's keyboard stays down.
- **The panel** sits under the screen (the screen gets shorter, nothing is covered). Its top line shows the language and the text being typed, so the box can be read even when it is far up the screen, and has **Hide** (the down arrow). Android's Back button also closes it.
- **Keys:** the letter rows, **Shift** (one letter, then back), **?123** (numbers and symbols, with the language's own digits and danda), **Delete** (hold to repeat; one letter or sign at a time), the **language key** (globe + the next language: EN → हि → ਪੰ → EN), **Phonetic** (Hindi and Punjabi only), **Space** and **Enter** (new line in a multi-line box; otherwise it does what Enter does on that box, such as searching, and closes the panel).
- Signs that sit on a letter (matras, tippi, bindi, adhak, halant, nukta) are drawn on a dotted circle (◌ਾ), as on printed keyboards.
- Every key is at least 44 px tall. On a phone a row has up to 11 letters, so keys are narrower than 44 px; that is the same trade-off every phone keyboard makes.

## Layouts

All three are written for this app. The Indic ones follow the InScript arrangement (vowel signs under the left hand, consonants under the right), which many Hindi and Punjabi typists know.

| | Base | Shift | ?123 |
|---|---|---|---|
| **English** | QWERTY | capitals | 1–0, @ # ₹ & * - + = ( ), punctuation |
| **Hindi** | ौ ै ा ी ू ब ह ग द ज ड / ो े ् ि ु प र क त च ट / ॉ ं म न व ल स य ़ | conjuncts क्ष त्र ज्ञ श्र ्र र्, the vowel letters, aspirates and ङ ञ ण श ष ळ ऋ ृ ँ ः ऑ | १–०, 1–0, symbols, । ॥ ॐ |
| **Punjabi** | ੌ ੈ ਾ ੀ ੂ ਬ ਹ ਗ ਦ ਜ ਡ / ੋ ੇ ੍ ਿ ੁ ਪ ਰ ਕ ਤ ਚ ਟ / ਂ ੰ ੱ ਮ ਨ ਵ ਲ ਸ ਯ | nukta letters ਸ਼ ਖ਼ ਗ਼ ਜ਼ ਫ਼ ਲ਼ and ਼, the vowel letters, aspirates, ਙ ਞ ਣ ੜ, ੳ ੲ, pairin ੍ਰ ੍ਹ ੍ਵ and ੴ | ੧–੦, 1–0, symbols, । ॥ ੴ |

Hindi conjuncts are typed with halant (स ् त gives स्त) or with the conjunct keys. Punjabi has bindi (ਂ), tippi (ੰ) and adhak (ੱ) on the base page.

## Phonetic typing

Turn on **a→ਅ** (Punjabi) or **a→अ** (Hindi) and type with English letters; the word is written in Gurmukhi or Devanagari while it is typed, and Delete takes off the last English letter and spells the word again. Space, Enter, digits and punctuation end the word.

| Type | Punjabi | Hindi |
|---|---|---|
| vaahiguroo | ਵਾਹਿਗੁਰੂ | वाहिगुरू |
| sangat | ਸੰਗਤ | संगत |
| singh | ਸਿੰਘ | सिंघ |
| pakkaa | ਪੱਕਾ | पक्का |
| prem | ਪ੍ਰੇਮ | प्रेम |
| namaste | ਨਮਸਤੇ | नमस्ते |
| kRipaa | ਕ੍ਰਿਪਾ | कृपा |

The rules: `aa`/`A`, `ii`/`ee`/`I`, `uu`/`oo`/`U`, `e`, `ai`, `o`, `au` and `Ri` are the vowels (a matra after a consonant, the vowel letter elsewhere; `a` after a consonant writes nothing). Capitals give `T D N R L` (retroflex ਟ ਡ ਣ ੜ ਲ਼), `Sh` (ष), `G`/`K` (ग़ ख़); `kh gh ch chh jh th dh ph bh sh` are the aspirates; `f z` the nukta letters; `M` a nasal sign, `~` chandrabindu (tippi in Punjabi), `H` visarga. An `n` straight after a vowel and before a consonant becomes the nasal sign (tippi or bindi by the vowel before it in Punjabi, anusvara in Hindi), except before `n m y r v h` (anmol, dhanyavaad). Two consonants together make a conjunct with halant in Hindi; in Punjabi a doubled consonant takes adhak, `r` and `h` after a consonant are pairin, and others are written side by side. Hindi written this way keeps the halant (`satnaam` gives सत्नाम); type `satanaam` for सतनाम.

## Text that is stored and searched

- Every key and every edit is Unicode **NFC**, the form BaniDB and `src/search` use. In NFC the nukta letters are two code points (ਸ + ਼), so ਸ਼ typed from its key, typed as ਸ then ਼, or pasted from BaniDB is the same text.
- Search (`feat_search`) folds Gurmukhi and Devanagari to the same roman key, so typing ਜਪੁਜੀ, जपुजी or `japujee` with Phonetic all find Japji Sahib, and its typo tolerance still applies (`simaran` finds Simran). The tests check this against `src/search/logic.ts`.
- **Fonts:** while the switch is on, a box whose text is mostly Gurmukhi is drawn in Noto Sans Gurmukhi and mostly Devanagari in Noto Sans Devanagari (new dependency `@expo-google-fonts/noto-sans-devanagari`, OFL); the keys use the same fonts. The dashboard loads both from Google Fonts and lists them in its font stack.

## Where it is remembered

- The last language and the Phonetic switch are kept **on the phone only** (`sangat-saathi:keyboard:v1` in the app's storage). Not on the web, not on the server, not synced by Save my progress online.
- Email, web address, user name and password boxes open in English, and number boxes on ?123, without changing the remembered language.
- The Settings choice (phone keyboard or in-app keyboard) is kept with the other app settings on the device.
- The dashboard remembers nothing: it starts in English each time.

## Code

| File | What |
|---|---|
| `backend/keyboard.js` (+ `.d.ts`) | The layouts, Phonetic typing and the edits (insert at the cursor, Delete, maxLength), and cleaning saved choices. One copy, zero dependencies: the app imports it, the dashboard has it inlined. |
| `backend/adminkeyboard.js` | The dashboard's globe and panel (plain DOM), inlined into `admin.html` by `sendAdmin`; turned on from `stats.config.feat_keyboard`. Keys fire the box's own `input` event (Enter fires `keydown` Enter), so the dashboard's searches and forms react as they do to typing. On a phone it sets `inputmode="none"` on the box while the panel is open. A box with `data-nokb` is left out. |
| `src/keyboard/logic.ts` | App-side pure helpers: what kind of box it is (text, English only, number), the preview line, the panel's words. |
| `src/keyboard/Keyboard.tsx` | `KeyboardArea` (holds the panel; one in `app/_layout.tsx`, and one inside each `Modal` that has a text box, because a Modal draws above the root) and `TextBox`. |
| `src/keyboard/prefs.ts` | The remembered language, on the phone only. |

**`TextBox` is the only text box.** Every screen imports `TextBox` from `@/keyboard/Keyboard` instead of React Native's `TextInput`; it takes the same props. `inAppKeyboard={false}` leaves the globe off a box. A test fails if a file outside `src/keyboard` uses `TextInput`, or if a `Modal` with a `TextBox` has no `KeyboardArea`.

## Tests

- `npm run test:keyboard`: the layouts (every Hindi and Gurmukhi consonant, matra, adhak, tippi, bindi, nukta letter, pairin and conjunct; NFC; rows fit a phone), Phonetic words, edits at the cursor, Delete, maxLength, Phonetic live typing and Delete, saved choices, box kinds, the fonts, search on typed text, the source checks above, the server (`backend/keyboard.test.js`: inlined into `/admin` under the nonce, the switch off by default and on/off only), and a real-browser run of the dashboard on a desktop and a phone screen (`backend/adminkeyboard.browser.test.mjs`; `KEYBOARD_SKIP_BROWSER=1` skips it).
- `npm run test:smoke` also turns the switch on in the web build and types into the Sakhis search with the panel: English, Delete, the language key, Punjabi keys, the Gurmukhi font, Phonetic, Hide, and Settings' own switch.
- `backend/keyboard.test.js` is part of `npm test` in `backend/`.

## Before switching on

- A Punjabi and a Hindi speaker type a few sentences on a real Android phone and an iPhone, with and without Phonetic.
- Check that the panel's top line is readable on the smallest phone in use, and on a tablet.
