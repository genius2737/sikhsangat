// Try it: one small question under what a page has just shown, so a learner hears, sees and then does, one letter at a time.
// It is not marked and not saved: a miss gets a kind word, and after the learner's usual number of tries the answer glows.
// The question is made in src/learn/logic.ts (tryQuestion), which never makes one from Gurbani.
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { fonts, GURMUKHI_LINE, MIN_TOUCH, radius, raised, typo } from '@/ui';
import { Icon } from '@/art/Icon';
import { useChrome, useLesson, useSaid } from '@/chrome/useChrome';
import { Bubble, LText, type BubbleState } from './components';
import { useLook } from './hooks';
import { checkPick, feedback, notThisOne, type Experience, type PickQuestion } from './logic';

export function TryIt({ q, x, canHear, onHear }: { q: PickQuestion; x: Experience; canHear: (text: string) => boolean; onHear: (text: string) => void }) {
  const look = useLook(x);
  const { t } = look;
  const ct = useChrome();
  const say = useSaid('learn');
  const lesson = useLesson();
  const [tried, setTried] = useState<string[]>([]);
  const [right, setRight] = useState(false);
  const [note, setNote] = useState('');
  const still = { ...x, motion: false }; // nothing floats beside words that are being read
  const helped = tried.length >= Math.max(1, x.hintAfter);
  const heading = ct('Try it (not marked)'), ask = say(q.prompt.text), hearWord = ct('Hear it');
  const sound = q.prompt.say && canHear(q.prompt.say) ? q.prompt.say : null;
  const s = x.textScale;
  const tap = (id: string) => {
    if (right || tried.includes(id)) return;
    if (checkPick(q, id)) { setRight(true); setNote(feedback(x.age, true, tried.length)); return; }
    setNote(feedback(x.age, false, tried.length));
    setTried([...tried, id]);
  };
  return (
    <View style={[raised(t), { padding: 14, gap: 10, marginTop: 14 }]}>
      <Text accessibilityRole="header" style={[typo('small', heading, 14 * s), { color: look.sub, textAlign: 'center' }]}>{heading}</Text>
      <Text style={[typo('bodyStrong', ask, 18 * s, 26 * s), { color: look.ink, textAlign: 'center' }]}>{ask}</Text>
      {q.prompt.gurmukhi ? <Text style={{ fontFamily: fonts.gurmukhiBold, color: look.ink, fontSize: 40 * s, lineHeight: GURMUKHI_LINE(40 * s), textAlign: 'center' }}>{q.prompt.gurmukhi}</Text> : null}
      {sound ? (
        <Pressable onPress={() => onHear(sound)} accessibilityRole="button" accessibilityLabel={hearWord}
          style={({ pressed }) => ({ alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: MIN_TOUCH, paddingHorizontal: 16, borderRadius: radius.control, borderWidth: look.border, borderColor: look.line, backgroundColor: t.card, opacity: pressed ? 0.85 : 1 })}>
          <Icon name="volume-high" size={20 * s} color={t.ink} />
          <Text style={[typo('bodyStrong', hearWord, 15 * s), { color: t.ink }]}>{hearWord}</Text>
        </Pressable>
      ) : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12 }}>
        {q.options.map((o) => {
          const state: BubbleState = right ? (o.id === q.answer ? 'right' : 'faded') : tried.includes(o.id) ? 'tried' : helped && o.id === q.answer ? 'hint' : 'idle';
          return <Bubble key={o.id} text={o.gurmukhi ? o.text : lesson.answer(o.text)} gurmukhi={o.gurmukhi} x={still} state={state} onPress={() => tap(o.id)} onPressDone={right ? undefined : () => setNote(notThisOne(x.age))} />;
        })}
      </View>
      {note ? (
        <View accessibilityLiveRegion="polite" style={{ gap: 4 }}>
          <LText x={x} bold center>{say(note)}</LText>
          {(right || helped) && q.explain ? <LText x={x} center>{say(q.explain)}</LText> : null}
        </View>
      ) : null}
    </View>
  );
}
