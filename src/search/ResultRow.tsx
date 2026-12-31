// One search result: title, Gurmukhi, source and detail, as a button when there is something to open.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Icon } from '@/art/Icon';
import { GText, typo, useTheme } from '@/ui';
import { useLines } from '@/display/lines';
import { joinClosingMarks } from '@/reader/closing';
import { eventTitle, formatDate } from '@/calendar/logic';
import { topicTitle } from '@/vyakhya/titleIn';
import { AidLines } from '@/reading/AidLines';
import { chromeText, saidIn } from '@/words/words';
import { yearsIn } from '@/review/names';
import { S, SOURCE_LABEL, t as tr, titleOf, type Item, type Lang } from './logic';

const OWN_WORDS = new Set<Item['kind']>(['go', 'sakhi', 'guru', 'person', 'radio', 'vyakhya']);

ResultRow.padsItself = true; // its own 16 px, and the gold wash of the first answer runs to the card's edges (src/ui.tsx ListGroup)
export function ResultRow({ it, lang, jump, onOpen }: { it: Item; lang: Lang; jump?: boolean; onOpen: (it: Item) => void }) {
  const th = useTheme();
  const lines = useLines();
  const line = it.kind === 'line' && it.gurmukhi ? it.aids : undefined; // a Gurbani line: the Gurmukhi, then the letters and meanings chosen
  // The names and lines the app itself wrote in English (a Guru, a person, "Plays here") by the word tables; a baby name (its
  // meaning comes with it, detailOwn), a recording and a line of Gurbani stay as they are.
  const words = (s: string) => (lang === 'en' || !OWN_WORDS.has(it.kind) ? s : s.split(' · ').map((x) => { const a = /^Ang (\d+) to (\d+)$/.exec(x); return a ? chromeText(lang, 'Ang {from} to {to}', { from: a[1], to: a[2] }) : yearsIn((en, v) => chromeText(lang, en, v), x); }).join(' · '));
  const lesson = it.id.startsWith('step:'); // a lesson of Learn, named as Learn names it ("Letters, row 3")
  const vyakhya = /^vyakhya:(bani|ang):(\d+)(?:-(\d+))?$/.exec(it.id); // the katha of a bani or a raag goes by its own name (src/vyakhya/titleIn.ts)
  const title = line ? it.gurmukhi! : it.kind === 'event' ? eventTitle({ title: it.title, gurmukhi: it.gurmukhi ?? '' }, lang) // a day as the Calendar names it
    : vyakhya ? topicTitle({ title: it.title, baniId: vyakhya[1] === 'bani' ? +vyakhya[2] : null, from: +vyakhya[2] }, lang, (en) => chromeText(lang, en)) : lesson ? saidIn(lang, titleOf(it, lang), 'learn') : words(titleOf(it, lang));
  const src = it.source ? tr(SOURCE_LABEL[it.source], lang) : '';
  // Gurmukhi under the title, unless the title already is the Gurmukhi.
  const gurmukhi = it.gurmukhi && it.gurmukhi !== title ? it.gurmukhi : '';
  const day = it.kind === 'event' ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(it.detail ?? '') : null; // a calendar day reads as a date
  const detail = it.kind === 'line' && !it.target ? tr(S.noOpen, lang) : line ? ''
    : day ? [formatDate(new Date(+day[1], +day[2] - 1, +day[3]), { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' }, lang), it.unsure ? tr(S.unsure, lang) : ''].filter(Boolean).join(' · ')
      : lesson ? saidIn(lang, it.detail ?? '', 'learn') : (lang !== 'en' && it.detailOwn?.[lang]) || words(it.detail ?? '');
  const spoken = [title, src, detail, jump ? tr(S.jump, lang) : ''].filter(Boolean).join('. ');
  const body = (
    <>
      <View style={{ flex: 1 }}>
        <Text style={[typo('label', title, 16), { color: th.ink }]} numberOfLines={lines(2)}>{joinClosingMarks(title)}</Text>
        {line ? <AidLines line={line} lines={lines(2)} /> : null}
        {gurmukhi ? <GText size={17} muted>{gurmukhi}</GText> : null}
        {src ? <Text style={[typo('small', src), { color: th.icon }]}>{src}</Text> : null}
        {detail ? <Text style={[typo('small', detail), { color: th.sub }]} numberOfLines={lines(2)}>{detail}</Text> : null}
        {jump ? <Text style={[typo('small', tr(S.jump, lang)), { color: th.ink, marginTop: 2 }]}>{tr(S.jump, lang)}</Text> : null}
      </View>
      {it.target ? <Icon name="chevron-forward" size={18} color={th.sub} /> : null}
    </>
  );
  const style = { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 12, minHeight: 56, paddingHorizontal: 16, paddingVertical: 10, backgroundColor: jump ? th.sand : undefined };
  if (!it.target) return <View accessible accessibilityLabel={spoken} style={style}>{body}</View>;
  return (
    <Pressable onPress={() => onOpen(it)} accessibilityRole="button" accessibilityLabel={spoken} style={({ pressed }) => [style, pressed && { opacity: 0.8 }]}>
      {body}
    </Pressable>
  );
}
