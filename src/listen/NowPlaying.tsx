// The player card: the player's own page (app/player.tsx), the top of the Listen tab, and the screens of one recording
// (karaoke, Sehaj Paath, Vyakhya, a radio station). The daily controls show, Volume and Sleep timer among them; the list,
// the ragi, what happens at the end, the lit words and their tools are under More options (critique M16). `words`: a screen that is about the words
// (karaoke, Sehaj Paath) shows them without More. `page`: the player's own page, with the way back to the recording's list.
import React from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { Button, Card, GURMUKHI_LINE, MIN_TOUCH, Row, fonts, hasGurmukhi, type, typo, useTheme, radius } from '@/ui';
import { Icon, type IconName } from '@/art/Icon';
import { ArchCrown } from '@/art';
import { useListen, SEEK_SECONDS } from './PlayerProvider';
import { END_MODES, END_MODES_ALL, END_TEXT, SEEK_TEXT, modeOff } from './queue';
import { useRagi, type RagiNav, type RagiPage } from './useRagi';
import { filterRagis } from './ragi';
import { Dropdown, type Choice } from '@/dropdown/Dropdown';
import { searchAny } from '@/keyboard/logic';
import { useContent } from '@/content';
import { useChrome, useHeaderTitle } from '@/chrome/useChrome';
import { trNote, trRagiLine } from './say';
import { useLines, useTextScale } from '@/display/lines';
import { useTitles } from '@/titles/useTitles';
import { creditIn } from '@/library/logic';
import type { ListenItem } from './logic';
import { useNow } from './hooks';
import { router } from 'expo-router';
import { playerHome } from './home';
import SeekBar from './SeekBar';
import { VolumeButton, VolumePanel } from './VolumeControl';
import SyncedText from '@/library/SyncedText';
import { lazyPiece } from '@/page/LazyPage';
import { sing } from '@/page/areas';
import OpenKaraoke from '@/library/OpenKaraoke';
import { NitnemAddButton } from '@/favourites/NitnemFolder';
import { PLAY_TEXT, SLEEP_MINUTES, formatRemaining, friendlyError, isRecording, phaseLabel, subtitle } from './logic';
import { openLink } from '@/links/open';
import { pressedState } from '@/a11y';
import { isDeadHere } from '@/links/useWebDead';
import { useHideDevNotes } from '@/devnotes/useHideDevNotes';

// The kirtan lines bring the practice tools and the harmonium with them, so on the website they load with the first recording.
const KirtanLines = lazyPiece(() => sing((m) => m.KirtanLines), true);

