// The official player of a link: used by the /view screen (app/view.tsx), by the in-page player (src/inpage/Sheet.tsx) and by
// the film of the app. A video stands large, the whole width of a phone (owner, 31 Dec 2026), and starts by itself only where
// the person's own press opened it (playNow); any other player waits for its own Play.
import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { Button, MIN_TOUCH, typo, useTheme } from '@/ui';
import { Icon } from '@/art/Icon';
import { LINK_TEXT, embedFailedFor, embedNoteFor, type NextVideo } from './logic';
import { useChrome, useSaid } from '@/chrome/useChrome';
import { embedFit, embedFor } from './embed';
import { useMiniPlayerSpace } from '@/listen/placement';
import OfficialEmbed from '@/listen/OfficialEmbed';

const WORDS = 72; // the line above a player of sound and the space around both
const ROW = 56; // a button under a video

// room: how tall a video may be, where the box around it takes its height from the video. next: the video after this one.
export function EmbedView({ url, title, onPressed, playNow, room, next }: { url: string; title: string; onPressed?: () => void; playNow?: boolean; room?: number; next?: NextVideo }) {
  const t = useTheme();
  const ct = useChrome();
  const say = useSaid();
  const { width } = useWindowDimensions();
  const e = embedFor(url)!;
  const video = e.kind === 'video';
  const [useAlt, setUseAlt] = useState(false);
  const [failed, setFailed] = useState(false);
  const [tries, setTries] = useState(0);
  const src = useAlt && e.alt ? e.alt.url : e.url;
  const [box, setBox] = useState({ w: 0, h: 0 }); // the room this view really has: beside the side menu, in the docked player
  const mini = useMiniPlayerSpace(); // the small player of a paused recording must not cover the video's own bar
  const under = (e.alt ? ROW : 0) + (next ? ROW : 0);
  const fit = video ? embedFit(e, box.w || width, room ?? (box.h && box.h - mini - under)) : embedFit(e, Math.min(box.w || width, 932) - 32, box.h && box.h - mini - WORDS);
  const note = say(embedNoteFor(e)), sorry = say(embedFailedFor(e));
  const other = useAlt ? (e.alt?.label === 'Live now' ? 'Latest videos' : 'Live now') : e.alt?.label;
  const swap = e.alt ? (
    <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', paddingHorizontal: video ? 8 : 0 }}>
      <Button title={ct(other!)} tone="ghost" icon="swap-horizontal"
        onPress={() => { setFailed(false); setUseAlt((v) => !v); }} accessibilityLabel={ct('Show {what}', { what: ct(useAlt ? 'the first player' : e.alt.label) })} />
    </View>
  ) : null;
  return (
    <ScrollView onLayout={(ev) => { const { width: w, height: h } = ev.nativeEvent.layout; setBox((b) => (b.w === w && b.h === h ? b : { w, h })); }}
      contentContainerStyle={video ? { paddingBottom: mini } : { padding: 16, paddingBottom: 16 + mini, gap: 12 }}>
      {note ? <Text testID="link-viewer-embed-note" style={[typo('small', note), { color: t.sub }]}>{note}</Text> : null}
      {video ? null : swap}
      {failed ? (
        <View testID="embed-failed" style={{ gap: 8, padding: video ? 16 : 0 }} accessibilityLiveRegion="polite">
          <Text style={[typo('body', sorry), { color: t.ink }]}>{sorry}</Text>
          <Button title={ct(LINK_TEXT.retry)} icon="refresh" tone="ghost" onPress={() => { setFailed(false); setTries((n) => n + 1); }} />
        </View>
      ) : (
        <View testID="link-viewer-embed" style={{ width: '100%', maxWidth: fit.width, alignSelf: 'center' }}>
          <OfficialEmbed key={`${src}#${tries}`} url={src} title={title} label={video ? ct('{title}: video', { title }) : ct(e.kind === 'map' ? '{site} map: {title}' : '{site} player: {title}', { site: e.provider, title })} height={fit.height} onFailed={() => setFailed(true)} onPressed={onPressed} playNow={playNow} />
        </View>
      )}
      {video ? swap : null}
      {next ? (
        <Pressable testID="next-video" onPress={next.go} accessibilityRole="button" accessibilityLabel={ct('Next: {title}', { title: next.title })}
          style={({ pressed }) => ({ minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 4, backgroundColor: pressed ? t.sand : 'transparent' })}>
          <Icon name="play-skip-forward" size={20} color={t.icon} />
          <Text numberOfLines={2} style={[typo('label', ct('Next: {title}', { title: next.title })), { color: t.ink, flex: 1 }]}>{ct('Next: {title}', { title: next.title })}</Text>
        </Pressable>
      ) : null}
    </ScrollView>
  );
}
