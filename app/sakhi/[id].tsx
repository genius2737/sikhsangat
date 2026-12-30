import React from 'react';
import { Linked } from '@/topics/Linked';
import { Pressable, Text, View } from 'react-native';
import { shareWords } from '@/share';
import { useSaveItem } from '@/favourites/FavSheet';
import { router, useLocalSearchParams, Stack } from 'expo-router';
import { Button, GURMUKHI_LINE, IconName, MIN_TOUCH, P, Screen, fonts, hasGurmukhi, latinText, radius, raised, readingTime, typo, useTheme } from '@/ui';
import { Icon } from '@/art/Icon';
import { Divider } from '@/art';
import { useApp } from '@/store';
import { Sakhi as Story, TEXT_SIZES, favKey, neighbours, shareText, stepTextSize } from '@/sakhis/logic';
import { useSakhiTextSize, useSakhis } from '@/sakhis/hooks';
import { useSakhiList } from '@/sakhis/list';
import { Recording } from '@/sakhis/Recording';
import { ReviewNote, Sources, useSection } from '@/review/components';
import { LANG_OWN, WordLangChooser } from '@/reading/LanguageChooser';
import { useWordLangs } from '@/reading/letters';
import { rt } from '@/reading/text';
import { useAppLang } from '@/onboarding/store';
import { FLAG, sakhiIn, sakhiLangs, sourcesList } from '@/review/logic';
import { pressedState } from '@/a11y';
import { useChrome } from '@/chrome/useChrome';
import { useLines } from '@/display/lines';
import { FeatureGate } from '@/page/WayOn';

// Smaller and larger letters, said as letters (A− A+), as everywhere else a text size is chosen.
function SizeAction({ sign, label, onPress, disabled }: { sign: string; label: string; onPress: () => void; disabled?: boolean }) {
  return <Button title={sign} tone="ghost" accessibilityLabel={label} onPress={onPress} disabled={disabled} />;
}

// Round icon button for the row of reading controls.
function HeaderAction({ icon, label, onPress, disabled, selected }: { icon: IconName; label: string; onPress: () => void; disabled?: boolean; selected?: boolean }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled, selected: selected }} {...pressedState(selected)}
      style={({ pressed }) => ({ width: MIN_TOUCH, height: MIN_TOUCH, borderRadius: radius.round, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: t.line, opacity: disabled ? 0.4 : pressed ? 0.7 : 1 })}
    >
      <Icon name={icon} size={20} color={selected ? t.icon : t.ink} />
    </Pressable>
  );
}

function StoryLink({ story, dir, lang }: { story: Story | null; dir: 'prev' | 'next'; lang: 'en' | 'pa' | 'hi' }) {
  const t = useTheme();
  const ct = useChrome();
  const lines = useLines();
  if (!story) return <View style={{ flex: 1 }} />;
  const next = dir === 'next';
  const { title } = sakhiIn({ ...story, ...story.extra }, lang); // in the language the story above is read in
  const stepWord = next ? ct('Next story') : ct('Previous story');
  return (
    <Pressable
      style={({ pressed }) => [raised(t, pressed ? t.sand : t.card), { flex: 1, minHeight: MIN_TOUCH, padding: 12 }]}
      accessibilityRole="button"
      accessibilityLabel={ct(next ? 'Next story: {title}' : 'Previous story: {title}', { title })}
      onPress={() => router.replace({ pathname: '/sakhi/[id]', params: { id: story.id } })}
    >
      <View style={{ flexDirection: next ? 'row-reverse' : 'row', alignItems: 'center', gap: 6 }}>
        <Icon name={next ? 'arrow-forward' : 'arrow-back'} size={16} color={t.icon} />
        <Text style={[typo('small', stepWord), { color: t.sub }]}>{stepWord}</Text>
      </View>
      <Text numberOfLines={lines(3)} style={[typo('label', title), { color: t.ink, marginTop: 4, textAlign: next ? 'right' : 'left' }]}>{title}</Text>
    </Pressable>
  );
}

// Behind feat_sakhis, like its tiles: an address, a saved item or a reminder cannot open it while it is off.
export default function SakhiGated() {
  return <FeatureGate flag="sakhis" title="Sakhi"><Sakhi /></FeatureGate>;
}

