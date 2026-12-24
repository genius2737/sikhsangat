// Whether the phone's screen reader is on. A file of its own: the Gurbani reader asks it too, and needs nothing else of Learn.
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';

// On the web the answer is not reliable (it reports true without a screen reader), so it is only asked on phones.
export function useScreenReader() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (Platform.OS === 'web') return;
    let live = true;
    AccessibilityInfo.isScreenReaderEnabled().then((v) => { if (live) setOn(v); }).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('screenReaderChanged', setOn);
    return () => { live = false; sub.remove(); };
  }, []);
  return on;
}
