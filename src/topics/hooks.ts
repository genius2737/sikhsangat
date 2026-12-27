import { useMemo } from 'react';
import { useContent } from '@/content';
import { useGurus } from '@/gurus/hooks';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { toPictures } from '@/discover/logic';
import { glossary, toTopics, type Entry } from './logic';

export const useTopics = () => { const { content } = useContent(); return useMemo(() => toTopics(content.topics), [content.topics]); };
const NONE: Entry[] = [];
// The names that open something, only while Know Sikhi is on (feat_topics), and of each list only while that list is on. A Guru and a Gurdwara have
// their Punjabi or Hindi name from the app's own tables, which hold the language the app is in.
export function useGlossary(): Entry[] {
  const { content, on } = useContent();
  const gurus = useGurus(), ct = useChrome(), lang = useChromeLang();
  const flags = ['topics', 'gurus', 'historic_gurdwaras', 'personalities', 'sikh_terms', 'pictures'].map((f) => on(f)).join();
  return useMemo(() => {
    const [topics, guru, places, people, terms, pics] = flags.split(',').map((f) => f === 'true');
    if (!topics) return NONE;
    return glossary({
      topics: content.topics, gurus: guru ? gurus : [], historic_gurdwaras: places ? content.historic_gurdwaras : [], personalities: people ? content.personalities : [],
      sikh_terms: terms ? content.sikh_terms : [], pictures: pics ? toPictures(content.pictures) : [],
    }, (l, en) => (l === lang ? ct(en) : en));
  }, [flags, gurus, ct, lang, content.topics, content.historic_gurdwaras, content.personalities, content.sikh_terms, content.pictures]);
}
