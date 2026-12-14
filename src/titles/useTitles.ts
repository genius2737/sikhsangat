// `const tt = useTitles()` then `tt('track', id, title)`. The title as it came unless feat_titles_i18n is on and the app
// language is Punjabi or Hindi. The owner's titles are fetched once (GET /api/titles) and kept for the session.
import { useCallback, useEffect, useState } from 'react';
import { API_URL, useContent } from '@/content';
import { useAppLang } from '@/onboarding/store';
import { EMPTY_MAP, cleanMap, titleFor, titleMatches, type TitleKind, type TitleMap } from './logic';

let cached: TitleMap | null = null;
let inflight: Promise<TitleMap> | null = null;

function load(): Promise<TitleMap> {
  if (cached) return Promise.resolve(cached);
  if (!API_URL) return Promise.resolve(EMPTY_MAP);
  inflight = inflight || fetch(`${API_URL}/api/titles`).then((r) => (r.ok ? r.json() : null)).then((j) => { cached = cleanMap(j); return cached; })
    .catch(() => EMPTY_MAP).finally(() => { inflight = null; });
  return inflight;
}

export function useTitles() {
  const { on } = useContent();
  const lang = useAppLang();
  const enabled = on('titles_i18n');
  const [map, setMap] = useState<TitleMap>(cached || EMPTY_MAP);
  useEffect(() => { if (enabled) load().then(setMap); }, [enabled]);
  const tt = useCallback((kind: TitleKind, id: string, english: string) => titleFor(map, kind, id, english, lang, enabled).text, [map, lang, enabled]);
  const match = useCallback((kind: TitleKind, id: string, english: string, query: string) => titleMatches(map, kind, id, english, query, enabled), [map, enabled]);
  return { tt, match, enabled };
}
