import React from 'react';
import { Stack } from 'expo-router';
import { Reader } from '@/Reader';
import { getHukamnama } from '@/api/banidb';

export default function Hukamnama() {
  return (<><Stack.Screen options={{ title: 'Hukamnama' }} /><Reader id={'hukamnama:' + new Date().toISOString().slice(0, 10)} load={getHukamnama} /></>);
}
