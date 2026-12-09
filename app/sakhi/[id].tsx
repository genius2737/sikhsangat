import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { shareWords } from '@/share';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams, Stack } from 'expo-router';
import { Button, Card, IconChip, IconName, MIN_TOUCH, P, Screen, fonts, radius, readingTime, type, useLightStatusBar, useTheme } from '@/ui';
import { Icon } from '@/art/Icon';
import { useApp } from '@/store';
import { Sakhi as Story, TEXT_SIZES, favKey, neighbours, paragraphs, shareText, stepTextSize } from '@/sakhis/logic';
import { useSakhiTextSize, useSakhis } from '@/sakhis/hooks';
import { LangPills, ReviewNote, Sources, useLang, useSection } from '@/review/components';
import { FLAG, sakhiIn, sakhiLangs, sourcesList } from '@/review/logic';
import { pressedState } from '@/a11y';

// Round 44px icon button for the navy header.
function HeaderAction({ icon, label, onPress, disabled, selected }: { icon: IconName; label: string; onPress: () => void; disabled?: boolean; selected?: boolean }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled, selected: selected }} {...pressedState(selected)}
      style={({ pressed }) => ({ width: MIN_TOUCH, height: MIN_TOUCH, borderRadius: MIN_TOUCH / 2, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: t.onNavySub, opacity: disabled ? 0.4 : pressed ? 0.7 : 1 })}
    >
      <Icon name={icon} size={20} color={selected ? t.accent : t.onNavy} />
    </Pressable>
  );
}

function StoryLink({ story, dir }: { story: Story | null; dir: 'prev' | 'next' }) {
  const t = useTheme();
  if (!story) return <View style={{ flex: 1 }} />;
  const next = dir === 'next';
  return (
    <Card
      style={{ flex: 1, marginBottom: 0 }}
      accessibilityLabel={`${next ? 'Next' : 'Previous'} story: ${story.title}`}
      onPress={() => router.replace({ pathname: '/sakhi/[id]', params: { id: story.id } })}
    >
      <View style={{ flexDirection: next ? 'row-reverse' : 'row', alignItems: 'center', gap: 4 }}>
        <Ionicons name={next ? 'arrow-forward' : 'arrow-back'} size={16} color={t.icon} />
        <Text style={[type.overline, { color: t.sub }]}>{next ? 'NEXT' : 'PREVIOUS'}</Text>
      </View>
      <Text numberOfLines={2} style={[type.label, { color: t.ink, marginTop: 6, textAlign: next ? 'right' : 'left' }]}>{story.title}</Text>
    </Card>
  );
}

export default function Sakhi() {
  const t = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const sakhis = useSakhis();
  const s = sakhis.find((x) => x.id === id);
  const { isFav, toggleFav } = useApp();
  const [size, setSize] = useSakhiTextSize();
  // Punjabi and Hindi (feat_sakhis_more): only while the server sends them.
  const more = useSection(FLAG.sakhisMore);
  const [lang, setLang] = useLang('sakhis');
  useLightStatusBar();
  const header = <Stack.Screen options={{ title: '', headerStyle: { backgroundColor: t.navy }, headerTintColor: t.onNavy, headerShadowVisible: false }} />;
  if (!s) return (
    <Screen>
      {header}
      <P>This story isn't available. It may have been removed or renamed.</P>
      <Button title="All stories" tone="ghost" icon="chevron-forward" style={{ marginTop: 16 }} onPress={() => router.replace('/sakhis')} />
    </Screen>
  );
  const langs = more.shown ? sakhiLangs([{ ...s, ...s.extra }]) : ['en' as const];
  const text = sakhiIn({ ...s, ...s.extra }, langs.includes(lang) ? lang : 'en');
  const { prev, next } = neighbours(sakhis, s.id);
  const saved = isFav(favKey(s.id));
  const share = () => { shareWords({ title: s.title, message: shareText(s) }); };
  return (
    <Screen padded={false} bg={t.reader}>
      {header}
      <View style={{ backgroundColor: t.navy, paddingHorizontal: 20, paddingTop: 4, paddingBottom: 28, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 }}>
        {s.guru ? <Text style={[type.overline, { color: t.accent }]}>{s.guru.toUpperCase()}</Text> : null}
        <Text accessibilityRole="header" style={[type.display, { color: t.onNavy, marginTop: 8 }]}>{text.title}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12 }}>
          <Ionicons name="time-outline" size={16} color={t.accent} />
          <Text style={[type.small, { color: t.onNavySub }]}>{readingTime(text.body)}</Text>
        </View>
        {langs.length > 1 ? <View style={{ marginTop: 14 }}><LangPills lang={langs.includes(lang) ? lang : 'en'} onChange={setLang} langs={langs} onNavy /></View> : null}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 18 }}>
          <HeaderAction icon="remove" label="Smaller text" disabled={size === TEXT_SIZES[0]} onPress={() => setSize(stepTextSize(size, -1))} />
          <HeaderAction icon="add" label="Larger text" disabled={size === TEXT_SIZES[TEXT_SIZES.length - 1]} onPress={() => setSize(stepTextSize(size, 1))} />
          <View style={{ flex: 1 }} />
          <HeaderAction icon={saved ? 'bookmark' : 'bookmark-outline'} label={saved ? 'Remove from Saved' : 'Save story'} selected={saved} onPress={() => toggleFav(favKey(s.id))} />
          <HeaderAction icon="share-outline" label="Share story" onPress={share} />
        </View>
      </View>
      <View style={{ paddingHorizontal: 22, paddingTop: 24, paddingBottom: 56 }}>
        {more.review && s.extra ? <ReviewNote /> : null}
        {text.summary ? <Text style={[type.title, { fontFamily: fonts.serifItalic, color: t.sub, fontSize: 19, marginBottom: 16 }]}>{text.summary}</Text> : null}
        {paragraphs(text.body).map((p, i) => (
          <P key={i} style={{ fontSize: size, lineHeight: Math.round(size * 1.65), marginBottom: Math.round(size * 0.9) }}>{p}</P>
        ))}
        {text.lesson ? (
          <Card tone="sand" style={{ marginTop: 8, flexDirection: 'row', gap: 14, alignItems: 'flex-start' }}>
            <IconChip icon="bulb-outline" tone="accent" size={36} />
            <View style={{ flex: 1 }}>
              <Text accessibilityRole="header" style={[type.overline, { color: t.ink }]}>WHAT IT TEACHES</Text>
              <Text style={[type.heading, { fontFamily: fonts.serifItalic, color: t.ink, marginTop: 6, fontSize: Math.max(17, size), lineHeight: Math.round(Math.max(17, size) * 1.45) }]}>{text.lesson}</Text>
            </View>
          </Card>
        ) : null}
        {more.shown ? <Sources list={sourcesList(s.extra?.sources)} /> : null}
        {prev || next ? (
          <View style={{ flexDirection: 'row', gap: 12, marginTop: 24 }}>
            <StoryLink story={prev} dir="prev" />
            <StoryLink story={next} dir="next" />
          </View>
        ) : null}
        <Pressable onPress={() => router.dismissTo('/sakhis')} accessibilityRole="button" style={{ minHeight: MIN_TOUCH, alignItems: 'center', justifyContent: 'center', marginTop: 12, borderRadius: radius.pill }}>
          <Text style={[type.label, { color: t.sub }]}>All stories</Text>
        </Pressable>
      </View>
    </Screen>
  );
}
