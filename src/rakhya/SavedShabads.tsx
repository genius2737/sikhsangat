// The shabads saved in Sankat Mochan Shabad, on the Saved page too. They are kept with their counts (./storage), so taking one off is
// done on its own page. Draws nothing while off or empty.
import React from 'react';
import { ListGroup, SectionTitle } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { useContent } from '@/content';
import type { Entry } from './collection';
import { HOME_TITLE } from './logic';
import { EntryLine } from './Row';
import { C, usePractice } from './storage';

export function useSavedShabads(): Entry[] {
  const { on } = useContent();
  const p = usePractice();
  return on('rakhya') ? p.saved.map((id) => C.byId.get(id)).filter((r): r is Entry => !!r) : [];
}
export function SavedShabads() {
  const ct = useChrome(), list = useSavedShabads();
  if (!list.length) return null;
  return (
    <>
      <SectionTitle title={`${ct(HOME_TITLE)} · ${list.length}`} />
      <ListGroup>{list.map((r) => <EntryLine key={r.id} r={r} from />)}</ListGroup>
    </>
  );
}
