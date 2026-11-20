import { useEffect, useMemo, useState } from 'react';
import { useContent } from '@/content';
import { linkItems, toItems } from './logic';

// Radio and kirtan from the admin's content, cleaned (rows without a valid http(s) URL are skipped).
export function useListenItems() {
  const { content } = useContent();
  const radio = useMemo(() => toItems('radio', content.radio), [content.radio]);
  const kirtan = useMemo(() => toItems('kirtan', content.kirtan), [content.kirtan]);
  // Rows set to open the official page: links, not audio (see linkItems).
  const radioLinks = useMemo(() => linkItems('radio', content.radio), [content.radio]);
  const kirtanLinks = useMemo(() => linkItems('kirtan', content.kirtan), [content.kirtan]);
  return { radio, kirtan, radioLinks, kirtanLinks, all: useMemo(() => [...radio, ...kirtan], [radio, kirtan]) };
}

// Re-renders every second while `active` (sleep timer countdown).
export function useNow(active: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [active]);
  return now;
}
