import React, { useEffect, useState } from 'react';
import { Modal, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { shareWords } from '@/share';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Card, GText, MIN_TOUCH, P, type, useTheme } from '@/ui';
import { useApp } from '@/store';
import { type BabyName, favKey, genderLabel, shareText } from './logic';

// Sheet with one name's meaning, Gurmukhi spelling and pronunciation. `name` null closes it.
export function NameDetail({ name, onClose }: { name: BabyName | null; onClose: () => void }) {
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
  return (
    <Modal visible={!!name} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      {n ? (
        <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}>
          <View style={{ backgroundColor: t.navy, paddingHorizontal: 20, paddingTop: top, paddingBottom: 28, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 }}>
            <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close" hitSlop={4}
              style={{ alignSelf: 'flex-end', width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="close" size={26} color={t.onNavy} />
            </Pressable>
            <Text style={[type.overline, { color: t.accent }]}>{genderLabel(n.gender).toUpperCase()}</Text>
            <Text accessibilityRole="header" style={[type.display, { color: t.onNavy, marginTop: 6 }]}>{n.name}</Text>
            {n.gurmukhi ? <GText size={30} style={{ color: t.onNavy, marginTop: 4 }}>{n.gurmukhi}</GText> : null}
          </View>
          <View style={{ padding: 20, gap: 4 }}>
            <Card>
              <Text style={[type.overline, { color: t.sub }]}>MEANING</Text>
              <P style={{ marginTop: 6, fontSize: 17, lineHeight: 26 }}>{n.meaning || 'No meaning added yet.'}</P>
              {n.review === 'needs review' ? (
                <Text style={[type.small, { color: t.sub, marginTop: 8 }]}>The spelling and meaning are still to be checked by a Punjabi speaker.</Text>
              ) : null}
            </Card>
            {n.origin || n.letter ? (
              <Card>
                <Text style={[type.overline, { color: t.sub }]}>WHERE IT COMES FROM</Text>
                {n.origin ? <P style={{ marginTop: 6 }}>{n.origin}</P> : null}
                {n.letter ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 }} accessible accessibilityLabel={`First letter ${n.letter}, for Naam Karan`}>
                    <Text style={[type.small, { color: t.sub }]}>First letter, for Naam Karan:</Text>
                    <GText size={22}>{n.letter}</GText>
                  </View>
                ) : null}
              </Card>
            ) : null}
            {n.pronunciation ? (
              <Card>
                <Text style={[type.overline, { color: t.sub }]}>HOW TO SAY IT</Text>
                <Text style={[type.title, { color: t.ink, marginTop: 6 }]}>{n.pronunciation}</Text>
                <Text style={[type.small, { color: t.sub, marginTop: 6 }]}>A rough English guide. Capitals show the stressed part.</Text>
              </Card>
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
