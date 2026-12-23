// Music only (feat_sing_backing), on the karaoke card of a kirtan recording that has a music-only track: sing over the
// harmonium, tabla and the rest without the ragi's voice, as StarMaker does with its backing tracks. The music-only
// track is made on the owner's PC from the recording itself (scripts/sing/sing-prep.ps1 -Backing: the voice is
// separated out) and played from our own server; the lines, tune guide, turns and speed stay as they are, because it
// is the same recording, minus the voice. A recording without one shows no switch.
// Honest limit, said on screen: the separation is done by a computer, so a little of the voice can still be heard,
// and voices of the sangat singing along go out with the ragi's.
import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { MIN_TOUCH, typo, useTheme, radius } from '@/ui';
import { useListen } from '@/listen/PlayerProvider';
import { backingUrl, getJson, hasBacking } from './api';
import { useChrome } from '@/chrome/useChrome';

const known = new Map<string, boolean>(); // track ids found with a music-only track (this session); a no is asked again
// The recording's own address for each track seen with it, kept for the whole session (the card may close and open
// again while Music only plays). When it is not known (Music only was saved as a favourite, say), it is asked for.
const originals = new Map<string, string>();

export default function KirtanBacking({ trackId, recording = false }: { trackId: string; recording?: boolean }) {
  const t = useTheme();
  const ct = useChrome();
  const { item, swapSource } = useListen();
  const [has, setHas] = useState<boolean | null>(() => known.get(trackId) ?? null);
  const [asking, setAsking] = useState(false);
  const [cannot, setCannot] = useState(false);
  const music = backingUrl(trackId);
  const musicOnly = !!item && !!music && item.url === music;

  useEffect(() => {
    let live = true;
    if (known.has(trackId)) { setHas(known.get(trackId) ?? null); return; }
    setHas(null);
    hasBacking(trackId).then((v) => { if (v) known.set(trackId, true); if (live) setHas(v); });
    return () => { live = false; };
  }, [trackId]);

  if (item && item.url && item.url !== music) originals.set(item.key, item.url);
  useEffect(() => { setCannot(false); }, [item?.key]);

  if (!has || !item || !music) return null;
  const withRagi = () => {
    const back = originals.get(item.key);
    if (back) { swapSource(back); return; }
    setAsking(true);
    getJson(`track/${encodeURIComponent(trackId)}`).then(
      (t: any) => { const u = t && typeof t.url === 'string' && /^https:\/\//.test(t.url) ? t.url : ''; if (u) { originals.set(item.key, u); swapSource(u); } else setCannot(true); },
      () => setCannot(true),
    ).finally(() => setAsking(false));
  };

  const chip = (label: string, a11y: string, active: boolean, onPress: () => void, disabled: boolean) => (
    <Pressable key={label} onPress={onPress} disabled={disabled} accessibilityRole="radio" accessibilityLabel={a11y}
      accessibilityState={{ checked: active, disabled }} aria-checked={active}
      style={({ pressed }) => [{ minHeight: MIN_TOUCH, paddingHorizontal: 14, borderRadius: radius.chip, borderWidth: 1, alignItems: 'center', justifyContent: 'center', borderColor: active ? t.accent : t.onNavySub, backgroundColor: active ? t.accent : 'transparent', opacity: disabled && !active ? 0.4 : 1 }, pressed && { opacity: 0.85 }]}>
      <Text style={[typo('label', label), { color: active ? t.onAccent : t.onNavy }]}>{label}</Text>
    </Pressable>
  );

  const note = cannot ? ct('The recording with the ragi could not be loaded just now. Check the connection and try again.')
    : recording ? ct('The voice can be switched once the take is done.')
    : ct('Music only keeps the harmonium, tabla and the rest. The voice was taken out by a computer, so a little of it may still be heard.');

  return (
    <View style={{ marginTop: 14 }}>
      <Text style={[typo('label', ct("Ragi's voice")), { color: t.onNavy, marginBottom: 6 }]}>{ct("Ragi's voice")}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {chip(ct('With the ragi'), ct('Play the recording with the ragi singing'), !musicOnly, withRagi, recording || asking)}
        {chip(ct('Music only'), ct("Play only the music, without the ragi's voice, so you lead the singing"), musicOnly, () => swapSource(music), recording)}
      </View>
      <Text style={[typo('small', note), { color: t.onNavySub, marginTop: 6 }]}>
        {note}
      </Text>
    </View>
  );
}
