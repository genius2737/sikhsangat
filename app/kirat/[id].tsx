import React, { useCallback, useEffect, useState } from 'react';
import { Image, Text, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { TextBox } from '@/keyboard/Keyboard';
import { openLink } from '@/links/open';
import { Button, Card, MIN_TOUCH, Pill, radius, Row, Screen, type, typo, useTheme } from '@/ui';
import { Divider, EmptyOffline, EmptySearch } from '@/art';
import { StateNote } from '@/page/parts';
import { shareWords } from '@/share';
import { API_URL, useContent } from '@/content';
import { LIMITS, REASONS, TEXT, contactRows, kindLabel, parsePost, photoUrl, shareMessage, whenText, whoText, type Post, type ReasonId } from '@/kirat/logic';
import { HomeButton } from '@/page/WayOn';

// One Kirat post (feat_kirat). Contact details are shown as text and copied with a button: Sangat Saathi does not open
// the phone, WhatsApp or email app. Share sends the post's words; Report tells the admin, who reads every report.
export default function KiratPost() {
  const t = useTheme();
  const { on } = useContent();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [post, setPost] = useState<Post | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'gone' | 'failed' | 'limited'>('loading');
  const [copied, setCopied] = useState('');
  const [reporting, setReporting] = useState(false);
  const [reason, setReason] = useState<ReasonId | ''>('');
  const [note, setNote] = useState('');
  const [reportState, setReportState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [reportError, setReportError] = useState('');
  const enabled = on('kirat') && !!API_URL;

  const load = useCallback(async () => {
    setState('loading');
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 15000);
    try {
      const r = await fetch(`${API_URL}/api/kirat/posts/${encodeURIComponent(String(id || ''))}`, { signal: ctl.signal });
      if (r.status === 404) { setState('gone'); return; }
      if (r.status === 429) { setState('limited'); return; } // posts with their contact are opened at most 120 an hour
      const p = r.ok ? parsePost(await r.json()) : null;
      if (!p) throw new Error('bad');
      setPost(p); setState('ready');
    } catch { setState('failed'); } finally { clearTimeout(timer); }
  }, [id]);
  useEffect(() => { if (enabled) load(); }, [enabled, load]);

  const title = <Stack.Screen options={{ title: 'Kirat' }} />;
  if (!on('kirat')) return <Screen>{title}<StateNote art={EmptyOffline} body={TEXT.off}><HomeButton /></StateNote></Screen>;
  if (!API_URL) return <Screen>{title}<StateNote art={EmptyOffline} body={TEXT.noServer}><HomeButton /></StateNote></Screen>;
  if (state === 'loading') return <Screen>{title}<StateNote kind="loading" body={TEXT.loading} /></Screen>;
  if (state === 'limited') return <Screen>{title}<StateNote kind="error" art={EmptyOffline} body={TEXT.viewsLimited} action={TEXT.retry} onAction={load} /></Screen>;
  if (state === 'failed') return <Screen>{title}<StateNote kind="error" art={EmptyOffline} body={TEXT.failed} action={TEXT.retry} onAction={load} /></Screen>;
  if (state === 'gone' || !post) return <Screen>{title}<StateNote art={EmptySearch} body={TEXT.gone} action="Back to Kirat" onAction={() => (router.canGoBack() ? router.back() : router.replace('/kirat' as never))} /></Screen>;

  const copy = async (value: string, done: string) => {
    try { await Clipboard.setStringAsync(value); setCopied(done); } catch { setCopied(TEXT.copyFailed); }
  };
  const sendReport = async () => {
    if (!reason) { setReportError(TEXT.reportChoose); return; }
    setReportError(''); setReportState('sending');
    try {
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), 15000);
      const r = await fetch(`${API_URL}/api/kirat/posts/${encodeURIComponent(post.id)}/report`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctl.signal, body: JSON.stringify({ reason, note: note.trim() }) });
      clearTimeout(timer);
      if (r.ok) { setReportState('sent'); return; }
      const j = await r.json().catch(() => ({}));
      setReportError(r.status === 429 ? 'You have sent a lot of reports in a short time. Please try again a little later.' : r.status === 404 ? TEXT.gone : j.error || TEXT.reportFailed);
    } catch { setReportError(TEXT.reportFailed); }
    setReportState('idle');
  };

  const rows = contactRows(post);
  const when = whenText(post);
  const isArdas = post.type === 'ardas-request';
  return (
    <Screen>
      {title}
      <Text style={[type.overline, { color: t.icon }]}>{kindLabel(post).toUpperCase()}</Text>
      <Text accessibilityRole="header" style={[typo('title', post.title), { color: t.ink, marginTop: 4 }]}>{post.title}</Text>
      <Text style={[type.small, { color: t.sub, marginTop: 6 }]}>{isArdas ? `${TEXT.ardasShownAs}: ${whoText(post)}` : whoText(post)}</Text>
      {when ? <Text style={[type.small, { color: t.sub, marginTop: 2 }]}>{when}</Text> : null}
      <Text selectable style={[typo('reading', post.description), { color: t.ink, marginTop: 16 }]}>{post.description}</Text>
      {post.photos.map((pid, i) => (
        <Image key={pid} source={{ uri: photoUrl(API_URL, pid) }} resizeMode="contain" accessibilityLabel={`${TEXT.photoN(i + 1)}: ${post.title}`}
          style={{ width: '100%', height: 240, marginTop: 12, borderRadius: radius.card, backgroundColor: t.sunk }} />
      ))}
      {post.videoUrl ? (
        <Card style={{ marginTop: 16 }}>
          <Text style={[type.overline, { color: t.sub }]}>{TEXT.videoTitle.toUpperCase()}</Text>
          <Text selectable style={[type.small, { color: t.ink, marginTop: 4, marginBottom: 10 }]}>{post.videoUrl}</Text>
          <Row>
            <Button title={TEXT.videoWatch} icon="videocam" onPress={() => { if (!openLink(post.videoUrl, { title: post.title })) copy(post.videoUrl, TEXT.videoCopied); }} />
            <Button title={TEXT.videoCopy} tone="ghost" icon="copy-outline" onPress={() => copy(post.videoUrl, TEXT.videoCopied)} />
          </Row>
        </Card>
      ) : null}
      {post.tab === 'seva' ? <Text style={[type.small, { color: t.sub, marginTop: 12 }]}>{TEXT.sevaNote}</Text> : null}

      {isArdas ? null : (
        <>
          <Divider />
          <Text accessibilityRole="header" style={[type.heading, { color: t.ink }]}>{TEXT.contactTitle}</Text>
          {post.contactName ? <Text style={[type.bodyStrong, { color: t.ink, marginTop: 8 }]}>{post.contactName}</Text> : null}
          {rows.map((r) => (
            <Card key={r.kind} style={{ marginTop: 12 }}>
              <Text style={[type.overline, { color: t.sub }]}>{r.label.toUpperCase()}</Text>
              <Text selectable style={[type.bodyStrong, { color: t.ink, marginTop: 4, marginBottom: 10 }]}>{r.value}</Text>
              <Button title={r.button} tone="ghost" icon="copy-outline" onPress={() => copy(r.value, r.done)} />
            </Card>
          ))}
          <Text accessibilityLiveRegion="polite" style={[type.small, { color: copied ? t.ink : t.sub, marginTop: 10 }]}>{copied || (post.type === 'satsang' ? `${TEXT.satsangNote} ${TEXT.contactNote}` : TEXT.contactNote)}</Text>
        </>
      )}

      <View style={{ marginTop: 20 }}>
        <Button title={TEXT.share} icon="share-outline" onPress={() => { shareWords({ title: post.title, message: shareMessage(post) }); }} />
      </View>

      <Divider />
      {reportState === 'sent' ? (
        <Text accessibilityLiveRegion="polite" style={[type.body, { color: t.ink }]}>{TEXT.reportSent}</Text>
      ) : reporting ? (
        <View>
          <Text accessibilityRole="header" style={[type.label, { color: t.ink, marginBottom: 8 }]}>{TEXT.reportTitle}</Text>
          <Row gap={8}>{REASONS.map((x) => <Pill key={x.id} label={x.label} active={reason === x.id} onPress={() => { setReason(x.id); setReportError(''); }} />)}</Row>
          <Text style={[type.label, { color: t.ink, marginTop: 16, marginBottom: 6 }]}>{TEXT.reportNote}</Text>
          <TextBox value={note} onChangeText={setNote} accessibilityLabel={TEXT.reportNote} multiline maxLength={LIMITS.note} textAlignVertical="top"
            style={[type.body, { color: t.ink, minHeight: 80, borderWidth: 1, borderColor: t.line, borderRadius: radius.chip, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: t.card }]} />
          <Text style={[type.small, { color: t.sub, marginTop: 4, textAlign: 'right' }]}>{`${note.length} / ${LIMITS.note}`}</Text>
          {reportError ? <Text accessibilityLiveRegion="polite" style={[type.small, { color: t.danger, marginTop: 6 }]}>{reportError}</Text> : null}
          <Row style={{ marginTop: 12 }}>
            <Button title={reportState === 'sending' ? TEXT.sending : TEXT.reportSend} onPress={sendReport} disabled={reportState === 'sending'} />
            <Button title="Cancel" tone="ghost" onPress={() => { setReporting(false); setReportError(''); }} />
          </Row>
        </View>
      ) : (
        <Button title={TEXT.report} tone="ghost" icon="flag-outline" onPress={() => setReporting(true)} style={{ minHeight: MIN_TOUCH }} />
      )}
      <Text style={[type.small, { color: t.sub, marginTop: 20 }]}>{TEXT.safety}</Text>
    </Screen>
  );
}
