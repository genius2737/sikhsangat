import React, { useEffect, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Modal } from '@/page/Modal';
import { shareWords } from '@/share';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Card, GText, MIN_TOUCH, P, column, type, typo, useTheme } from '@/ui';
import { useChrome, useChromeLang, useSaid } from '@/chrome/useChrome';
import { useContent } from '@/content';
import { FactChip } from './Layout';
import { Icon } from '@/art/Icon';
import { ArchCrown, Divider } from '@/art';
import { useApp } from '@/store';
import { type BabyName, favKey, genderLabel, meaningOf, shareText } from './logic';
import { originIn } from './origin';
import { DEBUG } from '@/debug';
import { useHideDevNotes } from '@/devnotes/useHideDevNotes';

// The name at the top of the sheet: a Punjabi reader reads the Gurmukhi first, as in the list (./NameRow.tsx).
function Title({ n }: { n: BabyName }) {
  const t = useTheme();
  const own = useChromeLang() === 'pa' && !!n.gurmukhi;
  return (
    <View accessible accessibilityRole="header" accessibilityLabel={own ? `${n.gurmukhi}, ${n.name}` : n.name}>
      {own ? <GText size={36} style={{ textAlign: 'center' }}>{n.gurmukhi}</GText> : <Text style={[typo('display', n.name), { color: t.ink, textAlign: 'center' }]}>{n.name}</Text>}
      {own ? <Text style={[type.title, { color: t.sub, textAlign: 'center' }]}>{n.name}</Text> : n.gurmukhi ? <GText size={30} style={{ textAlign: 'center' }}>{n.gurmukhi}</GText> : null}
    </View>
  );
}

