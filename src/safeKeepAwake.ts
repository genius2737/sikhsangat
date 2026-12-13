// Keeps the screen on while a screen is open, without an uncaught error. The browser can refuse a wake lock (the page
// is hidden, or no tap yet) or release it before it has started; that is normal, so it is caught. After a refusal it is
// asked again on the person's next tap, which the browser always allows (A83-018).
import { useEffect } from 'react';
import { Platform } from 'react-native';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';

export function useSafeKeepAwake(tag: string) {
  useEffect(() => {
    let live = true;
    const ask = () => activateKeepAwakeAsync(tag).then(() => { stopRetry(); }, () => {});
    const retry = () => { if (live) ask(); };
    const stopRetry = () => { if (Platform.OS === 'web' && typeof document !== 'undefined') document.removeEventListener('pointerdown', retry); };
    activateKeepAwakeAsync(tag).catch(() => {
      if (live && Platform.OS === 'web' && typeof document !== 'undefined') document.addEventListener('pointerdown', retry);
    });
    return () => { live = false; stopRetry(); deactivateKeepAwake(tag).catch(() => {}); };
  }, [tag]);
}
