// A wrong address (job 100): a plain page with a way back, instead of the bare "Unmatched Route" screen.
// "/granths/index" is the file name of "/granths": send those to the parent (A83-015, job 109).
import React from 'react';
import { View } from 'react-native';
import { Redirect, router, Stack, usePathname } from 'expo-router';
import { Button, column, Screen, P } from '@/ui';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { wayText } from '@/page/wayOnText';

export default function NotFound() {
  const path = usePathname();
  const ct = useChrome();
  const lang = useChromeLang();
  if (/^\/.+\/index\/?$/.test(path)) return <Redirect href={path.replace(/\/index\/?$/, '') as never} />;
  return (
    <>
      <Stack.Screen options={{ title: ct('Page not found') }} />
      <Screen top>
        <View style={[column, { gap: 16 }]}>
          <P>{ct('This page could not be found. It may have moved, or the address may have a typing mistake.')}</P>
          <Button title={wayText('home', lang)} icon="home" onPress={() => router.replace('/')} />
        </View>
      </Screen>
    </>
  );
}
