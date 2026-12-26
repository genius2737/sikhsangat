// The name of a vyakhya topic in the app language. A bani and a raag already have their names in the three languages
// (BaniDB's bani names, the Pothi's raags), so nothing is written here; the other parts of Guru Granth Sahib and "Ang 5"
// go through the app's word table. English when a name is not known.
import { baniIn } from '@/nitnem/baniIn';
import { RAAGS } from '@/pothi/logic';
import { raagIn } from '@/pothi/translations';
import type { Topic } from './logic';

const BANI_OF: Record<string, number> = { 'Japji Sahib': 2, Sohila: 23 }; // the two parts that are a whole bani

export function topicTitle(topic: Topic, lang: 'en' | 'pa' | 'hi', ct: (en: string) => string): string {
  const { title, baniId, from, to } = topic;
  if (lang === 'en') return title;
  const bani = baniId ?? BANI_OF[title];
  if (bani != null) return baniIn(lang, bani, title);
  const raag = title.startsWith('Raag ') || title.endsWith(' Raag') ? RAAGS.find((r) => r.from === from && to != null && r.to >= to) : undefined;
  return raag ? raagIn(lang, raag) : ct(title);
}
