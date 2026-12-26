// A link to a text that is not there (Granths, its folders, Rehat Maryada): the sentence, and the list to pick one from.
import React from 'react';
import { router, Stack } from 'expo-router';
import { StateNote } from '@/page/parts';
import { EmptySaved } from '@/art';
import { useChrome } from '@/chrome/useChrome';
import { useStrings } from './components';

export function BadLink() {
  const { L } = useStrings();
  const ct = useChrome();
  return (
    <>
      <Stack.Screen options={{ title: L.title }} />
      <StateNote art={EmptySaved} body={L.badLink} action={ct('Open the list')} onAction={() => router.replace('/granths')} />
    </>
  );
}
