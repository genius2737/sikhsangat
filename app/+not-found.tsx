// An address with no screen. "/granths/index" is the file name of "/granths": send those to the parent (A83-015).
// Anything else says plainly that the page is not here and offers Home.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Redirect, router, Stack, usePathname } from 'expo-router';
import { H, MIN_TOUCH, P, radius, type, useTheme } from '@/ui';

export default function NotFound() {
  const t = useTheme();
  const path = usePathname();
  if (/^\/.+\/index\/?$/.test(path)) return <Redirect href={path.replace(/\/index\/?$/, '') as never} />;
  return (
    <View style={{ flex: 1, backgroundColor: t.bg, padding: 20, gap: 12 }}>
      <Stack.Screen options={{ title: 'Not found' }} />
      <H>This page is not here</H>
      <P muted>The address may be old or mistyped.</P>
      <Pressable accessibilityRole="button" accessibilityLabel="Go to Home" onPress={() => router.replace('/')}
        style={{ minHeight: MIN_TOUCH, alignSelf: 'flex-start', justifyContent: 'center', paddingHorizontal: 20, borderRadius: radius.control, backgroundColor: t.ink }}>
        <Text style={[type.body, { color: t.bg }]}>Home</Text>
      </Pressable>
    </View>
  );
}
