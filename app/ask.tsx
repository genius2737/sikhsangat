import React, { useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { Stack, router, type Href } from 'expo-router';
import { TextBox } from '@/keyboard/Keyboard';
import { LangHint } from '@/keyboard/LangSwitcher';
import { Button, GURMUKHI_LINE, MIN_TOUCH, P, Pill, radius, Row, Screen, SectionTitle, fonts, type, typo, useTheme } from '@/ui';
import { EmptyOffline } from '@/art';
import { StateNote } from '@/page/parts';
import { API_URL, useContent } from '@/content';
import { LANGS, LANG_LABEL, MAX_QUESTION, TEXT, citationTarget, detectLanguage, parseAnswer, questionError, splitAnswer, thumbsDownBody, type Answer, type Lang, type Source } from '@/ask/logic';
import { AskPages } from '@/ask/Pages';
import { joinClosingMarks } from '@/reader/closing';
import { AidLines } from '@/reading/AidLines';
import { LanguageChooser } from '@/reading/LanguageChooser';
import { HomeButton } from '@/page/WayOn';
import { useChromeLang } from '@/chrome/useChrome';

// Ask Sangat Saathi, two ways behind one entrance. Free (feat_ask_pages, on): src/ask/Pages.tsx answers from the app's own pages, on the phone.
// With a paid key (feat_ask_ai, off by default; the server also hides it while it has no key), below: a question goes to
// POST /api/ask, which finds the sources and writes the answer (backend/ask.js). Each [n] in the answer opens its
// source; Gurbani is shown from the sources, exactly as BaniDB gave it. A thumbs down goes to the Feedback inbox.
// The question box is the app's TextBox, so the in-app keyboard (English, Hindi, Punjabi; feat_keyboard) works on it.
const TIMEOUT_MS = 40_000;

async function post(path: string, body: unknown): Promise<{ status: number; json: any }> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), TIMEOUT_MS);
  try {
    const r = await fetch(`${API_URL}/api/${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ctl.signal });
    return { status: r.status, json: await r.json().catch(() => ({})) };
  } finally { clearTimeout(timer); }
}

export default function Ask() {
  const t = useTheme();
  const { on } = useContent();
  const app = useChromeLang();
  const [picked, setLang] = useState<Lang | null>(null); // a tapped language, else the app's
  const lang = picked ?? app;
  const [question, setQuestion] = useState('');
  const [asked, setAsked] = useState('');
  const [state, setState] = useState<'idle' | 'asking'>('idle');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Answer | null>(null);
  const [thumbs, setThumbs] = useState<'idle' | 'sending' | 'sent'>('idle');
  const T = TEXT[lang];
  const title = <Stack.Screen options={{ title: T.title }} />;

  if (!on('ask_pages')) return <Screen>{title}<StateNote art={EmptyOffline} body={T.off}><HomeButton /></StateNote></Screen>;
  const written = on('ask_ai') && !!API_URL;
  if (written === false) return <>{title}<AskPages /></>; // free: the words of the app's own pages, found on this phone

  const send = async () => {
    const q = question.trim();
    const e = questionError(q, T);
    if (e) { setError(e); return; }
    setError(null); setState('asking'); setResult(null); setThumbs('idle');
    try {
      const r = await post('ask', { question: q, language: detectLanguage(q) });
      const a = r.status === 200 ? parseAnswer(r.json) : null;
      if (a) { setResult(a); setAsked(q); }
      else setError(r.status === 404 ? T.off : typeof r.json?.error === 'string' ? r.json.error : r.status === 429 ? T.limited : T.failed);
    } catch {
      setError(T.failed);
    }
    setState('idle');
  };

  const thumbsDown = async () => {
    if (!result) return;
    setThumbs('sending');
    try { const r = await post('ask/feedback', thumbsDownBody(asked, result)); setThumbs(r.status === 201 ? 'sent' : 'idle'); if (r.status !== 201) setError(r.json?.error || T.failed); }
    catch { setThumbs('idle'); setError(T.failed); }
  };

  const open = (s: Source) => { const target = citationTarget(s, on); if (target) router.push(target as Href); };
  const A = result ? TEXT[result.language] : T;
  const pa = (l: Lang) => (l === 'pa' ? { fontFamily: fonts.gurmukhi } : null);

  return (
    <Screen>
      {title}
      <Row gap={8} style={{ marginBottom: 12 }}>
        {LANGS.map((l) => <Pill key={l} label={LANG_LABEL[l]} active={lang === l} onPress={() => setLang(l)} accessibilityLabel={`${T.language}: ${LANG_LABEL[l]}`} />)}
      </Row>
      <P>{T.intro}</P>

      <TextBox
        value={question}
        onChangeText={(v) => { setQuestion(v); if (error) setError(null); }}
        accessibilityLabel={T.title}
        placeholder={T.placeholder}
        placeholderTextColor={t.sub}
        multiline
        maxLength={MAX_QUESTION}
        textAlignVertical="top"
        style={[type.body, pa(detectLanguage(question)), { color: t.ink, minHeight: 96, marginTop: 14, borderWidth: 1, borderColor: error ? t.danger : t.line, borderRadius: radius.chip, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: t.card }]}
      />
      <LangHint />
      <Text style={[type.small, { color: t.sub, marginTop: 4, textAlign: 'right' }]}>{`${question.length} / ${MAX_QUESTION}`}</Text>
      {error ? <Text accessibilityLiveRegion="polite" style={[typo('small', error), { color: t.danger, marginTop: 6 }]}>{error}</Text> : null}
      <View style={{ marginTop: 12, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Button title={state === 'asking' ? T.asking : T.ask} icon="help-circle" onPress={send} disabled={state === 'asking'} style={{ flex: 1 }} />
        {state === 'asking' ? <ActivityIndicator color={t.icon} /> : null}
      </View>
      <Text style={[typo('small', T.privacy), { color: t.sub, marginTop: 10 }]}>{T.privacy}</Text>

      {result ? (
        <View accessibilityLiveRegion="polite">
          <SectionTitle title={A.answer} />
          <View style={{ marginBottom: 12 }}>
            <Text style={[type.reading, pa(result.language), { color: t.ink }]}>
              {splitAnswer(result.answer, result.sources).map((p, i) => ('text' in p ? p.text : (
                <Text key={i} onPress={() => { const s = result.sources.find((x) => x.n === p.n); if (s) open(s); }} accessibilityRole="link" style={{ color: t.icon, fontWeight: '700' }}>{`[${p.n}]`}</Text>
              )))}
            </Text>
          </View>
          <Text style={[typo('small', result.note || A.wrong), pa(result.language), { color: t.ink, backgroundColor: t.sand, borderRadius: radius.chip, padding: 12 }]}>{result.note || A.wrong}</Text>

          {result.sources.length ? <SectionTitle title={A.sources} /> : null}
          {result.sources.some((s) => s.kind === 'gurbani') ? <LanguageChooser /> : null}
          {result.sources.map((s) => {
            const target = citationTarget(s, on);
            return (
              <Pressable key={s.n} onPress={() => open(s)} disabled={!target} accessibilityRole={target ? 'link' : 'text'}
                accessibilityLabel={`[${s.n}] ${s.label}. ${s.title || s.gurmukhi || ''}. ${s.ref}. ${target ? A.opens : A.notLinked}`}
                style={({ pressed }) => ({ minHeight: MIN_TOUCH, borderBottomWidth: 1, borderBottomColor: t.line, paddingVertical: 14, opacity: pressed ? 0.7 : 1 })}>
                <Text style={[type.label, { color: t.sub }]}>{`[${s.n}] ${s.label}${s.cited ? '' : ` · ${A.alsoFound}`}`}</Text>
                {s.kind === 'gurbani' ? (
                  <>
                    <Text style={{ fontFamily: fonts.gurmukhi, fontSize: 20, lineHeight: GURMUKHI_LINE(20), color: t.ink, marginTop: 4 }}>{joinClosingMarks(s.gurmukhi ?? '')}</Text>
                    <AidLines line={s} />
                  </>
                ) : (
                  <Text style={[typo('heading', `${s.title}${s.gurmukhi ?? ''}`), { color: t.ink, marginTop: 4 }]}>{s.title}{s.gurmukhi ? ` · ${joinClosingMarks(s.gurmukhi)}` : ''}</Text>
                )}
                <Text style={[typo('small', [s.ref, target ? A.opens + ' ›' : A.notLinked].filter(Boolean).join(' · ')), { color: t.sub, marginTop: 4 }]}>{[s.ref, target ? A.opens + ' ›' : A.notLinked].filter(Boolean).join(' · ')}</Text>
              </Pressable>
            );
          })}

          <Row style={{ marginTop: 8 }}>
            {!result.noSource ? (
              thumbs === 'sent'
                ? <Text accessibilityLiveRegion="polite" style={[typo('small', A.thanks), { color: t.ink }]}>{A.thanks}</Text>
                : <Button title={A.thumbsDown} icon="thumbs-down" tone="ghost" onPress={thumbsDown} disabled={thumbs === 'sending'} />
            ) : null}
            <Button title={A.again} tone="ghost" onPress={() => { setQuestion(''); setResult(null); setThumbs('idle'); }} />
          </Row>
        </View>
      ) : null}
    </Screen>
  );
}
