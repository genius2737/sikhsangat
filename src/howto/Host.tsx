// The slides over any page: one for the whole app (app/_layout.tsx). Nothing of them is read in until they are opened, and then
// only the slides of that part of the app.
import React from 'react';
import { howto } from '@/page/areas';
import { lazyPiece } from '@/page/LazyPage';
import type { Guide } from './make';
import { PARTS } from './pages/load';
import { HOWTO_PARTS, type HowtoPart } from './routes';
import { closeHow, useHowto } from './store';
import { FILM } from './video';

type Props = { page: string; onClose: () => void };
type Player = React.ComponentType<Props & { guides: Guide[] }>;
const withSlides = (Show: Player, guides: Guide[]): React.ComponentType<Props> => function PartShow(p: Props) { return <Show {...p} guides={guides} />; };
const shows = {} as Record<HowtoPart, React.ComponentType<Props>>;
for (const part of Object.keys(HOWTO_PARTS) as HowtoPart[]) {
  shows[part] = lazyPiece<Props>(() => {
    const Show = howto((m) => m.Show as Player), guides = PARTS[part]();
    return 'then' in Show || !Array.isArray(guides) ? Promise.all([Show, guides]).then(([S, g]) => withSlides(S as Player, g)) : withSlides(Show, guides); // the phone apps have both at once
  }, true);
}
const Film = lazyPiece<{ onClose: () => void }>(() => howto((m) => m.Film), true);
const partOf = (page: string) => (Object.keys(HOWTO_PARTS) as HowtoPart[]).find((x) => (HOWTO_PARTS[x] as readonly string[]).includes(page));

export function HowHost() {
  const { open } = useHowto();
  if (open === FILM) return <Film onClose={closeHow} />;
  const part = open ? partOf(open) : undefined;
  if (!open || !part) return null;
  const Show = shows[part];
  return <Show key={open} page={open} onClose={closeHow} />;
}
