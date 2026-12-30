// "See how the app works": the film of the whole app in the app's own video player, in the language the person picks. It opens in
// the app's own language. The links come from the dashboard (App settings, src/howto/video.ts); without all three, a plain line.
import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { useContent } from '@/content';
import { useChromeLang } from '@/chrome/useChrome';
import { SEE } from '@/howto/FilmRow';
import { sawHow } from '@/howto/store';
import { FILM, FILM_LANGS, filmsOf, type FilmLang } from '@/howto/video';
import { HOWTO_FLAG } from '@/howto/logic';
import { EmbedView } from '@/links/EmbedView';
import { useListen } from '@/listen/PlayerProvider';
import { column, MIN_TOUCH, P, radius, Screen, typo, useTheme } from '@/ui';

const PICK = { en: 'Choose the language of the video', pa: 'ਵੀਡੀਓ ਦੀ ਭਾਸ਼ਾ ਚੁਣੋ', hi: 'वीडियो की भाषा चुनें' };
const NONE = { en: 'The video is not here yet. It comes soon.', pa: 'ਵੀਡੀਓ ਅਜੇ ਨਹੀਂ ਆਈ। ਛੇਤੀ ਆਵੇਗੀ।', hi: 'वीडियो अभी नहीं आया। जल्दी आएगा।' };

export default function HowVideo() {
  const t = useTheme(), lang = useChromeLang(), { content, on } = useContent(), { pause } = useListen();
  const films = on(HOWTO_FLAG) ? filmsOf(content.config) : null;
  const [pick, setPick] = useState<FilmLang | null>(null); // null: the app's own language
  const now = pick ?? lang;
  const there = !!films;
  useEffect(() => { if (there) { pause(); sawHow(FILM); } }, [there]); // eslint-disable-line react-hooks/exhaustive-deps
  const head = <Stack.Screen options={{ title: SEE[lang] }} />;
  if (!films) return <Screen>{head}<P>{NONE[lang]}</P></Screen>;
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      {head}
      <View style={[column, { paddingHorizontal: 16, paddingTop: 12 }]}>
        <Text style={[typo('label', PICK[lang]), { color: t.sub, marginBottom: 8 }]}>{PICK[lang]}</Text>
        <View accessibilityRole="radiogroup" accessibilityLabel={PICK[lang]} style={{ flexDirection: 'row', gap: 8 }}>
          {FILM_LANGS.map(({ id, name }) => {
            const sel = id === now;
            return (
              <Pressable key={id} onPress={() => setPick(id)} accessibilityRole="radio" accessibilityState={{ checked: sel }} aria-checked={sel} accessibilityLabel={name}
                style={({ pressed }) => ({ flex: 1, minHeight: MIN_TOUCH, alignItems: 'center', justifyContent: 'center', borderRadius: radius.chip, borderWidth: 1, borderColor: sel ? t.accent : t.line, backgroundColor: sel ? t.sand : t.card, opacity: pressed ? 0.6 : 1 })}>
                <Text style={[typo('label', name), { color: t.ink }]}>{name}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>
      {/* Another language is another film: a new player, so the one before stops. */}
      <EmbedView key={films[now]} url={films[now]} title={SEE[lang]} />
    </View>
  );
}
