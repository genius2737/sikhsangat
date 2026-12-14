// Welcome (feat_onboarding, off by default): three ways in. Guest goes straight to Home and everything works as before.
// Google (and Apple on iPhone) work with feat_social_login on and the keys on the server (docs/LOGIN-SETUP.md); until
// then they stay disabled with "Coming soon": no fake login.
import React, { useEffect, useState } from 'react';
import { Platform, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Button, column, Screen, typo, useTheme, P } from '@/ui';
import { OnboardWelcome } from '@/art';
import { useOnboarding } from '@/onboarding/store';
import { showApple } from '@/onboarding/logic';
import { useContent } from '@/content';
import type { Provider, SocialCredential } from '@/accounts/logic';
import { useSocial } from '@/accounts/social';
import { SocialButton } from '@/accounts/SocialButtons';
import { AccountError, socialSignIn } from '@/accounts/sync';
import { S } from '@/accounts/strings';

export default function Welcome() {
  const th = useTheme();
  const { t, flagOn, ready, welcomeDone } = useOnboarding();
  const { on } = useContent();
  const social = useSocial(flagOn && on('social_login'));
  const [err, setErr] = useState('');
  useEffect(() => { if (ready && !flagOn) router.replace('/'); }, [ready, flagOn]);
  if (!flagOn) return null;
  const soon = `${t('welcome_soon')}`;
  // The full greeting, in two lines: the dashboard keeps it as one line with a comma between the halves.
  const greeting = t('welcome_title').replace(/[,،]\s*/, ',\n');
  const guest = () => { welcomeDone(); router.replace('/'); };
  const username = () => { welcomeDone(); router.replace('/'); router.push('/account'); };
  // The account screen then shows who is signed in, and offers to add progress already on this phone.
  const signedIn = async (c: SocialCredential) => { await socialSignIn(c); username(); };
  const providers: Provider[] = showApple(Platform.OS) ? ['google', 'apple'] : ['google'];
  return (
    <Screen top>
      <View style={[column, { gap: 16 }]}>
        <OnboardWelcome style={{ alignSelf: 'center', maxWidth: 320 }} />
        <Text accessibilityRole="header" style={[typo('title', greeting), { color: th.ink, textAlign: 'center' }]}>{greeting}</Text>
        <P muted>{t('welcome_body')}</P>
        <Button title={t('welcome_guest')} onPress={guest} />
        <Button title={t('welcome_username')} tone="ghost" icon="person" onPress={username} />
        {providers.map((p) => {
          const title = t(p === 'google' ? 'welcome_google' : 'welcome_apple'), start = social.start[p];
          return start
            ? <SocialButton key={p} provider={p} title={title} start={start} onCredential={signedIn} onDone={social.refresh}
                onError={(e) => setErr(e instanceof AccountError ? e.message : S.socialFailed)} />
            : <Button key={p} title={title} tone="ghost" disabled onPress={() => {}} accessibilityLabel={`${title}. ${soon}`} />;
        })}
        {err ? <P style={{ textAlign: 'center' }}>{err}</P> : null}
        {providers.some((p) => !social.start[p]) ? <P muted style={{ textAlign: 'center' }}>{soon}</P> : <P muted style={{ fontSize: 13 }}>{S.socialNote}</P>}
      </View>
    </Screen>
  );
}
