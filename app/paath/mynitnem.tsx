import React from 'react';
import { Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { ListGroup, Pill, Screen, SectionTitle, typo, useTheme } from '@/ui';
import { StateNote } from '@/page/parts';
import { EmptySaved } from '@/art/objects';
import { NITNEM } from '@/data/nitnem';
import { MY_TEXT, baniName, myNitnemView, tr, versionsText } from '@/paath/logic';
import { useMyNitnem, usePaathItems, usePaathPrefs } from '@/paath/hooks';
import { ListenRow } from '@/paath/components';
import { MyTracks, useMyLibraryNitnem } from '@/paath/MyTracks';
import { PageLanguage } from '@/listen/PageLanguage';
import { useContent } from '@/content';
import { useChrome } from '@/chrome/useChrome';
import { HomeButton } from '@/page/WayOn';
import { baniIn } from '@/nitnem/baniIn';

// My Nitnem recordings (feat_my_nitnem, with feat_paath_audio): the recordings the person added, by bani and reciter.
export default function MyNitnemScreen() {
  const t = useTheme();
  const ct = useChrome();
  const { on } = useContent();
  const { enabled, items } = usePaathItems();
  const { list } = useMyNitnem();
  const { lang, setLang } = usePaathPrefs();
  const library = useMyLibraryNitnem();
  if (!enabled || !on('my_nitnem')) return <Screen grid><Stack.Screen options={{ title: MY_TEXT.title[lang] }} /><StateNote art={EmptySaved} body={ct('My Nitnem recordings is not switched on.')}><HomeButton /></StateNote></Screen>;
  const view = myNitnemView(list, items);
  return (
    <Screen grid>
      <Stack.Screen options={{ title: MY_TEXT.title[lang] }} />
      <MyTracks lang={lang} />
      {!view.length && !library.length ? (
        <StateNote art={EmptySaved} body={MY_TEXT.empty[lang]} action={tr('paathAudio', lang)} onAction={() => router.push('/paath')} />
      ) : null}
      {view.map((b) => {
        const name = NITNEM.find((x) => x.id === b.baniId)?.title ?? baniName(b.baniId);
        return (
          <View key={b.baniId}>
            <SectionTitle title={baniIn(lang, b.baniId, name)} />
            <View style={{ alignSelf: 'flex-start', marginBottom: 4 }}>
              <Pill label={tr('read', lang)} icon="book-outline" onPress={() => router.push({ pathname: '/bani/[id]', params: { id: String(b.baniId), title: name } })} />
            </View>
            {b.reciters.map((r) => (
              <View key={r.name}>
                <Text style={[typo('bodyStrong', r.name), { color: t.ink, marginTop: 12, marginBottom: 4 }]}>{`${r.name} · ${versionsText(r.versions.length, lang)}`}</Text>
                <ListGroup>{r.versions.map((x) => <ListenRow key={x.id} item={x} lang={lang} />)}</ListGroup>
              </View>
            ))}
          </View>
        );
      })}
      <PageLanguage lang={lang} setLang={setLang} />
    </Screen>
  );
}
