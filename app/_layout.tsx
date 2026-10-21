import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AppProvider, useApp } from '@/store';
import { ContentProvider } from '@/content';

function Shell() {
  const { state } = useApp();
  return (
    <>
      <StatusBar style={state.settings.dark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerTintColor: state.settings.dark ? '#F2EBDD' : '#0F3D3E', headerStyle: { backgroundColor: state.settings.dark ? '#0C1718' : '#F7F1E5' } }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
    </>
  );
}
export default function Root() {
  return (
    <AppProvider>
      <ContentProvider>
        <Shell />
      </ContentProvider>
    </AppProvider>
  );
}
