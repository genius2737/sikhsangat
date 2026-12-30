// The way from Home to the film of the whole app ("See how the app works"). It stands near the top until the film was opened once,
// then at the end of Home. Nothing shows until the owner has put in the links of all three languages (./video.ts).
import React from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { useContent } from '@/content';
import { useChromeLang } from '@/chrome/useChrome';
import { HomeRow } from '@/home/HomeRow';
import { typo, useTheme } from '@/ui';
import { HOWTO_FLAG } from './logic';
import { useHowto } from './store';
import { FILM, filmsOf } from './video';

export const SEE = { en: 'See how the app works', pa: 'ਵੇਖੋ ਐਪ ਕਿਵੇਂ ਚੱਲਦੀ ਹੈ', hi: 'देखें ऐप कैसे चलता है' };
const MORE = { en: 'A short video in Punjabi, Hindi or English', pa: 'ਛੋਟੀ ਵੀਡੀਓ, ਪੰਜਾਬੀ, ਹਿੰਦੀ ਜਾਂ ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ', hi: 'छोटा वीडियो, पंजाबी, हिंदी या अंग्रेज़ी में' };

export function FilmRow({ at }: { at: 'top' | 'end' }) {
  const t = useTheme(), lang = useChromeLang(), { content, on } = useContent(), { kept, ready } = useHowto();
  if (!ready || !on(HOWTO_FLAG) || kept.seen.includes(FILM) !== (at === 'end') || !filmsOf(content.config)) return null;
  return (
    <View style={{ marginTop: at === 'top' ? 10 : 16 }}>
      <HomeRow icon="play-circle-outline" onPress={() => router.push('/how-video' as never)} accessibilityLabel={`${SEE[lang]}. ${MORE[lang]}`}>
        <Text style={[typo('heading', SEE[lang]), { color: t.ink }]}>{SEE[lang]}</Text>
        <Text style={[typo('small', MORE[lang]), { color: t.sub }]}>{MORE[lang]}</Text>
      </HomeRow>
    </View>
  );
}
