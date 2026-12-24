import React, { useState } from 'react';
import { View } from 'react-native';
import { Stack } from 'expo-router';
import { Button, column, P, Screen, SectionTitle } from '@/ui';
import { API_URL, useContent } from '@/content';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { OWNER_DETAILS, policy, policyIntro } from '@/privacy/policy';
import { DRAFT_NOTE } from '@/privacy/translations';

// Privacy policy (critique C6). Both stores ask for one that can be opened from inside the app; on the website this page's own
// address (/privacy) is the public one. No feat_ switch: it is always there, linked from Settings, Save my progress online
// (before an account is made) and Credits.
// THE WORDS ARE A DRAFT that the owner has not approved yet: src/privacy/policy.ts, which also holds the one list of
// details the owner still has to fill in (OWNER_DETAILS). In Punjabi and Hindi (src/privacy/translations.ts, drafts no native
// speaker has read) the page says at the top that the English is the text that counts, with a button that shows it here.
export default function Privacy() {
  const ct = useChrome();
  const lang = useChromeLang();
  const { on } = useContent();
  const [english, setEnglish] = useState(false);
  const shown = english ? 'en' : lang; // the language the policy is read in now
  const draft = lang === 'en' ? null : DRAFT_NOTE[lang];
  const line = (s: string) => <P key={s} style={{ marginBottom: 10 }}>{s}</P>;
  return (
    <Screen style={column}>
      <Stack.Screen options={{ title: ct('Privacy policy') }} />
      {draft ? (
        <View style={{ marginBottom: 16, gap: 12, alignItems: 'flex-start' }}>
          <P>{draft.note}</P>
          <Button title={english ? draft.readBack : draft.readEnglish} tone="ghost" onPress={() => setEnglish(!english)} />
        </View>
      ) : null}
      {policyIntro(OWNER_DETAILS, shown).map(line)}
      {policy(on, !!API_URL, OWNER_DETAILS, shown).map((s) => (
        <View key={s.id}>
          <SectionTitle title={s.title} />
          {s.paras.map(line)}
          {s.points?.map((p) => line(`•  ${p}`))}
          {s.after?.map(line)}
        </View>
      ))}
    </Screen>
  );
}
