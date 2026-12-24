// `const { tt } = useTitles()` then `tt('track', id, title)`. The title as it came unless feat_titles_i18n is on and the app
// language is Punjabi or Hindi. The owner's titles are fetched once (GET /api/titles) and kept for the session.
// A machine suggestion is shown only on the preview build (the server's answer says `machine: true`); the public app shows
// the owner's title or the title as it came. `flag(kind, id, title)` is the short note to show beside a title that is only
// a machine suggestion (never read by a native speaker), or '' when the title is the owner's own or as it came.
import { useCallback, useEffect, useState } from 'react';
import { API_URL, useContent } from '@/content';
import { useAppLang } from '@/onboarding/store';
import { EMPTY_MAP, MACHINE_LINE, cleanMap, flagged, shownTitle, showsMachine, titleMatches, type TitleKind, type TitleMap } from './logic';
import { chromeText } from '@/chrome/strings';

type Loaded = TitleMap & { machine?: boolean };
let cached: Loaded | null = null;
let inflight: Promise<Loaded> | null = null;

// Only a good answer is kept for the session. A server error, an old server with no /api/titles or a lost connection
// shows the titles as they came now and asks again the next time a screen needs them.
function load(): Promise<Loaded> {
  if (cached) return Promise.resolve(cached);
  if (!API_URL) return Promise.resolve(EMPTY_MAP);
  inflight = inflight || fetch(`${API_URL}/api/titles`).then((r) => (r.ok ? r.json() : null)).then((j) => { if (!j) return EMPTY_MAP; cached = { ...cleanMap(j), machine: showsMachine(j) }; return cached; })
    .catch(() => EMPTY_MAP).finally(() => { inflight = null; });
  return inflight;
}

export function useTitles() {
  const { on } = useContent();
  const lang = useAppLang();
  const enabled = on('titles_i18n');
  const [map, setMap] = useState<Loaded>(cached || EMPTY_MAP);
  useEffect(() => { if (enabled) load().then(setMap); }, [enabled]);
  const machineOk = !!map.machine;
  const tt = useCallback((kind: TitleKind, id: string, english: string) => shownTitle(map, kind, id, english, lang, enabled, machineOk).text, [map, lang, enabled, machineOk]);
  const flag = useCallback((kind: TitleKind, id: string, english: string) => flagged(shownTitle(map, kind, id, english, lang, enabled, machineOk)).note ? chromeText(lang, MACHINE_LINE) : '', [map, lang, enabled, machineOk]);
  const match = useCallback((kind: TitleKind, id: string, english: string, query: string) => titleMatches(map, kind, id, english, query, enabled), [map, enabled]);
  return { tt, flag, match, enabled };
}
