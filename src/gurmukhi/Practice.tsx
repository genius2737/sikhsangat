import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Button, fonts, GText, P, radius, typo, useTheme } from '@/ui';
import { Icon } from '@/art/Icon';
import { Letter, LETTERS } from '@/data/gurmukhi';
import { isCorrect, makeRound, Question, ROUND_LENGTH } from './quiz';
import { SpeakRow, S } from './SoundParts';
import { useScrollTop } from '@/scrollTop';
import { useChrome, useLesson, useSaid } from '@/chrome/useChrome';
import type { Sound } from './useSound';

// sound: with it, every question is played aloud and the answer is picked from the letters (the sound quiz, feat_gurmukhi_sound).
// The letters that can be played, so a sound question never has nothing to hear. Under four, the quiz is not offered.
export const soundPool = (sound: Sound): Letter[] => LETTERS.filter((l) => sound.source(l.glyph).kind !== 'none');

// best: the best letter practice so far, for the round's end; the sound quiz has none and says nothing of one.
type Props = { best?: number; onFinish: (score: number) => void; onExit: () => void; sound?: Sound; beginner?: boolean };

export function Practice({ best, onFinish, onExit, sound, beginner }: Props) {
  const toTop = useScrollTop();
  const bySound = !!sound;
  const pool = sound ? soundPool(sound) : undefined;
  const t = useTheme();
  const ct = useChrome();
  const say = useSaid('learn');
  const { answer: nameAsked } = useLesson(); // a letter's name as a question or an answer
  const [round, setRound] = useState<Question[]>(() => makeRound(Math.random, pool, bySound, beginner));
  const [pos, setPos] = useState(0);
  const [score, setScore] = useState(0);
  const [choice, setChoice] = useState<Letter | null>(null);
  const [done, setDone] = useState<{ score: number; newBest: boolean } | null>(null);

  const restart = () => {
    setRound(makeRound(Math.random, pool, bySound));
    setPos(0);
    setScore(0);
    setChoice(null);
    setDone(null);
  };

  if (done) {
    const message =
      ct(done.score === ROUND_LENGTH ? 'Every one right. Wonderful!' : done.score >= 7 ? 'Lovely work.' : done.score >= 4 ? 'Good progress. Keep going.' : 'A gentle start. Each round helps.');
    return (
      <View style={{ alignItems: 'center', paddingVertical: 28 }}>
        <P muted>{ct('Round complete')}</P>
        <Text style={{ color: t.ink, fontFamily: fonts.serifBold, fontSize: 56, lineHeight: 68, marginVertical: 6 }}>
          {done.score} / {ROUND_LENGTH}
        </Text>
        <P style={{ textAlign: 'center' }}>{message}</P>
        {best === undefined ? null : <P muted style={{ marginTop: 6 }}>{done.newBest ? ct('New best score!') : ct('Best score: {best} / {total}', { best: Math.max(best, done.score), total: ROUND_LENGTH })}</P>}
        <View style={{ alignSelf: 'stretch', gap: 10, marginTop: 20 }}>
          <Button title={ct('Play again')} onPress={restart} />
          <Button title={ct('Back to letters')} tone="ghost" onPress={onExit} />
        </View>
      </View>
    );
  }

  const q = round[pos];
  const answered = choice !== null;

  const pick = (l: Letter) => {
    if (answered) return;
    setChoice(l);
    if (isCorrect(q, l)) setScore((s) => s + 1);
  };

  const next = () => {
    toTop();
    if (pos + 1 < round.length) {
      setPos(pos + 1);
      setChoice(null);
      return;
    }
    // score already includes this question: it is updated when an option is picked
    setDone({ score, newBest: best !== undefined && score > best });
    onFinish(score);
  };

  return (
    <View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
        <P muted>{ct('Question {n} of {total}', { n: pos + 1, total: round.length })}</P>
        <P muted>{ct('Score {n}', { n: score })}</P>
      </View>

      <View style={{ alignItems: 'center', paddingVertical: 12 }}>
        <P muted>{ct(q.kind === 'sound' ? S.quizHear : q.kind === 'glyph' ? 'What is this letter called?' : 'Which letter is this?')}</P>
        {q.kind === 'sound' && sound ? (
          <View style={{ marginVertical: 14 }}><SpeakRow sound={sound} text={q.answer.glyph} name={ct('this letter')} center /></View>
        ) : q.kind === 'glyph' ? (
          <GText size={96}>{q.answer.glyph}</GText>
        ) : (
          <View style={{ alignItems: 'center', marginVertical: 18 }}>
            <Text style={[typo('display', nameAsked(q.answer.name), 32, 40), { color: t.ink }]}>{nameAsked(q.answer.name)}</Text>
            {/* A sound told in Punjabi names the letter itself, and that is the answer here. */}
            <P muted>{say(q.answer.sound).includes(q.answer.glyph) ? q.answer.roman : `${q.answer.roman} · ${say(q.answer.sound)}`}</P>
          </View>
        )}
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {q.options.map((o) => {
          const right = answered && o.glyph === q.answer.glyph;
          const wrong = answered && o.glyph === choice!.glyph && !right;
          return (
            <Pressable
              key={o.glyph}
              onPress={() => pick(o)}
              disabled={answered}
              accessibilityRole="button"
              accessibilityLabel={q.kind === 'glyph' ? nameAsked(o.name) : ct('Letter {name}', { name: nameAsked(o.name) })}
              style={{
                width: '48%',
                minHeight: q.kind === 'glyph' ? 56 : 84,
                borderRadius: radius.chip,
                borderWidth: right || wrong ? 2 : 1,
                // right and wrong differ by tint and icon too, not by the border colour alone
                borderColor: right ? t.primary : wrong ? t.icon : t.line,
                backgroundColor: right ? t.mint : wrong ? t.sand : t.card,
                alignItems: 'center',
                justifyContent: 'center',
                opacity: answered && !right && !wrong ? 0.55 : 1,
              }}
            >
              {right || wrong ? (
                <Icon name={right ? 'checkmark-circle' : 'close-circle'} size={18} color={t.ink} style={{ position: 'absolute', top: 6, right: 6 }} />
              ) : null}
              {q.kind === 'glyph' ? (
                <Text style={[typo('bodyStrong', nameAsked(o.name), 18), { color: t.ink }]}>{nameAsked(o.name)}</Text>
              ) : (
                <GText size={40}>{o.glyph}</GText>
              )}
            </Pressable>
          );
        })}
      </View>

      {answered ? (
        <View style={{ marginTop: 14 }}>
          <P style={{ textAlign: 'center', marginBottom: 10 }}>
            {isCorrect(q, choice!) ? ct('Correct!') : ct('Not quite. {glyph} is {name} ({roman}).', { glyph: q.answer.glyph, name: say(q.answer.name), roman: q.answer.roman })}
          </P>
          <Button title={pos + 1 < round.length ? ct('Next question') : ct('See my score')} onPress={next} />
        </View>
      ) : null}

      <View style={{ marginTop: 18 }}>
        <Button title={ct('End practice')} tone="ghost" onPress={onExit} />
      </View>
    </View>
  );
}
