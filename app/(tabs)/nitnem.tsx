import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { Cols, ArchGrid, ArchTile, ListGroup, ListItem, Pill, ProgressBar, Screen, SectionTitle, type, useA11yPass, usePolish, useTheme, typo } from '@/ui';
import { NitnemHero, NitnemRow } from '@/nitnem/PolishRows';
import { decorative } from '@/a11y';
import { Icon, type IconName } from '@/art/Icon';
import { NitnemDawn, NitnemDusk, NitnemNight, NitnemNoon } from '@/art/headers';
import { ARDAS, NITNEM as SEVEN } from '@/data/nitnem';
import { readToday, useReaderState } from '@/readerState';
import { fraction, localDay } from '@/reader/position';
import { TIMES, ardasMark, nitnemGroups, nitnemNow, startBani, type NitnemTime } from '@/nitnem/now';
import { useContent } from '@/content';
import { FeedbackLink } from '@/feedback/FeedbackLink';
import { ScrollRow } from '@/ScrollRow';
import { AddedNitnem, openBani as openListedBani } from '@/gutkas/added';
import { gutkaParam } from '@/readaudio/gutka';
import { baniKey, isNitnem } from '@/gutkas/logic';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { FeatureGate } from '@/page/WayOn';
import { baniIn } from '@/nitnem/baniIn';

