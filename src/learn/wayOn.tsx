// The way on from a Learn Gurmukhi or Learn Harmonium page that has nothing more to press (AUDIT-REPORT L5): a page read
// to its end, a page that is not there, or one that is not open yet, ends in a button, never only in a sentence.
import React from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { Button } from '@/ui';
import { useChrome } from '@/chrome/useChrome';

// Back one page; when this page was opened on its own (a link, a reminder) there is none, so open `to` instead.
export const backOr = (to: '/learn' | '/learn/course' | '/learn/speak' | '/harmonium' | '/harmonium/shabads') =>
  (router.canGoBack() ? router.back() : router.replace(to as never));

export function LearnButton() {
  const ct = useChrome();
  return <View style={{ marginTop: 20 }}><Button title={ct('Learn Gurmukhi / Punjabi')} icon="arrow-forward" tone="ghost" onPress={() => router.dismissTo('/learn')} /></View>;
}

export function HarmoniumButton() {
  const ct = useChrome();
  return <View style={{ marginTop: 20 }}><Button title={ct('Learn Harmonium')} icon="arrow-forward" tone="ghost" onPress={() => router.dismissTo('/harmonium')} /></View>;
}
