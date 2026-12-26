// The name of a vyakhya topic in the app language. A bani and a raag already have their names in the three languages
// (BaniDB's bani names, the Kirtan library's 31 raags), so nothing is written here; the other parts of Guru Granth Sahib and "Ang 5"
// go through the app's word table. English when a name is not known.
import { baniIn } from '@/nitnem/baniIn';
import { RAGAS } from '@/kirtanlibrary/logic';
import type { Topic } from './logic';

const BANI_OF: Record<string, number> = { 'Japji Sahib': 2, Sohila: 23 }; // the two parts that are a whole bani

export function topicTitle(topic: Pick<Topic, 'title' | 'baniId' | 'from'>, lang: 'en' | 'pa' | 'hi', ct: (en: string) => string): string {
  const { title, baniId, from } = topic;
  if (lang === 'en') return title;
  const bani = baniId ?? BANI_OF[title];
  if (bani != null) return baniIn(lang, bani, title);
  const raag = title.startsWith('Raag ') || title.endsWith(' Raag') ? RAGAS.find((r) => r.start === from) : undefined;
  return raag ? raag[lang] : ct(title);
}
