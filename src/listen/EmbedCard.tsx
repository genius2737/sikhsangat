// The card that holds a station's official embed player (feat_radio), on the Listen tab and the Radio screen: the
// station name, its Source credit, the player frame and Close (no Open on site: nothing leaves the app, 30 Nov 2026).
// If the frame fails to load, a plain message replaces it and the failure is counted for the dashboard (report.ts).
import React, { useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import { Button, Card, MIN_TOUCH, type, typo, useTheme } from '@/ui';
import { Icon } from '@/art/Icon';
import OfficialEmbed from './OfficialEmbed';
import { PLAY_TEXT, sourceLine } from './logic';
import { reportFailure } from './report';
import { useListen } from './PlayerProvider';
import { VolumeButton, VolumePanel } from './VolumeControl';
import { embedSupportOf } from './volume';
import { RADIO_VOLUME_TEXT, radioVolumeMode, withJsApi } from '@/radio/logic';

export type EmbedStation = { list: 'radio' | 'kirtan'; id: string; title: string; credit: string; embed: string; url: string };

// volumeOn: feat_radio_volume. Off, the card is exactly as before.
export default function EmbedCard({ station, onClose, volumeOn }: { station: EmbedStation; onClose: () => void; volumeOn?: boolean }) {
  const t = useTheme();
  const { appVolume, muted, volumeSupport } = useListen();
  const [showVolume, setShowVolume] = useState(false);
  const mode = radioVolumeMode(!!volumeOn, { embed: station.embed }, Platform.OS);
  const support = embedSupportOf('YouTube', Platform.OS, volumeSupport);
  const ytLevel = mode === 'youtube' ? (muted ? 0 : support === 'full' ? Math.round(appVolume * 100) : 100) : undefined;
  const [failed, setFailed] = useState(false);
  const [tries, setTries] = useState(0); // Try again: a new frame each time
  const fail = () => {
    if (failed) return;
    setFailed(true);
    reportFailure({ list: station.list, id: station.id }, 'embed');
  };
  return (
    <Card tone="navy" style={{ marginBottom: 20 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Icon name="radio-outline" size={18} color={t.accent} />
        <Text style={[type.label, { color: t.onNavySub, flex: 1 }]}>Official player</Text>
        <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close the station's player" hitSlop={8} style={{ minWidth: MIN_TOUCH, minHeight: MIN_TOUCH, alignItems: 'flex-end', justifyContent: 'center' }}>
          <Icon name="close" size={22} color={t.onNavySub} />
        </Pressable>
      </View>
      <Text style={[typo('title', station.title), { color: t.onNavy }]} numberOfLines={2}>{station.title}</Text>
      {station.credit ? <Text style={[type.small, { color: t.onNavySub, marginTop: 2 }]}>{sourceLine(station.credit)}</Text> : null}
      <View accessibilityLiveRegion="polite" style={{ marginTop: 12 }}>
        {failed ? (
          <>
            <Text style={[type.body, { color: t.onNavy }]}>{PLAY_TEXT.embedFailed}</Text>
            {/* The words say try again: this loads the station's player afresh (a new frame). */}
            <Button title="Try again" tone="ghost" icon="refresh" onPress={() => { setFailed(false); setTries((n) => n + 1); }} style={{ marginTop: 12 }} />
          </>
        ) : (
          <>
            <Text style={[type.small, { color: t.onNavySub, marginBottom: 8 }]}>{PLAY_TEXT.embedNote}</Text>
            {mode === 'youtube' ? (
              <View testID="radio-embed-volume" style={{ marginBottom: 8 }}>
                <VolumeButton open={showVolume} onPress={() => setShowVolume(!showVolume)} support={support} />
                {showVolume ? <VolumePanel showEven={false} support={support} note="Sets YouTube's own player volume for this station. Not your phone's volume." /> : null}
              </View>
            ) : mode === 'own' ? (
              <Text testID="radio-embed-volume-own" style={[type.small, { color: t.onNavySub, marginBottom: 8 }]}>{RADIO_VOLUME_TEXT.own}</Text>
            ) : (
              /* A station's own frame offers no volume API we can use, so the app's Volume does not reach it (request A). */
              <Text testID="embed-volume-note" style={[type.small, { color: t.onNavySub, marginBottom: 8 }]}>Volume: use the station player's own control or your phone's buttons. The app's Volume button does not reach this player.</Text>
            )}
            <OfficialEmbed key={tries} url={mode === 'youtube' ? withJsApi(station.embed) : station.embed} title={station.title} onFailed={fail} {...(mode === 'youtube' ? { youtubeVolume: ytLevel } : {})} />
          </>
        )}
      </View>
    </Card>
  );
}
