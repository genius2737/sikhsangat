// A katha topic's name in the app language, from names the app already has: a bani by BaniDB's own names (src/nitnem/baniIn.ts),
// a raag by the Pothi's and the Kirtan library's lists, the three other parts by the word tables (src/chrome/ownPageNames.ts).
import { baniIn } from '@/nitnem/baniIn';
import { RAAGS } from '@/pothi/logic';
import { RAGAS } from '@/kirtanlibrary/logic'; // not raagIn() of the Pothi: its whole table of words would be read in at the start
import type { Topic } from './logic';

type Tr = (en: string) => string;
const SECTION_BANI: Record<string, number> = { 'Japji Sahib': 2, Sohila: 23 };

export function topicName(lang: string, topic: Pick<Topic, 'title' | 'baniId' | 'from' | 'to'>, ct: Tr): string {
  if (lang === 'en') return topic.title;
  const bani = topic.baniId ?? SECTION_BANI[topic.title];
  if (bani) return baniIn(lang, bani, topic.title);
  const raag = /^(Raag |Sri Raag$)/.test(topic.title) ? RAAGS.find((r) => r.from === topic.from) : undefined;
  return (raag && (lang === 'pa' ? raag.gurmukhi : RAGAS.find((x) => x.start === raag.from)?.hi)) || ct(topic.title);
}
