// Full player card at the top of the Listen tab and the Library screens: state, errors with retry, seek bar (recordings),
// next/previous (library albums), the Gurbani text lit word by word (library tracks with timings) and the sleep timer.
import React from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { Button, Card, GURMUKHI_LINE, MIN_TOUCH, Pill, Row, fonts, hasGurmukhi, type, typo, useTheme, radius } from '@/ui';
import { Icon, type IconName } from '@/art/Icon';
import { ArchCrown } from '@/art';
import { useListen, SEEK_SECONDS } from './PlayerProvider';
import { END_MODES, END_MODES_ALL, END_TEXT, SEEK_TEXT, type EndMode } from './queue';
import { useRagi, type RagiNav, type RagiPage } from './useRagi';
import { filterRagis } from './ragi';
import { TextBox } from '@/keyboard/Keyboard';
import { LangHint } from '@/keyboard/LangSwitcher';
import { searchAny } from '@/keyboard/logic';
import { useContent } from '@/content';
import { useChrome, useHeaderTitle } from '@/chrome/useChrome';
import { trRagiLine } from './words';
import { useTitles } from '@/titles/useTitles';
import type { ListenItem } from './logic';
import { useNow } from './hooks';
import SeekBar from './SeekBar';
import { VolumeButton, VolumePanel } from './VolumeControl';
import SyncedText from '@/library/SyncedText';
import KirtanLines from '@/library/KirtanLines';
import OpenKaraoke from '@/library/OpenKaraoke';
import { NitnemAddButton } from '@/favourites/NitnemFolder';
import { PLAY_TEXT, SLEEP_MINUTES, formatRemaining, friendlyError, isRecording, phaseLabel, subtitle } from './logic';
import { openLink } from '@/links/open';
import { pressedState } from '@/a11y';
import { isDeadHere } from '@/links/useWebDead';


