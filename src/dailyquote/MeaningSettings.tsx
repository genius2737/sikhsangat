// Settings > Meaning language by section (feat_meaning_by_section, off by default): a meaning choice for the Pangti of
// the day and one for Nitnem, kept with the other settings (src/settings.ts quoteMeaning, nitnemMeanings). The
// defaults, 'same' and null, are today's behaviour. Pure rules in src/dailyquote/meaning.ts.
import React from 'react';
import { P, Pill, Row } from '@/ui';
import { Fold } from '@/reader/Fold';
import { useApp } from '@/store';
import { useChromeLang } from '@/chrome/useChrome';
import { useMeaningChoice } from '@/library/kirtanPrefs';
import { LANG_NAMES, type Lang } from '@/dailyhukamnama/logic';
import { MEANING_LANGS, QUOTE_MEANINGS } from './meaning';

// DRAFT for a native reader (Punjabi, Hindi), docs/NEEDS-HUMAN-gapsB.md. Screen words only, never Gurbani or its meaning.
const TEXT = {
  title: { en: 'Meaning language by section', pa: 'ਹਰ ਹਿੱਸੇ ਲਈ ਅਰਥ ਦੀ ਭਾਸ਼ਾ', hi: 'हर हिस्से के लिए अर्थ की भाषा' },
  quote: { en: 'Pangti of the day', pa: 'ਅੱਜ ਦੀ ਪੰਗਤੀ', hi: 'आज की पंक्ति' },
  same: { en: 'Same as now', pa: 'ਜਿਵੇਂ ਹੁਣ ਹੈ', hi: 'जैसा अभी है' },
  sameNote: { en: 'Same as now: the meaning in the Pangti screen’s language, or English where that one is missing.', pa: 'ਜਿਵੇਂ ਹੁਣ ਹੈ: ਪੰਗਤੀ ਵਾਲੀ ਸਕ੍ਰੀਨ ਦੀ ਭਾਸ਼ਾ ਵਿੱਚ ਅਰਥ, ਜਾਂ ਜਿੱਥੇ ਉਹ ਨਹੀਂ ਹੈ ਉੱਥੇ ਅੰਗਰੇਜ਼ੀ।', hi: 'जैसा अभी है: पंक्ति वाली स्क्रीन की भाषा में अर्थ, या जहाँ वह नहीं है वहाँ अंग्रेज़ी।' },
  langNote: { en: 'A Pangti with no meaning in this language shows the one it has; nothing is translated.', pa: 'ਜਿਸ ਪੰਗਤੀ ਦਾ ਇਸ ਭਾਸ਼ਾ ਵਿੱਚ ਅਰਥ ਨਹੀਂ ਹੈ, ਉਸ ਦਾ ਜੋ ਅਰਥ ਹੈ ਉਹੀ ਦਿਖਦਾ ਹੈ; ਕੁਝ ਵੀ ਅਨੁਵਾਦ ਨਹੀਂ ਕੀਤਾ ਜਾਂਦਾ।', hi: 'जिस पंक्ति का इस भाषा में अर्थ नहीं है, उसका जो अर्थ है वही दिखता है; कुछ भी अनुवाद नहीं किया जाता।' },
  nitnem: { en: 'Nitnem', pa: 'ਨਿਤਨੇਮ', hi: 'नितनेम' },
  shared: { en: 'Same as all reading', pa: 'ਸਾਰੇ ਪਾਠ ਵਾਂਗ', hi: 'सारे पाठ की तरह' },
  ownChoice: { en: 'Own choice for Nitnem', pa: 'ਨਿਤਨੇਮ ਲਈ ਵੱਖਰੀ ਚੋਣ', hi: 'नितनेम के लिए अलग चुनाव' },
  sharedNote: { en: 'Nitnem shows the meanings switched on under Reading, like every other reader.', pa: 'ਨਿਤਨੇਮ ਵਿੱਚ ਉਹੀ ਅਰਥ ਦਿਖਦੇ ਹਨ ਜੋ ਪਾਠ ਹੇਠਾਂ ਚਾਲੂ ਹਨ, ਬਾਕੀ ਸਭ ਵਾਂਗ।', hi: 'नितनेम में वही अर्थ दिखते हैं जो पाठ के नीचे चालू हैं, बाकी सब की तरह।' },
  ownNote: { en: 'These meanings show in Nitnem only. A change in a Nitnem bani’s Text panel stays in Nitnem.', pa: 'ਇਹ ਅਰਥ ਸਿਰਫ਼ ਨਿਤਨੇਮ ਵਿੱਚ ਦਿਖਦੇ ਹਨ। ਨਿਤਨੇਮ ਦੀ ਬਾਣੀ ਦੇ ਪਾਠ ਪੈਨਲ ਵਿੱਚ ਕੀਤੀ ਤਬਦੀਲੀ ਨਿਤਨੇਮ ਵਿੱਚ ਹੀ ਰਹਿੰਦੀ ਹੈ।', hi: 'ये अर्थ सिर्फ़ नितनेम में दिखते हैं। नितनेम की बाणी के पाठ पैनल में किया बदलाव नितनेम में ही रहता है।' },
} as const;

export function MeaningSettings() {
  const lang = useChromeLang() as Lang;
  const w = (k: keyof typeof TEXT) => TEXT[k][lang] ?? TEXT[k].en;
  const { state, setSetting } = useApp();
  const shared = useMeaningChoice().prefs;
  const q = state.settings.quoteMeaning;
  const own = state.settings.nitnemMeanings;
  return (
    <Fold label={w('title')} startOpen={q !== 'same' || !!own}>
      <P>{w('quote')}</P>
      <Row style={{ marginBottom: 8 }}>
        {QUOTE_MEANINGS.map((m) => (
          <Pill key={m} label={m === 'same' ? w('same') : LANG_NAMES[m]} active={q === m} icon={q === m ? 'checkmark' : undefined}
            accessibilityLabel={`${w('quote')}: ${m === 'same' ? w('same') : LANG_NAMES[m]}`} onPress={() => setSetting('quoteMeaning', m)} />
        ))}
      </Row>
      <P muted>{q === 'same' ? w('sameNote') : w('langNote')}</P>
      <P style={{ marginTop: 12 }}>{w('nitnem')}</P>
      <Row style={{ marginBottom: 8 }}>
        <Pill label={w('shared')} active={!own} icon={!own ? 'checkmark' : undefined} onPress={() => setSetting('nitnemMeanings', null)} />
        {/* Starts from the meanings shown now, so choosing it changes nothing until a meaning is switched. */}
        <Pill label={w('ownChoice')} active={!!own} icon={own ? 'checkmark' : undefined} onPress={() => { if (!own) setSetting('nitnemMeanings', { ...shared }); }} />
      </Row>
      {own ? (
        <Row style={{ marginBottom: 8 }}>
          {MEANING_LANGS.map((k) => (
            <Pill key={k} label={LANG_NAMES[k]} active={own[k]} icon={own[k] ? 'checkmark' : undefined}
              accessibilityLabel={`${w('nitnem')}: ${LANG_NAMES[k]}`} onPress={() => setSetting('nitnemMeanings', { ...own, [k]: !own[k] })} />
          ))}
        </Row>
      ) : null}
      <P muted style={{ marginBottom: 12 }}>{own ? w('ownNote') : w('sharedNote')}</P>
    </Fold>
  );
}
