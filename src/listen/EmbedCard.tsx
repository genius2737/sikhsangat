// The card that holds a station's official embed player (feat_radio), on the Listen tab and the Radio screen: the
// station name, its Source credit, the player frame, Open on site and Close. If the frame fails to load, a plain
// message with Open on site replaces it and the failure is counted for the dashboard (report.ts).
import React, { useState } from 'react';
import { Linking, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, MIN_TOUCH, type, useTheme } from '@/ui';
import OfficialEmbed from './OfficialEmbed';
import { PLAY_TEXT, sourceLine } from './logic';
import { reportFailure } from './report';

export type EmbedStation = { list: 'radio' | 'kirtan'; id: string; title: string; credit: string; embed: string; url: string };

export default function EmbedCard({ station, onClose }: { station: EmbedStation; onClose: () => void }) {
  const t = useTheme();
  const [failed, setFailed] = useState(false);
  const fail = () => {
    if (failed) return;
    setFailed(true);
    reportFailure({ list: station.list, id: station.id }, 'embed');
  };
  const open = () => Linking.openURL(station.url).catch(() => {});
  return (
    <Card tone="navy" style={{ marginBottom: 20 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Ionicons name="radio" size={16} color={t.accent} />
        <Text style={[type.overline, { color: t.onNavySub, flex: 1 }]}>OFFICIAL PLAYER</Text>
        <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close the station's player" hitSlop={8} style={{ minWidth: MIN_TOUCH, minHeight: MIN_TOUCH, alignItems: 'flex-end', justifyContent: 'center' }}>
          <Ionicons name="close" size={22} color={t.onNavySub} />
        </Pressable>
      </View>
      <Text style={[type.title, { color: t.onNavy }]} numberOfLines={2}>{station.title}</Text>
      {station.credit ? <Text style={[type.small, { color: t.onNavySub, marginTop: 2 }]}>{sourceLine(station.credit)}</Text> : null}
      <View accessibilityLiveRegion="polite" style={{ marginTop: 12 }}>
        {failed ? (
          <Text style={[type.body, { color: t.onNavy }]}>{PLAY_TEXT.embedFailed}</Text>
        ) : (
          <>
            <Text style={[type.small, { color: t.onNavySub, marginBottom: 8 }]}>{PLAY_TEXT.embedNote}</Text>
            <OfficialEmbed url={station.embed} title={station.title} onFailed={fail} />
          </>
        )}
      </View>
      <Button title={PLAY_TEXT.openOnSite} tone="ghost" icon="open-outline" onPress={open} style={{ marginTop: 12 }} />
    </Card>
  );
}
