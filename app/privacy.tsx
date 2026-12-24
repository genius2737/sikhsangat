import React from 'react';
import { View } from 'react-native';
import { column, P, Screen, SectionTitle } from '@/ui';
import { API_URL, useContent } from '@/content';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { policy, policyIntro } from '@/privacy/policy';

// Privacy policy (critique C6). Both stores ask for one that can be opened from inside the app; on the website this page's own
// address (/privacy) is the public one. No feat_ switch: it is always there, linked from Settings, Save my progress online
// (before an account is made) and Credits.
// THE WORDS ARE A DRAFT that the owner has not approved yet: src/privacy/policy.ts, which also holds the one list of
// details the owner still has to fill in (OWNER_DETAILS). English only until the owner approves them.
export default function Privacy() {
  const ct = useChrome();
  const lang = useChromeLang();
  const { on } = useContent();
  const line = (s: string) => <P key={s} style={{ marginBottom: 10 }}>{s}</P>;
  return (
    <Screen style={column}>
      {lang === 'en' ? null : <P muted style={{ marginBottom: 12 }}>{ct('This page is in English for now.')}</P>}
      {policyIntro().map(line)}
      {policy(on, !!API_URL).map((s) => (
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