export default function NowPlaying({ ragiPage }: { ragiPage?: RagiPage } = {}) {
  const t = useTheme();
  const ct = useChrome();
  const tr = useHeaderTitle();
  const { tt, flag } = useTitles();
  const { item, phase, error, stalled, retrying, currentTime, duration, sleepEndsAt, sleepMinutes, sleptAt, toggle, stop, retry, seekBy, seekTo, setSleep, hasNext, hasPrev, next, prev, queue, endMode, setEndMode, repeatAll, note, playAt, collection } = useListen();
  const now = useNow(sleepEndsAt != null);
  const [showQueue, setShowQueue] = React.useState(false);
  const [picking, setPicking] = React.useState(false);
  const [showVolume, setShowVolume] = React.useState(false);
  const ragi = useRagi(ragiPage);
  // Turning Shuffle or Repeat off goes back to what was chosen before it (Play next, Shuffle or Stop).
  const seen = React.useRef<EndMode>(endMode);
  const before = React.useRef<EndMode>('next');
  React.useEffect(() => { if (seen.current !== endMode) { before.current = seen.current; seen.current = endMode; } }, [endMode]);
  const offTo = (leaving: EndMode): EndMode => { const b = before.current; return b !== leaving && b !== 'repeat' ? b : 'next'; };
  if (!item) return null;
  const shown = item.kind === 'library' ? tt('track', item.id, item.title) : item.title;
  const busy = phase === 'loading' || phase === 'buffering';
  const on = phase === 'playing' || busy;
  const kirtan = isRecording(item.kind);
  const sleepLeft = sleepEndsAt != null ? sleepEndsAt - now : 0;
  const queued = queue.length > 1;
  const pos = queue.findIndex((q) => q.key === item.key);
  const small = queued ? MIN_TOUCH : MIN_TOUCH + 4;
  // A station's official stream (Radio stations, Kirtan library rows on feat_radio): credit line and Open on site.
  const station = !!item.report && !!item.page;
  // The station's own site: not offered on the website when it cannot show that page (owner, 20 Dec 2026).
  const siteLink = station && !isDeadHere(item.page);

  const round = (icon: IconName, label: string, onPress: () => void, big?: boolean, disabled?: boolean) => (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => [{ opacity: disabled ? 0.4 : 1, width: big ? 64 : small, height: big ? 64 : small, borderRadius: radius.round, alignItems: 'center', justifyContent: 'center', backgroundColor: big ? t.accent : 'transparent', borderWidth: big ? 0 : 1, borderColor: t.onNavySub }, pressed && { opacity: 0.85 }]}
    >
      {big && busy ? <ActivityIndicator color={t.onAccent} /> : <Icon name={icon} size={big ? 30 : 22} color={big ? t.onAccent : t.onNavy} />}
    </Pressable>
  );
  // The end-of-track choice: radio buttons.
  const modeBtn = (label: string, a11y: string, onPress: () => void, checked: boolean) => (
    <Pressable key={label} onPress={onPress} accessibilityRole="radio" accessibilityLabel={a11y} accessibilityState={{ checked }} aria-checked={checked}
      style={({ pressed }) => [{ minHeight: MIN_TOUCH, paddingHorizontal: 14, borderRadius: radius.chip, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: checked ? t.accent : t.onNavySub, backgroundColor: checked ? t.accent : 'transparent' }, pressed && { opacity: 0.85 }]}>
      <Text style={[typo('label', ct(label)), { color: checked ? t.onAccent : t.onNavy }]}>{ct(label)}</Text>
    </Pressable>
  );
  // A small text button on the navy card (seek steps, the queue).
  const textBtn = (label: string, a11y: string, onPress: () => void, disabled?: boolean, active?: boolean) => (
    <Pressable key={label} onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={a11y} accessibilityState={{ disabled: !!disabled, selected: !!active }} aria-selected={!!active}
      style={({ pressed }) => [{ minHeight: MIN_TOUCH, paddingHorizontal: 14, borderRadius: radius.chip, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: active ? t.accent : t.onNavySub, backgroundColor: active ? t.accent : 'transparent', opacity: disabled ? 0.4 : 1 }, pressed && { opacity: 0.85 }]}>
      <Text style={[typo('label', ct(label)), { color: active ? t.onAccent : t.onNavy }]}>{ct(label)}</Text>
    </Pressable>
  );

  // The ragi / reader / artist word of the Next and Previous buttons, in the app language.
  const ragiWord = ct(ragi.word.one);
  const ragiNote = (text: string, live = false, top = 6) => <Text accessibilityLiveRegion={live ? 'polite' : undefined} style={[typo('small', text), { color: t.onNavySub, marginTop: top, textAlign: 'center' }]}>{text}</Text>;
  // Shabad for kirtan, track for everything else (the same Next / Previous, named for what it skips).
  const skip = collection === 'kirtan' || collection === 'karaoke' ? { one: 'Shabad' } : { one: 'track' };
  // Back −10 s / Forward +10 s: compact, the words wrap inside a narrow button so row 2 fits a 360 px phone.
  const seekBtn = (label: string, a11y: string, onPress: () => void, disabled?: boolean) => (
    <Pressable key={label} onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={a11y} accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => [{ flex: 1, minWidth: 52, maxWidth: 76, minHeight: MIN_TOUCH + 4, paddingHorizontal: 4, borderRadius: radius.control, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: t.onNavySub, opacity: disabled ? 0.4 : 1 }, pressed && { opacity: 0.85 }]}>
      <Text style={[typo('small', ct(label)), { color: t.onNavy, textAlign: 'center', fontWeight: '600' }]}>{ct(label)}</Text>
    </Pressable>
  );
  // An on / off button (Shuffle, Repeat): a switch for screen readers, marigold when on.
  const toggleBtn = (label: string, onNow: boolean, a11y: string, onPress: () => void) => (
    <Pressable key={label} onPress={onPress} accessibilityRole="switch" accessibilityLabel={a11y} accessibilityState={{ checked: onNow }} aria-checked={onNow}
      style={({ pressed }) => [{ minHeight: MIN_TOUCH, paddingHorizontal: 14, borderRadius: radius.chip, flexDirection: 'row', alignItems: 'center', gap: 6, justifyContent: 'center', borderWidth: 1, borderColor: onNow ? t.accent : t.onNavySub, backgroundColor: onNow ? t.accent : 'transparent' }, pressed && { opacity: 0.85 }]}>
      <Icon name={label === 'Shuffle' ? 'shuffle' : 'repeat'} size={18} color={onNow ? t.onAccent : t.onNavy} />
      <Text style={[typo('label', ct(label)), { color: onNow ? t.onAccent : t.onNavy }]}>{ct(onNow ? label + ' on' : label)}</Text>
    </Pressable>
  );

  // Amritvela Trust is an organisation's name: kept as written. Sehaj Paath is a screen name, so it follows the top bar.
  const kindLabel = item.kind === 'amritvela' ? 'Amritvela Trust' : item.kind === 'sehaj' ? tr('Sehaj Paath') : ct(item.kind === 'library' ? 'Library' : item.kind === 'vyakhya' ? 'Vyakhya' : kirtan ? 'Kirtan' : 'Live radio');
  return (
    <Card tone="navy" style={{ marginBottom: 20 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Icon name={kirtan ? 'musical-notes-outline' : 'radio-outline'} size={18} color={t.accent} />
        <Text style={[typo('label', kindLabel), { color: t.onNavySub, flex: 1 }]}>{kindLabel}</Text>
        <VolumeButton open={showVolume} onPress={() => setShowVolume(!showVolume)} />
        <Pressable onPress={stop} accessibilityRole="button" accessibilityLabel={ct('Stop and close player')} hitSlop={8} style={{ minWidth: MIN_TOUCH, minHeight: MIN_TOUCH, alignItems: 'flex-end', justifyContent: 'center' }}>
          <Icon name="close" size={22} color={t.onNavySub} />
        </Pressable>
      </View>
      {showVolume ? <VolumePanel /> : null}
      <ArchCrown style={{ maxWidth: 200, alignSelf: 'center', marginBottom: 4 }} />
      <Text style={[typo('title', shown), { color: t.onNavy, textAlign: 'center' }]} numberOfLines={2}>{shown}</Text>
      {item.kind === 'library' && flag('track', item.id, item.title) ? <Text style={[type.small, { color: t.onNavySub, textAlign: 'center' }]}>{flag('track', item.id, item.title)}</Text> : null}
      {ragi.supported ? (
        // The ragi's name opens the searchable list of every ragi in this collection.
        <Pressable onPress={() => setPicking(!picking)} accessibilityRole="button" accessibilityState={{ expanded: picking }} aria-expanded={picking}
          accessibilityLabel={`${subtitle(item)}. ${picking ? `Hide the ${ragi.word.one} list` : `Choose another ${ragi.word.one} from the list of ${ragi.list.length}`}`}
          style={({ pressed }) => ({ minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, opacity: pressed ? 0.7 : 1 })}>
          <Text style={[typo('small', subtitle(item)), { color: t.onNavy, textDecorationLine: 'underline', flexShrink: 1 }]} numberOfLines={1}>{subtitle(item)}</Text>
          <Icon name={picking ? 'chevron-up' : 'chevron-down'} size={16} color={t.onNavySub} />
        </Pressable>
      ) : <Text style={[typo('small', subtitle(item)), { color: t.onNavySub, marginTop: 2, textAlign: 'center' }]} numberOfLines={1}>{subtitle(item)}</Text>}
      {ragi.supported && picking ? <RagiPicker nav={ragi} onDone={() => setPicking(false)} /> : null}
      {item.kind === 'library' && (item.artistGurmukhi || item.author) ? (
        // The singer's Gurmukhi name sits inside this one line, so the line takes the Gurmukhi line height.
        <Text style={[type.small, { color: t.onNavySub, marginTop: 2, textAlign: 'center', lineHeight: (item.artist && item.artistGurmukhi) || hasGurmukhi(item.author) ? GURMUKHI_LINE(type.small.fontSize) : type.small.lineHeight }]} numberOfLines={1}>
          {item.artist && item.artistGurmukhi ? <Text style={{ fontFamily: fonts.gurmukhi }}>{item.artistGurmukhi}</Text> : null}
          {item.artist && item.artistGurmukhi && item.author ? ' · ' : ''}
          {item.author ? `Bani: ${item.author}` : ''}
        </Text>
      ) : null}

      <View accessibilityLiveRegion="polite" style={{ marginTop: 12, alignItems: 'center' }}>
        {phase === 'error' ? (
          <View style={{ gap: 6 }}>
            <Text style={[typo('bodyStrong', ct(phaseLabel.error)), { color: t.accent }]}>{ct(phaseLabel.error)}</Text>
            <Text style={[typo('body', ct(PLAY_TEXT.failed)), { color: t.onNavy }]}>{ct(station ? (retrying ? PLAY_TEXT.retrying : PLAY_TEXT.failed) : friendlyError(error, item.kind))}</Text>
            {error && error !== 'timeout' ? <Text style={[typo('small', ct('Details:')), { color: t.onNavySub }]} numberOfLines={2}>{ct('Details:')} {error}</Text> : null}
          </View>
        ) : (
          <Text style={[typo('label', ct(phaseLabel[phase])), { color: t.onNavySub, textAlign: 'center' }]}>
            {ct(sleptAt ? 'Paused by the sleep timer' : phaseLabel[phase])}
            {stalled ? ` · ${ct('this is taking a while. A slow connection or a busy stream.')}` : ''}
          </Text>
        )}
      </View>

      {/* Row 1: the draggable position bar with elapsed and total time (recordings). */}
      {kirtan && duration > 0 ? <SeekBar currentTime={currentTime} duration={duration} onSeek={seekTo} /> : null}

      {/* Row 2: Back −10 s, Previous Shabad, Play / Pause (largest, centre), Next Shabad, Forward +10 s. Skipping to
          another track is kept apart from seeking inside this one. The lock screen shows seek back / forward only (expo-audio), never ragi. */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: kirtan ? 'space-between' : 'center', gap: 4, marginTop: 16, width: '100%', maxWidth: 440, alignSelf: 'center' }}>
        {kirtan ? seekBtn(SEEK_TEXT.back, ct(SEEK_TEXT.backLabel), () => seekBy(-SEEK_SECONDS), duration <= 0) : null}
        {kirtan || queued ? round('play-skip-back', ct(`Previous ${skip.one}`), prev, false, !queued || (!hasPrev && currentTime <= 3)) : null}
        {round(phase === 'error' ? 'refresh' : on ? 'pause' : 'play', ct(phase === 'error' ? 'Retry' : on ? 'Pause' : 'Play'), toggle, true)}
        {kirtan || queued ? round('play-skip-forward', ct(`Next ${skip.one}`), next, false, !queued || !hasNext) : null}
        {kirtan ? seekBtn(SEEK_TEXT.forward, ct(SEEK_TEXT.forwardLabel), () => seekBy(SEEK_SECONDS), duration <= 0) : null}
      </View>
      {kirtan && !queued ? <Text style={[typo('small', ct('Previous and Next {what}: this was started on its own, with no list.', { what: ct(skip.one) })), { color: t.onNavySub, marginTop: 6, textAlign: 'center' }]}>{ct('Previous and Next {what}: this was started on its own, with no list.', { what: ct(skip.one) })}</Text> : null}

      {/* Row 3: Previous Ragi / Next Ragi, in words, so they are never taken for the Shabad skip above. */}
      {ragi.supported ? (
        <View style={{ marginTop: 12 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8, flexWrap: 'wrap' }}>
            {textBtn(ct('Previous {cap}', { cap: ragiWord }), ct(ragi.prevFrom === 'list' ? 'Previous {word}: play the {word} before this one in the list' : 'Previous {word}: play the {word} heard before', { word: ragiWord }), ragi.prev, !ragi.prevOn)}
            {textBtn(ct('Next {cap}', { cap: ragiWord }), ct(endMode === 'shuffle' ? 'Next {word}: play a different {word}, picked at random' : 'Next {word}: play a different {word}, next in the list', { word: ragiWord }), ragi.next, !ragi.on)}
          </View>
          {ragi.busy ? ragiNote(ct('Loading the {word}’s recordings…', { word: ragiWord })) : null}
          {ragi.reason ? ragiNote(trRagiLine(ct, ragi.reason)) : null}
          {ragi.message ? ragiNote(trRagiLine(ct, ragi.message), true) : null}
        </View>
      ) : item.kind === 'library' && ragi.reason ? ragiNote(trRagiLine(ct, ragi.reason), false, 10) : null}

      {/* Row 4: Shuffle, Repeat and the Queue. Shuffle and Repeat are the same setting as "When this ends" below. */}
      {kirtan ? (
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
          {queued ? toggleBtn('Shuffle', endMode === 'shuffle', `${ct(endMode === 'shuffle' ? 'Shuffle on' : 'Shuffle off')}. ${ct(END_TEXT.shuffle.note)}`, () => setEndMode(endMode === 'shuffle' ? offTo('shuffle') : 'shuffle')) : null}
          {toggleBtn('Repeat', endMode === 'repeat', `${ct(endMode === 'repeat' ? 'Repeat this {what} on' : 'Repeat this {what} off', { what: ct(skip.one) })}. ${ct(END_TEXT.repeat.note)}`, () => setEndMode(endMode === 'repeat' ? (queued ? offTo('repeat') : 'stop') : 'repeat'))}
          {queued ? textBtn(showQueue ? ct('Hide queue') : pos >= 0 ? ct('Queue ({pos} of {total})', { pos: pos + 1, total: queue.length }) : ct('Queue ({total})', { total: queue.length }), showQueue ? ct('Hide the list of tracks') : ct('Show the {n} tracks in this list to pick one', { n: queue.length }), () => setShowQueue(!showQueue), false, showQueue) : null}
        </View>
      ) : null}
      {kirtan && queued && showQueue ? <QueueList queue={queue} currentKey={item.key} onPick={playAt} /> : null}
      {note ? <Text accessibilityLiveRegion="polite" style={[type.small, { color: t.onNavySub, marginTop: 10, textAlign: 'center' }]}>{note}</Text> : null}
      {phase === 'error' || stalled ? <Button title={ct('Try again')} tone="ghost" icon="refresh" onPress={retry} style={{ marginTop: 16 }} /> : null}
      {phase === 'error' && queued && hasNext ? <Button title={ct('Play next track')} tone="ghost" icon="play-skip-forward" onPress={next} style={{ marginTop: 8 }} /> : null}
      {/* No page link when something fails: a source that does not play here is never opened instead (owner v5, part 1.4). */}
      {(item.kind === 'library' || item.kind === 'vyakhya' || item.kind === 'sehaj' || item.kind === 'amritvela') && item.credit ? <Text style={[type.small, { color: t.onNavySub, marginTop: 12 }]}>{item.credit}</Text> : null}
      {station ? (
        // An official station stream: the credit, and the station's own site (always offered, small, beside the credit).
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 }}>
          <Text style={[type.small, { color: t.onNavySub, flex: 1 }]}>{item.credit}</Text>
          {siteLink ? (
          <Pressable onPress={() => openLink(item.page!, { title: item.title })} accessibilityRole="link" accessibilityLabel={`${ct(PLAY_TEXT.openOnSite)}: ${shown}`}
            style={{ minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, borderRadius: radius.chip, borderWidth: 1, borderColor: t.onNavySub }}>
            <Icon name="open-outline" size={16} color={t.onNavy} />
            <Text style={[typo('label', ct(PLAY_TEXT.openOnSite)), { color: t.onNavy }]}>{ct(PLAY_TEXT.openOnSite)}</Text>
          </Pressable>
          ) : null}
        </View>
      ) : null}
      {item.kind === 'library' || item.kind === 'sehaj' ? <SyncedText /> : null}
      {item.kind === 'library' ? <KirtanLines /> : null}
      {item.kind === 'library' ? <OpenKaraoke /> : null}
      {item.kind === 'library' ? <View style={{ alignItems: 'center', marginTop: 12 }}><NitnemAddButton navy track={{ id: item.id, title: item.title, artist: item.artist }} /></View> : null}

      {kirtan ? (
        <View style={{ marginTop: 18, borderTopWidth: 1, borderTopColor: t.onNavySub, paddingTop: 14 }}>
          <Text style={[typo('label', ct('When this ends')), { color: t.onNavy, marginBottom: 10 }]}>{ct('When this ends')}</Text>
          {/* One choice, shown as radio buttons. A single track (no list) can only repeat or stop. */}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }} accessibilityRole="radiogroup">
            {(queued ? (repeatAll ? END_MODES_ALL : END_MODES) : (['repeat', 'stop'] as const)).map((m) => {
              const sel = queued ? endMode === m : (m === 'repeat') === (endMode === 'repeat');
              return modeBtn(END_TEXT[m].label, `${ct('When this ends')}: ${ct(END_TEXT[m].label)}. ${ct(END_TEXT[m].note)}`, () => setEndMode(m), sel);
            })}
          </View>
          <Text style={[typo('small', ct(END_TEXT.stop.note)), { color: t.onNavySub, marginTop: 8 }]}>{ct(queued || endMode === 'repeat' ? END_TEXT[endMode].note : END_TEXT.stop.note)}</Text>
          {ragi.supported ? <Text style={[type.small, { color: t.onNavySub, marginTop: 4 }]}>Next {ragi.word.cap} starts that {ragi.word.one}’s recordings as the list; this choice then applies to them.</Text> : null}
        </View>
      ) : null}

      <View style={{ marginTop: 18, borderTopWidth: 1, borderTopColor: t.onNavySub, paddingTop: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 }}>
          <Icon name="moon-outline" size={16} color={t.accent} />
          <Text style={[typo('label', ct('Sleep timer')), { color: t.onNavy, flex: 1 }]}>{ct('Sleep timer')}</Text>
          {sleepEndsAt != null ? <Text style={[typo('label', ct('Stops in {time}')), { color: t.onNavySub }]} accessibilityLabel={ct('Stops in {n} minutes', { n: Math.ceil(sleepLeft / 60000) })}>{ct('Stops in {time}', { time: formatRemaining(sleepLeft) })}</Text> : null}
        </View>
        <Row gap={8}>
          <Pill label={ct('Off')} active={sleepEndsAt == null} onPress={() => setSleep(null)} accessibilityLabel={ct('Sleep timer off')} />
          {SLEEP_MINUTES.map((m) => (
            <Pill key={m} label={ct('{n} min', { n: m })} active={sleepMinutes === m} onPress={() => setSleep(m)} accessibilityLabel={ct('Stop playing after {n} minutes', { n: m })} />
          ))}
        </Row>
      </View>
    </Card>
  );
}

