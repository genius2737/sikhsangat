import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, fonts, GText, P, radius, type, useTheme } from '@/ui';
import { Letter } from '@/data/gurmukhi';
import { isCorrect, makeRound, Question, ROUND_LENGTH } from './quiz';

type Props = { best: number; onFinish: (score: number) => void; onExit: () => void };

export function Practice({ best, onFinish, onExit }: Props) {
  const t = useTheme();
  const [round, setRound] = useState<Question[]>(() => makeRound());
  const [pos, setPos] = useState(0);
  const [score, setScore] = useState(0);
  const [choice, setChoice] = useState<Letter | null>(null);
  const [done, setDone] = useState<{ score: number; newBest: boolean } | null>(null);

  const restart = () => {
    setRound(makeRound());
    setPos(0);
    setScore(0);
    setChoice(null);
    setDone(null);
  };

  if (done) {
    const message =
      done.score === ROUND_LENGTH ? 'Every one right. Wonderful!' : done.score >= 7 ? 'Lovely work.' : done.score >= 4 ? 'Good progress. Keep going.' : 'A gentle start. Each round helps.';
    return (
      <Card style={{ alignItems: 'center', paddingVertical: 28 }}>
        <P muted>Round complete</P>
        <Text style={{ color: t.ink, fontFamily: fonts.serifBold, fontSize: 56, lineHeight: 68, marginVertical: 6 }}>
          {done.score} / {ROUND_LENGTH}
        </Text>
        <P style={{ textAlign: 'center' }}>{message}</P>
        <P muted style={{ marginTop: 6 }}>{done.newBest ? 'New best score!' : `Best score: ${Math.max(best, done.score)} / ${ROUND_LENGTH}`}</P>
        <View style={{ alignSelf: 'stretch', gap: 10, marginTop: 20 }}>
          <Button title="Play again" onPress={restart} />
          <Button title="Back to letters" tone="ghost" onPress={onExit} />
        </View>
      </Card>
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
    if (pos + 1 < round.length) {
      setPos(pos + 1);
      setChoice(null);
      return;
    }
    // score already includes this question: it is updated when an option is picked
    setDone({ score, newBest: score > best });
    onFinish(score);
  };

  return (
    <View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
        <P muted>
          Question {pos + 1} of {round.length}
        </P>
        <P muted>Score {score}</P>
      </View>

      <Card style={{ alignItems: 'center', paddingVertical: 20 }}>
        <P muted>{q.kind === 'glyph' ? 'What is this letter called?' : 'Which letter is this?'}</P>
        {q.kind === 'glyph' ? (
          <GText size={96} style={{ lineHeight: 130 }}>{q.answer.glyph}</GText>
        ) : (
          <View style={{ alignItems: 'center', marginVertical: 18 }}>
            <Text style={[type.display, { color: t.ink, fontSize: 32, lineHeight: 40 }]}>{q.answer.name}</Text>
            <P muted>
              {q.answer.roman} · {q.answer.sound}
            </P>
          </View>
        )}
      </Card>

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
              accessibilityLabel={q.kind === 'glyph' ? o.name : `Letter ${o.name}`}
              style={{
                width: '48%',
                minHeight: q.kind === 'glyph' ? 56 : 84,
                borderRadius: radius.chip,
                borderWidth: right || wrong ? 2 : 1,
                // primary and accent are the same marigold in dark mode, so right/wrong also differ by tint and icon
                borderColor: right ? t.primary : wrong ? t.icon : t.line,
                backgroundColor: right ? t.mint : wrong ? t.sand : t.card,
                alignItems: 'center',
                justifyContent: 'center',
                opacity: answered && !right && !wrong ? 0.55 : 1,
              }}
            >
              {right || wrong ? (
                <Ionicons name={right ? 'checkmark-circle' : 'close-circle'} size={18} color={t.ink} style={{ position: 'absolute', top: 6, right: 6 }} />
              ) : null}
              {q.kind === 'glyph' ? (
                <Text style={[type.bodyStrong, { color: t.ink, fontSize: 18 }]}>{o.name}</Text>
              ) : (
                <GText size={44} style={{ lineHeight: 64 }}>{o.glyph}</GText>
              )}
            </Pressable>
          );
        })}
      </View>

      {answered ? (
        <View style={{ marginTop: 14 }}>
          <P style={{ textAlign: 'center', marginBottom: 10 }}>
            {isCorrect(q, choice!) ? 'Correct!' : `Not quite. ${q.answer.glyph} is ${q.answer.name} (${q.answer.roman}).`}
          </P>
          <Button title={pos + 1 < round.length ? 'Next question' : 'See my score'} onPress={next} />
        </View>
      ) : null}

      <View style={{ marginTop: 18 }}>
        <Button title="End practice" tone="ghost" onPress={onExit} />
      </View>
    </View>
  );
}
