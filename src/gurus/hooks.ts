import { useMemo } from 'react';
import { useContent } from '@/content';
import { toGurus } from './logic';

// Gurus from the admin-managed content (or the bundled seed), in stored order.
export function useGurus() {
  const { content } = useContent();
  return useMemo(() => toGurus(content.gurus), [content.gurus]);
}
