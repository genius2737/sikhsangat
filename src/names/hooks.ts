import { useMemo } from 'react';
import { useContent } from '@/content';
import { toNames } from './logic';

// Names from the admin-managed content (or the bundled seed), cleaned and sorted once per content change.
export function useNames() {
  const { content } = useContent();
  return useMemo(() => toNames(content.names), [content.names]);
}
