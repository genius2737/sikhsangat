// A wrong address (job 100): a plain page with a way back, instead of the bare "Unmatched Route" screen.
import React from 'react';
import { View } from 'react-native';
import { router, Stack } from 'expo-router';
import { Button, column, Screen, P } from '@/ui';

export default function NotFound() {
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