// The ragi list: every ragi in this collection, searchable. Choosing one starts their recordings.
function RagiPicker({ nav, onDone }: { nav: RagiNav; onDone: () => void }) {
  const t = useTheme();
  const ct = useChrome();
  const word = ct(nav.word.one);
  const [q, setQ] = React.useState('');
  const three = useContent().on('keypads');
  const rows = searchAny(three, q, (s) => filterRagis(nav.list, s));
  const none = ct('No {word} matches “{q}”.', { word, q });
  return (
    <View style={{ marginTop: 8, padding: 10, borderRadius: radius.card, borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)' }}>
      <TextBox value={q} onChangeText={setQ} placeholder={ct('Search {n} {word}', { n: nav.list.length, word })} placeholderTextColor={t.onNavySub}
        accessibilityLabel={ct('Search the {word} list', { word })} autoCorrect={false}
        style={{ minHeight: MIN_TOUCH, color: t.onNavy, fontFamily: fonts.body, fontSize: 16, borderBottomWidth: 1, borderBottomColor: t.onNavySub, paddingHorizontal: 4 }} />
      <LangHint color={t.onNavySub} />
      {!rows.length ? <Text style={[typo('small', none), { color: t.onNavySub, marginTop: 8 }]}>{none}</Text> : null}
      <View style={{ maxHeight: 320, marginTop: 4 }}>
        <ScrollView nestedScrollEnabled keyboardShouldPersistTaps="handled">
          {rows.map((r) => {
            const cur = nav.current?.id === r.id;
            return (
              <Pressable key={r.id} onPress={() => { if (!nav.shown(r)) nav.choose(r); onDone(); }} disabled={nav.busy} accessibilityRole="button" accessibilityState={{ selected: cur }}
                accessibilityLabel={`${ct(cur ? 'Playing now: {name}' : 'Play {name}', { name: r.name })}, ${ct(r.count === 1 ? '{n} recording' : '{n} recordings', { n: r.count })}`}
                style={({ pressed }) => [{ minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)' }, pressed && { opacity: 0.8 }]} {...pressedState(cur)}>
                <Text style={[typo('body', r.name), { color: cur ? t.accent : t.onNavy, flex: 1 }]} numberOfLines={2}>{r.name}</Text>
                <Text style={[type.small, { color: t.onNavySub }]}>{r.count}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
    </View>
  );
}

// The list to pick from. Memoised (the card re-renders on every player update) and shown as a window of QUEUE_WINDOW
// rows from just before the current one, with Show all, so a long Kirtan library list stays quick.
const QUEUE_WINDOW = 30;
const QueueList = React.memo(function QueueList({ queue, currentKey, onPick }: { queue: ListenItem[]; currentKey: string; onPick: (key: string) => void }) {
  const t = useTheme();
  const ct = useChrome();
  const [all, setAll] = React.useState(false);
  const pos = Math.max(0, queue.findIndex((q) => q.key === currentKey));
  const from = all ? 0 : Math.max(0, Math.min(pos - 3, queue.length - QUEUE_WINDOW));
  const rows = all ? queue : queue.slice(from, from + QUEUE_WINDOW);
  return (
    <View style={{ marginTop: 8 }}>
      {rows.map((q, j) => {
        const i = from + j;
        const cur = q.key === currentKey;
        return (
          <Pressable key={q.key} onPress={() => onPick(q.key)} accessibilityRole="button" accessibilityState={{ selected: cur }} {...pressedState(cur)}
            accessibilityLabel={`${ct(cur ? 'Playing now: {name}' : 'Play {name}', { name: q.title })}${q.artist ? `, ${q.artist}` : ''}`}
            style={({ pressed }) => [{ minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)' }, pressed && { opacity: 0.8 }]}>
            <Text style={[type.small, { color: t.onNavySub, width: 32, textAlign: 'right' }]}>{i + 1}</Text>
            <View style={{ flex: 1 }}>
              <Text style={[typo('body', q.title), { color: cur ? t.accent : t.onNavy }]} numberOfLines={1}>{q.title}</Text>
              {q.artist ? <Text style={[typo('small', q.artist), { color: t.onNavySub }]} numberOfLines={1}>{q.artist}</Text> : null}
            </View>
            {cur ? <Icon name="volume-high" size={16} color={t.accent} /> : null}
          </Pressable>
        );
      })}
      {!all && queue.length > rows.length ? (
        <Pressable onPress={() => setAll(true)} accessibilityRole="button" accessibilityLabel={ct('Show all {n} tracks', { n: queue.length })}
          style={{ minHeight: MIN_TOUCH, justifyContent: 'center' }}>
          <Text style={[typo('label', ct('Show all {n}', { n: queue.length })), { color: t.accent }]}>{ct('Show all {n}', { n: queue.length })}</Text>
        </Pressable>
      ) : null}
    </View>
  );
});
