import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { AppProvider, useApp } from '@/store';
import { ContentProvider } from '@/content';
import { appFonts, fonts, useTheme } from '@/ui';
import { removeOldCache } from '@/api/banidb';
import { ListenProvider } from '@/listen/PlayerProvider';
import MiniPlayer from '@/listen/MiniPlayer';

SplashScreen.preventAutoHideAsync().catch(() => {});

function Shell() {
  const { state } = useApp();
  const t = useTheme();
  return (
    <>
      <StatusBar style={state.settings.dark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerTintColor: t.ink,
          headerStyle: { backgroundColor: t.bg },
          headerShadowVisible: false,
          headerTitleStyle: { fontFamily: fonts.serif, fontSize: 18 },
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: t.bg },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="settings" options={{ title: 'Settings' }} />
        <Stack.Screen name="favorites" options={{ title: 'Saved' }} />
        <Stack.Screen name="calendar" options={{ title: 'Calendar' }} />
        <Stack.Screen name="gurus" options={{ title: 'The Gurus' }} />
        <Stack.Screen name="names" options={{ title: 'Baby names' }} />
        <Stack.Screen name="gurdwaras" options={{ title: 'Gurdwaras' }} />
        <Stack.Screen name="gurmukhi" options={{ title: 'Learn Gurmukhi' }} />
      </Stack>
      <MiniPlayer />
    </>
  );
}
export default function Root() {
  const [loaded, error] = useFonts(appFonts);
  useEffect(() => { removeOldCache(); }, []);
  useEffect(() => {
    if (loaded || error) SplashScreen.hideAsync().catch(() => {});
  }, [loaded, error]);
  // Keep the splash up until fonts are ready (if they fail, system fonts are used).
  if (!loaded && !error) return null;
  return (
    <AppProvider>
      <ContentProvider>
        <ListenProvider>
          <Shell />
        </ListenProvider>
      </ContentProvider>
    </AppProvider>
  );
}
