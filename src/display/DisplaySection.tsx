// Settings > Display (feat_display_settings): the choices for how the app looks and reads. Saved on this phone with
// the other settings and applied at once. The Gurbani size control is Settings' own, passed in as `gurbani`.
import React from 'react';
import { Text, useWindowDimensions, View } from 'react-native';
import { Button, ListGroup, MIN_TOUCH, P, Pill, Row, SwitchRow, useTheme, typo } from '@/ui';
import { Fold } from '@/reader/Fold';
import { confirmAction } from '@/ask';
import { useApp } from '@/store';
import { useContent, API_URL } from '@/content';
import { useChrome } from '@/chrome/useChrome';
import { DEFAULT_SETTINGS } from '@/settings';
import { useDisplay } from './context';
import { HOME_NAMES, listedSections } from './home';
import { APP_STEPS, DISPLAY_DEFAULTS, LAYOUTS, LINE_STEPS, READING_WIDTHS, TRANSLATION_STEPS, moveSection, type DisplayPrefs, type HomeSection, type ReadingWidth } from './logic';

const LINE_NAMES = ['Normal', 'Relaxed', 'Wide'];
const LAYOUT_NAMES = { auto: 'Automatic', phone: 'Phone layout', wide: 'Wide layout' };
const WIDTH_NAMES: Record<ReadingWidth, string> = { narrow: 'Narrow', normal: 'Normal', wide: 'Wide', full: 'Very wide' };
const SIZE_NAMES = ['Normal', 'Large', 'Larger', 'Very large', 'Largest']; // of the five steps of both sizes

// One choice from a few, as chips. The chosen one carries a tick, so it does not rely on colour.
function Choice<T extends string | number>({ label, options, value, name, onPick }: { label: string; options: readonly T[]; value: T; name: (v: T) => string; onPick: (v: T) => void }) {
  const t = useTheme();
  return (
    <View style={{ marginBottom: 16 }}>
      <Text accessibilityRole="header" style={[typo('label', label), { color: t.ink, marginBottom: 8 }]}>{label}</Text>
      <Row>
        {options.map((o) => <Pill key={o} label={name(o)} accessibilityLabel={`${label}: ${name(o)}`} active={o === value} icon={o === value ? 'checkmark' : undefined} onPress={() => onPick(o)} />)}
      </Row>
    </View>
  );
}

