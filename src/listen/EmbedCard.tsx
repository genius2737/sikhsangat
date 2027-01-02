// The card that holds a station's official embed player (feat_radio), on the Listen tab and the Radio screen: the
// station name, its Source credit, the player frame and Close (no Open on site: nothing leaves the app, 30 Nov 2026).
// If the frame fails to load, a plain message replaces it and the failure is counted for the dashboard (report.ts).
import React, { useEffect, useState } from 'react';
import { Platform, Pressable, Text, View, useWindowDimensions } from 'react-native';
import { Button, Card, MIN_TOUCH, type, typo, useTheme } from '@/ui';
import { Icon } from '@/art/Icon';
import { useScrollTop } from '@/scrollTop';
import OfficialEmbed from './OfficialEmbed';
import { PLAY_TEXT } from './logic';
import { useChrome } from '@/chrome/useChrome';

const EMBED_VOLUME_NOTE = "To make it louder, use your phone's own buttons.";
const OFF_AIR = 'This station is not live right now. It is offered again in an hour.';
import { reportFailure } from './report';
import { useListen } from './PlayerProvider';
import { SaveButton } from '@/favourites/FavSheet';
import { saveLink } from '@/favourites/recordings';
import { VolumeButton, VolumePanel } from './VolumeControl';
import { embedSupportOf } from './volume';
import { markOffAir } from './useUnavailable';
import { isAllowedEmbed, isYoutubeEmbed } from '@/links/embed';
import LivePlayer from '@/amritvela/Player';
import type { LiveReport } from '@/amritvela/logic';
import { isLiveEmbed, RADIO_VOLUME_TEXT, radioVolumeMode, withJsApi } from '@/radio/logic';

export type EmbedStation = { list: 'radio' | 'kirtan'; id: string; title: string; credit: string; embed: string; url: string; kept?: string; saveKey?: string }; // kept: the source's own title, where `title` is that name in the app language; saveKey: a station's own favourite key (one for all its sound qualities)

// volumeOn: feat_radio_volume. Off, the card is exactly as before.
export default function EmbedCard({ station, onClose, volumeOn }: { station: EmbedStation; onClose: () => void; volumeOn?: boolean }) {
  const t = useTheme();
  const ct = useChrome();
  const { width } = useWindowDimensions();
  const { appVolume, muted, volumeSupport } = useListen();
  const [showVolume, setShowVolume] = useState(false);
  // It opens at the top of the page: a station pressed further down seemed to do nothing.
  const toTop = useScrollTop();
  useEffect(() => { toTop(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const mode = radioVolumeMode(!!volumeOn, { embed: station.embed }, Platform.OS);
  const support = embedSupportOf('YouTube', Platform.OS, volumeSupport);
  const ytLevel = mode === 'youtube' ? (muted ? 0 : support === 'full' ? Math.round(appVolume * 100) : 100) : undefined;
  const [failed, setFailed] = useState(false);
  const [tries, setTries] = useState(0); // Try again: a new frame each time
  // A YouTube live station (critique M18): the player page says when the channel is not live. The card then says so, the
  // station is left out of the lists for an hour and then offered again, so its link is checked again each hour.
  const live = isAllowedEmbed(station.embed) && isLiveEmbed(station.embed) ? withJsApi(station.embed) : '';
  const video = isYoutubeEmbed(station.embed); // a picture: large, and playing from the press on the station's row
  const [offAir, setOffAir] = useState(false);
  const hear = (r: LiveReport) => {
    if (r === 'failed') fail();
    if (r !== 'offair' || offAir) return;
    setOffAir(true);
    markOffAir(station.list, station.id);
    reportFailure({ list: station.list, id: station.id }, 'offair');
  };
  const fail = () => {
    if (failed) return;
    setFailed(true);
    reportFailure({ list: station.list, id: station.id }, 'embed');
  };
  return (
    <Card tone="navy" style={{ marginBottom: 20 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Icon name="radio-outline" size={18} color={t.accent} />
        <Text style={[typo('label', ct('Live radio')), { color: t.onNavySub, flex: 1 }]}>{ct('Live radio')}</Text>
        <SaveButton onNavy name={station.title} item={station.list === 'radio' ? { key: station.saveKey || `radio:${station.id}`, title: station.title } : saveLink(station.embed || station.url, station.kept || station.title)} />
        <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel={ct("Close the station's player")} hitSlop={8}
          style={{ minWidth: MIN_TOUCH, minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 6 }}>
          <Text style={[typo('label', ct('Close')), { color: t.onNavy }]}>{ct('Close')}</Text>
          <Icon name="close" size={22} color={t.onNavy} />
        </Pressable>
      </View>
      <Text style={[typo('title', station.title), { color: t.onNavy }]} numberOfLines={3}>{station.title}</Text>
      <View accessibilityLiveRegion="polite" style={{ marginTop: 12 }}>
        {offAir ? <Text style={[typo('body', ct(OFF_AIR)), { color: t.onNavy }]}>{ct(OFF_AIR)}</Text> : failed ? (
          <>
            <Text style={[typo('body', ct(PLAY_TEXT.embedFailed)), { color: t.onNavy }]}>{ct(PLAY_TEXT.embedFailed)}</Text>
            {/* The words say try again: this loads the station's player afresh (a new frame). */}
            <Button title={ct('Try again')} tone="ghost" icon="refresh" onPress={() => { setFailed(false); setTries((n) => n + 1); }} style={{ marginTop: 12 }} />
          </>
        ) : (
          <>
            {video ? null : <Text style={[typo('small', ct(PLAY_TEXT.embedNote)), { color: t.onNavySub, marginBottom: 8 }]}>{ct(PLAY_TEXT.embedNote)}</Text>}
            {mode === 'youtube' ? (
              <View testID="radio-embed-volume" style={{ marginBottom: 8 }}>
                <VolumeButton open={showVolume} onPress={() => setShowVolume(!showVolume)} support={support} />
                {showVolume ? <VolumePanel showEven={false} support={support} note={ct("Sets the volume of this station. Not your phone's volume.")} /> : null}
              </View>
            ) : mode === 'own' ? (
              <Text testID="radio-embed-volume-own" style={[typo('small', ct(RADIO_VOLUME_TEXT.own)), { color: t.onNavySub, marginBottom: 8 }]}>{ct(RADIO_VOLUME_TEXT.own)}</Text>
            ) : (
              /* A station's own frame offers no volume API we can use, so the app's Volume does not reach it (request A). */
              <Text testID="embed-volume-note" style={[typo('small', ct(EMBED_VOLUME_NOTE)), { color: t.onNavySub, marginBottom: 8 }]}>{ct(EMBED_VOLUME_NOTE)}</Text>
            )}
            {/* A video takes the whole width of the card on a phone, over the card's own margin. */}
            <View style={video && width < 700 ? { marginHorizontal: -18 } : { width: '100%', maxWidth: 960, alignSelf: 'center' }}>
              {live ? <LivePlayer key={tries} live={live} label={ct('{title}: video', { title: station.title })} volume={ytLevel ?? 100} onReport={hear} /> : <OfficialEmbed key={tries} url={mode === 'youtube' ? withJsApi(station.embed) : station.embed} title={station.title} onFailed={fail} playNow={video} label={video ? ct('{title}: video', { title: station.title }) : undefined} {...(mode === 'youtube' ? { youtubeVolume: ytLevel } : {})} />}
            </View>
          </>
        )}
      </View>
    </Card>
  );
}
