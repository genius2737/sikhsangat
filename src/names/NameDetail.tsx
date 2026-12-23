import React, { useEffect, useState } from 'react';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { shareWords } from '@/share';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Card, GText, MIN_TOUCH, P, column, type, useTheme } from '@/ui';
import { useContent } from '@/content';
import { FactChip } from './Layout';
import { Icon } from '@/art/Icon';
import { ArchCrown, Divider } from '@/art';
import { useApp } from '@/store';
import { type BabyName, favKey, genderLabel, shareText } from './logic';
import { DEBUG } from '@/debug';
import { useHideDevNotes } from '@/devnotes/useHideDevNotes';

// Sheet with one name's meaning, Gurmukhi spelling and pronunciation. `name` null closes it.
export function NameDetail({ name, onClose }: { name: BabyName | null; onClose: () => void }) {
  const hideDev = useHideDevNotes();
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { isFav, toggleFav } = useApp();
  // Keep the last name on screen while the sheet slides away.
  const [shown, setShown] = useState(name);
  useEffect(() => { if (name) setShown(name); }, [name]);
  const n = name ?? shown;
  const saved = n ? isFav(favKey(n.id)) : false;
  const share = () => { if (n) shareWords({ title: n.name, message: shareText(n) }); };
  const top = Platform.OS === 'ios' ? 8 : insets.top + 8;
  const { on } = useContent();
  if (on('names_layout')) {
    // feat_names_layout: the same facts and buttons, grouped into cards in the reading column.
    return (
      <Modal visible={!!name} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
        {n ? (
          <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={[column, { paddingHorizontal: 20, paddingTop: top, paddingBottom: insets.bottom + 32 }]}>
            <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close" hitSlop={4}
              style={{ alignSelf: 'flex-end', width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="close" size={26} color={t.ink} />
            </Pressable>
            <ArchCrown style={{ maxWidth: 320, alignSelf: 'center' }} />
            <Text accessibilityRole="header" style={[type.display, { color: t.ink, textAlign: 'center' }]}>{n.name}</Text>
            {n.gurmukhi ? <GText size={30} style={{ textAlign: 'center' }}>{n.gurmukhi}</GText> : null}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 12, marginBottom: 20 }}>
              <FactChip label={genderLabel(n.gender)} a11y={genderLabel(n.gender)} />
              {n.letter ? <FactChip label="First letter" gurmukhi={n.letter} a11y={`First letter ${n.letter}, for Naam Karan`} /> : null}
            </View>
            <Card tone="sand">
              <Text accessibilityRole="header" style={[type.overline, { color: t.sub, textTransform: 'uppercase' }]}>Meaning</Text>
              <Text style={[type.reading, { color: t.ink, marginTop: 6 }]}>{n.meaning || 'No meaning added yet.'}</Text>
              {(DEBUG && !hideDev) && n.review === 'needs review' ? (
                <Text style={[type.small, { color: t.sub, marginTop: 8 }]}>The spelling and meaning are still to be checked by a Punjabi speaker.</Text>
              ) : null}
            </Card>
            {/* The list holds no Gurbani line or Ang for a name, so none is shown (none is made up). */}
            {n.origin || n.pronunciation ? (
              <Card>
                {n.origin ? (
                  <View>
                    <Text accessibilityRole="header" style={[type.overline, { color: t.sub, textTransform: 'uppercase' }]}>Where it comes from</Text>
                    <P style={{ marginTop: 6 }}>{n.origin}</P>
                  </View>
                ) : null}
                {n.origin && n.pronunciation ? <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: t.line, marginVertical: 16 }} /> : null}
                {n.pronunciation ? (
                  <View>
                    <Text accessibilityRole="header" style={[type.overline, { color: t.sub, textTransform: 'uppercase' }]}>How to say it</Text>
                    <Text style={[type.title, { color: t.ink, marginTop: 6 }]}>{n.pronunciation}</Text>
                    <Text style={[type.small, { color: t.sub, marginTop: 6 }]}>A rough English guide. Capitals show the stressed part.</Text>
                  </View>
                ) : null}
              </Card>
            ) : null}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 8 }}>
              <Button style={{ flexGrow: 1, flexBasis: 180 }}
                title={saved ? 'Remove from shortlist' : 'Add to shortlist'}
                icon={saved ? 'heart-dislike-outline' : 'heart-outline'}
                tone={saved ? 'ghost' : 'primary'}
                onPress={() => toggleFav(favKey(n.id))}
              />
              <Button style={{ flexGrow: 1, flexBasis: 180 }} title="Share" icon="share-outline" tone="ghost" onPress={share} />
            </View>
          </ScrollView>
        ) : null}
      </Modal>
    );
  }
  return (
    <Modal visible={!!name} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      {n ? (
        <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}>
          <View style={{ paddingHorizontal: 20, paddingTop: top }}>
            <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close" hitSlop={4}
              style={{ alignSelf: 'flex-end', width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="close" size={26} color={t.ink} />
            </Pressable>
            <ArchCrown style={{ maxWidth: 320, alignSelf: 'center' }} />
            <Text accessibilityRole="header" style={[type.display, { color: t.ink, textAlign: 'center' }]}>{n.name}</Text>
            {n.gurmukhi ? <GText size={30} style={{ textAlign: 'center' }}>{n.gurmukhi}</GText> : null}
            <Text style={[type.body, { color: t.sub, textAlign: 'center' }]}>{genderLabel(n.gender)}</Text>
          </View>
          <View style={{ paddingHorizontal: 20 }}>
            <Divider />
            <Text accessibilityRole="header" style={[type.heading, { color: t.ink }]}>Meaning</Text>
            <P style={{ marginTop: 4, fontSize: 18, lineHeight: 30 }}>{n.meaning || 'No meaning added yet.'}</P>
            {(DEBUG && !hideDev) && n.review === 'needs review' ? (
              <Text style={[type.small, { color: t.sub, marginTop: 8 }]}>The spelling and meaning are still to be checked by a Punjabi speaker.</Text>
            ) : null}
            {/* Where the name comes from, as the list has it. The list holds no Gurbani line or Ang for a name, so none is
                shown (none is made up); the first letter for Naam Karan has its own line. */}
            {n.origin ? (
              <View style={{ marginTop: 20 }}>
                <Text accessibilityRole="header" style={[type.heading, { color: t.ink }]}>Where it comes from</Text>
                <P style={{ marginTop: 4 }}>{n.origin}</P>
              </View>
            ) : null}
            {n.letter ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 16 }} accessible accessibilityLabel={`First letter ${n.letter}, for Naam Karan`}>
                <Text style={[type.small, { color: t.sub }]}>First letter, for Naam Karan:</Text>
                <GText size={22}>{n.letter}</GText>
              </View>
            ) : null}
            {n.pronunciation ? (
              <View style={{ marginTop: 20 }}>
                <Text accessibilityRole="header" style={[type.heading, { color: t.ink }]}>How to say it</Text>
                <Text style={[type.title, { color: t.ink, marginTop: 4 }]}>{n.pronunciation}</Text>
                <Text style={[type.small, { color: t.sub, marginTop: 6 }]}>A rough English guide. Capitals show the stressed part.</Text>
              </View>
            ) : null}
            <View style={{ gap: 10, marginTop: 8 }}>
              <Button
                title={saved ? 'Remove from shortlist' : 'Add to shortlist'}
                icon={saved ? 'heart-dislike-outline' : 'heart-outline'}
                tone={saved ? 'ghost' : 'primary'}
                onPress={() => toggleFav(favKey(n.id))}
              />
              <Button title="Share" icon="share-outline" tone="ghost" onPress={share} />
            </View>
          </View>
        </ScrollView>
      ) : null}
    </Modal>
  );
}
