import React from 'react';
import { Stack, useLocalSearchParams } from 'expo-router';
import { Reader } from '@/Reader';
import { getBani } from '@/api/banidb';

export default function BaniScreen() {
  const { id, title } = useLocalSearchParams<{ id: string; title?: string }>();
  return (<><Stack.Screen options={{ title: title || 'Bani' }} /><Reader id={'bani:' + id} load={() => getBani(Number(id))} baniId={Number(id) || undefined} /></>);
}
