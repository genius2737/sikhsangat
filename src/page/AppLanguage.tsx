// The app's language, chosen on the page itself (owner, 29 Dec 2026: every Sikh History page lets the person pick one of the
// three languages). The same choice as Settings > App language, so the next page opens in it too. It stands in the top bar beside
// the search button, so it takes no line of the page (owner, 29 Dec 2026: less space); on a narrow phone, or with larger text,
// the title needs that room and the box stands at the top of the page.
import React from 'react';
import { useWindowDimensions, View } from 'react-native';
import { Stack } from 'expo-router';
import { Dropdown } from '@/dropdown/Dropdown';
import { useTextScale } from '@/display/lines';
import { SearchButton } from '@/search/SearchButton';
import { useChrome } from '@/chrome/useChrome';
import { useOnboarding } from '@/onboarding/store';
import { LANGS, LANG_NAMES } from '@/onboarding/logic';

const BAR_ROOM = 400;

function Languages({ bare }: { bare?: boolean }) {
  const ct = useChrome(), { saved, setLang } = useOnboarding();
  return <Dropdown bare={bare} style={bare ? undefined : { marginBottom: 10 }} label={ct('App language')} value={saved.lang} placeholder={bare ? LANG_NAMES.en : undefined} choices={LANGS.map((l) => ({ value: l, label: LANG_NAMES[l] }))} onChange={setLang} />;
}
export function AppLanguage() {
  const inBar = useWindowDimensions().width >= BAR_ROOM * useTextScale();
  return (
    <>
      <Stack.Screen options={{ headerRight: () => <View style={{ flexDirection: 'row', alignItems: 'center' }}>{inBar ? <Languages bare /> : null}<SearchButton /></View> }} />
      {inBar ? null : <Languages />}
    </>
  );
}
