// Words of Settings, Privacy, notifications, the shared pieces (search box, scroll arrows, Save panel) and the page words
// that were still English on other screens, in Punjabi (Gurmukhi) and Hindi. The English sentence is the key, as in
// src/chrome/strings.ts, where this table is joined to the main one, so it shows only while Punjabi or Hindi is the app
// language and feat_chrome_i18n is on. Labels and sentences only: no Gurbani, no meaning of any Gurbani and no person's name.
// EVERY Punjabi and Hindi entry below is a NEW DRAFT (24 Dec 2026) and has NOT been read by a native speaker. Each group is
// listed in docs/NATIVE-READER-LIST.md (made by scripts/audit/native-list.mjs) for that check.
export type DraftGroup = { where: string; text: Record<string, { pa: string; hi: string }> };

export const SHELL_GROUPS: DraftGroup[] = [
  {
    where: 'app/settings.tsx, app/credits.tsx, app/account.tsx, app/privacy.tsx (Privacy policy)',
    text: {
      'Privacy policy': { pa: 'ਪਰਦੇਦਾਰੀ ਨੀਤੀ', hi: 'गोपनीयता नीति' },
      'What stays on your device, and what is sent': { pa: 'ਤੁਹਾਡੇ ਡਿਵਾਈਸ ਵਿੱਚ ਕੀ ਰਹਿੰਦਾ ਹੈ, ਅਤੇ ਕੀ ਭੇਜਿਆ ਜਾਂਦਾ ਹੈ', hi: 'आपके डिवाइस में क्या रहता है, और क्या भेजा जाता है' },
      'This page is in English for now.': { pa: 'ਇਹ ਪੰਨਾ ਅਜੇ ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ ਹੈ।', hi: 'यह पन्ना अभी अंग्रेज़ी में है।' },
    },
  },
  {
    where: 'src/TimePicker.tsx (the hour and minute dials of every reminder and alarm; the names are for screen readers)',
    text: {
      '{time} am': { pa: '{time} ਪੂ.ਦੁ.', hi: '{time} पूर्वाह्न' },
      '{time} pm': { pa: '{time} ਬਾ.ਦੁ.', hi: '{time} अपराह्न' },
      '{label} hour': { pa: '{label}: ਘੰਟਾ', hi: '{label}: घंटा' },
      '{label} minute': { pa: '{label}: ਮਿੰਟ', hi: '{label}: मिनट' },
      '{name}, later': { pa: '{name}, ਅੱਗੇ', hi: '{name}, आगे' },
      '{name}, earlier': { pa: '{name}, ਪਿੱਛੇ', hi: '{name}, पीछे' },
    },
  },
];

export const SHELL_TEXT: DraftGroup['text'] = Object.assign({}, ...SHELL_GROUPS.map((g) => g.text));
