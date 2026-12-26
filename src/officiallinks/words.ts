// Words of the Sidh Gosht page (app/granths/sidhgosht.tsx) and of the Listen row under an Ang (AngListen.tsx). Punjabi and Hindi
// are drafts for the native reader (docs/NATIVE-READER-LIST.md).
type L3 = { en: string; pa: string; hi: string };
export const SIDH_GOSHT_WORDS = {
  title: { en: 'Sidh Gosht', pa: 'ਸਿਧ ਗੋਸਟਿ', hi: 'सिध गोसटि' },
  intro: {
    en: 'The talk of Guru Nanak Dev Ji with the Siddhs, in Raag Ramkali, Ang 938 to 946. The words and their meanings are read from BaniDB in Punjabi, English and Hindi.',
    pa: 'ਗੁਰੂ ਨਾਨਕ ਦੇਵ ਜੀ ਦੀ ਸਿੱਧਾਂ ਨਾਲ ਗੋਸ਼ਟਿ, ਰਾਗ ਰਾਮਕਲੀ, ਅੰਗ ੯੩੮ ਤੋਂ ੯੪੬। ਸ਼ਬਦ ਅਤੇ ਅਰਥ ਬਾਣੀਡੀਬੀ ਤੋਂ ਪੰਜਾਬੀ, ਅੰਗਰੇਜ਼ੀ ਅਤੇ ਹਿੰਦੀ ਵਿੱਚ ਪੜ੍ਹੇ ਜਾਂਦੇ ਹਨ।',
    hi: 'गुरु नानक देव जी की सिद्धों से गोसटि, राग रामकली, अंग 938 से 946। शब्द और अर्थ बानीडीबी से पंजाबी, अंग्रेज़ी और हिंदी में पढ़े जाते हैं।',
  },
  read: { en: 'Read, Ang by Ang', pa: 'ਅੰਗ ਅੰਗ ਕਰਕੇ ਪੜ੍ਹੋ', hi: 'अंग-अंग करके पढ़ें' },
  ang: { en: 'Ang', pa: 'ਅੰਗ', hi: 'अंग' },
  listen: { en: 'Listen (SikhLive, official page)', pa: 'ਸੁਣੋ (ਸਿੱਖਲਾਈਵ, ਅਧਿਕਾਰਤ ਪੰਨਾ)', hi: 'सुनें (सिखलाइव, आधिकारिक पृष्ठ)' },
  none: { en: 'The recordings are not loaded yet.', pa: 'ਰਿਕਾਰਡਿੰਗਾਂ ਹਾਲੇ ਨਹੀਂ ਆਈਆਂ।', hi: 'रिकॉर्डिंग अभी नहीं आई हैं।' },
} satisfies Record<string, L3>;

export const ANG_LISTEN: L3 = { en: 'Listen (official page, opens in the app)', pa: 'ਸੁਣੋ (ਅਧਿਕਾਰਤ ਪੰਨਾ, ਐਪ ਵਿੱਚ ਖੁੱਲ੍ਹਦਾ ਹੈ)', hi: 'सुनें (आधिकारिक पृष्ठ, ऐप में खुलता है)' };
