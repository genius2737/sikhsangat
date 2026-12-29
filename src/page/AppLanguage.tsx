// The app's language, chosen on the page itself (owner, 29 Dec 2026: every Sikh History page lets the person pick one of the
// three languages). The same choice as Settings > App language, so the next page opens in it too.
import React from 'react';
import { View } from 'react-native';
import { Pill } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { useOnboarding } from '@/onboarding/store';
import { LANGS, LANG_NAMES } from '@/onboarding/logic';

export function AppLanguage() {
  const ct = useChrome(), { saved, setLang } = useOnboarding();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={ct('App language')} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
      {LANGS.map((l) => <Pill key={l} label={LANG_NAMES[l]} active={saved.lang === l} icon={saved.lang === l ? 'checkmark' : undefined} onPress={() => setLang(l)} accessibilityLabel={LANG_NAMES[l]} />)}
    </View>
  );
}