const FILTERS = ['All', 'Morning', 'Evening', 'Night'] as const;
type Filter = (typeof FILTERS)[number];
type Time = NitnemTime;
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
  const lang = useChromeLang();
  const pa = lang === 'pa';
  const a11y = useA11yPass();
  const polish = usePolish();
  const [filter, setFilter] = useState<Filter>('All');
  const { state: rs } = useReaderState();
  const { on } = useContent();
  // Ardas closes the day, after the Night banis (feat_nitnem_ardas, on). It opens exactly as it does from Gutkas and
  // Pothi Sahib: BaniDB bani 24 in the Granths and Banis reader, so its place and "Read today" are shared with that list.
  // It is shown at the end of every part of the day, as it is done after each (src/nitnem/now.ts nitnemGroups).
  const NITNEM: ReadonlyArray<(typeof SEVEN)[number] | typeof ARDAS> = on('nitnem_ardas') ? [...SEVEN, ARDAS] : SEVEN;
  const keyOf = (b: (typeof NITNEM)[number]) => baniKey(b.id);
  const doneCount = NITNEM.filter((b) => readToday(rs, keyOf(b))).length;
  const groups = nitnemGroups(SEVEN, on('nitnem_ardas') ? ARDAS : null);
  const isRead = (b: (typeof NITNEM)[number], when: Time) => readToday(rs, b.id === ARDAS.id ? ardasMark(when) : keyOf(b));
  const count = filter === 'All' ? doneCount : groups[filter].filter((b) => isRead(b, filter)).length;
  // Opened from a part of the day: its recording plays on to the next bani of that part (src/readaudio/useGutka.ts).
  const openBani = (b: (typeof NITNEM)[number], when?: Time) => {
    const gutka = (when ? groups[when] : NITNEM).map((x) => x.id);
    if (isNitnem(b.id)) router.push({ pathname: '/bani/[id]', params: { id: String(b.id), title: b.title, ...gutkaParam(gutka) } }); else openListedBani(b.id, gutka);
  };
  // Which version these are, as the source marks it (src/api/banidb.ts asks BaniDB for length s, its SGPC version).
  const lengthNote = ct('These banis are the SGPC length.');
  const Sky = filter === 'All' ? skyNow(new Date().getHours()) : SKY[filter];
  // What Start opens, and the part of the day it stands in: at its end the reader offers the next of that part.
  const hour = new Date().getHours();
  const next = startBani(groups, isRead, hour, filter === 'All' ? null : filter);
  const nextWhen = filter !== 'All' ? filter : TIMES.slice(TIMES.indexOf(nitnemNow(hour))).find((w) => groups[w].some((b) => b === next && !isRead(b, w))) ?? nitnemNow(hour);
  const partRead = (key: string) => { const pos = rs.pos[key]; return pos && !pos.done && localDay(pos.at) === localDay() ? fraction(pos) : 0; }; // today's reading only
  return (
    <Screen grid>
      {polish ? (
        <NitnemHero
          // The screen's own heading already says Nitnem, so the card names the day or the part of it.
          title={ct(filter === 'All' ? 'Today' : `${filter} Nitnem`)}
          count={count}
          total={filter === 'All' ? NITNEM.length : groups[filter].length}
          next={next ? (pa && next.gurmukhi) || baniIn(lang, next.id, next.title) : undefined}
          done={next && isRead(next, nextWhen) ? ct(`${nextWhen} Nitnem`) : undefined}
          part={next && !isRead(next, nextWhen) ? partRead(keyOf(next)) : 0}
          onStart={() => { if (next) openBani(next, nextWhen); }}
        />
      ) : <Sky style={{ maxWidth: 440, alignSelf: 'center', marginBottom: 12 }} />}
      <ScrollRow style={polish ? { marginTop: 16 } : undefined} contentContainerStyle={{ gap: 8, flexGrow: 1, justifyContent: 'center' }}>
        {FILTERS.map((f) => <Pill key={f} label={ct(f)} active={filter === f} onPress={() => setFilter(f)} />)}
      </ScrollRow>
      {on('paath_audio') && on('my_nitnem') ? <View style={{ alignItems: 'center', marginTop: 8 }}><Pill label={ct('My Nitnem recordings')} icon="headset" onPress={() => router.push('/paath/mynitnem')} /></View> : null}
      {polish ? null : <Text style={[typo('label', ct('Read today: {count} of {total}', { count: doneCount, total: NITNEM.length })), { color: t.sub, marginTop: 12, textAlign: 'center' }]}>{ct('Read today: {count} of {total}', { count: doneCount, total: NITNEM.length })}</Text>}
      {TIMES.filter((when) => filter === 'All' || filter === when).map((when) => (
        <View key={when}>
          <SectionTitle title={ct(when)} mark={WHEN_ICON[when]} />
          {polish ? <Cols>{groups[when].map((b, k) => {
            const key = keyOf(b);
            const pct = partRead(key);
            return <NitnemRow key={b.id} n={k + 1} gurmukhi={b.gurmukhi || undefined} title={pa && b.gurmukhi ? undefined : baniIn(lang, b.id, b.title)} when={ct(when)} progress={isRead(b, when) ? 0 : pct} done={isRead(b, when)}
              status={isRead(b, when) ? ct('Read today') : pct > 0 ? ct('{n}% read', { n: Math.max(1, Math.round(pct * 100)) }) : ''} onPress={() => openBani(b, when)} />;
          })}</Cols> : <ArchGrid>
            {groups[when].map((b) => {
              const key = keyOf(b);
              const done = isRead(b, when);
              const pct = partRead(key); // a finished one starts again from the top
              const status = done ? ct('Read today') : pct > 0 ? ct('{n}% read', { n: Math.max(1, Math.round(pct * 100)) }) : '';
              const name = baniIn(lang, b.id, b.title);
              return (
                <ArchTile
                  key={b.id}
                  gurmukhi={b.gurmukhi || undefined}
                  label={pa && b.gurmukhi ? '' : name}
                  accessibilityLabel={`${name}, ${ct(when)}${status ? ', ' + status : ''}`}
                  onPress={() => openBani(b, when)}
                  footer={done ? (
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }} {...decorative(a11y)}>
                      <Icon name="checkmark-circle" size={18} color={t.icon} />
                      <Text style={[typo('small', status), { color: t.sub }]}>{status}</Text>
                    </View>
                  ) : pct > 0 ? <View style={{ alignSelf: 'stretch' }}><ProgressBar value={pct} /></View> : undefined}
                />
              );
            })}
          </ArchGrid>}
        </View>
      ))}
      <AddedNitnem />
      {on('gutkas_pothi') ? (
        <View style={{ marginTop: 20 }}>
          <ListGroup>
            <ListItem icon="book" label={ct('More banis')} detail={ct('Sukhmani Sahib, Asa di Vaar, Aarti and others')} onPress={() => router.push('/gutkas')} />
          </ListGroup>
        </View>
      ) : null}
      <Text style={[typo('small', lengthNote), { color: t.sub, marginTop: 20, textAlign: 'center' }]}>{lengthNote}</Text>
      <FeedbackLink screen="nitnem" />
    </Screen>
  );
}

