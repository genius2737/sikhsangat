// What to know about the silent sound, before the first time it is chosen anywhere in the app (the player, Sankat Mochan Shabad,
// Positive affirmations) and again whenever a person asks for it. One text for all (./choice.ts WARNING), in the app's language.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Button, MIN_TOUCH, OnPaper, shadow, typo, useTheme } from '@/ui';
import { Icon } from '@/art/Icon';
import { Modal } from '@/page/Modal';
import { useSheet } from '@/page/sheet';
import { useChrome } from '@/chrome/useChrome';
import { SILENT_TEXT as T, WARNED_KEY, WARNING, type Plays } from './choice';

let known: boolean | null = null; // read once; true after "I understand"

export function useSilentWarning(plays: Plays) {
  const [open, setOpen] = useState<'' | 'ask' | 'read'>('');
  const then = useRef<(() => void) | null>(null);
  useEffect(() => { if (known === null) AsyncStorage.getItem(WARNED_KEY).then((v) => { known = known || v === '1'; }).catch(() => {}); }, []);
  // Runs f at once when the text has been read before, else after "I understand".
  const before = useCallback((f: () => void) => { if (known) { f(); return; } then.current = f; setOpen('ask'); }, []);
  const read = useCallback(() => setOpen('read'), []);
  const yes = () => { known = true; AsyncStorage.setItem(WARNED_KEY, '1').catch(() => {}); setOpen(''); const f = then.current; then.current = null; f?.(); };
  const no = () => { then.current = null; setOpen(''); };
  return { before, read, sheet: open ? <Sheet plays={plays} ask={open === 'ask'} yes={yes} no={no} /> : null };
}

function Sheet({ plays, ask, yes, no }: { plays: Plays; ask: boolean; yes: () => void; no: () => void }) {
  const t = useTheme();
  const ct = useChrome();
  const { place, corners } = useSheet();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const title = ct(WARNING.title);
  return (
    <Modal transparent visible animationType="fade" onRequestClose={no}>
      <OnPaper>
      <View style={[{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center' }, place]}>
        <Pressable accessible={false} onPress={no} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
        <View accessibilityViewIsModal accessibilityLabel={title} testID="silent-warning" style={[{ width: '100%', maxWidth: 560, maxHeight: height * 0.9, backgroundColor: t.bg, paddingTop: 20, paddingBottom: 16 + insets.bottom }, corners, shadow]}>
          <ScrollView style={{ flexGrow: 0 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 10 }}>
            <Text accessibilityRole="header" style={[typo('title', title), { color: t.ink }]}>{title}</Text>
            {[WARNING.what[plays], WARNING.proof, WARNING.who, WARNING.stop, WARNING.care].map((x) => <Text key={x} style={[typo('body', ct(x)), { color: t.ink }]}>{ct(x)}</Text>)}
          </ScrollView>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingHorizontal: 20, paddingTop: 14 }}>
            {ask ? (
              <>
                <Button title={ct(T.understand)} icon="checkmark" onPress={yes} style={{ flexGrow: 1 }} />
                <Button title={ct(T.cancel)} tone="ghost" onPress={no} style={{ flexGrow: 1 }} />
              </>
            ) : <Button title={ct(T.close)} tone="ghost" onPress={no} style={{ flex: 1 }} />}
          </View>
        </View>
      </View>
      </OnPaper>
    </Modal>
  );
}

// The way to read it again: a small line to press, on paper or on the navy player.
export function AboutSilent({ onPress, navy }: { onPress: () => void; navy?: boolean }) {
  const t = useTheme();
  const ct = useChrome();
  const words = ct(T.about);
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={words} style={({ pressed }) => ({ minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: 6, opacity: pressed ? 0.7 : 1 })}>
      <Icon name="information-circle-outline" size={20} color={navy ? t.onNavy : t.icon} />
      <Text style={[typo('label', words), { color: navy ? t.onNavy : t.ink, textDecorationLine: 'underline', flexShrink: 1 }]}>{words}</Text>
    </Pressable>
  );
}