export function DisplaySection({ gurbani }: { gurbani: React.ReactNode }) {
  const t = useTheme();
  const ct = useChrome();
  const { state, setSetting } = useApp();
  const { content, on } = useContent();
  const d = useDisplay();
  const s = state.settings;
  const win = useWindowDimensions().width;
  const listed = listedSections(d.homeOrder, on, { polish: content.config.feat_design_polish === 'on', hasApi: !!API_URL });
  const show = (id: HomeSection, v: boolean) => setSetting('homeHidden', v ? d.homeHidden.filter((x) => x !== id) : [...d.homeHidden, id]);
  const move = (id: HomeSection, by: -1 | 1) => setSetting('homeOrder', moveSection(d.homeOrder, listed, id, by));
  const theme = d.themeSystem ? 'system' : s.dark ? 'dark' : 'light';
  const reset = () => {
    for (const k of Object.keys(DISPLAY_DEFAULTS) as (keyof DisplayPrefs)[]) setSetting(k, DISPLAY_DEFAULTS[k]);
    setSetting('fontSize', DEFAULT_SETTINGS.fontSize);
    setSetting('dark', DEFAULT_SETTINGS.dark);
  };
  // Greyed while everything is as it came: a press would do nothing.
  const asCame = (Object.keys(DISPLAY_DEFAULTS) as (keyof DisplayPrefs)[]).every((k) => JSON.stringify(d[k]) === JSON.stringify(DISPLAY_DEFAULTS[k])) && s.fontSize === DEFAULT_SETTINGS.fontSize && s.dark === DEFAULT_SETTINGS.dark;
  return (
    <>
      <View style={{ height: 16 }} />
      <Choice label={ct('Size of the words in the app')} options={APP_STEPS} value={d.appText} name={(v) => ct(SIZE_NAMES[(APP_STEPS as readonly number[]).indexOf(v)])} onPick={(v) => setSetting('appText', v)} />
      {gurbani}
      <View style={{ height: 4 }} />
      <Choice label={ct('Light or dark')} options={['light', 'dark', 'system'] as const} value={theme}
        name={(v) => ct(v === 'light' ? 'Light' : v === 'dark' ? 'Dark' : 'Same as phone')}
        onPick={(v) => { if (v === 'system') setSetting('themeSystem', true); else setSetting('dark', v === 'dark'); }} />
      {/* Seldom changed: folded, so the sizes and the colours stand alone. */}
      <Fold label={ct('More options')} style={{ marginBottom: 0 }}>
      <Choice label={ct('Size of the meanings')} options={TRANSLATION_STEPS} value={d.translationSize} name={(v) => ct(SIZE_NAMES[(TRANSLATION_STEPS as readonly number[]).indexOf(v)])} onPick={(v) => setSetting('translationSize', v)} />
      <Choice label={ct('Line spacing')} options={LINE_STEPS} value={d.lineSpacing} name={(v) => ct(LINE_NAMES[(LINE_STEPS as readonly number[]).indexOf(v)])} onPick={(v) => setSetting('lineSpacing', v)} />
      <ListGroup>
        <SwitchRow label={ct('Less movement on the screen')} value={d.reduceMotion} onChange={(v) => setSetting('reduceMotion', v)} />
      </ListGroup>
      {/* Layout and width change nothing on a phone-sized screen, so they show on tablets and computers only. */}
      {win >= 600 ? (
        <>
          <Choice label={ct('Layout')} options={LAYOUTS} value={d.layout} name={(v) => ct(LAYOUT_NAMES[v])} onPick={(v) => setSetting('layout', v)} />
          {d.layout === 'phone' ? null : <Choice label={ct('Reading width')} options={Object.keys(READING_WIDTHS) as ReadingWidth[]} value={d.readingWidth} name={(v) => ct(WIDTH_NAMES[v])} onPick={(v) => setSetting('readingWidth', v)} />}
        </>
      ) : null}
      </Fold>
      {/* Easy Home (Easy mode, chosen above) has its own short page, so there is nothing to arrange then. */}
      {state.settings.easyMode ? null : (
        <Fold label={ct('Home page sections')} style={{ borderTopWidth: 0 }}>
          <P muted style={{ fontSize: 14, marginBottom: 8 }}>{ct('Choose what Home shows, and in what order.')}</P>
          <ListGroup>
            {listed.map((id, i) => {
              const name = ct(HOME_NAMES[id]);
              return (
                <View key={id} style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'flex-end', columnGap: 8 }}>
                  <SwitchRow label={name} value={!d.homeHidden.includes(id)} onChange={(v) => show(id, v)} style={{ flexGrow: 1, flexBasis: 130, minHeight: MIN_TOUCH }} />
                  {/* Together, so on the narrowest phones the pair moves under the name as one. */}
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    <Pill label="" icon="arrow-up" accessibilityLabel={ct('Move {name} up', { name })} disabled={i === 0} onPress={() => move(id, -1)} />
                    <Pill label="" icon="arrow-down" accessibilityLabel={ct('Move {name} down', { name })} disabled={i === listed.length - 1} onPress={() => move(id, 1)} />
                  </View>
                </View>
              );
            })}
          </ListGroup>
        </Fold>
      )}
      <Button title={ct('Reset to default')} tone="ghost" icon="refresh" onPress={() => confirmAction(ct('Reset to default'), ct('The sizes, the colours and the Home page go back to how they were at the start. Continue?'), ct('Reset to default'), reset, { cancelText: ct('Cancel') })} disabled={asCame} style={{ marginBottom: 8, alignSelf: 'flex-start' }} />
    </>
  );
}
