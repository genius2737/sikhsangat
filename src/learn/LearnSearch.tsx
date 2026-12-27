// Learn's own search (feat_search_scopes): the lessons of the step-by-step course and the word list, in one box.
import React from 'react';
import { router } from 'expo-router';
import { ListGroup, ListItem, SectionTitle } from '@/ui';
import { useAppLang } from '@/onboarding/store';
import { useLesson, useSaid } from '@/chrome/useChrome';
import { useCourseData } from '@/learn/hooks';
import { ScopedBox, useScoped } from '@/search/Scoped';
import { SS, TEXT_OF } from '@/search/scopes';

const SHOWN = 50; // words on screen at once; typing more narrows them

type Row = { id: string; text: string; step: number; label: string; detail: string };
const textOf = (r: Row) => r.text;

export function LearnSearch() {
  const lang = useAppLang();
  const { steps, words } = useCourseData();
  const say = useSaid('learn');
  const { meaning } = useLesson();
  const rows: Row[] = React.useMemo(() => [
    ...steps.map((s, i) => ({ id: 'step:' + s.id, step: i, text: `${TEXT_OF.step(s)} ${say(s.title)}`, label: `${i + 1}. ${say(s.title)}`, detail: say(s.summary) })),
    ...words.map((w) => ({ id: 'word:' + w.id, step: -1, text: `${TEXT_OF.word(w)} ${meaning(w.english)}`, label: w.gurmukhi, detail: [w.roman, meaning(w.english)].filter(Boolean).join(' · ') })),
  ], [steps, words, say, meaning]);
  const find = useScoped('learn', rows, textOf);
  if (!find.on) return null;
  const found = find.active ? find.shown : [];
  const lessons = found.filter((r) => r.step >= 0), list = found.filter((r) => r.step < 0);
  return (
    <>
      <ScopedBox scope="learn" query={find.query} setQuery={find.setQuery} count={find.active ? found.length : null} />
      {lessons.length ? (
        <>
          <SectionTitle title={SS.lessons[lang]} />
          <ListGroup>{lessons.map((r) => <ListItem key={r.id} label={r.label} detail={r.detail} onPress={() => router.push(`/learn/step?n=${r.step}`)} />)}</ListGroup>
        </>
      ) : null}
      {list.length ? (
        <>
          <SectionTitle title={`${SS.words[lang]} (${list.length})`} />
          <ListGroup>{list.slice(0, SHOWN).map((r) => <ListItem key={r.id} label={r.label} detail={r.detail} />)}</ListGroup>
        </>
      ) : null}
    </>
  );
}
