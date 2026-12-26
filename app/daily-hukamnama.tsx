import React from 'react';
import { Redirect, useLocalSearchParams } from 'expo-router';

// The address Today's Hukamnama had before the two Hukamnama pages became one (app/hukamnama.tsx, 27 Dec 2026). Saved links,
// notifications, the player and Continue listening may still hold it, so it opens that page on the same day.
export default function DailyHukamnama() {
  const { date } = useLocalSearchParams<{ date?: string }>();
  return <Redirect href={{ pathname: '/hukamnama', params: date ? { date } : {} }} />;
}