export default function NowPlaying({ ragiPage, words, page }: { ragiPage?: RagiPage; words?: boolean; page?: boolean } = {}) {
  const t = useTheme();
  const ct = useChrome();
  const tr = useHeaderTitle();
  const { tt, flag } = useTitles();
  const { item, phase, error, stalled, retrying, currentTime, duration, sleepEndsAt, sleepMinutes, sleptAt, toggle, stop, retry, seekBy, seekTo, setSleep, hasNext, hasPrev, next, prev, queue, endMode, setEndMode, repeatAll, note, playAt, collection } = useListen();
  const now = useNow(sleepEndsAt != null);
  const [showQueue, setShowQueue] = React.useState(false);
  const [showVolume, setShowVolume] = React.useState(false);
  const [showSleep, setShowSleep] = React.useState(false);
  const [more, setMore] = React.useState(false);
  const { on: feature } = useContent();
  const hideDev = useHideDevNotes(); // the raw words of an error are for the people who build the app
  // The narrowest phones, and large app text: five buttons do not fit in one row, so the 10-second pair has its own.
  const lines = useLines(); // at large app text a title is never cut
  const tight = useWindowDimensions().width / useTextScale() < 350;
  const ragi = useRagi(ragiPage);
  // Turning Shuffle or Repeat off goes back to Play next (src/listen/queue.ts modeOff).
  const off = modeOff(collection);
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

  const home = page ? playerHome(item, { listen: feature('listen'), library: feature('library') }) : '';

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
  // At the start of a label: Ragi in English. Punjabi and Hindi have no capital letters, so theirs is the same word.
  const ragiCap = ragiWord === ragi.word.one ? ragi.word.cap : ragiWord;
  const ragiNote = (text: string, live = false, top = 6) => <Text accessibilityLiveRegion={live ? 'polite' : undefined} style={[typo('small', text), { color: t.onNavySub, marginTop: top, textAlign: 'center' }]}>{text}</Text>;
  // Shabad for kirtan, track for everything else (the same Next / Previous, named for what it skips).
  const skip = collection === 'kirtan' || collection === 'karaoke' ? { one: 'Shabad' } : { one: 'recording' };
  // Back 10 sec / Forward 10 sec: compact, the words wrap inside a narrow button so row 2 fits a 360 px phone, and the number
  // stays beside its unit.
  const seekBtn = (label: string, a11y: string, onPress: () => void, disabled?: boolean) => (
    <Pressable key={label} onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={a11y} accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => [{ flex: 1, minWidth: 52, maxWidth: tight ? 220 : 76, minHeight: MIN_TOUCH + 4, paddingHorizontal: 4, borderRadius: radius.control, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: t.onNavySub, opacity: disabled ? 0.4 : 1 }, pressed && { opacity: 0.85 }]}>
      <Text style={[typo('small', ct(label)), { color: t.onNavy, textAlign: 'center', fontWeight: '600' }]}>{ct(label).replace(/ (?=\S+$)/, '\u00a0')}</Text>
    </Pressable>
  );
  const seekBack = seekBtn(SEEK_TEXT.back, ct(SEEK_TEXT.backLabel), () => seekBy(-SEEK_SECONDS), duration <= 0);
  const seekOn = seekBtn(SEEK_TEXT.forward, ct(SEEK_TEXT.forwardLabel), () => seekBy(SEEK_SECONDS), duration <= 0);
  const sleepWords = sleepEndsAt != null ? ct('Stops in {time}', { time: formatRemaining(sleepLeft) }) : ct('Sleep timer');
  const sleepButton = (
    <Pressable onPress={() => { setShowSleep(!showSleep); setShowVolume(false); }} accessibilityRole="button" accessibilityState={{ expanded: showSleep }} aria-expanded={showSleep}
      accessibilityLabel={sleepEndsAt != null ? `${ct('Sleep timer')}, ${ct('Stops in {n} minutes', { n: Math.ceil(sleepLeft / 60000) })}` : ct('Sleep timer')}
      style={({ pressed }) => [{ minHeight: MIN_TOUCH, paddingHorizontal: 12, borderRadius: radius.chip, flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: showSleep ? t.accent : t.onNavySub, backgroundColor: showSleep ? t.accent : 'transparent' }, pressed && { opacity: 0.85 }]}>
      <Icon name="moon-outline" size={18} color={showSleep ? t.onAccent : t.onNavy} />
      <Text style={[typo('label', sleepWords), { color: showSleep ? t.onAccent : t.onNavy }]}>{sleepWords}</Text>
    </Pressable>
  );
  const sleepPanel = (
    <View style={{ marginTop: 12 }}>
      <Text style={[typo('small', ct('It stops by itself after the time you choose.')), { color: t.onNavySub, marginBottom: 10, textAlign: 'center' }]}>{ct('It stops by itself after the time you choose.')}</Text>
      <Row gap={8} style={{ justifyContent: 'center' }}>
        {modeBtn(ct('Off'), ct('Sleep timer off'), () => setSleep(null), sleepEndsAt == null)}
        {SLEEP_MINUTES.map((m) => modeBtn(ct('{n} min', { n: m }), ct('Stop playing after {n} minutes', { n: m }), () => setSleep(m), sleepMinutes === m))}
      </Row>
    </View>
  );
  // Words lit in time, the kirtan lines with their practice tools, and the way to the karaoke screen.
  const texts = (
    <>
      {item.kind === 'library' || item.kind === 'sehaj' ? <SyncedText /> : null}
      {item.kind === 'library' ? <KirtanLines /> : null}
      {item.kind === 'library' ? <OpenKaraoke /> : null}
    </>
  );
  // Play / Pause stays in reach while the ragi list is open over the card (critique L13).
  const playBar = (
    <Pressable onPress={toggle} accessibilityRole="button" accessibilityLabel={`${ct(phase === 'error' ? 'Retry' : on ? 'Pause' : 'Play')}: ${shown}`}
      style={({ pressed }) => [{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, backgroundColor: t.navy }, pressed && { opacity: 0.85 }]}>
      <Icon name={phase === 'error' ? 'refresh' : on ? 'pause' : 'play'} size={22} color={t.onNavy} />
      <Text numberOfLines={1} style={[typo('label', shown), { color: t.onNavy, flex: 1 }]}>{shown}</Text>
    </Pressable>
  );

  // Amritvela Trust is an organisation's name: kept as written. Sehaj Paath is a screen name, so it follows the top bar.
  const kindLabel = item.kind === 'amritvela' ? 'Amritvela Trust' : item.kind === 'sehaj' ? tr('Sehaj Paath') : item.kind === 'sangrand' ? ct('Sangrand') : item.kind === 'hukamnama' ? ct('Hukamnama') : ct(item.kind === 'vyakhya' ? 'Vyakhya' : !kirtan ? 'Live radio' : collection === 'paath' ? 'Paath' : collection === 'other' ? 'Recording' : 'Kirtan');
  const credit = creditIn(item.credit ?? '', ct);
  return (
    <Card tone="navy" style={{ marginBottom: 20 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Icon name={kirtan ? 'musical-notes-outline' : 'radio-outline'} size={18} color={t.accent} />
        <Text style={[typo('label', kindLabel), { color: t.onNavySub, flex: 1 }]}>{kindLabel}</Text>
        <Pressable onPress={stop} accessibilityRole="button" accessibilityLabel={ct('Stop and close player')} hitSlop={8}
          style={({ pressed }) => ({ minWidth: MIN_TOUCH, minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 6, opacity: pressed ? 0.85 : 1 })}>
          <Text style={[typo('label', ct('Close')), { color: t.onNavy }]}>{ct('Close')}</Text>
          <Icon name="close" size={22} color={t.onNavy} />
        </Pressable>
      </View>
      <ArchCrown style={{ maxWidth: 200, alignSelf: 'center', marginTop: 8, marginBottom: 4 }} />
      <Text style={[typo('title', shown), { color: t.onNavy, textAlign: 'center' }]} numberOfLines={lines(3)}>{shown}</Text>
      {item.kind === 'library' && flag('track', item.id, item.title) ? <Text style={[typo('small', flag('track', item.id, item.title)), { color: t.onNavySub, textAlign: 'center' }]}>{flag('track', item.id, item.title)}</Text> : null}
      <Text style={[typo('small', subtitle(item, ct)), { color: t.onNavySub, marginTop: 2, textAlign: 'center' }]} numberOfLines={lines(2)}>{subtitle(item, ct)}</Text>
      {item.kind === 'library' && (item.artistGurmukhi || item.author) ? (
        // The singer's Gurmukhi name sits inside this one line, so the line takes the Gurmukhi line height.
        <Text style={[type.small, { color: t.onNavySub, marginTop: 2, textAlign: 'center', lineHeight: (item.artist && item.artistGurmukhi) || hasGurmukhi(item.author) ? GURMUKHI_LINE(type.small.fontSize) : type.small.lineHeight }]} numberOfLines={1}>
          {item.artist && item.artistGurmukhi ? <Text style={{ fontFamily: fonts.gurmukhi }}>{item.artistGurmukhi}</Text> : null}
          {item.artist && item.artistGurmukhi && item.author ? ' · ' : ''}
          {item.author ? ct('Bani: {author}', { author: item.author }) : ''}
        </Text>
      ) : null}

      <View accessibilityLiveRegion="polite" style={{ marginTop: 12, alignItems: 'center' }}>
        {phase === 'error' ? (
          <View style={{ gap: 6 }}>
            <Text style={[typo('bodyStrong', ct(phaseLabel.error)), { color: t.accent }]}>{ct(phaseLabel.error)}</Text>
            <Text style={[typo('body', ct(PLAY_TEXT.failed)), { color: t.onNavy }]}>{ct(station ? (retrying ? PLAY_TEXT.retrying : PLAY_TEXT.failed) : friendlyError(error, item.kind))}</Text>
            {!hideDev && error && error !== 'timeout' ? <Text style={[typo('small', ct('Details:')), { color: t.onNavySub }]} numberOfLines={2}>{ct('Details:')} {error}</Text> : null}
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
          another track is kept apart from seeking inside this one, and is not there without a list to skip in. The lock screen shows
          seek back / forward only (expo-audio), never ragi. A recording that failed has Try again in words instead. */}
      {phase === 'error' ? <Button title={ct('Try again')} tone="accent" icon="refresh" onPress={retry} style={{ marginTop: 16, minHeight: 56 }} /> : <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: kirtan && !tight ? 'space-between' : 'center', gap: tight ? 12 : 4, marginTop: 16, width: '100%', maxWidth: 440, alignSelf: 'center' }}>
        {kirtan && !tight ? seekBack : null}
        {queued ? round('play-skip-back', ct(`Previous ${skip.one}`), prev, false, !hasPrev && currentTime <= 3) : null}
        {round(on ? 'pause' : 'play', ct(on ? 'Pause' : 'Play'), toggle, true)}
        {queued ? round('play-skip-forward', ct(`Next ${skip.one}`), next, false, !hasNext) : null}
        {kirtan && !tight ? seekOn : null}
      </View>}
      {kirtan && tight ? <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 12, marginTop: 8 }}>{seekBack}{seekOn}</View> : null}

      {/* What is on, in words, while its control is under More. */}
      {kirtan && ((endMode === 'shuffle' && queued) || endMode === 'repeat') ? (
        <Text style={[typo('small', ct('Repeat on')), { color: t.onNavySub, marginTop: 8, textAlign: 'center' }]}>{ct(endMode === 'shuffle' ? 'Shuffle on' : 'Repeat on')}</Text>
      ) : null}
      {ragi.message ? ragiNote(trRagiLine(ct, ragi.message), true) : null}
      {note ? <Text accessibilityLiveRegion="polite" style={[typo('small', trNote(ct, note)), { color: t.onNavySub, marginTop: 10, textAlign: 'center' }]}>{trNote(ct, note)}</Text> : null}
      {/* Volume and the sleep timer, the two people use every day: one press each, their panel right under them. */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 16 }}>
        <VolumeButton open={showVolume} onPress={() => { setShowVolume(!showVolume); setShowSleep(false); }} />
        {sleepButton}
      </View>
      {showVolume ? <VolumePanel /> : null}
      {showSleep ? sleepPanel : null}
      {phase !== 'error' && stalled ? <Button title={ct('Try again')} tone="ghost" icon="refresh" onPress={retry} style={{ marginTop: 16 }} /> : null}
      {phase === 'error' && queued && hasNext ? <Button title={ct('Play the next recording')} tone="ghost" icon="play-skip-forward" onPress={next} style={{ marginTop: 8 }} /> : null}
      {/* No page link when something fails: a source that does not play here is never opened instead (owner v5, part 1.4). */}
      {!station && item.kind !== 'kirtan' && item.kind !== 'radio' && item.credit ? <Text style={[typo('small', credit), { color: t.onNavySub, marginTop: 12 }]}>{credit}</Text> : null}
      {station ? <Text style={[typo('small', credit), { color: t.onNavySub, marginTop: 12 }]}>{credit}</Text> : null}
      {words ? texts : null}

      {/* Everything else sits under More options, so the card shows nine controls: Close, Back, Previous, Play, Next, Forward,
          Volume, Sleep timer and More options (critique M16). */}
      <Pressable onPress={() => setMore(!more)} accessibilityRole="button" accessibilityLabel={ct(more ? 'Fewer options' : 'More options')} accessibilityState={{ expanded: more }} aria-expanded={more}
        style={({ pressed }) => [{ minHeight: MIN_TOUCH, marginTop: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderTopWidth: 1, borderTopColor: t.onNavySub }, pressed && { opacity: 0.85 }]}>
        <Text style={[typo('label', ct(more ? 'Fewer options' : 'More options')), { color: t.onNavy }]}>{ct(more ? 'Fewer options' : 'More options')}</Text>
        <Icon name={more ? 'chevron-up' : 'chevron-down'} size={18} color={t.onNavy} />
      </Pressable>
      {more ? (
        <>
          {/* The list this one is in: open it to pick another. */}
          {kirtan && queued ? (
            <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 12 }}>
              {textBtn(showQueue ? ct('Hide the list') : pos >= 0 ? ct('See the list ({pos} of {total})', { pos: pos + 1, total: queue.length }) : ct('See the list ({total})', { total: queue.length }), showQueue ? ct('Hide the list of recordings') : ct('Show the {n} recordings in this list to pick one', { n: queue.length }), () => setShowQueue(!showQueue), false, showQueue)}
            </View>
          ) : null}
          {kirtan && queued && showQueue ? <QueueList queue={queue} currentKey={item.key} onPick={playAt} /> : null}
          {/* The ragi, and Previous Ragi / Next Ragi in words, so they are never taken for the Shabad skip above. */}
          {ragi.supported ? (
            <View style={{ marginTop: 4 }}>
              <RagiPicker nav={ragi} subtitleText={subtitle(item, ct)} bar={playBar} />
              <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8, flexWrap: 'wrap' }}>
                {textBtn(ct('Previous {cap}', { cap: ragiCap }), ct(ragi.prevFrom === 'list' ? 'Previous {word}: play the {word} before this one in the list' : 'Previous {word}: play the {word} heard before', { word: ragiWord }), ragi.prev, !ragi.prevOn)}
                {textBtn(ct('Next {cap}', { cap: ragiCap }), ct(endMode === 'shuffle' ? 'Next {word}: play a different {word}, picked at random' : 'Next {word}: play a different {word}, next in the list', { word: ragiWord }), ragi.next, !ragi.on)}
              </View>
              {ragi.busy ? ragiNote(ct('Loading the {word}’s recordings…', { word: ragiWord })) : null}
              {ragi.reason ? ragiNote(trRagiLine(ct, ragi.reason)) : null}
            </View>
          ) : item.kind === 'library' && ragi.reason ? ragiNote(trRagiLine(ct, ragi.reason), false, 4) : null}

          {kirtan ? (
            <View style={{ marginTop: 14 }}>
              <Text style={[typo('label', ct('When this ends')), { color: t.onNavy, marginBottom: 10 }]}>{ct('When this ends')}</Text>
              {/* One choice, shown as radio buttons: the only place for Shuffle and Repeat. A single track (no list) can only
                  repeat or stop. */}
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }} accessibilityRole="radiogroup">
                {(queued ? (repeatAll ? END_MODES_ALL : END_MODES) : (['repeat', 'stop'] as const)).map((m) => {
                  const sel = queued ? endMode === m : (m === 'repeat') === (endMode === 'repeat');
                  return modeBtn(END_TEXT[m].label, `${ct('When this ends')}: ${ct(END_TEXT[m].label)}. ${ct(END_TEXT[m].note)}`, () => setEndMode(!queued && m === 'stop' ? off : m), sel);
                })}
              </View>
              <Text style={[typo('small', ct(END_TEXT.stop.note)), { color: t.onNavySub, marginTop: 8 }]}>{ct(queued || endMode === 'repeat' ? END_TEXT[endMode].note : END_TEXT.stop.note)}</Text>
            </View>
          ) : null}

          {words ? null : texts}
          {item.kind === 'library' ? <View style={{ alignItems: 'center', marginTop: 12 }}><NitnemAddButton navy track={{ id: item.id, title: item.title, artist: item.artist }} /></View> : null}
          {siteLink ? (
            // The station's own site (small, beside nothing else: its credit is on the card above).
            <Pressable onPress={() => openLink(item.page!, { title: item.title })} accessibilityRole="link" accessibilityLabel={`${ct(PLAY_TEXT.openOnSite)}: ${shown}`}
              style={{ minHeight: MIN_TOUCH, marginTop: 12, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, borderRadius: radius.chip, borderWidth: 1, borderColor: t.onNavySub }}>
              <Icon name="open-outline" size={16} color={t.onNavy} />
              <Text style={[typo('label', ct(PLAY_TEXT.openOnSite)), { color: t.onNavy }]}>{ct(PLAY_TEXT.openOnSite)}</Text>
            </Pressable>
          ) : null}
          {home ? <Button title={ct('Open the page it came from')} tone="ghost" icon="chevron-forward" onPress={() => router.navigate(home as never)} style={{ marginTop: 12 }} /> : null}
        </>
      ) : null}
    </Card>
  );
}