function Sakhi() {
  const t = useTheme();
  const ct = useChrome();
  const { id } = useLocalSearchParams<{ id: string }>();
  const sakhis = useSakhis(), list = useSakhiList();
  const s = sakhis.find((x) => x.id === id);
  const { isFav } = useApp();
  const save = useSaveItem();
  const [size, setSize] = useSakhiTextSize();
  // Punjabi and Hindi (feat_sakhis_more): only while the server sends them.
  const more = useSection(FLAG.sakhisMore);
  const [chosen] = useWordLangs();
  const appLang = useAppLang();
  const header = <Stack.Screen options={{ title: '', headerStyle: { backgroundColor: t.reader } }} />;
  if (!s) return (
    <Screen>
      <Stack.Screen options={{ title: ct('Sakhis') }} />
      <P>{ct("This story isn't available. It may have been removed or renamed.")}</P>
      <Button title={ct('All stories')} tone="ghost" icon="chevron-forward" style={{ marginTop: 16 }} onPress={() => router.replace('/sakhis')} />
    </Screen>
  );
  const langs = more.shown ? sakhiLangs([{ ...s, ...s.extra }]) : ['en' as const];
  // The story in every language chosen that it is written in; none of them: the English.
  const shownIn = chosen.filter((l) => langs.includes(l));
  const stories = (shownIn.length ? shownIn : ['en' as const]).map((l) => ({ lang: l, ...sakhiIn({ ...s, ...s.extra }, l) }));
  const text = stories[0];
  const notYet = more.shown ? chosen.filter((l) => !langs.includes(l)) : [];
  const { prev, next } = neighbours(list, s.id);
  const saved = isFav(favKey(s.id));
  const share = () => { shareWords({ title: text.title, message: shareText({ ...s, ...text }, ct) }); };
  return (
    <Screen bg={t.reader}>
      {header}
      <Text accessibilityRole="header" style={[typo('display', text.title), { color: t.ink }]}>{text.title}</Text>
      <Text style={[typo('small', readingTime(text.body, ct)), { color: t.sub, marginTop: 4 }]}>{[s.guru && ct(s.guru), readingTime(text.body, ct)].filter(Boolean).join(' · ')}</Text>
      {langs.length > 1 ? <View style={{ marginTop: 12 }}><WordLangChooser langs={more.shown ? undefined : langs} /></View> : null}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 16 }}>
        <SizeAction sign="A−" label={ct('Smaller text')} disabled={size === TEXT_SIZES[0]} onPress={() => setSize(stepTextSize(size, -1))} />
        <SizeAction sign="A+" label={ct('Larger text')} disabled={size === TEXT_SIZES[TEXT_SIZES.length - 1]} onPress={() => setSize(stepTextSize(size, 1))} />
        <View style={{ flex: 1 }} />
        <HeaderAction icon={saved ? 'heart' : 'heart-outline'} label={saved ? ct('Remove from Saved') : ct('Save story')} selected={saved} onPress={() => save({ key: favKey(s.id), title: text.title })} />
        <HeaderAction icon="share-outline" label={ct('Share story')} onPress={share} />
      </View>
      <Divider />
      {more.review && s.extra ? <ReviewNote /> : null}
      {notYet.map((l) => <P key={l} muted style={{ marginBottom: 12 }}>{rt(l === 'pa' ? 'notYetPa' : l === 'hi' ? 'notYetHi' : 'notYetEn', appLang)}</P>)}
      {stories.map((x, n) => (
        <View key={x.lang} style={n ? { marginTop: 32 } : undefined}>
          {stories.length > 1 ? <Text style={[typo('small', LANG_OWN[x.lang]), { color: t.sub, marginBottom: 6 }]}>{LANG_OWN[x.lang]}</Text> : null}
          {n ? <Text accessibilityRole="header" style={[typo('title', x.title), { color: t.ink, marginBottom: 12 }]}>{x.title}</Text> : null}
          {x.summary ? <Text style={[typo('title', x.summary, 19, 34), { color: t.sub, marginBottom: 16 }, latinText(x.summary) && { fontFamily: fonts.serifItalic }]}>{x.summary}</Text> : null}
          <Recording story={s} lang={x.lang} title={x.title} />
          <View style={{ marginBottom: Math.round(size * 0.9) }}>
            <Linked text={x.body} lang={x.lang} gap={Math.round(size * 0.9)} style={{ fontSize: size, lineHeight: hasGurmukhi(x.body) ? GURMUKHI_LINE(size) : Math.round(size * (latinText(x.body) ? 1.65 : 1.9)) }} />
          </View>
          {x.lesson ? (
            <View style={{ marginTop: 8, backgroundColor: t.sand, borderRadius: radius.card, padding: 18 }}>
              <Text accessibilityRole="header" style={[typo('label', ct('What it teaches')), { color: t.ink }]}>{ct('What it teaches')}</Text>
              <Text style={[typo('heading', x.lesson, Math.max(17, size), Math.round(Math.max(17, size) * 1.5)), { color: t.ink, marginTop: 6 }, latinText(x.lesson) && { fontFamily: fonts.serifItalic }]}>{x.lesson}</Text>
            </View>
          ) : null}
        </View>
      ))}
      {more.shown ? <Sources list={sourcesList(s.extra?.sources)} /> : null}
      {prev || next ? (
        <View style={{ flexDirection: 'row', gap: 12, marginTop: 28 }}>
          <StoryLink story={prev} dir="prev" lang={text.lang} />
          <StoryLink story={next} dir="next" lang={text.lang} />
        </View>
      ) : null}
      <Pressable onPress={() => router.dismissTo('/sakhis')} accessibilityRole="button" style={{ minHeight: MIN_TOUCH, alignItems: 'center', justifyContent: 'center', marginTop: 12, borderRadius: radius.control }}>
        <Text style={[typo('label', ct('All stories')), { color: t.sub }]}>{ct('All stories')}</Text>
      </Pressable>
    </Screen>
  );
}
