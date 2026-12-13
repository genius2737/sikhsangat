// A wrong address (job 100): a plain page with a way back, instead of the bare "Unmatched Route" screen.
// "/granths/index" is the file name of "/granths": send those to the parent (A83-015, job 109).
import React from 'react';
import { View } from 'react-native';
import { Redirect, router, Stack, usePathname } from 'expo-router';
import { Button, column, Screen, P } from '@/ui';

export default function NotFound() {
  const path = usePathname();
  if (/^\/.+\/index\/?$/.test(path)) return <Redirect href={path.replace(/\/index\/?$/, '') as never} />;
  return (
    <>
      <Stack.Screen options={{ title: 'Page not found' }} />
      <Screen top>
        <View style={[column, { gap: 16 }]}>
          <P>This page could not be found. It may have moved, or the address may have a typing mistake.</P>
          <Button title="Go to Home" icon="home" onPress={() => router.replace('/')} />
        </View>
      </Screen>
    </>
  );
}