// Sheet with one name's meaning, Gurmukhi spelling and pronunciation. `name` null closes it.
export function NameDetail({ name, onClose }: { name: BabyName | null; onClose: () => void }) {
  const hideDev = useHideDevNotes();
  const ct = useChrome();
  const say = useSaid();
  const lang = useChromeLang();
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { isFav, toggleFav } = useApp();
  // Keep the last name on screen while the sheet slides away.
  const [shown, setShown] = useState(name);
  useEffect(() => { if (name) setShown(name); }, [name]);
  const n = name ?? shown;
  const meaning = (n && meaningOf(n, lang)) || ct('No meaning added yet.');
  const saved = n ? isFav(favKey(n.id)) : false;
  const share = () => { if (n) shareWords({ title: n.name, message: shareText(n, say, lang) }); };
  const top = Platform.OS === 'ios' ? 8 : insets.top + 8;
  const { on } = useContent();
  if (on('names_layout')) {
    // feat_names_layout: the same facts and buttons, grouped into cards in the reading column.
    return (
      <Modal visible={!!name} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
        {n ? (
          <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={[column, { paddingHorizontal: 20, paddingTop: top, paddingBottom: insets.bottom + 32 }]}>
            <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel={ct('Close')} hitSlop={4}
              style={{ alignSelf: 'flex-end', width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="close" size={26} color={t.ink} />
            </Pressable>
            <ArchCrown style={{ maxWidth: 320, alignSelf: 'center' }} />
            <Title n={n} />
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 12, marginBottom: 20 }}>
              <FactChip label={ct(genderLabel(n.gender))} a11y={ct(genderLabel(n.gender))} />
              {n.letter ? <FactChip label={ct('First letter')} gurmukhi={n.letter} a11y={ct('First letter {letter}, for Naam Karan', { letter: n.letter })} /> : null}
            </View>
            <Card tone="sand">
              <Text accessibilityRole="header" style={[typo('overline', ct('Meaning')), { color: t.sub, textTransform: 'uppercase' }]}>{ct('Meaning')}</Text>
              <Text style={[typo('reading', meaning), { color: t.ink, marginTop: 6 }]}>{meaning}</Text>
              {(DEBUG && !hideDev) && n.review === 'needs review' ? (
                <Text style={[typo('small', ct('The spelling and meaning are still to be checked by a Punjabi speaker.')), { color: t.sub, marginTop: 8 }]}>{ct('The spelling and meaning are still to be checked by a Punjabi speaker.')}</Text>
              ) : null}
            </Card>
            {/* The list holds no Gurbani line or Ang for a name, so none is shown (none is made up). */}
            {n.origin || n.pronunciation ? (
              <Card>
                {n.origin ? (
                  <View>
                    <Text accessibilityRole="header" style={[typo('overline', ct('Where it comes from')), { color: t.sub, textTransform: 'uppercase' }]}>{ct('Where it comes from')}</Text>
                    <P style={{ marginTop: 6 }}>{originIn(n.origin, lang)}</P>
                  </View>
                ) : null}
                {n.origin && n.pronunciation ? <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: t.line, marginVertical: 16 }} /> : null}
                {n.pronunciation ? (
                  <View>
                    <Text accessibilityRole="header" style={[typo('overline', ct('How to say it')), { color: t.sub, textTransform: 'uppercase' }]}>{ct('How to say it')}</Text>
                    <Text style={[typo('title', n.pronunciation), { color: t.ink, marginTop: 6 }]}>{n.pronunciation}</Text>
                    <Text style={[typo('small', ct('A rough English guide. Capitals show the stressed part.')), { color: t.sub, marginTop: 6 }]}>{ct('A rough English guide. Capitals show the stressed part.')}</Text>
                  </View>
                ) : null}
              </Card>
            ) : null}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 8 }}>
              <Button style={{ flexGrow: 1, flexBasis: 180 }}
                title={saved ? ct('Take out of Saved names') : ct('Save this name')}
                icon={saved ? 'heart-dislike-outline' : 'heart-outline'}
                tone={saved ? 'ghost' : 'primary'}
                onPress={() => toggleFav(favKey(n.id))}
              />
              <Button style={{ flexGrow: 1, flexBasis: 180 }} title={ct('Share')} icon="share-outline" tone="ghost" onPress={share} />
            </View>
          </ScrollView>
        ) : null}
      </Modal>
    );
  }
  return (
    <Modal visible={!!name} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      {n ? (
        <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={[column, { paddingBottom: insets.bottom + 32 }]}>
          <View style={{ paddingHorizontal: 20, paddingTop: top }}>
            <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel={ct('Close')} hitSlop={4}
              style={{ alignSelf: 'flex-end', width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="close" size={26} color={t.ink} />
            </Pressable>
            <ArchCrown style={{ maxWidth: 320, alignSelf: 'center' }} />
            <Title n={n} />
            <Text style={[typo('body', ct(genderLabel(n.gender))), { color: t.sub, textAlign: 'center' }]}>{ct(genderLabel(n.gender))}</Text>
          </View>
          <View style={{ paddingHorizontal: 20 }}>
            <Divider />
            <Text accessibilityRole="header" style={[typo('heading', ct('Meaning')), { color: t.ink }]}>{ct('Meaning')}</Text>
            <P style={{ marginTop: 4, fontSize: 18, lineHeight: 30 }}>{meaning}</P>
            {(DEBUG && !hideDev) && n.review === 'needs review' ? (
              <Text style={[typo('small', ct('The spelling and meaning are still to be checked by a Punjabi speaker.')), { color: t.sub, marginTop: 8 }]}>{ct('The spelling and meaning are still to be checked by a Punjabi speaker.')}</Text>
            ) : null}
            {/* Where the name comes from, as the list has it. The list holds no Gurbani line or Ang for a name, so none is
                shown (none is made up); the first letter for Naam Karan has its own line. */}
            {n.origin ? (
              <View style={{ marginTop: 20 }}>
                <Text accessibilityRole="header" style={[typo('heading', ct('Where it comes from')), { color: t.ink }]}>{ct('Where it comes from')}</Text>
                <P style={{ marginTop: 4 }}>{originIn(n.origin, lang)}</P>
              </View>
            ) : null}
            {n.letter ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 16 }} accessible accessibilityLabel={ct('First letter {letter}, for Naam Karan', { letter: n.letter })}>
                <Text style={[typo('small', ct('First letter, for Naam Karan:')), { color: t.sub }]}>{ct('First letter, for Naam Karan:')}</Text>
                <GText size={22}>{n.letter}</GText>
              </View>
            ) : null}
            {n.pronunciation ? (
              <View style={{ marginTop: 20 }}>
                <Text accessibilityRole="header" style={[typo('heading', ct('How to say it')), { color: t.ink }]}>{ct('How to say it')}</Text>
                <Text style={[typo('title', n.pronunciation), { color: t.ink, marginTop: 4 }]}>{n.pronunciation}</Text>
                <Text style={[typo('small', ct('A rough English guide. Capitals show the stressed part.')), { color: t.sub, marginTop: 6 }]}>{ct('A rough English guide. Capitals show the stressed part.')}</Text>
              </View>
            ) : null}
            <View style={{ gap: 10, marginTop: 8 }}>
              <Button
                title={saved ? ct('Take out of Saved names') : ct('Save this name')}
                icon={saved ? 'heart-dislike-outline' : 'heart-outline'}
                tone={saved ? 'ghost' : 'primary'}
                onPress={() => toggleFav(favKey(n.id))}
              />
              <Button title={ct('Share')} icon="share-outline" tone="ghost" onPress={share} />
            </View>
          </View>
        </ScrollView>
      ) : null}
    </Modal>
  );
}
