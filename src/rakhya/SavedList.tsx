// The rows of the shabads saved in Sankat Mochan Shabad, for the Saved page (./SavedShabads draws them). With the list of all the
// shabads (./storage), so it loads with the pages of Sankat Mochan Shabad (src/page/areas/pothi.ts), only when one is saved.
import React from 'react';
import { ListGroup, SectionTitle } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import type { Entry } from './collection';
import { HOME_TITLE } from './logic';
import { EntryLine } from './Row';
import { C } from './storage';

export default function SavedList({ ids }: { ids: string[] }) {
  const ct = useChrome(), list = ids.map((id) => C.byId.get(id)).filter((r): r is Entry => !!r);
  if (!list.length) return null;
  return (
    <>
      <SectionTitle title={`${ct(HOME_TITLE)} · ${list.length}`} />
      <ListGroup>{list.map((r) => <EntryLine key={r.id} r={r} from />)}</ListGroup>
    </>
  );
}
