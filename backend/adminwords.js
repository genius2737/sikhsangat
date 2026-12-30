// The dashboard in Punjabi (M59). A page that is ready says its words through aw('English words'); the button at the foot of
// the menu switches between English and Punjabi. The Review page is ready; another page needs three things: its words
// through aw(), their Punjabi in PA below, and its key in READY.
// EVERY PUNJABI LINE HERE IS A DRAFT: no Punjabi reader has checked it. The page says so while Punjabi is chosen.
// Words in {braces} are filled in. A line with no Punjabi yet shows in English. Zero dependencies (window.AdminWords, or
// require in Node; helpers.test.js checks that every word of a ready page has its Punjabi).
(function (root) {
  const READY = ['_reviewq'];
  const PA = {
    'Review queue': 'ਜਾਂਚ ਦੀ ਕਤਾਰ',
    'Draft translation: no Punjabi reader has checked these words yet.': 'ਖਰੜਾ ਅਨੁਵਾਦ: ਇਹ ਸ਼ਬਦ ਅਜੇ ਕਿਸੇ ਪੰਜਾਬੀ ਜਾਣਕਾਰ ਨੇ ਨਹੀਂ ਜਾਂਚੇ।',
    '{total} new items · {waiting} waiting · {approved} approved · {hidden} hidden.': '{total} ਨਵੀਆਂ ਚੀਜ਼ਾਂ · {waiting} ਉਡੀਕ ਵਿੱਚ · {approved} ਮਨਜ਼ੂਰ · {hidden} ਲੁਕਾਈਆਂ।',
    'The public sees an item only when it is approved and its section is switched on for everyone.': 'ਲੋਕਾਂ ਨੂੰ ਕੋਈ ਚੀਜ਼ ਉਦੋਂ ਹੀ ਦਿਸਦੀ ਹੈ ਜਦੋਂ ਉਹ ਮਨਜ਼ੂਰ ਹੋਵੇ ਅਤੇ ਉਸ ਦਾ ਭਾਗ ਸਭ ਲਈ ਚਾਲੂ ਹੋਵੇ।',
    'This server is the preview build: it shows waiting items too.': 'ਇਹ ਸਰਵਰ ਅਜ਼ਮਾਇਸ਼ ਲਈ ਹੈ: ਇੱਥੇ ਉਡੀਕ ਵਾਲੀਆਂ ਚੀਜ਼ਾਂ ਵੀ ਦਿਸਦੀਆਂ ਹਨ।',
    '{total} items · {waiting} waiting · {approved} approved · {hidden} hidden': '{total} ਚੀਜ਼ਾਂ · {waiting} ਉਡੀਕ ਵਿੱਚ · {approved} ਮਨਜ਼ੂਰ · {hidden} ਲੁਕਾਈਆਂ',
    'section switch:': 'ਭਾਗ ਦਾ ਸਵਿੱਚ:', 'Switch for {name}': '{name} ਦਾ ਸਵਿੱਚ',
    'Preview build only': 'ਸਿਰਫ਼ ਅਜ਼ਮਾਇਸ਼ ਵਾਲੇ ਸਰਵਰ ਉੱਤੇ', 'On for everyone': 'ਸਭ ਲਈ ਚਾਲੂ', Off: 'ਬੰਦ',
    Waiting: 'ਉਡੀਕ ਵਿੱਚ', Approved: 'ਮਨਜ਼ੂਰ', Hidden: 'ਲੁਕਾਇਆ ਹੋਇਆ',
    Approve: 'ਮਨਜ਼ੂਰ ਕਰੋ', Hide: 'ਲੁਕਾਓ', 'Back to waiting': 'ਮੁੜ ਉਡੀਕ ਵਿੱਚ ਰੱਖੋ', Cancel: 'ਰਹਿਣ ਦਿਓ',
    'Approve all {n} waiting': 'ਉਡੀਕ ਵਾਲੀਆਂ ਸਾਰੀਆਂ {n} ਮਨਜ਼ੂਰ ਕਰੋ', 'See the picture': 'ਤਸਵੀਰ ਵੇਖੋ', 'Its page: maker and licence': 'ਇਸ ਦਾ ਪੰਨਾ: ਬਣਾਉਣ ਵਾਲਾ ਅਤੇ ਲਾਇਸੈਂਸ', 'The picture could not be read just now.': 'ਤਸਵੀਰ ਇਸ ਵੇਲੇ ਨਹੀਂ ਖੁੱਲ੍ਹ ਸਕੀ।', 'Approve picked': 'ਚੁਣੀਆਂ ਮਨਜ਼ੂਰ ਕਰੋ', 'Hide picked': 'ਚੁਣੀਆਂ ਲੁਕਾਓ', 'Approve all': 'ਸਾਰੀਆਂ ਮਨਜ਼ੂਰ ਕਰੋ',
    Pick: 'ਚੁਣੋ', 'Pick {name}': '{name} ਚੁਣੋ', Item: 'ਚੀਜ਼', Review: 'ਜਾਂਚ', Actions: 'ਕੰਮ',
    'permission: {note}': 'ਇਜਾਜ਼ਤ: {note}', 'no permission or licence note yet: cannot be approved': 'ਅਜੇ ਇਜਾਜ਼ਤ ਜਾਂ ਲਾਇਸੈਂਸ ਦਾ ਨੋਟ ਨਹੀਂ ਹੈ: ਮਨਜ਼ੂਰ ਨਹੀਂ ਹੋ ਸਕਦੀ', 'no sources recorded': 'ਕੋਈ ਸਰੋਤ ਨਹੀਂ ਲਿਖਿਆ',
    'Nothing in this section yet.': 'ਇਸ ਭਾਗ ਵਿੱਚ ਅਜੇ ਕੁਝ ਨਹੀਂ।', 'Search this section': 'ਇਸ ਭਾਗ ਵਿੱਚ ਲੱਭੋ',
    '{n} changed': '{n} ਬਦਲੀਆਂ', '{n} not approved: no permission or licence note': '{n} ਮਨਜ਼ੂਰ ਨਹੀਂ ਹੋਈਆਂ: ਇਜਾਜ਼ਤ ਜਾਂ ਲਾਇਸੈਂਸ ਦਾ ਨੋਟ ਨਹੀਂ', 'Pick one or more items first': 'ਪਹਿਲਾਂ ਇੱਕ ਜਾਂ ਵੱਧ ਚੀਜ਼ਾਂ ਚੁਣੋ', 'Switch saved': 'ਸਵਿੱਚ ਸੰਭਾਲਿਆ ਗਿਆ',
    'Approve all waiting items?': 'ਉਡੀਕ ਵਾਲੀਆਂ ਸਾਰੀਆਂ ਚੀਜ਼ਾਂ ਮਨਜ਼ੂਰ ਕਰਨੀਆਂ ਹਨ?', 'Approve {n} picked items?': 'ਚੁਣੀਆਂ {n} ਚੀਜ਼ਾਂ ਮਨਜ਼ੂਰ ਕਰਨੀਆਂ ਹਨ?', 'Hide {n} picked items?': 'ਚੁਣੀਆਂ {n} ਚੀਜ਼ਾਂ ਲੁਕਾਉਣੀਆਂ ਹਨ?',
    'Every waiting item in this section becomes approved. The public sees them once the section is switched on for everyone. Items without a permission note are left waiting.': 'ਇਸ ਭਾਗ ਦੀ ਹਰ ਉਡੀਕ ਵਾਲੀ ਚੀਜ਼ ਮਨਜ਼ੂਰ ਹੋ ਜਾਵੇਗੀ। ਭਾਗ ਸਭ ਲਈ ਚਾਲੂ ਹੋਣ ਉੱਤੇ ਲੋਕ ਇਹਨਾਂ ਨੂੰ ਵੇਖ ਸਕਣਗੇ। ਜਿਨ੍ਹਾਂ ਚੀਜ਼ਾਂ ਨਾਲ ਇਜਾਜ਼ਤ ਦਾ ਨੋਟ ਨਹੀਂ, ਉਹ ਉਡੀਕ ਵਿੱਚ ਹੀ ਰਹਿਣਗੀਆਂ।',
    'The public sees approved items once their section is switched on for everyone.': 'ਮਨਜ਼ੂਰ ਚੀਜ਼ਾਂ ਲੋਕਾਂ ਨੂੰ ਉਦੋਂ ਦਿਸਦੀਆਂ ਹਨ ਜਦੋਂ ਉਹਨਾਂ ਦਾ ਭਾਗ ਸਭ ਲਈ ਚਾਲੂ ਹੋਵੇ।', 'Nobody sees hidden items. You can approve them again later.': 'ਲੁਕਾਈਆਂ ਚੀਜ਼ਾਂ ਕਿਸੇ ਨੂੰ ਨਹੀਂ ਦਿਸਦੀਆਂ। ਤੁਸੀਂ ਬਾਅਦ ਵਿੱਚ ਮੁੜ ਮਨਜ਼ੂਰ ਕਰ ਸਕਦੇ ਹੋ।', 'and {n} more': 'ਅਤੇ {n} ਹੋਰ',
    'Undo': 'ਵਾਪਸ ਕਰੋ',
    'See and approve the {n} paintings of the Gurus': 'ਗੁਰੂ ਸਾਹਿਬਾਨ ਦੇ {n} ਚਿੱਤਰ ਵੇਖੋ ਅਤੇ ਮਨਜ਼ੂਰ ਕਰੋ', 'Show these {n} paintings to everyone?': 'ਇਹ {n} ਚਿੱਤਰ ਸਭ ਨੂੰ ਦਿਖਾਉਣੇ ਹਨ?',
    'Look at each one first. When you press the button, they are approved and everyone sees them on the pages of the Gurus and on the Pictures page. Hide takes any of them away again.': 'ਪਹਿਲਾਂ ਹਰ ਚਿੱਤਰ ਵੇਖੋ। ਬਟਨ ਦਬਾਉਣ ਉੱਤੇ ਇਹ ਮਨਜ਼ੂਰ ਹੋ ਜਾਣਗੇ ਅਤੇ ਗੁਰੂ ਸਾਹਿਬਾਨ ਦੇ ਪੰਨਿਆਂ ਅਤੇ ਤਸਵੀਰਾਂ ਵਾਲੇ ਪੰਨੇ ਉੱਤੇ ਸਭ ਨੂੰ ਦਿਸਣਗੇ। "ਲੁਕਾਓ" ਨਾਲ ਕੋਈ ਵੀ ਚਿੱਤਰ ਮੁੜ ਹਟਾਇਆ ਜਾ ਸਕਦਾ ਹੈ।',
    'Fetching the paintings…': 'ਚਿੱਤਰ ਆ ਰਹੇ ਹਨ…', 'Approve and show': 'ਮਨਜ਼ੂਰ ਕਰੋ ਅਤੇ ਦਿਖਾਓ', 'Everyone sees the paintings now': 'ਹੁਣ ਚਿੱਤਰ ਸਭ ਨੂੰ ਦਿਸਦੇ ਹਨ',
    'Some paintings could not be fetched, so they cannot be approved from here yet. Close this and try again in a while.': 'ਕੁਝ ਚਿੱਤਰ ਨਹੀਂ ਆ ਸਕੇ, ਇਸ ਲਈ ਅਜੇ ਇੱਥੋਂ ਮਨਜ਼ੂਰ ਨਹੀਂ ਹੋ ਸਕਦੇ। ਇਹ ਬੰਦ ਕਰੋ ਅਤੇ ਥੋੜ੍ਹੀ ਦੇਰ ਬਾਅਦ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
    // The sections (backend/review.js FLAGS), in short.
    feat_sakhis_more: 'ਸਾਖੀਆਂ: ਪੰਜਾਬੀ ਅਤੇ ਹਿੰਦੀ, ਅਤੇ ਨਵੀਆਂ ਸਾਖੀਆਂ', feat_historic_gurdwaras: 'ਭਾਰਤ ਅਤੇ ਪਾਕਿਸਤਾਨ ਦੇ ਇਤਿਹਾਸਕ ਗੁਰਦੁਆਰੇ', feat_personalities: 'ਸਿੱਖ ਸ਼ਖ਼ਸੀਅਤਾਂ ਅਤੇ ਸ਼ਹੀਦ', feat_guru_facts: 'ਗੁਰੂ ਸਾਹਿਬਾਨ ਬਾਰੇ ਜਾਣਕਾਰੀ', feat_pictures: 'ਗੁਰੂ ਸਾਹਿਬਾਨ ਅਤੇ ਗੁਰਦੁਆਰਿਆਂ ਦੀਆਂ ਤਸਵੀਰਾਂ', feat_questions: 'ਆਮ ਸਵਾਲ', feat_journeys: 'ਗੁਰੂ ਨਾਨਕ ਦੇਵ ਜੀ ਦੀਆਂ ਉਦਾਸੀਆਂ', feat_topics: 'ਸਿੱਖੀ ਨੂੰ ਜਾਣੋ (ਸ਼ਖ਼ਸੀਅਤਾਂ, ਅਸਥਾਨਾਂ ਅਤੇ ਵਿਚਾਰਾਂ ਬਾਰੇ ਛੋਟੇ ਪੰਨੇ, ਜੋ ਪਾਠਾਂ ਦੇ ਨਾਂ ਵੀ ਖੋਲ੍ਹਦੇ ਹਨ)', feat_sikh_terms: 'ਸਿੱਖ ਸ਼ਬਦਾਵਲੀ ਅਤੇ ਅਰਥ', feat_about_sikhism: 'ਸਿੱਖੀ ਬਾਰੇ', feat_sangrand: 'ਸੰਗਰਾਂਦ ਦਾ ਹੁਕਮਨਾਮਾ', feat_gatka_turban: 'ਗੱਤਕਾ ਅਤੇ ਦਸਤਾਰ ਸਜਾਉਣ ਦੀਆਂ ਵੀਡੀਓ',
  };
  const say = (lang, page, text, vars = {}) => {
    const t = lang === 'pa' && READY.includes(page) && Object.prototype.hasOwnProperty.call(PA, text) ? PA[text] : text;
    return t.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
  };
  const api = { READY, PA, say };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.AdminWords = api;
})(typeof window !== 'undefined' ? window : globalThis);