// The ragi box: every ragi in this collection, searchable in three scripts. Choosing one starts their recordings.
function RagiPicker({ nav, subtitleText, bar }: { nav: RagiNav; subtitleText: string; bar: React.ReactNode }) {
  const ct = useChrome();
  const word = ct(nav.word.one); // Punjabi and Hindi have no capital letters: the same word as inside a sentence
  const three = useContent().on('keypads');
  const byId = React.useMemo(() => new Map(nav.list.map((r) => [r.id, r])), [nav.list]);
  const choices = React.useMemo(() => nav.list.map((r) => ({ value: r.id, label: r.name, detail: String(r.count) })), [nav.list]);
  const find = React.useCallback((all: Choice<string>[], q: string) => {
    const ids = new Set(searchAny(three, q, (s) => filterRagis(nav.list, s)).map((r) => r.id));
    return all.filter((c) => ids.has(c.value));
  }, [nav.list, three]);
  return (
    <View style={{ marginVertical: 6 }}>
      <Dropdown
        label={word === nav.word.one ? nav.word.cap : word}
        placeholder={subtitleText}
        value={nav.current && byId.has(nav.current.id) ? nav.current.id : null}
        choices={choices}
        filter={find}
        disabled={nav.busy}
        searchable
        bar={bar}
        onChange={(id) => { const r = byId.get(id); if (r && !nav.shown(r)) nav.choose(r); }}
      />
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
        <Pressable onPress={() => setAll(true)} accessibilityRole="button" accessibilityLabel={ct('Show all {n} recordings', { n: queue.length })}
          style={{ minHeight: MIN_TOUCH, justifyContent: 'center' }}>
          <Text style={[typo('label', ct('Show all {n}', { n: queue.length })), { color: t.accent }]}>{ct('Show all {n}', { n: queue.length })}</Text>
        </Pressable>
      ) : null}
    </View>
  );
});
