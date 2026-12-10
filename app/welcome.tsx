// Welcome (feat_onboarding, off by default): three ways in. Guest goes straight to Home and everything works as before.
// Google (and Apple on iPhone) wait for the sign-in module of job 66, so they stay disabled with "Coming soon": no fake login.
import React, { useEffect } from 'react';
import { Platform, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Button, column, Screen, typo, useTheme, P } from '@/ui';
import { OnboardWelcome } from '@/art';
import { useOnboarding } from '@/onboarding/store';
import { showApple } from '@/onboarding/logic';

export default function Welcome() {
  const th = useTheme();
  const { t, flagOn, ready, welcomeDone } = useOnboarding();
  useEffect(() => { if (ready && !flagOn) router.replace('/'); }, [ready, flagOn]);
  if (!flagOn) return null;
  const soon = `${t('welcome_soon')}`;
  const guest = () => { welcomeDone(); router.replace('/'); };
  const username = () => { welcomeDone(); router.replace('/'); router.push('/account'); };
  return (
    <Screen top>
      <View style={[column, { gap: 16 }]}>
        <OnboardWelcome style={{ alignSelf: 'center', maxWidth: 320 }} />
        <Text accessibilityRole="header" style={[typo('display', t('welcome_title')), { color: th.ink }]}>{t('welcome_title')}</Text>
        <P muted>{t('welcome_body')}</P>
        <Button title={t('welcome_guest')} onPress={guest} />
        <Button title={t('welcome_username')} tone="ghost" icon="person" onPress={username} />
        <Button title={t('welcome_google')} tone="ghost" disabled onPress={() => {}} accessibilityLabel={`${t('welcome_google')}. ${soon}`} />
        {showApple(Platform.OS) ? <Button title={t('welcome_apple')} tone="ghost" disabled onPress={() => {}} accessibilityLabel={`${t('welcome_apple')}. ${soon}`} /> : null}
        <P muted style={{ textAlign: 'center' }}>{soon}</P>
      </View>
    </Screen>
  );
}
