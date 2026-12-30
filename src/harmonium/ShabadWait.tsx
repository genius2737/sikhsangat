// A page about one shabad while its notes are not here: still being fetched, or the internet is off. Never "not available":
// the shabad may well be there once the server can be asked again.
import React from 'react';
import { LearnPhatti } from '@/art';
import { useChrome } from '@/chrome/useChrome';
import { HarmoniumButton } from '@/learn/wayOn';
import { StateNote } from '@/page/parts';
import type { useShabads } from './useShabads';

export function ShabadWait({ shabads }: { shabads: ReturnType<typeof useShabads> }) {
  const ct = useChrome();
  if (shabads.state !== 'offline') return <StateNote kind="loading" body={ct('Opening the shabad')} />;
  return (
    <StateNote art={LearnPhatti} kind="offline" body={ct('The shabads cannot be reached right now. Connect to the internet, then tap Try again.')}
      action={ct('Try again')} onAction={shabads.retry}><HarmoniumButton /></StateNote>
  );
}
