// Paath audio (feat_paath_audio, off by default): the Listen panel above a bani's text and the Follow along bar under
// it. Both render nothing while the switch is off. Listen only opens the official page or player (the in-app viewer):
// the app never downloads, stores or proxies the audio.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Icon } from '@/art/Icon';
import { MIN_TOUCH, Pill, typo, useTheme, radius } from '@/ui';
import { LANGS, LANG_NAMES, MAX_WPM, MY_TEXT, MIN_WPM, WPM_STEP, creditLine, tr, type Lang, type PaathItem } from './logic';
import { useContent } from '@/content';
import { useMyNitnem, usePaathItems, type FollowAlong } from './hooks';
import { useAppLang } from '@/onboarding/store';
import { openLink } from '@/links/open';
import { useInPage, useRowPlay } from '@/inpage/hooks';
import { InPageMark } from '@/inpage/Mark';
import { ScrollRow } from '@/ScrollRow';
import { useBaniTracks } from '@/library/hooks';

const open = (url: string) => { openLink(url); };

export function LangPicker({ lang, setLang }: { lang: Lang; setLang: (l: Lang) => void }) {
  return (
    <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }} accessibilityRole="radiogroup">
      {LANGS.map((l) => <Pill key={l} label={LANG_NAMES[l]} active={lang === l} icon={lang === l ? 'checkmark' : undefined} onPress={() => setLang(l)} />)}
    </View>
  );
}

// feat_my_nitnem: Add to / Remove from my Nitnem, under a recording.
export function MyNitnemButton({ item, lang }: { item: PaathItem; lang: Lang }) {
  const { on } = useContent();
  const { list, add, remove } = useMyNitnem();
  if (!on('my_nitnem')) return null;
  const has = list.some((e) => e.itemId === item.id);
  return (
    <View style={{ alignSelf: 'flex-start', paddingBottom: 6 }}>
      <Pill
        label={has ? MY_TEXT.remove[lang] : MY_TEXT.add[lang]}
        icon={has ? 'checkmark' : 'add'}
        active={has}
        accessibilityLabel={`${has ? MY_TEXT.remove[lang] : MY_TEXT.add[lang]}: ${item.title}, ${creditLine(item)}`}
        onPress={() => (has ? remove(item.id) : add(item))}
      />
    </View>
  );
}

export function ListenRow({ item, lang }: { item: PaathItem; lang: Lang }) {
  const t = useTheme();
  const here = useRowPlay()?.(item.url, item.title); // feat_inpage_play
  const inPage = useInPage();
  return (
    <View>
    <Pressable
      onPress={() => open(item.url)}
      accessibilityRole={here?.play ? 'button' : 'link'}
      accessibilityLabel={here ? `${here.name}. ${creditLine(item)}` : `${tr('listen', lang)}: ${item.title}, ${creditLine(item)}. ${tr('opensOfficial', lang)}`}
      style={({ pressed }) => ({ minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, opacity: pressed ? 0.7 : 1 })}
    >
      <View style={{ width: 40, height: 40, borderRadius: radius.round, borderWidth: 1, borderColor: t.gold, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="headset" size={20} color={t.icon} />
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={[typo('label', item.title), { color: t.ink }]} numberOfLines={2}>{item.title}</Text>
        <Text style={[typo('small', creditLine(item)), { color: t.sub }]} numberOfLines={2}>{creditLine(item)}</Text>
        {here && !here.play ? <Text style={[typo('small', here.words), { color: t.sub }]}>{here.words}</Text> : null}
      </View>
      {here?.play ? <InPageMark current={inPage?.url === item.url} /> : <View accessibilityElementsHidden importantForAccessibility="no"><Icon name="open-outline" size={18} color={t.sub} /></View>}
    </Pressable>
    <MyNitnemButton item={item} lang={lang} />
    </View>
  );
}

// Above the text of a bani: Listen to each approved recording, labelled in the app language like the rest of the reader.
// feat_bani_audio_fix: said plainly when the server has no recording at all for this bani (not while loading, not offline).
export function NoBaniAudioNote({ baniId }: { baniId: number }) {
  const t = useTheme();
  const lang = useAppLang();
  const { data, load } = useBaniTracks(baniId);
  if (load !== 'ready' || data.length) return null;
  return <Text accessibilityRole="text" style={[typo('small', tr('baniNoAudioYet', lang)), { color: t.sub, paddingVertical: 8 }]}>{tr('baniNoAudioYet', lang)}</Text>;
}

export function ListenPanel({ baniId }: { baniId: number }) {
  const t = useTheme();
  const { enabled, items } = usePaathItems(baniId);
  const lang = useAppLang();
  if (!enabled) return null;
  return (
    <View style={{ gap: 8, marginBottom: 16 }}>
      {items.length ? items.map((x) => <ListenRow key={x.id} item={x} lang={lang} />) : <Text style={[typo('small', tr('noAudio', lang)), { color: t.sub }]}>{tr('noAudio', lang)}</Text>}
      {items.length ? <Text style={[typo('small', tr('linksOnly', lang)), { color: t.sub }]}>{tr('linksOnly', lang)}</Text> : null}
    </View>
  );
}

// Under the text: Follow along's speed, or a recording's line times (start and pause sit in the reader's bottom bar).
// Hidden while word sync is in use (the reader's audio bar lights the words then).
export function FollowBar({ fa }: { fa: FollowAlong }) {
  const t = useTheme();
  if (!fa.enabled) return null;
  const L = fa.lang;
  if (fa.mode === 'wordsync') {
    return <Text style={[typo('small', tr('wordSync', L)), { color: t.sub, paddingHorizontal: 16, paddingTop: 8, backgroundColor: t.bg }]}>{tr('wordSync', L)}</Text>;
  }
  const timed = fa.mode === 'timed';
  return (
    <View style={{ borderTopWidth: 1, borderTopColor: t.line, backgroundColor: t.bg, paddingTop: 8 }} accessibilityLabel={tr('follow', L)}>
      <ScrollRow compact contentContainerStyle={{ gap: 8, paddingHorizontal: 16, alignItems: 'center' }}>
        {fa.started ? <Pill label={tr('restart', L)} icon="refresh" onPress={fa.restart} /> : null}
        {!timed ? (
          <>
            <Pill label="−" accessibilityLabel={`${tr('slower', L)}, ${fa.wpm} ${tr('wpm', L)}`} disabled={fa.wpm <= MIN_WPM} onPress={() => fa.setWpm(fa.wpm - WPM_STEP)} />
            <Text style={[typo('small', tr('wpm', L)), { color: t.ink }]} accessibilityLiveRegion="polite">{fa.wpm} {tr('wpm', L)}</Text>
            <Pill label="+" accessibilityLabel={`${tr('faster', L)}, ${fa.wpm} ${tr('wpm', L)}`} disabled={fa.wpm >= MAX_WPM} onPress={() => fa.setWpm(fa.wpm + WPM_STEP)} />
          </>
        ) : null}
        {fa.timedItems.length ? (
          <>
            <Pill label={tr('byPace', L)} active={!timed} onPress={() => fa.setSource('')} />
            {fa.timedItems.map((x) => <Pill key={x.id} label={`${tr('timed', L)}: ${x.artist || x.title}`} active={fa.source === x.id} onPress={() => fa.setSource(x.id)} />)}
          </>
        ) : null}
      </ScrollRow>
      <Text style={[typo('small', tr('pace', L)), { color: t.sub, paddingHorizontal: 16, paddingTop: 4 }]}>{timed ? tr('timedHint', L) : tr('pace', L)}</Text>
    </View>
  );
}
