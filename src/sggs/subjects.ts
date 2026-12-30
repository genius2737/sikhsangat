// Shabads by subject (owner, 29 Dec 2026): a subject opens every line of Guru Granth Sahib that has its Gurmukhi word, from
// BaniDB's own word search. Nobody sorted the shabads by hand, so the page says "lines with the word", nothing more.
// Every word was tried on BaniDB on 29 and 30 Dec 2026: each finds lines.
import type { Lang } from '../onboarding/logic';

export type Subject = { word: string; name: Record<Lang, string> };
const s = (word: string, en: string, pa: string, hi: string): Subject => ({ word, name: { en, pa, hi } });

export const SUBJECTS: readonly Subject[] = [
  s('ਨਾਮੁ', 'Naam', 'ਨਾਮ', 'नाम'),
  s('ਸਿਮਰਿ', 'Simran', 'ਸਿਮਰਨ', 'सिमरन'),
  s('ਸਬਦੁ', 'Shabad', 'ਸ਼ਬਦ', 'शबद'),
  s('ਸਤਿਗੁਰੁ', 'The True Guru', 'ਸਤਿਗੁਰੂ', 'सतगुरु'),
  s('ਹੁਕਮੁ', 'Hukam, His will', 'ਹੁਕਮ', 'हुकम'),
  s('ਅਰਦਾਸਿ', 'Prayer', 'ਅਰਦਾਸ', 'अरदास'),
  s('ਨਦਰਿ', 'Grace', 'ਨਦਰ, ਮਿਹਰ', 'कृपा'),
  s('ਸਰਣਿ', 'Shelter', 'ਸਰਨ', 'शरण'),
  s('ਸਾਧਸੰਗਿ', 'Sangat', 'ਸੰਗਤ', 'संगत'),
  s('ਸੇਵਾ', 'Seva', 'ਸੇਵਾ', 'सेवा'),
  s('ਪ੍ਰੇਮ', 'Love', 'ਪ੍ਰੇਮ', 'प्रेम'),
  s('ਬਿਰਹਾ', 'Longing', 'ਬਿਰਹਾ', 'विरह'),
  s('ਸਚੁ', 'Truth', 'ਸੱਚ', 'सत्य'),
  s('ਸੰਤੋਖੁ', 'Contentment', 'ਸੰਤੋਖ', 'संतोष'),
  s('ਦਇਆ', 'Compassion', 'ਦਇਆ', 'दया'),
  s('ਖਿਮਾ', 'Forgiveness', 'ਖਿਮਾ', 'क्षमा'),
  s('ਗਰੀਬੀ', 'Humility', 'ਨਿਮਰਤਾ', 'विनम्रता'),
  s('ਧੀਰਜੁ', 'Patience', 'ਧੀਰਜ', 'धीरज'),
  s('ਨਿਰਭਉ', 'Without fear', 'ਨਿਰਭਉ', 'निर्भय'),
  s('ਸੁਖੁ', 'Peace', 'ਸੁਖ', 'सुख'),
  s('ਸਹਜਿ', 'Calm balance (sahaj)', 'ਸਹਜ', 'सहज'),
  s('ਅਨਦੁ', 'Joy', 'ਅਨੰਦ', 'आनंद'),
  s('ਮਨੁ', 'The mind', 'ਮਨ', 'मन'),
  s('ਹਉਮੈ', 'Ego', 'ਹਉਮੈ', 'अहंकार'),
  s('ਲੋਭੁ', 'Greed', 'ਲੋਭ', 'लोभ'),
  s('ਮੋਹੁ', 'Attachment', 'ਮੋਹ', 'मोह'),
  s('ਮਾਇਆ', 'Maya', 'ਮਾਇਆ', 'माया'),
  s('ਨਿੰਦਾ', 'Slander', 'ਨਿੰਦਾ', 'निंदा'),
  s('ਦਾਨੁ', 'Giving', 'ਦਾਨ', 'दान'),
  s('ਮਰਣੁ', 'Death', 'ਮੌਤ', 'मृत्यु'),
  s('ਬਸੰਤੁ', 'Spring', 'ਬਸੰਤ', 'बसंत'),
  s('ਧਰਤੀ', 'The earth', 'ਧਰਤੀ', 'धरती'),
];

// BaniDB also finds the word in the middle of another one (ਮਾਇਆ in ਸਮਾਇਆ, ਦਇਆ in ਕੁਦਇਆ, its opposite) and gives some Angs out of
// their order. A subject keeps the lines where a word is it or begins with it (ਦਇਆਲੁ, ਪ੍ਰੇਮੁ), as they stand in the Granth.
type Line = { id: string; gurmukhi: string; ang: number | null };
export const linesOf = <H extends Line>(word: string, hits: readonly H[]): H[] =>
  hits.filter((h) => h.gurmukhi.split(/\s+/).some((w) => w.startsWith(word))).sort((a, b) => (a.ang ?? 0) - (b.ang ?? 0) || Number(a.id) - Number(b.id));
