// The language of one page (Kirtan library, SikhNet Play), at the end of it: the app's own language is what it opens in, so
// this is for the few who want this page in another one, and it no longer stands before what they came for.
import React from 'react';
import { Dropdown } from '@/dropdown/Dropdown';
import { chromeText } from '@/words/words';
import { LANGS, type Lang } from '@/kirtanlibrary/logic';

export function PageLanguage({ lang, setLang }: { lang: Lang; setLang: (l: Lang) => void }) {
  const words = chromeText(lang, 'Language of this page');
  return <Dropdown style={{ marginTop: 20 }} label={words} value={lang} choices={LANGS.map((x) => ({ value: x.id, label: x.label }))} onChange={setLang} />;
}
