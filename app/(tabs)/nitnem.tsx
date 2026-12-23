import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { ArchGrid, ArchTile, Pill, ProgressBar, Screen, SectionTitle, type, useA11yPass, usePolish, useTheme, typo } from '@/ui';
import { NitnemHero, NitnemRow } from '@/nitnem/PolishRows';
import { decorative } from '@/a11y';
import { Icon, type IconName } from '@/art/Icon';
import { NitnemDawn, NitnemDusk, NitnemNight, NitnemNoon } from '@/art/headers';
import { ARDAS, NITNEM as SEVEN } from '@/data/nitnem';
import { readToday, useReaderState } from '@/readerState';
import { fraction } from '@/reader/position';
import { useContent } from '@/content';
import { FeedbackLink } from '@/feedback/FeedbackLink';
import { ScrollRow } from '@/ScrollRow';
import { AddedNitnem, openBani as openListedBani } from '@/gutkas/components';
import { baniKey, isNitnem } from '@/gutkas/logic';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { FeatureGate } from '@/page/WayOn';

const FILTERS = ['All', 'Morning', 'Evening', 'Night'] as const;
type Filter = (typeof FILTERS)[number];
const TIMES = ['Morning', 'Evening', 'Night'] as const;
const WHEN_ICON: Record<string, IconName> = { Morning: 'sunny', Evening: 'diya', Night: 'moon' };
const SKY = { Morning: NitnemDawn, Evening: NitnemDusk, Night: NitnemNight };
// "All" shows the sky of the hour it is now.
const skyNow = (h: number) => (h < 4 || h >= 20 ? NitnemNight : h < 11 ? NitnemDawn : h < 16 ? NitnemNoon : NitnemDusk);

// Nitnem is a day in order: the morning banis, then the evening's, then the night's.
// Behind feat_nitnem, like its tab: the address cannot open it while the tab is hidden.
export default function NitnemGated() {
  return <FeatureGate flag="nitnem" title="Nitnem"><Nitnem /></FeatureGate>;
}

function Nitnem() {
  const t = useTheme();
  const ct = useChrome();
  const pa = useChromeLang() === 'pa';
  const a11y = useA11yPass();
  const polish = usePolish();
  const [filter, setFilter] = useState<Filter>('All');
  const { state: rs } = useReaderState();
  const { on } = useContent();
  // Ardas closes the day, after the Night banis (feat_nitnem_ardas, on). It opens exactly as it does from Gutkas and
  // Pothi Sahib: BaniDB bani 24 in the Granths and Banis reader, so its place and "Read today" are shared with that list.
  const NITNEM: ReadonlyArray<(typeof SEVEN)[number] | typeof ARDAS> = on('nitnem_ardas') ? [...SEVEN, ARDAS] : SEVEN;
  const keyOf = (b: (typeof NITNEM)[number]) => baniKey(b.id);
  const doneCount = NITNEM.filter((b) => readToday(rs, keyOf(b))).length;
  const shown = NITNEM.filter((b) => filter === 'All' || b.when === filter);
  const openBani = (b: (typeof NITNEM)[number]) => (isNitnem(b.id) ? router.push({ pathname: '/bani/[id]', params: { id: String(b.id), title: b.title } }) : openListedBani(b.id));
  const Sky = filter === 'All' ? skyNow(new Date().getHours()) : SKY[filter];
  return (
    // A grid of tiles takes the wider tile column on a wide screen; the polished list of rows keeps the reading column.
    <Screen grid={!polish}>
      {polish ? (
        <NitnemHero
          // The screen's own heading already says Nitnem, so the card names the day or the part of it.
          title={ct(filter === 'All' ? 'Today' : `${filter} Nitnem`)}
          count={shown.filter((b) => readToday(rs, keyOf(b))).length}
          total={shown.length}
          onStart={() => { const next = shown.find((b) => !readToday(rs, keyOf(b))) ?? shown[0]; if (next) openBani(next); }}
        />
      ) : <Sky style={{ maxWidth: 440, alignSelf: 'center', marginBottom: 12 }} />}
      <ScrollRow style={polish ? { marginTop: 16 } : undefined} contentContainerStyle={{ gap: 8, flexGrow: 1, justifyContent: 'center' }}>
        {FILTERS.map((f) => <Pill key={f} label={ct(f)} active={filter === f} onPress={() => setFilter(f)} />)}
      </ScrollRow>
      {on('paath_audio') && on('my_nitnem') ? <View style={{ alignItems: 'center', marginTop: 8 }}><Pill label={ct('My Nitnem recordings')} icon="list" onPress={() => router.push('/paath/mynitnem')} /></View> : null}
      {polish ? null : <Text style={[typo('label', ct('Read today: {count} of {total}', { count: doneCount, total: NITNEM.length })), { color: t.sub, marginTop: 12, textAlign: 'center' }]}>{ct('Read today: {count} of {total}', { count: doneCount, total: NITNEM.length })}</Text>}
      {TIMES.filter((when) => filter === 'All' || filter === when).map((when) => (
        <View key={when}>
          <SectionTitle title={ct(when)} mark={WHEN_ICON[when]} />
          {polish ? NITNEM.filter((b) => b.when === when).map((b, k) => {
            const key = keyOf(b);
            const pos = rs.pos[key];
            const pct = pos && !pos.done ? fraction(pos) : 0;
            return <NitnemRow key={b.id} n={k + 1} gurmukhi={b.gurmukhi || undefined} title={pa && b.gurmukhi ? undefined : b.title} when={ct(b.when)} progress={pct}
              status={readToday(rs, key) ? ct('Read today') : pct > 0 ? ct('{n}% read', { n: Math.max(1, Math.round(pct * 100)) }) : ''} onPress={() => openBani(b)} />;
          }) : <ArchGrid>
            {NITNEM.filter((b) => b.when === when).map((b) => {
              const key = keyOf(b);
              const done = readToday(rs, key);
              const pos = rs.pos[key];
              // Progress only for a reading in progress: a finished one starts again from the top.
              const pct = pos && !pos.done ? fraction(pos) : 0;
              const status = done ? ct('Read today') : pct > 0 ? ct('{n}% read', { n: Math.max(1, Math.round(pct * 100)) }) : '';
              const name = pa && b.gurmukhi ? b.gurmukhi : b.title;
              return (
                <ArchTile
                  key={b.id}
                  gurmukhi={b.gurmukhi || undefined}
                  label={pa && b.gurmukhi ? '' : b.title}
                  accessibilityLabel={`${name}, ${ct(b.when)}${status ? ', ' + status : ''}`}
                  onPress={() => openBani(b)}
                  footer={done ? (
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }} {...decorative(a11y)}>
                      <Icon name="checkmark-circle" size={18} color={t.icon} />
                      <Text style={[type.small, { color: t.sub }]}>{status}</Text>
                    </View>
                  ) : pct > 0 ? <View style={{ alignSelf: 'stretch' }}><ProgressBar value={pct} /></View> : undefined}
                />
              );
            })}
          </ArchGrid>}
        </View>
      ))}
      <AddedNitnem />
      <FeedbackLink screen="nitnem" />
    </Screen>
  );
}

