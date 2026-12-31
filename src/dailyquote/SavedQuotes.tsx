// Saved quotes on the Saved screen (feat_saved_quotes): each saved Pangti with its meaning, Ang and date, Open the Ang
// (when Guru Granth Sahib is on) and Remove. The text is the copy kept when it was saved, BaniDB's, unchanged; the
// meaning follows the same choice as the Pangti screen (src/dailyquote/meaning.ts). Draws nothing while off or empty.
import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { tidyMeaning } from '@/reader/closing';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Button, Card, SectionTitle, typo, useTheme } from '@/ui';
import { dateLocale, useChrome, useChromeLang } from '@/chrome/useChrome';
import { useContent } from '@/content';
import { useApp } from '@/store';
import { confirmAction } from '@/ask';
import { dayLabel } from '@/dailyhukamnama/logic';
import { PREFS_KEY, cleanPrefs } from './logic';
import { effectiveQuotePref, quoteMeaning } from './meaning';
import { AidLines } from '@/reading/AidLines';
import { useSavedQuotes } from './savedStore';

export function SavedQuotes() {
  const t = useTheme();
  const ct = useChrome();
  const lang = useChromeLang();
  const { on } = useContent();
  const { state } = useApp();
  const { list, remove } = useSavedQuotes();
  const app = useChromeLang();
  const [picked, setScreenLang] = useState<typeof app | null>(null); // the Pangti screen's own language, else the app's
  const screenLang = picked ?? app;
  useEffect(() => { AsyncStorage.getItem(PREFS_KEY).then((s) => { const p = s ? cleanPrefs(s) : null; if (p?.own) setScreenLang(p.lang); }).catch(() => {}); }, []);
  if (!on('saved_quotes') || !list.length) return null;
  const pref = effectiveQuotePref(state.settings.quoteMeaning, on('meaning_by_section'));
  const shared = on('quote_meaning_toggle') && pref === 'same'; // the meanings chosen for all Gurbani (src/reading)
  return (
    <>
      <SectionTitle title={ct('Saved quotes')} />
      {list.map((q) => {
        const m = tidyMeaning(quoteMeaning(q.meanings, pref, screenLang).meaning);
        const where = [q.ang ? ct('Ang {n}', { n: q.ang }) : null, dayLabel(q.date, dateLocale(lang))].filter(Boolean).join(' · ');
        return (
          <Card key={q.key} style={{ marginBottom: 12 }}>
            <Text style={[typo('heading', q.gurmukhi), { color: t.ink }]} accessibilityLanguage="pa">{q.gurmukhi}</Text>
            {shared ? <AidLines line={{ punjabi: q.meanings.pa, hindi: q.meanings.hi, english: q.meanings.en }} /> : m ? <Text style={[typo('body', m), { color: t.ink, marginTop: 8 }]}>{m}</Text> : null}
            <Text style={[typo('small', where), { color: t.ink, marginTop: 8 }]}>{where}</Text>
            <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap', marginTop: 12 }}>
              {q.ang && on('sggs') ? <Button title={ct('Open Ang {n}', { n: q.ang })} icon="book" tone="ghost" onPress={() => router.push({ pathname: '/sggs', params: { ang: String(q.ang) } })} /> : null}
              <Button title={ct('Remove')} icon="trash" tone="ghost" accessibilityLabel={ct('Remove saved quote from {where}', { where })}
                onPress={() => confirmAction(ct('Remove this quote?'), ct('The saved Pangti from {where} leaves Saved.', { where }), ct('Remove'), () => remove(q.key), { destructive: true })} />
            </View>
          </Card>
        );
      })}
      <Text style={[typo('small', ct('Gurbani and meanings: BaniDB (api.banidb.com). Kept on this phone.')), { color: t.ink }]}>{ct('Gurbani and meanings: BaniDB (api.banidb.com). Kept on this phone.')}</Text>
    </>
  );
}
