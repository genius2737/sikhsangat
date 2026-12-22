// Saved quotes on the Saved screen (feat_saved_quotes): each saved Pangti with its meaning, Ang and date, Open the Ang
// (when Guru Granth Sahib is on) and Remove. The text is the copy kept when it was saved, BaniDB's, unchanged; the
// meaning follows the same choice as the Pangti screen (src/dailyquote/meaning.ts). Draws nothing while off or empty.
import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Button, Card, SectionTitle, type, typo, useTheme } from '@/ui';
import { useContent } from '@/content';
import { useApp } from '@/store';
import { confirmAction } from '@/ask';
import { dayLabel } from '@/dailyhukamnama/logic';
import { PREFS_KEY, cleanPrefs } from './logic';
import { effectiveQuotePref, quoteMeaning } from './meaning';
import { useSavedQuotes } from './savedStore';

export function SavedQuotes() {
  const t = useTheme();
  const { on } = useContent();
  const { state } = useApp();
  const { list, remove } = useSavedQuotes();
  const [screenLang, setScreenLang] = useState(cleanPrefs(null).lang);
  useEffect(() => { AsyncStorage.getItem(PREFS_KEY).then((s) => setScreenLang(cleanPrefs(s).lang)).catch(() => {}); }, []);
  if (!on('saved_quotes') || !list.length) return null;
  const pref = effectiveQuotePref(state.settings.quoteMeaning, on('quote_meaning_toggle'), on('meaning_by_section'));
  return (
    <>
      <SectionTitle title="Saved quotes" />
      {list.map((q) => {
        const m = quoteMeaning(q.meanings, pref, screenLang).meaning;
        const where = [q.ang ? `Ang ${q.ang}` : null, dayLabel(q.date)].filter(Boolean).join(' · ');
        return (
          <Card key={q.key} style={{ marginBottom: 12 }}>
            <Text style={[typo('heading', q.gurmukhi), { color: t.ink }]} accessibilityLanguage="pa">{q.gurmukhi}</Text>
            {m ? <Text style={[typo('body', m), { color: t.ink, marginTop: 8 }]}>{m}</Text> : null}
            <Text style={[type.small, { color: t.ink, marginTop: 8 }]}>{where}</Text>
            <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap', marginTop: 12 }}>
              {q.ang && on('sggs') ? <Button title={`Open Ang ${q.ang}`} icon="book" tone="ghost" onPress={() => router.push({ pathname: '/sggs', params: { ang: String(q.ang) } })} /> : null}
              <Button title="Remove" icon="trash" tone="ghost" accessibilityLabel={`Remove saved quote from ${where}`}
                onPress={() => confirmAction('Remove this quote?', `The saved Pangti from ${where} leaves Saved.`, 'Remove', () => remove(q.key), { destructive: true })} />
            </View>
          </Card>
        );
      })}
      <Text style={[type.small, { color: t.ink }]}>Gurbani and meanings: BaniDB (api.banidb.com). Kept on this phone.</Text>
    </>
  );
}
