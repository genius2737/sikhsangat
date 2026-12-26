// News alerts on the News page (feat_news_alerts): on or off, and for which papers. The row always says what is on now; it
// opens to the switch, the list of papers and the quiet hours. Every choice is in force once the server has it.
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Icon } from '@/art/Icon';
import { Dropdown } from '@/dropdown/Dropdown';
import { MIN_TOUCH, SwitchRow, radius, typo, useTheme } from '@/ui';
import { useContent } from '@/content';
import { useChrome } from '@/chrome/useChrome';
import { AlertRow } from './AlertRow';
import { addPaper, chosenPapers, dropPaper, type Alerts } from './logic';
import { changeAlerts, useAlerts, type Changed } from './store';
import { whyNot } from './words';

export function NewsAlerts({ open }: { open?: boolean }) {
  const t = useTheme(), ct = useChrome();
  const { on } = useContent();
  const a = useAlerts();
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState<Changed | null>(null);
  const news = a.alerts.news;
  if (!a.server || !on('news_alerts') || (!news && !a.offer?.news)) return null;
  const papers = a.offer?.papers ?? [], chosen = chosenPapers(news, papers);
  const cannot = a.can !== 'ok' ? a.can : null;
  const now = !news ? ct('Off') : cannot ? ct('On, but blocked here') : news === 'all' ? ct('On: all papers') : news === 'important' ? ct('On: important news only')
    : chosen.length ? ct('On: {names}', { names: chosen.map((p) => ct(p.name)).join(', ') }) : ct('On');
  const change = async (c: Partial<Alerts>) => {
    if (busy) return;
    setBusy(true); setSaid(null);
    const r = await changeAlerts(c);
    setBusy(false);
    if (r !== 'on' && r !== 'off') setSaid(r);
  };
  const why = ct(whyNot(said ?? cannot ?? 'ok'));
  const choices = [
    { value: 'all', label: ct('All papers') },
    ...(a.offer?.important || news === 'important' ? [{ value: 'important', label: ct('Important news only'), detail: ct('Rare') }] : []),
    ...papers.filter((p) => !Array.isArray(news) || !news.includes(p.id)).map((p) => ({ value: p.id, label: ct(p.name), detail: p.lang ? ct(p.lang) : undefined, keywords: p.name })),
  ];
  return (
    <AlertRow testID="news-alerts" title={ct('News alerts')} now={now} lit={!!news && !cannot} open={open}>
      {cannot && !news ? null : (
        <SwitchRow label={ct('Tell me when new stories come')} value={!!news} disabled={busy} onChange={(v) => change({ news: v ? 'all' : null })}
          detail={ct('Also when Sangat Saathi is closed. Stories that come together are one notification, at most {n} a day.', { n: a.offer?.perDay || 6 })} />
      )}
      {news ? (
        <>
          <Dropdown testID="news-alert-papers" label={ct('Papers')} value={Array.isArray(news) ? null : news} placeholder={Array.isArray(news) ? ct('Add another paper, or choose all') : undefined}
            choices={choices} disabled={busy} searchable={choices.length > 6} onChange={(v) => change({ news: addPaper(news, v) })} />
          {chosen.length ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {chosen.map((p) => (
                <Pressable key={p.id} onPress={() => change({ news: dropPaper(news, p.id) })} disabled={busy} accessibilityRole="button" accessibilityLabel={ct('Stop alerts from {name}', { name: ct(p.name) })}
                  style={({ pressed }) => ({ minHeight: MIN_TOUCH, maxWidth: '100%', flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, borderRadius: radius.chip, borderWidth: 1, borderColor: t.line, backgroundColor: pressed ? t.sand : t.card })}>
                  <Text style={[typo('body', p.name), { color: t.ink, flexShrink: 1 }]}>{ct(p.name)}</Text>
                  <Icon name="close" size={18} color={t.icon} />
                </Pressable>
              ))}
            </View>
          ) : null}
          <QuietSwitch busy={busy} quiet={a.alerts.quiet} onChange={(quiet) => change({ quiet })} />
          <Text style={[typo('small', ct('What you hide on this page counts here too.')), { color: t.sub }]}>{ct('What you hide on this page counts here too.')} {ct('For this our server keeps an anonymous address of this device, your choice, time zone and language. Switched off, they are deleted.')}</Text>
        </>
      ) : null}
      <View accessibilityLiveRegion="polite" aria-live="polite">
        {why ? <Text style={[typo('body', why), { color: t.ink }]}>{why}</Text> : null}
      </View>
    </AlertRow>
  );
}

// Used in Settings, Reminders as well: one switch for news and the Hukamnama.
export function QuietSwitch({ quiet, busy, onChange }: { quiet: boolean; busy: boolean; onChange: (v: boolean) => void }) {
  const ct = useChrome();
  return <SwitchRow label={ct('Quiet at night')} detail={ct('Nothing from 10 at night to 6 in the morning, your time. What comes then waits for the morning.')} value={quiet} disabled={busy} onChange={onChange} />;
}
