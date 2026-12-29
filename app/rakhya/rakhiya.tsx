// Rakhiya de Shabad (feat_rakhya): the shabads of protection on one page, each with its text and meanings (BaniDB, in the letters and
// languages the person picks) and its recordings, which play in the app's own player. src/rakhya/logic.ts, docs/RAKHYA.md.
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { Button, fonts, GURMUKHI_LINE, P, Screen, SectionTitle, raised, typo, useTheme } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { API_URL, useContent } from '@/content';
import { HomeButton } from '@/page/WayOn';
import { StateNote } from '@/page/parts';
import { AppLanguage } from '@/page/AppLanguage';
import { useMiniPlayerSpace } from '@/listen/placement';
import { useOfficialLinks } from '@/officiallinks/hooks';
import { AidLines } from '@/reading/AidLines';
import { LanguageChooser } from '@/reading/LanguageChooser';
import { useReading } from '@/reading/useReading';
import { joinClosingMarks, keepMark } from '@/reader/closing';
import { keepText, loadShabad, usePothi } from '@/pothi/storage';
import { clampSize, type PothiShabad } from '@/pothi/logic';
import { kirtanOf, type Kirtan } from '@/rakhya/kirtan';
import KIRTAN from '@/data/sankat_kirtan.json';
import { ALL, SHABADS, TEXT, TITLE } from '@/rakhya/logic';
import { Recordings } from '@/rakhya/Recordings';

type Loaded = Record<number, PothiShabad | 'failed'>;

export default function Rakhya() {
  const t = useTheme(), ct = useChrome();
  const { on } = useContent();
  const extra = useMiniPlayerSpace();
  const size = clampSize(usePothi().prefs.size);
  const open = on('rakhya');
  const { rows } = useOfficialLinks('rakhya_links');
  const [got, setGot] = useState<Loaded>({});
  // Each is asked for by itself, so one that fails does not hold back the others; kept on the phone for reading without internet.
  const load = useCallback((id: number) => {
    setGot((g) => { const { [id]: _, ...rest } = g; return rest; });
    loadShabad(id).then(({ shabad, fromPhone }) => { setGot((g) => ({ ...g, [id]: shabad })); if (!fromPhone) keepText(shabad); })
      .catch(() => setGot((g) => ({ ...g, [id]: 'failed' })));
  }, []);
  useEffect(() => { if (open) SHABADS.forEach((s) => load(s.id)); }, [open, load]);
  const lines = useMemo(() => SHABADS.flatMap((s) => { const x = got[s.id]; return x && x !== 'failed' ? x.lines : []; }), [got]);
  const reading = useReading(lines);
  const all = rows.filter((r) => r.section === ALL);
  const of = (id: number) => kirtanOf(KIRTAN as Kirtan[], id, API_URL, rows);

  if (!open) return <Screen><Stack.Screen options={{ title: ct(TITLE) }} /><StateNote body={ct(TEXT.off)}><HomeButton /></StateNote></Screen>;
  return (
    <Screen>
      <Stack.Screen options={{ title: ct(TITLE) }} />
      <AppLanguage />
      <P muted>{ct(TEXT.intro)}</P>
      {all.length ? <><SectionTitle title={ct(TEXT.all)} /><Recordings rows={all} /></> : null}
      <SectionTitle title={ct(TEXT.read)} />
      <LanguageChooser have={lines.length ? reading.have : undefined} style={{ marginBottom: 12 }} />
      {SHABADS.map((s, i) => {
        const x = got[s.id], name = `${i + 1} · ${ct('Ang {n}', { n: s.ang })}`, recs = of(s.id);
        return (
          <View key={s.id} style={[raised(t), { padding: 16, marginBottom: 20 }]}>
            <Text accessibilityRole="header" style={[typo('heading', name), { color: t.ink }]}>{name}</Text>
            {s.longer ? <Text style={[typo('small', ct(TEXT.longer)), { color: t.sub }]}>{ct(TEXT.longer)}</Text> : null}
            {!x ? <ActivityIndicator color={t.icon} accessibilityLabel={ct('Loading')} style={{ marginVertical: 24 }} /> : x === 'failed' ? (
              <View style={{ marginVertical: 12, gap: 10 }}><P>{ct(TEXT.failed)}</P><Button title={ct('Try again')} icon="refresh" tone="ghost" onPress={() => load(s.id)} /></View>
            ) : (
              <View style={{ marginTop: 10, gap: 14 }}>
                {x.lines.map((l) => {
                  const g = keepMark(joinClosingMarks(l.gurmukhi));
                  return (
                    <View key={l.id}>
                      {reading.letters.gurmukhi ? <Text style={{ color: t.ink, fontFamily: fonts.gurmukhiBold, fontSize: size, lineHeight: GURMUKHI_LINE(size) }}>{g}</Text> : null}
                      <AidLines line={l} reading={reading} raw />
                    </View>
                  );
                })}
              </View>
            )}
            <Button title={ct(TEXT.practice)} icon="repeat" style={{ marginTop: 14 }} onPress={() => router.push({ pathname: '/rakhya/shabad', params: { id: `r${i + 1}` } } as never)} />
            {recs.length ? <View style={{ marginTop: 14 }}><Recordings rows={recs} /></View> : null}
            {on('pothi') ? <Button title={ct(TEXT.open)} tone="ghost" icon="book" style={{ marginTop: 10 }} onPress={() => router.push({ pathname: '/pothi/shabad', params: { id: String(s.id) } })} /> : null}
          </View>
        );
      })}
      <View style={{ height: extra }} />
    </Screen>
  );
}
