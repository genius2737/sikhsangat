import { useMemo } from 'react';
import { useContent } from '@/content';
import { useAppLang } from '@/onboarding/store';
import { toGurus } from './logic';

// Gurus from the admin-managed content (or the bundled seed), in stored order.
export function useGurus() {
  const { content } = useContent();
  const lang = useAppLang();
  return useMemo(() => toGurus(content.gurus, lang), [content.gurus, lang]);
}
