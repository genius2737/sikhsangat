// "See how the app works": one film of the whole app in three languages. The owner pastes the three links in the dashboard (App
// settings); until all three are there and play in the app's own player, nothing of it shows. No app imports, so Node can test it.
import { embedFor } from '../links/embed.ts';

export type FilmLang = 'en' | 'pa' | 'hi';
export const FILM_LANGS: { id: FilmLang; name: string }[] = [{ id: 'pa', name: 'ਪੰਜਾਬੀ' }, { id: 'hi', name: 'हिन्दी' }, { id: 'en', name: 'English' }];
export const FILM = 'the film'; // its name among the pages this phone has opened (./store.ts)

/** The three links, or null while one is missing or is not a video that plays inside the app. */
export function filmsOf(config: Record<string, unknown>): Record<FilmLang, string> | null {
  const out = {} as Record<FilmLang, string>;
  for (const { id } of FILM_LANGS) {
    const url = String(config[`how_video_${id}`] ?? '').trim(), e = url ? embedFor(url) : null;
    if (!e || e.kind !== 'video') return null;
    out[id] = url;
  }
  return out;
}
