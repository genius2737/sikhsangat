// Parts of the Hukamnama page (app/hukamnama.tsx) that belong to feat_daily_hukamnama: the day's two recordings, and the
// earlier days. The page's own words are in the app language (TEXT in logic.ts).
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Button, MIN_TOUCH, Pill, SectionTitle, typo, useTheme } from '@/ui';
import { Icon } from '@/art/Icon';
import { Dropdown } from '@/dropdown/Dropdown';
import { needsDropdown } from '@/dropdown/logic';
import { openLink } from '@/links/open';
import { isDeadHere } from '@/links/useWebDead';
import { pageLocale } from '@/chrome/dates';
import { chromeText } from '@/words/words';
import { archiveRows, dayLabel, indiaDate, tr, type ArchiveItem, type HukamDay, type Lang } from './logic';
import type { DayAudio, Kind } from './useDayAudio';

// Play and Katha, what they are doing, and SGPC's credit.
export function DayAudioRow({ day, audio, lang }: { day: HukamDay; audio: DayAudio; lang: Lang }) {
  const t = useTheme();
  const label = (kind: Kind) => (audio.sounding(kind) ? tr('pause', lang) : tr(kind === 'katha' ? 'katha' : 'play', lang));
  const note = (text: string) => <Text style={[typo('small', text), { color: t.sub, textAlign: 'center', marginTop: 8 }]}>{text}</Text>;
  const some = !!day.audio.hukamnama || audio.kathaReady;
  const credit = tr('credit', lang);
  return (
    <View style={{ marginTop: 16, alignSelf: 'stretch' }}>
      {some ? (
        <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
          {day.audio.hukamnama ? <Button title={label('hukamnama')} tone="accent" icon={audio.sounding('hukamnama') ? 'pause' : 'play'} onPress={() => audio.play('hukamnama')} accessibilityLabel={tr('hukamAudioLabel', lang, { label: label('hukamnama') })} /> : null}
          {audio.kathaReady ? <Button title={label('katha')} tone="ghost" icon={audio.sounding('katha') ? 'pause' : 'mic-outline'} onPress={() => audio.play('katha')} accessibilityLabel={tr('kathaAudioLabel', lang, { label: label('katha') })} /> : null}
        </View>
      ) : null}
      {audio.busy ? note(tr('loadingAudio', lang)) : null}
      {audio.failed ? <Text style={[typo('bodyStrong', tr('audioFailed', lang)), { color: t.danger, textAlign: 'center', marginTop: 8 }]} accessibilityLiveRegion="polite">{tr('audioFailed', lang)}</Text> : null}
      {audio.mode === 'follow' ? null : (
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, minHeight: MIN_TOUCH }}>
          <Icon name={audio.mode === 'timed' ? 'musical-notes' : 'volume-high'} size={20} color={t.icon} />
          <Text style={[typo('label', tr(audio.mode === 'timed' ? 'karaoke' : 'rough', lang)), { color: t.ink, flexShrink: 1 }]}>{tr(audio.mode === 'timed' ? 'karaoke' : 'rough', lang)}</Text>
        </View>
      )}
      {audio.mode === 'rough' ? note(tr('roughHint', lang)) : null}
      {audio.kathaNo ? note(tr(day.date === indiaDate() ? 'kathaLater' : 'kathaMissing', lang)) : null}
      {!day.audio.hukamnama ? note(tr('noAudio', lang)) : null}
      {/* On the website, SGPC's page cannot be shown inside the app, so the credit has no link there (owner, 20 Dec 2026). */}
      {!some ? null : isDeadHere(day.credit.page) ? note(credit) : (
        <Pressable onPress={() => openLink(day.credit.page)} accessibilityRole="link" style={{ minHeight: MIN_TOUCH, justifyContent: 'center', marginTop: 4 }}>
          <Text style={[typo('small', credit), { color: t.sub, textAlign: 'center' }]}>{credit} · <Text style={{ textDecorationLine: 'underline' }}>{tr('openSgpc', lang)}</Text></Text>
        </Pressable>
      )}
    </View>
  );
}

// The days the server has kept: a few as buttons, more as one drop-down with search. A day it has no record of is said to
// be missing, never jumped over (archiveRows).
export function EarlierDays({ archive, shown, lang, onOpen, onToday }: { archive: { items: ArchiveItem[]; asOf: string }; shown: string | null; lang: Lang; onOpen: (date: string) => void; onToday?: () => void }) {
  const t = useTheme();
  const locale = pageLocale(lang);
  if (!archive.items.length && !onToday) return null;
  const day = (d: string) => dayLabel(d, locale, { year: true });
  const label = (x: ArchiveItem) => `${day(x.date)}${x.ang ? ` · ${tr('angLabel', lang, { n: x.ang })}` : ''}`;
  const gaps = archiveRows(archive.items, archive.asOf).flatMap((r) => ('item' in r ? [] : [tr(r.days > 1 ? 'gapDays' : 'gapDay', lang, { from: day(r.from), to: day(r.to) })]));
  return (
    <View style={{ marginTop: 8 }}>
      <SectionTitle title={tr('archive', lang)} />
      {onToday ? <View style={{ alignSelf: 'flex-start', marginBottom: 10 }}><Pill label={tr('backToToday', lang)} icon="sunny-outline" onPress={onToday} /></View> : null}
      {needsDropdown(archive.items.length) ? (
        <Dropdown label={chromeText(lang, 'Date')} placeholder={tr('archive', lang)} value={shown ?? ''} style={{ maxWidth: 420 }} onChange={onOpen}
          choices={archive.items.map((x) => ({ value: x.date, label: label(x), keywords: x.date, detail: x.karaoke ? tr('karaoke', lang) : x.audio ? chromeText(lang, 'Audio') : undefined }))} />
      ) : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {archive.items.map((x) => <Pill key={x.date} label={label(x)} active={shown === x.date} icon={x.karaoke ? 'musical-notes-outline' : x.audio ? 'volume-medium-outline' : undefined} onPress={() => onOpen(x.date)} />)}
        </View>
      )}
      {gaps.length ? <Text style={[typo('small', gaps[0]), { color: t.sub, marginTop: 10 }]}>{gaps.join('\n')}</Text> : null}
    </View>
  );
}
