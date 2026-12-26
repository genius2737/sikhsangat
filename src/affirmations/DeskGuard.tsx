// Keeps the small affirmations window (deskStore.ts) away from Gurbani, as every other layer of these words is kept (H17):
// while the app is in front on a page that shows Gurbani, or while the app plays anything, the words rest. Draws nothing.
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { usePathname } from 'expo-router';
import { useContent } from '@/content';
import { useListen } from '@/listen/PlayerProvider';
import { pageAllowed } from './pages';
import { restDesk, stopDesk } from './deskStore';

// The player's own page shows affirmations and is safe; pages.ts leaves it out only so that words do not lie over words.
const calm = (path: string) => pageAllowed(path) || path.startsWith('/affirmations');

export default function DeskGuard() {
  const path = usePathname();
  const { on } = useContent();
  const { phase } = useListen();
  const playing = phase === 'playing' || phase === 'loading' || phase === 'buffering';
  const [front, setFront] = useState(true);
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const sync = () => setFront(document.visibilityState === 'visible' && document.hasFocus());
    sync();
    window.addEventListener('focus', sync); window.addEventListener('blur', sync); document.addEventListener('visibilitychange', sync);
    return () => { window.removeEventListener('focus', sync); window.removeEventListener('blur', sync); document.removeEventListener('visibilitychange', sync); };
  }, []);
  const rest = playing || (front && !calm(path));
  useEffect(() => { restDesk(rest); }, [rest]);
  const allowed = on('affirmations') && on('affirm_small_window');
  useEffect(() => { if (!allowed) stopDesk(); }, [allowed]);
  return null;
}
