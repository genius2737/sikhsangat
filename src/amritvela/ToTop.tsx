// Drawn above a video that has just opened: the page goes to its top, so the video is in sight while it starts. Draws nothing.
import { useEffect } from 'react';
import { useScrollTop } from '@/scrollTop';

export function ToTop() {
  const toTop = useScrollTop();
  useEffect(() => { toTop(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
