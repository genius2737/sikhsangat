// Welcome (feat_onboarding, off by default): three ways in. Guest goes straight to Home and everything works as before.
// Google (and Apple on iPhone) show only when they work: feat_social_login on and the keys on the server
// (docs/LOGIN-SETUP.md). A way in that is not set up is not shown at all, never as a disabled button: no fake login.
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
import { goHome } from '@/page/WayOn';
import { AccountError, errorText, socialSignIn } from '@/accounts/sync';
import { accountWords } from '@/accounts/useAccountWords';

export default function Welcome() {
  const th = useTheme();
  const { t, flagOn, ready, welcomeDone, saved } = useOnboarding();
  const S = accountWords(saved.lang); // the note about Google and Apple in the language chosen in the tour
  const { on } = useContent();
  const social = useSocial(flagOn && on('social_login'));
  const [err, setErr] = useState('');
  useEffect(() => { if (ready && !flagOn) router.replace('/'); }, [ready, flagOn]);
  if (!flagOn) return null;
  // The full greeting, in two lines: the dashboard keeps it as one line with a comma between the halves.
  const greeting = t('welcome_title').replace(/[,،]\s*/, ',\n');
  // goHome closes what is under this page (Settings, when the tour was asked for again), so Back never opens it again.
  const guest = () => { welcomeDone(); goHome(); };
  const username = () => { welcomeDone(); goHome(); router.push('/account'); };
  // The account screen then shows who is signed in, and offers to add progress already on this phone.
  const signedIn = async (c: SocialCredential) => { await socialSignIn(c); username(); };
  // Only the ways in that the server has set up (social.start holds one only when it can really sign in).
  const providers = (showApple(Platform.OS) ? ['google', 'apple'] as Provider[] : ['google'] as Provider[]).filter((p) => social.start[p]);
  return (
    <Screen top>
      <View style={[column, { gap: 16 }]}>
        <OnboardWelcome style={{ alignSelf: 'center', maxWidth: 320 }} />
        <Text accessibilityRole="header" style={[typo('title', greeting), { color: th.ink, textAlign: 'center' }]}>{greeting}</Text>
        <P muted style={{ textAlign: 'center' }}>{t('welcome_body')}</P>
        <Button title={t('welcome_guest')} onPress={guest} />
        <Button title={t('welcome_username')} tone="ghost" icon="person" onPress={username} />
        {providers.map((p) => (
          <SocialButton key={p} provider={p} title={t(p === 'google' ? 'welcome_google' : 'welcome_apple')} start={social.start[p]!} onCredential={signedIn} onDone={social.refresh}
            onError={(e) => setErr(e instanceof AccountError ? errorText(S, e) : S.socialFailed)} />
        ))}
        {err ? <P style={{ textAlign: 'center' }}>{err}</P> : null}
        {providers.length ? <P muted style={{ fontSize: 13 }}>{S.socialNote}</P> : null}
      </View>
    </Screen>
  );
}
