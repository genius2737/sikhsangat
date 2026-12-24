// The "Which words" choices (job 117's lists), shared by the two background settings screens.
import { EDIT } from './editText';
import { t3 } from './everywhereText';
import { THEMES } from './logic';
import { THEME_TEXT } from './strings';
import { saidIn } from '@/words/words';
import type { Lang } from '@/onboarding/logic';

export const listChoices = (lists: { id: string; name: string; base?: unknown }[], lang: Parameters<typeof t3>[1]): [string, string][] => [
  ['', t3(EDIT.ownerList, lang)],
  ...THEMES.map((th) => [`theme:${th}`, `${t3(EDIT.readyPrefix, lang)}: ${saidIn(lang as Lang, THEME_TEXT[th].label)}`] as [string, string]),
  ...lists.filter((l) => !l.base).map((l) => [`list:${l.id}`, l.name] as [string, string]),
];
