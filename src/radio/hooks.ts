// Recently played stations (feat_radio_regions): the last 10 station ids, kept on this device only.
import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { cleanRecent, pushRecent, RECENT_KEY } from './logic';

export function useRecentStations(enabled: boolean) {
  const [ids, setIds] = useState<string[]>([]);
  useEffect(() => {
    if (!enabled) return;
    AsyncStorage.getItem(RECENT_KEY).then((raw) => { if (raw) setIds(cleanRecent(JSON.parse(raw))); }).catch(() => {});
  }, [enabled]);
  const add = useCallback((id: string) => {
    if (!enabled) return;
    setIds((cur) => {
      const next = pushRecent(cur, id);
      AsyncStorage.setItem(RECENT_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, [enabled]);
  return { ids, add };
}