import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Modal } from '@/page/Modal';
import { Button, GText, P, typo, useTheme, column, type } from '@/ui';
import { Icon } from '@/art/Icon';
import { ArchCrown } from '@/art';
import { LETTERS } from '@/data/gurmukhi';
import { SpeakRow, Tutor } from './SoundParts';
import { Fold } from '@/learn/home';
import { useExperience } from '@/learn/hooks';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useChrome, useLesson, useSaid } from '@/chrome/useChrome';
import type { Sound } from './useSound';

type Props = {
  index: number | null;
  learned: string[];
  onToggleLearned: (glyph: string) => void;
  onChange: (index: number) => void;
  onClose: () => void;
  sound?: Sound; // Gurmukhi sound (feat_gurmukhi_sound); left out while the switch is off
};

export function LetterDetail({ index, learned, onToggleLearned, onChange, onClose, sound }: Props) {
  const t = useTheme();
  const ct = useChrome();
  const say = useSaid('learn');
  const { meaning } = useLesson();
  const letter = index === null ? null : LETTERS[index];
  const known = letter ? learned.includes(letter.glyph) : false;
  const x = useExperience();
  const insets = useSafeAreaInsets();
  const [deeper, setDeeper] = useState(false); // the pronunciation tutor, closed until asked for
  useEffect(() => { if (index === null) setDeeper(false); }, [index]);
  const tutorWord = ct('Pronunciation tutor');
  const step = (d: number) => index !== null && onChange((index + d + LETTERS.length) % LETTERS.length);

  return (
    <Modal visible={letter !== null} animationType="slide" onRequestClose={onClose} presentationStyle="pageSheet">
      {letter ? (
        <View style={{ flex: 1, backgroundColor: t.bg }}>
        <ScrollView key={letter.glyph} style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={[column, { padding: 16, paddingBottom: 28 }]}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <P muted>{ct('Letter {n} of {total}', { n: index! + 1, total: LETTERS.length })}</P>
            <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel={ct('Close')} hitSlop={8} style={{ minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="close" size={26} color={t.ink} />
            </Pressable>
          </View>

          <View style={{ alignItems: 'center', marginVertical: 12 }}>
            <ArchCrown style={{ maxWidth: 220 }} />
            <GText size={130}>{letter.glyph}</GText>
            <Text style={[typo('display', say(letter.name)), { color: t.ink }]}>{say(letter.name)}</Text>
            <P muted>{letter.roman}</P>
            <P style={{ marginTop: 8, textAlign: 'center' }}>{ct('Sound: {sound}', { sound: say(letter.sound) })}</P>
            {letter.note ? <P muted style={{ marginTop: 4, textAlign: 'center' }}>{say(letter.note)}</P> : null}
            {sound?.enabled ? <View style={{ marginTop: 10 }}><SpeakRow sound={sound} text={letter.glyph} name={say(letter.name)} center /></View> : null}
          </View>
          <Button title={known ? ct('Learned (tap to undo)') : ct('Mark as learned')} icon={known ? 'checkmark-circle' : undefined} tone="ghost" onPress={() => onToggleLearned(letter.glyph)} style={{ marginBottom: 14 }} />

          {letter.examples.length ? (
            <View style={{ borderTopWidth: 1, borderTopColor: t.line, marginBottom: 12 }}>
              <P muted style={{ paddingTop: 10 }}>{ct('Example words')}</P>
              {letter.examples.map((e) => (
                <View key={e.word} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: t.line }}>
                  <GText size={28} style={{ minWidth: 96 }}>{e.word}</GText>
                  <View style={{ flex: 1 }}>
                    <P>{e.roman}</P>
                    <P muted>{meaning(e.meaning)}</P>
                    {sound?.enabled && sound.source(e.word).kind !== 'none' ? <SpeakRow sound={sound} text={e.word} name={e.roman} /> : null}
                  </View>
                </View>
              ))}
            </View>
          ) : null}

          {sound?.enabled ? (
            <Fold x={x} icon="mic" title={tutorWord} detail={ct('Listen, say it, then compare')} open={deeper} onToggle={() => setDeeper(!deeper)}><Tutor letter={letter} sound={sound} /></Fold>
          ) : <P muted style={{ textAlign: 'center', marginBottom: 12 }}>{ct('Audio for each letter may come in a later update.')}</P>}
        </ScrollView>
        {/* The way to the letters beside this one stays in place, so all 35 can be gone through with one thumb. */}
        <View style={{ borderTopWidth: 1, borderTopColor: t.line, paddingTop: 10, paddingBottom: 10 + insets.bottom, paddingHorizontal: 16 }}>
          <View style={[column, { flexDirection: 'row', gap: 10 }]}>
            <View style={{ flex: 1 }}><Button title={ct('Previous letter')} tone="ghost" onPress={() => step(-1)} /></View>
            <View style={{ flex: 1 }}><Button title={ct('Next letter')} tone="accent" icon="arrow-forward" onPress={() => step(1)} /></View>
          </View>
        </View>
        </View>
      ) : null}
    </Modal>
  );
}
