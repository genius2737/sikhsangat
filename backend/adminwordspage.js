// The rest of the dashboard in Punjabi: the menu, headings, buttons, field labels, table headings, choices and the common
// messages of every page. The pages go on writing English; while Punjabi is chosen, this file puts the Punjabi over the
// words it knows, and only where the dashboard itself speaks. What the owner typed (table rows, boxes, the app preview) is
// left as it is, a choice keeps its value, and a line with no Punjabi stays in English.
// EVERY PUNJABI LINE HERE IS A DRAFT: no Punjabi reader has checked it. The menu says so while Punjabi is chosen.
// Zero dependencies (window.AdminPageWords, or require in Node; adminwordspage.test.js).
(function (root) {
  const PA = {
    // App words (adminappwords.js)
    'App words': 'ਐਪ ਦੇ ਸ਼ਬਦ', 'Every word the app shows: names of tabs, screens, buttons, Granths and banis. Change one here and the app shows yours, everywhere it stands.': 'ਐਪ ਦਾ ਹਰ ਸ਼ਬਦ: ਟੈਬਾਂ, ਪੰਨਿਆਂ, ਬਟਨਾਂ, ਗ੍ਰੰਥਾਂ ਅਤੇ ਬਾਣੀਆਂ ਦੇ ਨਾਂ। ਇੱਥੇ ਬਦਲੋ ਤਾਂ ਐਪ ਹਰ ਥਾਂ ਤੁਹਾਡਾ ਸ਼ਬਦ ਦਿਖਾਉਂਦੀ ਹੈ।',
    'Find a word in English, Punjabi or Hindi': 'ਅੰਗਰੇਜ਼ੀ, ਪੰਜਾਬੀ ਜਾਂ ਹਿੰਦੀ ਵਿੱਚ ਸ਼ਬਦ ਲੱਭੋ', 'Part of the app': 'ਐਪ ਦਾ ਹਿੱਸਾ', 'Only changed': 'ਸਿਰਫ਼ ਬਦਲੇ ਹੋਏ', 'Changed': 'ਬਦਲਿਆ', 'Original:': 'ਮੂਲ:', 'Nothing matches': 'ਕੁਝ ਨਹੀਂ ਮਿਲਿਆ', 'No word is changed': 'ਕੋਈ ਸ਼ਬਦ ਨਹੀਂ ਬਦਲਿਆ',
    'Back to the original': 'ਮੂਲ ਸ਼ਬਦ ਵਾਪਸ', 'Back to the original?': 'ਮੂਲ ਸ਼ਬਦ ਵਾਪਸ ਲਿਆਉਣਾ ਹੈ?', 'the original': 'ਮੂਲ ਸ਼ਬਦ', 'Not used by the app any more': 'ਐਪ ਹੁਣ ਇਹ ਨਹੀਂ ਵਰਤਦੀ', 'English: original': 'ਅੰਗਰੇਜ਼ੀ: ਮੂਲ', 'Punjabi: original': 'ਪੰਜਾਬੀ: ਮੂਲ', 'Hindi: original': 'ਹਿੰਦੀ: ਮੂਲ',
    'English: shown in the app': 'ਅੰਗਰੇਜ਼ੀ: ਐਪ ਵਿੱਚ ਦਿਸਦਾ', 'Punjabi: shown in the app': 'ਪੰਜਾਬੀ: ਐਪ ਵਿੱਚ ਦਿਸਦਾ', 'Hindi: shown in the app': 'ਹਿੰਦੀ: ਐਪ ਵਿੱਚ ਦਿਸਦਾ', 'An empty box goes back to the original.': 'ਡੱਬਾ ਖ਼ਾਲੀ ਛੱਡੋ ਤਾਂ ਮੂਲ ਸ਼ਬਦ ਵਾਪਸ ਆ ਜਾਂਦਾ ਹੈ।',
    'Keep these as written, the app fills them in:': 'ਇਹ ਇਵੇਂ ਹੀ ਰੱਖੋ, ਐਪ ਇਨ੍ਹਾਂ ਨੂੰ ਆਪ ਭਰਦੀ ਹੈ:', 'Not written: the app shows the English.': 'ਨਹੀਂ ਲਿਖਿਆ: ਐਪ ਅੰਗਰੇਜ਼ੀ ਦਿਖਾਉਂਦੀ ਹੈ।', 'The app writes no words of its own here.': 'ਇੱਥੇ ਐਪ ਦੇ ਆਪਣੇ ਸ਼ਬਦ ਨਹੀਂ ਹਨ।',
    'Some screens word it another way:': 'ਕੁਝ ਪੰਨੇ ਇਸ ਨੂੰ ਹੋਰ ਤਰ੍ਹਾਂ ਲਿਖਦੇ ਹਨ:', 'Your word replaces these too.': 'ਤੁਹਾਡਾ ਸ਼ਬਦ ਇਨ੍ਹਾਂ ਦੀ ਥਾਂ ਵੀ ਆਵੇਗਾ।', 'The Granths and Gutkas lists show the name given in the Structure editor:': 'ਗ੍ਰੰਥ ਅਤੇ ਗੁਟਕੇ ਦੀਆਂ ਸੂਚੀਆਂ ਤਰਤੀਬ ਵਾਲੇ ਪੰਨੇ ਤੇ ਦਿੱਤਾ ਨਾਂ ਦਿਖਾਉਂਦੀਆਂ ਹਨ:',
    'Open the Structure editor': 'ਤਰਤੀਬ ਵਾਲਾ ਪੰਨਾ ਖੋਲ੍ਹੋ', 'Good to know': 'ਜਾਣਨ ਵਾਲੀ ਗੱਲ', 'Try one word, or another part of the app.': 'ਇੱਕ ਸ਼ਬਦ ਨਾਲ ਲੱਭੋ, ਜਾਂ ਐਪ ਦਾ ਹੋਰ ਹਿੱਸਾ ਚੁਣੋ।',
    'Saved. The app shows it within five minutes.': 'ਸਾਂਭਿਆ ਗਿਆ। ਐਪ ਪੰਜ ਮਿੰਟਾਂ ਵਿੱਚ ਦਿਖਾਏਗੀ।', 'The original is back. The app shows it within five minutes.': 'ਮੂਲ ਸ਼ਬਦ ਵਾਪਸ ਆ ਗਿਆ। ਐਪ ਪੰਜ ਮਿੰਟਾਂ ਵਿੱਚ ਦਿਖਾਏਗੀ।', 'Nothing was different.': 'ਕੁਝ ਵੱਖਰਾ ਨਹੀਂ ਸੀ।',
    'Somebody else changed this word after you opened it. Nothing was saved.': 'ਤੁਹਾਡੇ ਖੋਲ੍ਹਣ ਤੋਂ ਬਾਅਦ ਕਿਸੇ ਹੋਰ ਨੇ ਇਹ ਸ਼ਬਦ ਬਦਲ ਦਿੱਤਾ। ਕੁਝ ਨਹੀਂ ਸਾਂਭਿਆ ਗਿਆ।', 'It is now:': 'ਹੁਣ ਇਹ ਹੈ:', 'Press Save again to put yours in its place.': 'ਆਪਣਾ ਸ਼ਬਦ ਰੱਖਣ ਲਈ ਮੁੜ ਸਾਂਭੋ ਦਬਾਓ।',
    // Menu
    Overview: 'ਇੱਕ ਨਜ਼ਰ', Changes: 'ਤਬਦੀਲੀਆਂ', Content: 'ਸਮੱਗਰੀ', App: 'ਐਪ', 'Admin dashboard': 'ਪ੍ਰਬੰਧ ਡੈਸ਼ਬੋਰਡ', 'Library (SikhLive)': 'ਲਾਇਬ੍ਰੇਰੀ (SikhLive)', 'Kirtan Pothi tracks': 'ਕੀਰਤਨ ਪੋਥੀ ਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ',
    'Kirtan library': 'ਕੀਰਤਨ ਲਾਇਬ੍ਰੇਰੀ', 'Amritvela (local files)': 'ਅੰਮ੍ਰਿਤਵੇਲਾ (ਆਪਣੀਆਂ ਫ਼ਾਈਲਾਂ)', 'My private library': 'ਮੇਰੀ ਨਿੱਜੀ ਲਾਇਬ੍ਰੇਰੀ', 'Amritvela (YouTube)': 'ਅੰਮ੍ਰਿਤਵੇਲਾ (YouTube)', 'App screens (Preview)': 'ਐਪ ਦੇ ਪੰਨੇ (ਝਲਕ)',
    Accounts: 'ਖਾਤੇ', 'TV codes': 'ਟੀਵੀ ਕੋਡ', 'Seva points': 'ਸੇਵਾ ਅੰਕ', Feedback: 'ਸੁਝਾਅ', Kirat: 'ਕਿਰਤ', 'Welcome texts': 'ਸੁਆਗਤ ਦੇ ਸ਼ਬਦ', 'Gurmukhi sounds': 'ਗੁਰਮੁਖੀ ਧੁਨੀਆਂ', 'Harmonium shabads': 'ਹਾਰਮੋਨੀਅਮ ਸ਼ਬਦ',
    'Ask Sangat Saathi': 'ਸੰਗਤ ਸਾਥੀ ਨੂੰ ਪੁੱਛੋ', 'Daily Hukamnama': 'ਰੋਜ਼ਾਨਾ ਹੁਕਮਨਾਮਾ', 'News and alerts': 'ਖ਼ਬਰਾਂ ਅਤੇ ਸੂਚਨਾਵਾਂ', 'Review queue': 'ਜਾਂਚ ਦੀ ਕਤਾਰ', 'Cannot play inside': 'ਐਪ ਵਿੱਚ ਨਹੀਂ ਚੱਲਦਾ', 'Titles in Punjabi and Hindi': 'ਪੰਜਾਬੀ ਅਤੇ ਹਿੰਦੀ ਸਿਰਲੇਖ',
    'Bani audio gaps': 'ਜਿਨ੍ਹਾਂ ਬਾਣੀਆਂ ਦੀ ਆਵਾਜ਼ ਨਹੀਂ', 'Structure editor': 'ਤਰਤੀਬ ਬਦਲੋ', 'App structure': 'ਐਪ ਦੀ ਤਰਤੀਬ', 'Parity check': 'ਬਰਾਬਰੀ ਦੀ ਜਾਂਚ', 'Audio clean (A/B)': 'ਆਵਾਜ਼ ਦੀ ਸਫ਼ਾਈ (A/B)', 'Audio clean': 'ਆਵਾਜ਼ ਦੀ ਸਫ਼ਾਈ',
    'App settings': 'ਐਪ ਸੈਟਿੰਗਾਂ', Helpers: 'ਸਹਾਇਕ', 'Feature check': 'ਸਹੂਲਤਾਂ ਦੀ ਜਾਂਚ', 'Export all content': 'ਸਾਰੀ ਸਮੱਗਰੀ ਡਾਊਨਲੋਡ ਕਰੋ', 'Import content…': 'ਸਮੱਗਰੀ ਅੰਦਰ ਲਿਆਓ…', 'Sign out': 'ਸਾਈਨ ਆਊਟ', 'Sign out everywhere': 'ਹਰ ਥਾਂ ਤੋਂ ਸਾਈਨ ਆਊਟ',
    Sakhis: 'ਸਾਖੀਆਂ', 'Historical Gurdwaras': 'ਇਤਿਹਾਸਕ ਗੁਰਦੁਆਰੇ', 'Gurdwaras by city': 'ਸ਼ਹਿਰ ਅਨੁਸਾਰ ਗੁਰਦੁਆਰੇ', 'Sikh personalities and martyrs': 'ਸਿੱਖ ਸ਼ਖ਼ਸੀਅਤਾਂ ਅਤੇ ਸ਼ਹੀਦ', 'Sikh terms': 'ਸਿੱਖ ਸ਼ਬਦਾਵਲੀ', 'About Sikhism': 'ਸਿੱਖੀ ਬਾਰੇ', Gurus: 'ਗੁਰੂ ਸਾਹਿਬਾਨ',
    'Baby names': 'ਬੱਚਿਆਂ ਦੇ ਨਾਮ', 'Calendar events': 'ਕੈਲੰਡਰ ਦੇ ਦਿਹਾੜੇ', Announcements: 'ਸੂਚਨਾਵਾਂ', 'Learn: words': 'ਸਿੱਖੋ: ਸ਼ਬਦ', 'Learn: sentences': 'ਸਿੱਖੋ: ਵਾਕ', 'Learn: passages': 'ਸਿੱਖੋ: ਪੈਰੇ', 'Harmonium: lessons': 'ਹਾਰਮੋਨੀਅਮ: ਪਾਠ',
    'Harmonium: exercises': 'ਹਾਰਮੋਨੀਅਮ: ਅਭਿਆਸ', 'Harmonium: melodies': 'ਹਾਰਮੋਨੀਅਮ: ਧੁਨਾਂ', 'Vyakhya: katha links': 'ਵਿਆਖਿਆ: ਕਥਾ ਦੇ ਲਿੰਕ', 'Vyakhya: sources': 'ਵਿਆਖਿਆ: ਸਰੋਤ', 'Radio stations': 'ਰੇਡੀਓ ਸਟੇਸ਼ਨ', 'Paath audio': 'ਪਾਠ ਦੀ ਆਵਾਜ਼',
    'TV: affirmation lists': 'ਟੀਵੀ: ਚੜ੍ਹਦੀ ਕਲਾ ਦੀਆਂ ਸੂਚੀਆਂ', 'Pangti lines': 'ਪੰਗਤੀਆਂ', 'Positive affirmations': 'ਚੜ੍ਹਦੀ ਕਲਾ ਦੇ ਸ਼ਬਦ', 'Katha: official links': 'ਕਥਾ: ਅਧਿਕਾਰਤ ਲਿੰਕ', 'Paath: official links': 'ਪਾਠ: ਅਧਿਕਾਰਤ ਲਿੰਕ', 'Videos: official links': 'ਵੀਡੀਓ: ਅਧਿਕਾਰਤ ਲਿੰਕ',
    'Speeches: official links': 'ਭਾਸ਼ਣ: ਅਧਿਕਾਰਤ ਲਿੰਕ', 'Sikh History: official links': 'ਸਿੱਖ ਇਤਿਹਾਸ: ਅਧਿਕਾਰਤ ਲਿੰਕ', 'Kirtan library: official links': 'ਕੀਰਤਨ ਲਾਇਬ੍ਰੇਰੀ: ਅਧਿਕਾਰਤ ਲਿੰਕ', 'Dhadi Vaar and SikhSong: official links': 'ਢਾਡੀ ਵਾਰਾਂ ਅਤੇ SikhSong: ਅਧਿਕਾਰਤ ਲਿੰਕ', 'Amritvela Trust: links': 'ਅੰਮ੍ਰਿਤਵੇਲਾ ਟਰੱਸਟ: ਲਿੰਕ',
    'Daily and news': 'ਰੋਜ਼ਾਨਾ ਅਤੇ ਖ਼ਬਰਾਂ', People: 'ਲੋਕ', Learning: 'ਸਿੱਖਣਾ', Listening: 'ਸੁਣਨਾ', 'Stories and reading': 'ਸਾਖੀਆਂ ਅਤੇ ਪੜ੍ਹਨਾ', Checks: 'ਜਾਂਚਾਂ', 'More sections': 'ਹੋਰ ਭਾਗ', 'Find a page': 'ਪੰਨਾ ਲੱਭੋ', 'Find a page in the menu': 'ਮੀਨੂ ਵਿੱਚ ਪੰਨਾ ਲੱਭੋ', 'No page has that name.': 'ਇਸ ਨਾਮ ਦਾ ਕੋਈ ਪੰਨਾ ਨਹੀਂ।',
    'Search everything': 'ਸਭ ਕੁਝ ਲੱਭੋ', 'Search every list': 'ਹਰ ਸੂਚੀ ਵਿੱਚ ਲੱਭੋ', Theme: 'ਰੰਗ-ਰੂਪ', auto: 'ਆਪਣੇ ਆਪ', light: 'ਹਲਕਾ', dark: 'ਗੂੜ੍ਹਾ', 'Text size': 'ਅੱਖਰਾਂ ਦਾ ਆਕਾਰ', Language: 'ਭਾਸ਼ਾ', 'Signed in as the owner': 'ਮਾਲਕ ਵਜੋਂ ਸਾਈਨ ਇਨ',
    'What people get': 'ਲੋਕਾਂ ਨੂੰ ਕੀ ਮਿਲਦਾ ਹੈ', 'Positive affirmations in the app and on the website': 'ਐਪ ਅਤੇ ਵੈੱਬਸਾਈਟ ਉੱਤੇ ਚੜ੍ਹਦੀ ਕਲਾ ਦੇ ਸ਼ਬਦ', 'Start on a computer, with the small window over other programs': 'ਕੰਪਿਊਟਰ ਉੱਤੇ ਸ਼ੁਰੂ, ਹੋਰ ਪ੍ਰੋਗਰਾਮਾਂ ਉੱਪਰ ਛੋਟੀ ਖਿੜਕੀ ਨਾਲ',
    'Download for Windows': 'ਵਿੰਡੋਜ਼ ਲਈ ਡਾਊਨਲੋਡ', 'Download the Windows program': 'ਵਿੰਡੋਜ਼ ਵਾਲਾ ਪ੍ਰੋਗਰਾਮ ਡਾਊਨਲੋਡ ਕਰੋ', "Faint words behind the app's own pages (from the list below)": 'ਐਪ ਦੇ ਆਪਣੇ ਪੰਨਿਆਂ ਪਿੱਛੇ ਹਲਕੇ ਸ਼ਬਦ (ਹੇਠਲੀ ਸੂਚੀ ਵਿੱਚੋਂ)', 'Background voice (needs the faint words)': 'ਪਿਛੋਕੜ ਦੀ ਆਵਾਜ਼ (ਹਲਕੇ ਸ਼ਬਦ ਚਾਹੀਦੇ ਹਨ)',
    'The safe limits (faint words, slow fades, never flashing) are fixed and are the same for everybody.': 'ਸੁਰੱਖਿਅਤ ਹੱਦਾਂ (ਹਲਕੇ ਸ਼ਬਦ, ਹੌਲੀ ਆਉਣਾ-ਜਾਣਾ, ਕਦੇ ਝਪਕਣਾ ਨਹੀਂ) ਪੱਕੀਆਂ ਹਨ ਅਤੇ ਸਭ ਲਈ ਇੱਕੋ ਜਿਹੀਆਂ ਹਨ।',
    // Buttons
    Save: 'ਸੰਭਾਲੋ', 'Save changes': 'ਤਬਦੀਲੀਆਂ ਸੰਭਾਲੋ', 'Save settings': 'ਸੈਟਿੰਗਾਂ ਸੰਭਾਲੋ', 'Save formula': 'ਫ਼ਾਰਮੂਲਾ ਸੰਭਾਲੋ', 'Save the lists': 'ਸੂਚੀਆਂ ਸੰਭਾਲੋ', 'Save Punjabi': 'ਪੰਜਾਬੀ ਸੰਭਾਲੋ', Cancel: 'ਰਹਿਣ ਦਿਓ', Close: 'ਬੰਦ ਕਰੋ', OK: 'ਠੀਕ ਹੈ', Undo: 'ਵਾਪਸ ਕਰੋ', 'Undo this change?': 'ਇਹ ਤਬਦੀਲੀ ਵਾਪਸ ਕਰਨੀ ਹੈ?',
    Edit: 'ਬਦਲੋ', Delete: 'ਮਿਟਾਓ', 'Delete this item?': 'ਇਹ ਚੀਜ਼ ਮਿਟਾਉਣੀ ਹੈ?', 'Add new': 'ਨਵਾਂ ਜੋੜੋ', 'Add item': 'ਚੀਜ਼ ਜੋੜੋ', 'Add folder': 'ਫੋਲਡਰ ਜੋੜੋ', Hide: 'ਲੁਕਾਓ', Show: 'ਦਿਖਾਓ', Move: 'ਥਾਂ ਬਦਲੋ', 'Move to…': 'ਇੱਥੇ ਲਿਜਾਓ…', 'Copy to…': 'ਇੱਥੇ ਕਾਪੀ ਕਰੋ…', Copy: 'ਕਾਪੀ ਕਰੋ', Cut: 'ਕੱਟੋ', Paste: 'ਪੇਸਟ ਕਰੋ',
    Rename: 'ਨਾਮ ਬਦਲੋ', Manage: 'ਸੰਭਾਲ', Open: 'ਖੋਲ੍ਹੋ', 'Open source': 'ਸਰੋਤ ਖੋਲ੍ਹੋ', Play: 'ਚਲਾਓ', Stop: 'ਰੋਕੋ', Pause: 'ਠਹਿਰਾਓ', Mute: 'ਆਵਾਜ਼ ਬੰਦ', Preview: 'ਝਲਕ', 'Close the preview': 'ਝਲਕ ਬੰਦ ਕਰੋ', 'Play in the player': 'ਪਲੇਅਰ ਵਿੱਚ ਚਲਾਓ', 'Preview in the player': 'ਪਲੇਅਰ ਵਿੱਚ ਝਲਕ', 'Play the notes': 'ਸੁਰ ਵਜਾਓ',
    'Stop and close the player': 'ਰੋਕੋ ਅਤੇ ਪਲੇਅਰ ਬੰਦ ਕਰੋ', Start: 'ਸ਼ੁਰੂ', Refresh: 'ਤਾਜ਼ਾ ਕਰੋ', Clear: 'ਸਾਫ਼ ਕਰੋ', 'Clear selection': 'ਚੋਣ ਹਟਾਓ', 'Clear decisions': 'ਫ਼ੈਸਲੇ ਸਾਫ਼ ਕਰੋ', 'Clear every decision?': 'ਸਾਰੇ ਫ਼ੈਸਲੇ ਸਾਫ਼ ਕਰਨੇ ਹਨ?', 'Download decisions': 'ਫ਼ੈਸਲੇ ਡਾਊਨਲੋਡ ਕਰੋ', Approve: 'ਮਨਜ਼ੂਰ ਕਰੋ', Reject: 'ਨਾਮਨਜ਼ੂਰ ਕਰੋ',
    'Check now': 'ਹੁਣੇ ਜਾਂਚੋ', 'Check link': 'ਲਿੰਕ ਜਾਂਚੋ', 'Check all links': 'ਸਾਰੇ ਲਿੰਕ ਜਾਂਚੋ', 'Check links on this page': 'ਇਸ ਪੰਨੇ ਦੇ ਲਿੰਕ ਜਾਂਚੋ', 'Test again': 'ਮੁੜ ਜਾਂਚੋ', 'Live test': 'ਹੁਣੇ ਪਰਖੋ', Older: 'ਪੁਰਾਣੀਆਂ', Newer: 'ਨਵੀਆਂ', Next: 'ਅੱਗੇ', Back: 'ਪਿੱਛੇ', Skip: 'ਛੱਡੋ', Finish: 'ਮੁਕੰਮਲ',
    'Export CSV': 'CSV ਡਾਊਨਲੋਡ ਕਰੋ', 'Add helper': 'ਸਹਾਇਕ ਜੋੜੋ', 'Add a helper': 'ਸਹਾਇਕ ਜੋੜੋ', 'Add source': 'ਸਰੋਤ ਜੋੜੋ', 'Add your own source': 'ਆਪਣਾ ਸਰੋਤ ਜੋੜੋ', 'Add photo': 'ਤਸਵੀਰ ਜੋੜੋ', 'Add to News': 'ਖ਼ਬਰਾਂ ਵਿੱਚ ਜੋੜੋ', 'Attach recording': 'ਰਿਕਾਰਡਿੰਗ ਜੋੜੋ', 'Attach a recording': 'ਰਿਕਾਰਡਿੰਗ ਜੋੜੋ', 'Upload recording': 'ਰਿਕਾਰਡਿੰਗ ਪਾਓ',
    'Read the feeds now': 'ਖ਼ਬਰਾਂ ਹੁਣੇ ਲਿਆਓ', 'Pause all alerts': 'ਸਾਰੀਆਂ ਸੂਚਨਾਵਾਂ ਰੋਕੋ', Refetch: 'ਮੁੜ ਲਿਆਓ', 'Refetch a day': 'ਕਿਸੇ ਦਿਨ ਦਾ ਮੁੜ ਲਿਆਓ', 'Load the newest': 'ਸਭ ਤੋਂ ਨਵਾਂ ਲਿਆਓ', 'Remove from here': 'ਇੱਥੋਂ ਹਟਾਓ', 'Open in the app': 'ਐਪ ਵਿੱਚ ਖੋਲ੍ਹੋ', 'Select all on this page': 'ਇਸ ਪੰਨੇ ਦੀਆਂ ਸਾਰੀਆਂ ਚੁਣੋ', Select: 'ਚੁਣੋ',
    'Put back the proposed numbers': 'ਸੁਝਾਏ ਅੰਕ ਮੁੜ ਰੱਖੋ', 'Compare with BaniDB now': 'BaniDB ਨਾਲ ਹੁਣੇ ਮਿਲਾਓ', 'Add or change a title': 'ਸਿਰਲੇਖ ਜੋੜੋ ਜਾਂ ਬਦਲੋ', 'Move to ragi': 'ਰਾਗੀ ਹੇਠ ਲਿਜਾਓ', 'Merge ragi names': 'ਰਾਗੀਆਂ ਦੇ ਨਾਮ ਜੋੜੋ', 'Check ragi names': 'ਰਾਗੀਆਂ ਦੇ ਨਾਮ ਜਾਂਚੋ', 'Update the library': 'ਲਾਇਬ੍ਰੇਰੀ ਤਾਜ਼ਾ ਕਰੋ',
    // Column heads, field labels and choices
    Title: 'ਸਿਰਲੇਖ', Name: 'ਨਾਮ', Names: 'ਨਾਮ', Kind: 'ਕਿਸਮ', Type: 'ਕਿਸਮ', Section: 'ਭਾਗ', 'Sub-section': 'ਉਪ-ਭਾਗ', Status: 'ਹਾਲਤ', Source: 'ਸਰੋਤ', Sources: 'ਸਰੋਤ', Actions: 'ਕੰਮ', Item: 'ਚੀਜ਼', Items: 'ਚੀਜ਼ਾਂ', Order: 'ਤਰਤੀਬ', When: 'ਕਦੋਂ', Who: 'ਕਿਸ ਨੇ', What: 'ਕੀ', Why: 'ਕਿਉਂ', Date: 'ਤਾਰੀਖ਼', Years: 'ਸਾਲ', Country: 'ਦੇਸ਼',
    Permission: 'ਇਜਾਜ਼ਤ', Review: 'ਜਾਂਚ', Gender: 'ਲਿੰਗ', Category: 'ਸ਼੍ਰੇਣੀ', Address: 'ਪਤਾ', Meaning: 'ਅਰਥ', Message: 'ਸੁਨੇਹਾ', Photo: 'ਤਸਵੀਰ', Topic: 'ਵਿਸ਼ਾ', Reason: 'ਕਾਰਨ', Question: 'ਸਵਾਲ', Recording: 'ਰਿਕਾਰਡਿੰਗ', Recordings: 'ਰਿਕਾਰਡਿੰਗਾਂ', Reciter: 'ਪਾਠੀ', 'Reciter or jatha': 'ਪਾਠੀ ਜਾਂ ਜਥਾ', 'Ragi or jatha': 'ਰਾਗੀ ਜਾਂ ਜਥਾ',
    Raga: 'ਰਾਗ', Ragas: 'ਰਾਗ', Bani: 'ਬਾਣੀ', Banis: 'ਬਾਣੀਆਂ', Nitnem: 'ਨਿਤਨੇਮ', Granths: 'ਗ੍ਰੰਥ', History: 'ਇਤਿਹਾਸ', Numbers: 'ਗਿਣਤੀਆਂ', Counts: 'ਗਿਣਤੀ', Feature: 'ਸਹੂਲਤ', Switch: 'ਸਵਿੱਚ', Switches: 'ਸਵਿੱਚ', Password: 'ਪਾਸਵਰਡ', Volume: 'ਆਵਾਜ਼', Speed: 'ਰਫ਼ਤਾਰ', Notation: 'ਸਵਰ ਲਿਪੀ', Duration: 'ਮਿਆਦ', Icon: 'ਨਿਸ਼ਾਨ',
    Headline: 'ਸੁਰਖ਼ੀ', Headlines: 'ਸੁਰਖ਼ੀਆਂ', 'Latest headlines': 'ਤਾਜ਼ਾ ਸੁਰਖ਼ੀਆਂ', Formula: 'ਫ਼ਾਰਮੂਲਾ', Weight: 'ਵਜ਼ਨ', Privacy: 'ਨਿੱਜਤਾ', Leaderboard: 'ਅੰਕ-ਸੂਚੀ', Owner: 'ਮਾਲਕ', List: 'ਸੂਚੀ', From: 'ਇੱਥੋਂ', To: 'ਇੱਥੇ ਤੱਕ', Site: 'ਸਾਈਟ', Files: 'ਫ਼ਾਈਲਾਂ', Text: 'ਪਾਠ', Sort: 'ਤਰਤੀਬ', Tagline: 'ਛੋਟੀ ਪੰਕਤੀ', 'App name': 'ਐਪ ਦਾ ਨਾਮ', Branding: 'ਦਿੱਖ',
    Punjabi: 'ਪੰਜਾਬੀ', Hindi: 'ਹਿੰਦੀ', English: 'ਅੰਗਰੇਜ਼ੀ', 'Punjabi (Gurmukhi)': 'ਪੰਜਾਬੀ (ਗੁਰਮੁਖੀ)', 'Hindi (Devanagari)': 'ਹਿੰਦੀ (ਦੇਵਨਾਗਰੀ)', 'Title in Hindi': 'ਹਿੰਦੀ ਸਿਰਲੇਖ', 'Title in English': 'ਅੰਗਰੇਜ਼ੀ ਸਿਰਲੇਖ', 'Title in Gurmukhi': 'ਗੁਰਮੁਖੀ ਸਿਰਲੇਖ', 'Title in Punjabi (Gurmukhi)': 'ਪੰਜਾਬੀ ਸਿਰਲੇਖ (ਗੁਰਮੁਖੀ)', 'Title in Gurmukhi (optional)': 'ਗੁਰਮੁਖੀ ਸਿਰਲੇਖ (ਜ਼ਰੂਰੀ ਨਹੀਂ)',
    'Name in Gurmukhi': 'ਗੁਰਮੁਖੀ ਵਿੱਚ ਨਾਮ', 'Name in Gurmukhi (optional)': 'ਗੁਰਮੁਖੀ ਵਿੱਚ ਨਾਮ (ਜ਼ਰੂਰੀ ਨਹੀਂ)', 'Term in Gurmukhi': 'ਗੁਰਮੁਖੀ ਵਿੱਚ ਸ਼ਬਦ', 'Word in Gurmukhi': 'ਗੁਰਮੁਖੀ ਵਿੱਚ ਸ਼ਬਦ', 'Term (roman spelling)': 'ਸ਼ਬਦ (ਰੋਮਨ ਅੱਖਰਾਂ ਵਿੱਚ)', 'Term in Hindi (Devanagari)': 'ਹਿੰਦੀ ਵਿੱਚ ਸ਼ਬਦ (ਦੇਵਨਾਗਰੀ)', 'Roman spelling': 'ਰੋਮਨ ਅੱਖਰਾਂ ਵਿੱਚ', 'Gurmukhi spelling (optional)': 'ਗੁਰਮੁਖੀ ਸ਼ਬਦ-ਜੋੜ (ਜ਼ਰੂਰੀ ਨਹੀਂ)',
    'Heading (English)': 'ਸਿਰਲੇਖ (ਅੰਗਰੇਜ਼ੀ)', 'Heading in Hindi': 'ਹਿੰਦੀ ਵਿੱਚ ਸਿਰਲੇਖ', 'Heading in Punjabi': 'ਪੰਜਾਬੀ ਵਿੱਚ ਸਿਰਲੇਖ', 'Meaning in English': 'ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ ਅਰਥ', 'Meaning in Hindi': 'ਹਿੰਦੀ ਵਿੱਚ ਅਰਥ', 'Meaning in Punjabi': 'ਪੰਜਾਬੀ ਵਿੱਚ ਅਰਥ', 'English meaning': 'ਅੰਗਰੇਜ਼ੀ ਅਰਥ', 'Text in Punjabi': 'ਪੰਜਾਬੀ ਵਿੱਚ ਪਾਠ', 'Text in Hindi': 'ਹਿੰਦੀ ਵਿੱਚ ਪਾਠ',
    'Summary in Punjabi': 'ਪੰਜਾਬੀ ਵਿੱਚ ਸਾਰ', 'Summary in Hindi': 'ਹਿੰਦੀ ਵਿੱਚ ਸਾਰ', 'One-line summary': 'ਇੱਕ ਪੰਕਤੀ ਦਾ ਸਾਰ', 'One line': 'ਇੱਕ ਪੰਕਤੀ', 'Short description': 'ਛੋਟਾ ਵੇਰਵਾ', 'Short description in Hindi': 'ਹਿੰਦੀ ਵਿੱਚ ਛੋਟਾ ਵੇਰਵਾ', 'Story (your own words)': 'ਸਾਖੀ (ਆਪਣੇ ਸ਼ਬਦਾਂ ਵਿੱਚ)', 'Story in Punjabi (your own words)': 'ਪੰਜਾਬੀ ਵਿੱਚ ਸਾਖੀ (ਆਪਣੇ ਸ਼ਬਦਾਂ ਵਿੱਚ)', 'Story in Hindi (your own words)': 'ਹਿੰਦੀ ਵਿੱਚ ਸਾਖੀ (ਆਪਣੇ ਸ਼ਬਦਾਂ ਵਿੱਚ)',
    'What it teaches (optional)': 'ਕੀ ਸਿੱਖਿਆ ਮਿਲਦੀ ਹੈ (ਜ਼ਰੂਰੀ ਨਹੀਂ)', 'What it teaches, in Punjabi': 'ਕੀ ਸਿੱਖਿਆ ਮਿਲਦੀ ਹੈ, ਪੰਜਾਬੀ ਵਿੱਚ', 'What it teaches, in Hindi': 'ਕੀ ਸਿੱਖਿਆ ਮਿਲਦੀ ਹੈ, ਹਿੰਦੀ ਵਿੱਚ', 'What it offers': 'ਇੱਥੇ ਕੀ ਹੈ', 'What it explains': 'ਕਿਸ ਬਾਰੇ ਹੈ', 'What it shows': 'ਕੀ ਦਿਖਾਉਂਦਾ ਹੈ', 'What the app does': 'ਐਪ ਕੀ ਕਰਦੀ ਹੈ', 'What should work': 'ਕੀ ਚੱਲਣਾ ਚਾਹੀਦਾ ਹੈ',
    'Guru / Person': 'ਗੁਰੂ ਸਾਹਿਬ / ਸ਼ਖ਼ਸੀਅਤ', 'Linked with (Guru or person)': 'ਕਿਸ ਨਾਲ ਸੰਬੰਧਿਤ (ਗੁਰੂ ਸਾਹਿਬ ਜਾਂ ਸ਼ਖ਼ਸੀਅਤ)', 'Place of birth': 'ਜਨਮ ਅਸਥਾਨ', 'Key teachings (one per line)': 'ਮੁੱਖ ਉਪਦੇਸ਼ (ਹਰ ਪੰਕਤੀ ਵਿੱਚ ਇੱਕ)', 'Sources (one per line)': 'ਸਰੋਤ (ਹਰ ਪੰਕਤੀ ਵਿੱਚ ਇੱਕ)', Guruship: 'ਗੁਰਗੱਦੀ', 'Name of the Gurdwara': 'ਗੁਰਦੁਆਰੇ ਦਾ ਨਾਮ', 'City or town, as people type it': 'ਸ਼ਹਿਰ ਜਾਂ ਕਸਬਾ, ਜਿਵੇਂ ਲੋਕ ਲਿਖਦੇ ਹਨ', 'Town or city, state or province': 'ਸ਼ਹਿਰ, ਸੂਬਾ',
    'Station name': 'ਸਟੇਸ਼ਨ ਦਾ ਨਾਮ', 'Station check': 'ਸਟੇਸ਼ਨ ਦੀ ਜਾਂਚ', 'Official address': 'ਅਧਿਕਾਰਤ ਪਤਾ', 'Official page (https)': 'ਅਧਿਕਾਰਤ ਪੰਨਾ (https)', 'How it plays': 'ਕਿਵੇਂ ਚੱਲਦਾ ਹੈ', 'Show in app?': 'ਐਪ ਵਿੱਚ ਦਿਖਾਉਣਾ ਹੈ?', 'Show on the TV?': 'ਟੀਵੀ ਉੱਤੇ ਦਿਖਾਉਣਾ ਹੈ?', 'Approve for the app?': 'ਐਪ ਲਈ ਮਨਜ਼ੂਰ ਕਰਨਾ ਹੈ?', 'Checked by a Punjabi speaker?': 'ਪੰਜਾਬੀ ਜਾਣਕਾਰ ਨੇ ਜਾਂਚਿਆ?', 'Checked by a granthi?': 'ਗ੍ਰੰਥੀ ਜੀ ਨੇ ਜਾਂਚਿਆ?',
    'Credit shown in the app': 'ਐਪ ਵਿੱਚ ਦਿਸਦਾ ਧੰਨਵਾਦ', 'Credit to the source (shown in the app)': 'ਸਰੋਤ ਦਾ ਧੰਨਵਾਦ (ਐਪ ਵਿੱਚ ਦਿਸਦਾ ਹੈ)', 'Licence note and proof': 'ਲਾਇਸੈਂਸ ਦਾ ਨੋਟ ਅਤੇ ਸਬੂਤ', 'Proof kept': 'ਸਬੂਤ ਰੱਖਿਆ ਹੈ', 'Licence or terms note (required)': 'ਲਾਇਸੈਂਸ ਜਾਂ ਸ਼ਰਤਾਂ ਦਾ ਨੋਟ (ਜ਼ਰੂਰੀ)', 'Caption (optional)': 'ਤਸਵੀਰ ਬਾਰੇ (ਜ਼ਰੂਰੀ ਨਹੀਂ)', 'Name of the paper or site': 'ਅਖ਼ਬਾਰ ਜਾਂ ਸਾਈਟ ਦਾ ਨਾਮ',
    'Password (at least 10 characters)': 'ਪਾਸਵਰਡ (ਘੱਟੋ-ਘੱਟ 10 ਅੱਖਰ)', 'Accent colour (hex)': 'ਮੁੱਖ ਰੰਗ (hex)', 'Pick accent colour': 'ਮੁੱਖ ਰੰਗ ਚੁਣੋ', 'In the menu': 'ਮੀਨੂ ਵਿੱਚ', 'In the app': 'ਐਪ ਵਿੱਚ', 'Live preview': 'ਨਾਲੋ-ਨਾਲ ਝਲਕ', Extras: 'ਵਾਧੂ ਸਹੂਲਤਾਂ', 'Always on': 'ਹਮੇਸ਼ਾਂ ਚਾਲੂ', 'MVP features': 'ਮੁੱਢਲੀਆਂ ਸਹੂਲਤਾਂ',
    'Kind of post': 'ਪੋਸਟ ਦੀ ਕਿਸਮ', 'Kind of bonus': 'ਬੋਨਸ ਦੀ ਕਿਸਮ', 'Add a fixed number': 'ਪੱਕੀ ਗਿਣਤੀ ਜੋੜੋ', 'Multiply the points': 'ਅੰਕਾਂ ਨੂੰ ਗੁਣਾ ਕਰੋ', 'Multiply by': 'ਇੰਨੇ ਨਾਲ ਗੁਣਾ', 'Add this many': 'ਇੰਨੇ ਜੋੜੋ', 'Weight of each bani': 'ਹਰ ਬਾਣੀ ਦਾ ਵਜ਼ਨ', 'What would this person score?': 'ਇਸ ਵਿਅਕਤੀ ਨੂੰ ਕਿੰਨੇ ਅੰਕ ਮਿਲਣਗੇ?',
    // States and choices
    all: 'ਸਭ', All: 'ਸਭ', yes: 'ਹਾਂ', no: 'ਨਹੀਂ', on: 'ਚਾਲੂ', off: 'ਬੰਦ', On: 'ਚਾਲੂ', Off: 'ਬੰਦ', shown: 'ਦਿਸਦਾ', hidden: 'ਲੁਕਾਇਆ', approved: 'ਮਨਜ਼ੂਰ', Approved: 'ਮਨਜ਼ੂਰ', Rejected: 'ਨਾਮਨਜ਼ੂਰ', pending: 'ਉਡੀਕ ਵਿੱਚ', Waiting: 'ਉਡੀਕ ਵਿੱਚ', 'needs review': 'ਜਾਂਚ ਬਾਕੀ', checked: 'ਜਾਂਚਿਆ', New: 'ਨਵਾਂ', Seen: 'ਵੇਖਿਆ', Done: 'ਹੋ ਗਿਆ', Ended: 'ਖ਼ਤਮ', Public: 'ਜਨਤਕ',
    Broken: 'ਖ਼ਰਾਬ', Missing: 'ਗ਼ਾਇਬ', Other: 'ਹੋਰ', other: 'ਹੋਰ', Boys: 'ਮੁੰਡੇ', Girls: 'ਕੁੜੀਆਂ', Unisex: 'ਦੋਵੇਂ', India: 'ਭਾਰਤ', Pakistan: 'ਪਾਕਿਸਤਾਨ', Martyr: 'ਸ਼ਹੀਦ', Warrior: 'ਯੋਧਾ', Scholar: 'ਵਿਦਵਾਨ', Leader: 'ਆਗੂ', Sevadar: 'ਸੇਵਾਦਾਰ', Bhagat: 'ਭਗਤ', Gurpurab: 'ਗੁਰਪੁਰਬ', Shaheedi: 'ਸ਼ਹੀਦੀ', Sangrand: 'ਸੰਗਰਾਂਦ', Puranmashi: 'ਪੂਰਨਮਾਸ਼ੀ', Masya: 'ਮੱਸਿਆ', Panchami: 'ਪੰਚਮੀ', Historical: 'ਇਤਿਹਾਸਕ',
    'All changes': 'ਸਾਰੀਆਂ ਤਬਦੀਲੀਆਂ', 'Last changes': 'ਪਿਛਲੀਆਂ ਤਬਦੀਲੀਆਂ', 'Every part': 'ਹਰ ਹਿੱਸਾ', Everybody: 'ਹਰ ਕੋਈ', 'All sources': 'ਸਾਰੇ ਸਰੋਤ', 'Any status': 'ਕੋਈ ਵੀ ਹਾਲਤ', 'All categories': 'ਸਾਰੀਆਂ ਸ਼੍ਰੇਣੀਆਂ', 'Every kind': 'ਹਰ ਕਿਸਮ', 'All kinds': 'ਸਾਰੀਆਂ ਕਿਸਮਾਂ', 'All ragis': 'ਸਾਰੇ ਰਾਗੀ', 'All ragas': 'ਸਾਰੇ ਰਾਗ', 'All lists': 'ਸਾਰੀਆਂ ਸੂਚੀਆਂ', 'Any grade': 'ਕੋਈ ਵੀ ਦਰਜਾ', 'Every bani': 'ਹਰ ਬਾਣੀ',
    'Not checked yet': 'ਅਜੇ ਜਾਂਚਿਆ ਨਹੀਂ', 'Waiting for review': 'ਜਾਂਚ ਦੀ ਉਡੀਕ', 'Waiting for Approve': 'ਮਨਜ਼ੂਰੀ ਦੀ ਉਡੀਕ', 'No recording': 'ਰਿਕਾਰਡਿੰਗ ਨਹੀਂ', 'no link': 'ਲਿੰਕ ਨਹੀਂ', 'shown in app': 'ਐਪ ਵਿੱਚ ਦਿਸਦਾ', 'hidden in app': 'ਐਪ ਵਿੱਚ ਲੁਕਾਇਆ', 'official page': 'ਅਧਿਕਾਰਤ ਪੰਨਾ', 'just now': 'ਹੁਣੇ',
    // Messages
    'Punjabi is chosen: a draft that no Punjabi reader has checked yet. Longer explanations stay in English.': 'ਪੰਜਾਬੀ ਚੁਣੀ ਗਈ ਹੈ: ਇਹ ਖਰੜਾ ਹੈ, ਅਜੇ ਕਿਸੇ ਪੰਜਾਬੀ ਜਾਣਕਾਰ ਨੇ ਨਹੀਂ ਜਾਂਚਿਆ। ਲੰਮੀਆਂ ਵਿਆਖਿਆਵਾਂ ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ ਹਨ।',
    'No results.': 'ਕੁਝ ਨਹੀਂ ਲੱਭਿਆ।', 'Nothing here yet': 'ਅਜੇ ਇੱਥੇ ਕੁਝ ਨਹੀਂ', 'Nothing yet.': 'ਅਜੇ ਕੁਝ ਨਹੀਂ।', 'None yet.': 'ਅਜੇ ਕੋਈ ਨਹੀਂ।', 'No posts yet': 'ਅਜੇ ਕੋਈ ਪੋਸਟ ਨਹੀਂ', 'No feedback yet': 'ਅਜੇ ਕੋਈ ਸੁਝਾਅ ਨਹੀਂ', 'No alerts yet.': 'ਅਜੇ ਕੋਈ ਸੂਚਨਾ ਨਹੀਂ।', 'No bani matches.': 'ਕੋਈ ਬਾਣੀ ਨਹੀਂ ਮਿਲੀ।', 'No difference found.': 'ਕੋਈ ਫ਼ਰਕ ਨਹੀਂ ਮਿਲਿਆ।', 'No library yet': 'ਅਜੇ ਲਾਇਬ੍ਰੇਰੀ ਨਹੀਂ', 'Nothing attached yet.': 'ਅਜੇ ਕੁਝ ਨਹੀਂ ਜੋੜਿਆ।',
    'Choose Add new to create the first item.': 'ਪਹਿਲੀ ਚੀਜ਼ ਬਣਾਉਣ ਲਈ ਨਵਾਂ ਜੋੜੋ ਚੁਣੋ।', 'You are offline. Nothing can be saved until the connection is back.': 'ਇੰਟਰਨੈੱਟ ਨਹੀਂ ਹੈ। ਜੋੜ ਮੁੜ ਆਉਣ ਤੱਕ ਕੁਝ ਵੀ ਸੰਭਾਲਿਆ ਨਹੀਂ ਜਾ ਸਕਦਾ।', 'Unsaved changes': 'ਨਾ ਸੰਭਾਲੀਆਂ ਤਬਦੀਲੀਆਂ', 'Last saved': 'ਪਿਛਲੀ ਵਾਰ ਸੰਭਾਲਿਆ', 'Published to app': 'ਐਪ ਵਿੱਚ ਭੇਜਿਆ', 'Publishing…': 'ਐਪ ਵਿੱਚ ਭੇਜ ਰਹੇ ਹਾਂ…',
    'Save the points formula?': 'ਅੰਕਾਂ ਦਾ ਫ਼ਾਰਮੂਲਾ ਸੰਭਾਲਣਾ ਹੈ?', 'will be removed from the app. You can take it back with Undo for one minute, and later under Changes.': 'ਐਪ ਵਿੱਚੋਂ ਹਟ ਜਾਵੇਗਾ। ਇੱਕ ਮਿੰਟ ਤੱਕ ਵਾਪਸ ਕਰੋ ਨਾਲ, ਅਤੇ ਬਾਅਦ ਵਿੱਚ ਤਬਦੀਲੀਆਂ ਵਿੱਚੋਂ ਮੁੜ ਲਿਆ ਸਕਦੇ ਹੋ।',
    'What you see here is what the app shows. Changes appear in the app after a refresh.': 'ਜੋ ਇੱਥੇ ਦਿਸਦਾ ਹੈ, ਉਹੀ ਐਪ ਵਿੱਚ ਦਿਸਦਾ ਹੈ। ਤਬਦੀਲੀਆਂ ਐਪ ਤਾਜ਼ਾ ਕਰਨ ਤੋਂ ਬਾਅਦ ਆਉਂਦੀਆਂ ਹਨ।', 'Who changed what in this dashboard, newest first. Kept: the last 1,500 or more.': 'ਇਸ ਡੈਸ਼ਬੋਰਡ ਵਿੱਚ ਕਿਸ ਨੇ ਕੀ ਬਦਲਿਆ, ਨਵਾਂ ਪਹਿਲਾਂ। ਘੱਟੋ-ਘੱਟ ਪਿਛਲੀਆਂ 1,500 ਰੱਖੀਆਂ ਜਾਂਦੀਆਂ ਹਨ।',
    'Read-only: as the app shows it': 'ਸਿਰਫ਼ ਵੇਖਣ ਲਈ: ਜਿਵੇਂ ਐਪ ਵਿੱਚ ਦਿਸਦਾ ਹੈ', 'The app shows items in this order. Use the arrows to move them (clear search and sorting first). Press': 'ਐਪ ਚੀਜ਼ਾਂ ਇਸੇ ਤਰਤੀਬ ਵਿੱਚ ਦਿਖਾਉਂਦੀ ਹੈ। ਥਾਂ ਬਦਲਣ ਲਈ ਤੀਰ ਵਰਤੋ (ਪਹਿਲਾਂ ਖੋਜ ਅਤੇ ਛਾਂਟੀ ਹਟਾਓ)। ਦਬਾਓ', 'to save': 'ਸੰਭਾਲਣ ਲਈ',
    // Professionals (feat_professionals): the menu and the page
    "Professionals": "ਪੇਸ਼ੇਵਰ", "Entries waiting for approval": "ਮਨਜ਼ੂਰੀ ਦੀ ਉਡੀਕ ਵਿੱਚ ਨਾਂ", "Waiting for approval": "ਮਨਜ਼ੂਰੀ ਦੀ ਉਡੀਕ ਵਿੱਚ", "Hidden": "ਲੁਕਾਇਆ ਹੋਇਆ", "Show again": "ਮੁੜ ਦਿਖਾਓ", "Professions": "ਪੇਸ਼ੇ", "Save the professions": "ਪੇਸ਼ਿਆਂ ਦੀ ਸੂਚੀ ਸੰਭਾਲੋ", "Search entries": "ਨਾਂ ਲੱਭੋ", "Search name, city or profession": "ਨਾਂ, ਸ਼ਹਿਰ ਜਾਂ ਪੇਸ਼ਾ ਲੱਭੋ", "Languages": "ਭਾਸ਼ਾਵਾਂ", "Profession": "ਪੇਸ਼ਾ", "City": "ਸ਼ਹਿਰ", "Phone": "ਫ਼ੋਨ", "Years of experience": "ਤਜਰਬੇ ਦੇ ਸਾਲ", "Registration number (never shown in the app)": "ਰਜਿਸਟ੍ਰੇਸ਼ਨ ਨੰਬਰ (ਐਪ ਵਿੱਚ ਕਦੇ ਨਹੀਂ ਦਿਸਦਾ)", "Edit · Professional": "ਸੋਧ · ਪੇਸ਼ੇਵਰ", "Approve this entry?": "ਇਹ ਨਾਂ ਮਨਜ਼ੂਰ ਕਰਨਾ ਹੈ?", "Reject this entry?": "ਇਹ ਨਾਂ ਨਾਮਨਜ਼ੂਰ ਕਰਨਾ ਹੈ?", "Delete this entry?": "ਇਹ ਨਾਂ ਮਿਟਾਉਣਾ ਹੈ?", "Nothing here": "ਇੱਥੇ ਕੁਝ ਨਹੀਂ", "No entries yet": "ਅਜੇ ਕੋਈ ਨਾਂ ਨਹੀਂ",
    // Overview, Kirat, Feedback, Ask
    More: 'ਹੋਰ', none: 'ਕੋਈ ਨਹੀਂ', 'Playing in the app': 'ਐਪ ਵਿੱਚ ਚੱਲਣਾ', 'How it is known': 'ਕਿਵੇਂ ਪਤਾ ਲੱਗਾ', 'What does not play in the app, and what waits for somebody.': 'ਐਪ ਵਿੱਚ ਕੀ ਨਹੀਂ ਚੱਲਦਾ, ਅਤੇ ਕੀ ਕਿਸੇ ਦੀ ਉਡੀਕ ਵਿੱਚ ਹੈ।', 'Library recordings: broken and missing': 'ਲਾਇਬ੍ਰੇਰੀ ਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ: ਖ਼ਰਾਬ ਅਤੇ ਗ਼ਾਇਬ',
    'The app hides a missing recording. Put the files in their folder on the server and they show by themselves.': 'ਜਿਹੜੀ ਰਿਕਾਰਡਿੰਗ ਗ਼ਾਇਬ ਹੋਵੇ, ਐਪ ਉਸ ਨੂੰ ਲੁਕਾ ਦਿੰਦੀ ਹੈ। ਫ਼ਾਈਲਾਂ ਸਰਵਰ ਦੇ ਫੋਲਡਰ ਵਿੱਚ ਰੱਖੋ, ਤਾਂ ਆਪੇ ਦਿਸਣਗੀਆਂ।',
    'Search changes': 'ਤਬਦੀਲੀਆਂ ਵਿੱਚ ਲੱਭੋ', 'Search posts': 'ਪੋਸਟਾਂ ਵਿੱਚ ਲੱਭੋ', 'Search settings': 'ਸੈਟਿੰਗਾਂ ਵਿੱਚ ਲੱਭੋ', 'Search this table': 'ਇਸ ਸਾਰਣੀ ਵਿੱਚ ਲੱਭੋ', 'Search ragi or jatha': 'ਰਾਗੀ ਜਾਂ ਜਥਾ ਲੱਭੋ', 'Filter this list': 'ਇਹ ਸੂਚੀ ਛਾਂਟੋ',
    'Every entry': 'ਹਰ ਚੀਜ਼', 'New feedback': 'ਨਵੇਂ ਸੁਝਾਅ', 'Posts waiting for approval': 'ਮਨਜ਼ੂਰੀ ਦੀ ਉਡੀਕ ਵਿੱਚ ਪੋਸਟਾਂ', 'Kirat reports': 'ਕਿਰਤ ਦੀਆਂ ਸ਼ਿਕਾਇਤਾਂ', 'Failed to play': 'ਨਹੀਂ ਚੱਲੀਆਂ', Rules: 'ਨਿਯਮ', 'I am hiring': 'ਮੈਨੂੰ ਕਾਮੇ ਚਾਹੀਦੇ ਹਨ', 'I am looking for work': 'ਮੈਂ ਕੰਮ ਲੱਭ ਰਿਹਾ/ਰਹੀ ਹਾਂ', 'I offer a service': 'ਮੈਂ ਸੇਵਾ ਦਿੰਦਾ/ਦਿੰਦੀ ਹਾਂ', 'I run a business': 'ਮੇਰਾ ਕਾਰੋਬਾਰ ਹੈ',
    'A data file on the server was damaged.': 'ਸਰਵਰ ਦੀ ਇੱਕ ਡਾਟਾ ਫ਼ਾਈਲ ਖ਼ਰਾਬ ਹੋ ਗਈ ਸੀ।', 'What was in it is kept beside it, and the app went on with a new file. Give these files to whoever looks after the server, then move them out of the data folder:': 'ਉਸ ਵਿੱਚ ਜੋ ਸੀ, ਉਹ ਨਾਲ ਹੀ ਸੰਭਾਲਿਆ ਹੋਇਆ ਹੈ, ਅਤੇ ਐਪ ਨਵੀਂ ਫ਼ਾਈਲ ਨਾਲ ਚੱਲ ਰਹੀ ਹੈ। ਇਹ ਫ਼ਾਈਲਾਂ ਸਰਵਰ ਦੇਖਣ ਵਾਲੇ ਨੂੰ ਦਿਓ, ਫਿਰ ਇਨ੍ਹਾਂ ਨੂੰ ਡਾਟਾ ਫੋਲਡਰ ਵਿੱਚੋਂ ਹਟਾ ਦਿਓ:',
    Idea: 'ਵਿਚਾਰ', Bug: 'ਖ਼ਰਾਬੀ', 'Gurbani or text mistake': 'ਗੁਰਬਾਣੀ ਜਾਂ ਪਾਠ ਵਿੱਚ ਗਲਤੀ', 'Translation or meaning': 'ਅਨੁਵਾਦ ਜਾਂ ਅਰਥ', 'Kirtan or audio problem': 'ਕੀਰਤਨ ਜਾਂ ਆਵਾਜ਼ ਦੀ ਸਮੱਸਿਆ', 'Questions asked': 'ਪੁੱਛੇ ਗਏ ਸਵਾਲ', 'No source found': 'ਸਰੋਤ ਨਹੀਂ ਮਿਲਿਆ', 'Answered with sources': 'ਸਰੋਤਾਂ ਸਮੇਤ ਜਵਾਬ', 'Your helpers': 'ਤੁਹਾਡੇ ਸਹਾਇਕ', 'Notes for the owner': 'ਮਾਲਕ ਲਈ ਨੋਟ',
    'Which Shabads': 'ਕਿਹੜੇ ਸ਼ਬਦ', Shabads: 'ਸ਼ਬਦ', Portals: 'ਪੋਰਟਲ', Entries: 'ਚੀਜ਼ਾਂ', results: 'ਨਤੀਜੇ', 'Selected tracks': 'ਚੁਣੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ', 'Selected items': 'ਚੁਣੀਆਂ ਚੀਜ਼ਾਂ', 'Source and credit': 'ਸਰੋਤ ਅਤੇ ਧੰਨਵਾਦ', 'Alert log': 'ਸੂਚਨਾਵਾਂ ਦਾ ਰਿਕਾਰਡ', 'Photo Gallery': 'ਤਸਵੀਰਾਂ', 'Your own news': 'ਤੁਹਾਡੀਆਂ ਆਪਣੀਆਂ ਖ਼ਬਰਾਂ', 'TV code': 'ਟੀਵੀ ਕੋਡ',
  };
  // Lines with a number or a name in them. {x} is said in Punjabi when it is one of the words above, else as it stands.
  const RULES = [
    [/^([\d,]+) items?$/, '{1} ਚੀਜ਼ਾਂ'], [/^([\d,]+) inside$/, 'ਅੰਦਰ {1}'], [/^([\d,]+) changed$/, '{1} ਬਦਲੇ ਹੋਏ'], [/^([\d,]+) selected$/, '{1} ਚੁਣੀਆਂ'], [/^([\d,]+) min ago$/, '{1} ਮਿੰਟ ਪਹਿਲਾਂ'], [/^([\d,]+) to ([\d,]+) of ([\d,]+)$/, '{3} ਵਿੱਚੋਂ {1} ਤੋਂ {2}'],
    [/^([\d,]+) new messages?$/, '{1} ਨਵੇਂ ਸੁਨੇਹੇ'], [/^([\d,]+) posts? to approve$/, '{1} ਪੋਸਟਾਂ ਮਨਜ਼ੂਰੀ ਲਈ'], [/^([\d,]+) entries to approve$/, '{1} ਨਾਂ ਮਨਜ਼ੂਰੀ ਲਈ'], [/^([\d,]+) posts? reported$/, '{1} ਪੋਸਟਾਂ ਦੀ ਸ਼ਿਕਾਇਤ'], [/^([\d,]+) waiting for you$/, '{1} ਤੁਹਾਡੀ ਉਡੀਕ ਵਿੱਚ'], [/^Show ([\d,]+) more \(([\d,]+) not shown\)$/, '{1} ਹੋਰ ਦਿਖਾਓ ({2} ਬਾਕੀ)'],
    [/^(.+) is on in the app$/, 'ਐਪ ਵਿੱਚ ਚਾਲੂ: {1}'], [/^(.+) is off in the app$/, 'ਐਪ ਵਿੱਚ ਬੰਦ: {1}'], [/^Add · (.+)$/, 'ਜੋੜੋ · {1}'], [/^Edit · (.+)$/, 'ਬਦਲੋ · {1}'], [/^History: (.+)$/, 'ਪਿਛਲੀਆਂ ਤਬਦੀਲੀਆਂ: {1}'],
    [/^Filter by (\w+)$/, 'ਇਸ ਅਨੁਸਾਰ ਛਾਂਟੋ: {1}'], [/^Filter (.+)$/, 'ਛਾਂਟੋ: {1}'], [/^Search (.+)$/, 'ਲੱਭੋ: {1}'], [/^Select (.+)$/, 'ਚੁਣੋ: {1}'], [/^Open folder (.+)$/, 'ਫੋਲਡਰ ਖੋਲ੍ਹੋ: {1}'], [/^Close folder (.+)$/, 'ਫੋਲਡਰ ਬੰਦ ਕਰੋ: {1}'],
    [/^([^:]{1,34}):$/, '{1}:'], [/^([^:]{1,34}): (.+)$/, '{1}: {2}'], [/^(.{1,34}) \(([\d,]+)\)$/, '{1} ({2})'],
  ];
  const has = (t) => Object.prototype.hasOwnProperty.call(PA, t);
  const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  // The Punjabi of one line, or null when there is none (the line then stays in English).
  function say(text) {
    const t = String(text).replace(/\s+/g, ' ').trim();
    if (!t || t.length > 400) return null;
    if (has(t)) return PA[t];
    for (const [re, to] of RULES) {
      const m = re.exec(t); if (!m) continue;
      let known = !/^\{1\}/.test(to) || /^[\d,]+$/.test(m[1]); // "Name: value": only when the name is one of ours
      const part = (x) => { const w = has(x) ? PA[x] : has(cap(x)) ? PA[cap(x)] : null; if (w) known = true; return w || x; };
      const first = has(m[1]) || has(cap(m[1])) || /^[\d,]+$/.test(m[1]);
      const out = to.replace(/\{(\d)\}/g, (_, i) => part(m[i]));
      if (known && (first || !/^\{1\}/.test(to))) return out;
    }
    return null;
  }

  // ---------- on the page ----------
  const NAMES = ['placeholder', 'aria-label', 'title', 'data-label'];
  // Where the owner's own words stand: rows of a table (their buttons are ours), the app preview, code, anything marked with its language.
  const OWN = 'script, style, textarea, code, kbd, .pv-phone, .pv-stage, .pl-meta, .pl-lines, [lang="pa"], [lang="hi"], [contenteditable], [data-own]';
  const ours = (e) => !!e && !e.closest(OWN) && (!e.closest('tbody') || !!e.closest('button, summary, label')) && e.id !== 'whoami';
  function start(doc, isPunjabi) {
    const was = new Map(); // node or element|name -> [English, Punjabi put there]
    const put = (key, now, set) => {
      const old = was.get(key);
      if (old && now === old[1]) return; // ours already
      const pa = say(now); if (!pa) { if (old) was.delete(key); return; }
      const line = now.replace(/\S[\s\S]*\S|\S/, () => pa); if (line === now) return;
      was.set(key, [now, line]); set(line);
    };
    const attrs = new WeakMap();
    const element = (e) => {
      if (e.tagName === 'OPTION' && !e.hasAttribute('value')) e.setAttribute('value', e.value); // its value was its words
      for (const n of NAMES) {
        const v = e.getAttribute(n); if (!v || !ours(e)) continue;
        let keys = attrs.get(e); if (!keys) attrs.set(e, keys = {});
        put(keys[n] ||= { e, n }, v, (x) => e.setAttribute(n, x));
      }
    };
    const walk = (root) => {
      if (root.nodeType === 3) { if (/[A-Za-z]/.test(root.data) && ours(root.parentElement)) { if (root.parentElement.tagName === 'OPTION') element(root.parentElement); put(root, root.data, (x) => { root.data = x; }); } return; }
      if (root.nodeType !== 1) return;
      element(root);
      const w = doc.createTreeWalker(root, 5); // elements and text
      while (w.nextNode()) { const n = w.currentNode; if (n.nodeType === 1) element(n); else if (/[A-Za-z]/.test(n.data) && ours(n.parentElement)) put(n, n.data, (x) => { n.data = x; }); }
    };
    const back = () => { for (const [k, [en, pa]] of was) { if (k.nodeType === 3) { if (k.data === pa) k.data = en; } else if (k.e.getAttribute(k.n) === pa) k.e.setAttribute(k.n, en); } was.clear(); };
    let on = false;
    const seen = new MutationObserver((list) => {
      if (!on) return;
      for (const m of list) { if (m.type === 'childList') m.addedNodes.forEach(walk); else if (m.type === 'characterData') walk(m.target); else element(m.target); }
      if (was.size > 4000) for (const k of was.keys()) if (!(k.e || k).isConnected) was.delete(k);
    });
    const look = () => { const want = isPunjabi(); if (want === on) return; on = want; if (on) walk(doc.body); else back(); };
    seen.observe(doc.body, { childList: true, characterData: true, attributes: true, attributeFilter: NAMES, subtree: true });
    look();
    const english = (e) => { let out = ''; for (const [k, [en]] of was) if (k.nodeType === 3 && e.contains(k)) out += ' ' + en; return out; };
    return { look, english }; // look(): call it after the language changed
  }
  const api = { PA, RULES, say, start };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.AdminPageWords = api;
})(typeof window !== 'undefined' ? window : globalThis);
