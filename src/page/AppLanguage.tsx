// The app's language, chosen on the page itself (owner, 29 Dec 2026: every Sikh History page lets the person pick one of the
// three languages). The same choice as Settings > App language, so the next page opens in it too. It stands in the top bar beside
// the search button, so it takes no line of the page (owner, 29 Dec 2026: less space); on a narrow phone, or with larger text,
// the title needs that room and the box stands at the top of the page.
import React, { useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { Stack } from 'expo-router';
import { Dropdown } from '@/dropdown/Dropdown';
import { useTextScale } from '@/display/lines';
import { SearchButton } from '@/search/SearchButton';
import { BarTitle } from '@/chrome/BarTitle';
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
  const [box, setBox] = useState(110); // the width of the language box, for the name beside it
  return (
    <>
      <Stack.Screen options={{
        headerTitle: ({ children, tintColor }) => <BarTitle tintColor={tintColor} search more={inBar ? box : 0}>{children}</BarTitle>,
        headerRight: () => <View style={{ flexDirection: 'row', alignItems: 'center' }}>{inBar ? <View onLayout={(e) => setBox(Math.ceil(e.nativeEvent.layout.width))}><Languages bare /></View> : null}<SearchButton /></View>,
      }} />
      {inBar ? null : <Languages />}
    </>
  );
}
