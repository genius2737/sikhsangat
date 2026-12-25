// "Listen" under a page of a Granth: the official recordings we already list for what is on this Ang (angAudio.ts), or the
// Dasam recordings on a Dasam page. Each opens from its own site inside the app; no audio is copied. Shows nothing when
// the page has no recording.
import React from 'react';
import { Text, View } from 'react-native';
import { ListGroup, ListItem, typo, useTheme } from '@/ui';
import { useAppLang } from '@/onboarding/store';
import { openLink } from '@/links/open';
import { useOfficialLinks } from './hooks';
import { DASAM_AUDIO, audioForAng } from './angAudio';

const W = {
  listen: { en: 'Listen (official page, opens in the app)', pa: 'ਸੁਣੋ (ਅਧਿਕਾਰਤ ਪੰਨਾ, ਐਪ ਵਿੱਚ ਖੁੱਲ੍ਹਦਾ ਹੈ)', hi: 'सुनें (आधिकारिक पृष्ठ, ऐप में खुलता है)' },
};

export function AngListen({ ang, dasam }: { ang?: number; dasam?: boolean }) {
  const t = useTheme();
  const lang = (useAppLang() as 'en' | 'pa' | 'hi') || 'en';
  const { rows } = useOfficialLinks('paath_links');
  const ids = dasam ? DASAM_AUDIO : ang ? audioForAng(ang).ids : [];
  const shown = ids.map((id) => rows.find((r) => r.id === id)).filter(Boolean) as typeof rows;
  if (!shown.length) return null;
  const label = W.listen[lang] ?? W.listen.en;
  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={[typo('label', label), { color: t.sub, marginBottom: 6 }]}>{label}</Text>
      <ListGroup>
        {shown.map((r) => (
          <ListItem key={r.id} label={r.title} detail={r.group} icon="musical-notes" onPress={() => openLink(r.url, { title: r.title, source: r.credit })} />
        ))}
      </ListGroup>
    </View>
  );
}
