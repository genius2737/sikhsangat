import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, Text, View } from 'react-native';
import { TextBox } from '@/keyboard/Keyboard';
import { LangHint } from '@/keyboard/LangSwitcher';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { Button, Card, MIN_TOUCH, P, radius, Row, Screen, type, typo, useTheme } from '@/ui';
import { Icon } from '@/art/Icon';
import { Divider, EmptyOffline } from '@/art';
import { StateNote } from '@/page/parts';
import { API_URL, useContent } from '@/content';
import { FORMS, LIMITS, NO_SAVED, OTHER_CATEGORY, OTHER_KIND, TEXT as EN, TYPES, asTyped, buildPayload, categoriesOf, dayShown, draftError, draftFromPost, emptyDraft, endsNoteFor, firstKind, formOf, isTab, isType, namesFor, ownerFailText, parseMineReply, parseSaved, parseSent, photoUrl, scopeOf, shapeOf, whenTyped, type Draft, type FieldName, type MineEntry, type OwnName, type SavedNames } from '@/kirat/logic';
import { addMine, addOwnNameKept, loadMine, loadOwnNames, retitleMine } from '@/kirat/mine';
import { Picker } from '@/kirat/Picker';
import { Fold } from '@/reader/Fold';
import { choosePhotos, ownPhoto, uploadPhoto } from '@/kirat/photos';
import { HomeButton } from '@/page/WayOn';
import { useChromeLang, useHeaderTitle, useSaid, useWords } from '@/chrome/useChrome';

// The Kirat post form (feat_kirat). Sends exactly the payload built in src/kirat/logic.ts. The server keeps the post
// hidden until an admin approves it, and checks everything again; its messages are shown next to the field they name.
// Without ?type= the page asks first which form: I am hiring, I am looking for work, or seva, satsang and ardas (FORMS). Each
// answer opens its own form, with only its own kinds and its own words.
// With ?edit=<id> it changes a post sent from this phone (My posts): the words load into the form, and the changed post
// waits for approval again. The owner key for it is kept on this phone (src/kirat/mine.ts).
export default function KiratPost() {
  const t = useTheme();
  const { on } = useContent();
  const TEXT = useWords(EN);
  const say = useSaid();
  const w = { lang: useChromeLang(), say };
  const tr = useHeaderTitle();
  const { type: startType, tab, edit } = useLocalSearchParams<{ type?: string; tab?: string; edit?: string }>();
  const editId = typeof edit === 'string' && edit ? edit : '';
  const [draft, setDraft] = useState<Draft>(() => emptyDraft(isType(startType) ? startType : 'hiring'));
  const [error, setError] = useState<{ field: string; msg: string } | null>(null);
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [mine, setMine] = useState<MineEntry | null>(null);
  const [editState, setEditState] = useState<'loading' | 'ready' | 'failed' | 'gone'>(editId ? 'loading' : 'ready');
  const [editFailText, setEditFailText] = useState<string>(EN.editFailed) /* English; say() turns it where it is shown */;
  const enabled = on('kirat') && !!API_URL;
  const choosing = !editId && !isType(startType);
  const form = formOf(isType(startType) ? startType : 'hiring');
  const title = <Stack.Screen options={{ title: tr(editId ? EN.editTitle : choosing ? EN.formTitle : form.title) }} />;
  // Names others typed under Other (from the server, once approved) and the ones this phone typed.
  const [saved, setSaved] = useState<SavedNames>(NO_SAVED);
  const [own, setOwn] = useState<OwnName[]>([]);
  // Photos: the local picture of each one added here (so it shows at once), and what is being sent.
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const [adding, setAdding] = useState(0);
  const [photoError, setPhotoError] = useState('');
  useEffect(() => {
    if (!enabled) return;
    let live = true;
    loadOwnNames().then((x) => { if (live) setOwn(x); });
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 15000);
    fetch(`${API_URL}/api/kirat`, { signal: ctl.signal }).then((r) => (r.ok ? r.json() : null)).then((j) => { if (live && j) setSaved(parseSaved(j)); }).catch(() => {}).finally(() => clearTimeout(timer));
    return () => { live = false; ctl.abort(); clearTimeout(timer); };
  }, [enabled]);

  const loadEdit = async () => {
    setEditState('loading');
    const entry = (await loadMine()).find((e) => e.id === editId);
    if (!entry) { setEditState('gone'); return; }
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 15000);
    try {
      const r = await fetch(`${API_URL}/api/kirat/mine`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctl.signal, body: JSON.stringify({ posts: [{ id: entry.id, key: entry.key }] }) });
      if (!r.ok) { setEditFailText(ownerFailText(r.status, EN.editFailed)); setEditState('failed'); return; }
      const item = parseMineReply(await r.json(), [entry.id])[0];
      if (!item || !item.post) { setEditState('gone'); return; }
      const kept = draftFromPost(item.post); setMine(entry); setDraft({ ...kept, startsOn: dayShown(kept.startsOn) }); setEditState('ready');
      for (const id of kept.photos) ownPhoto(API_URL, id, entry.key).then((uri) => { if (uri) setPreviews((m) => ({ ...m, [id]: uri })); });
    } catch { setEditFailText(EN.editFailed); setEditState('failed'); } finally { clearTimeout(timer); }
  };
  useEffect(() => { if (enabled && editId) loadEdit(); }, [enabled, editId]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!on('kirat')) return <Screen>{title}<StateNote art={EmptyOffline} body={TEXT.off}><HomeButton /></StateNote></Screen>;
  if (!API_URL) return <Screen>{title}<StateNote art={EmptyOffline} body={TEXT.noServer}><HomeButton /></StateNote></Screen>;
  const toMine = () => router.replace('/kirat/mine' as never);
  if (editState === 'loading') return <Screen>{title}<StateNote kind="loading" body={TEXT.editLoading} /></Screen>;
  if (editState === 'failed') return <Screen>{title}<StateNote kind="error" art={EmptyOffline} body={say(editFailText)} action={TEXT.retry} onAction={loadEdit} /></Screen>;
  if (editState === 'gone') return <Screen>{title}<StateNote art={EmptyOffline} body={TEXT.editGone} action={TEXT.mine} onAction={toMine} /></Screen>;

  if (choosing) {
    return (
      <Screen>
        {title}
        <Text accessibilityRole="header" style={[typo('heading', TEXT.kind), { color: t.ink }]}>{TEXT.kind}</Text>
        {FORMS.map((f) => (
          <Card key={f.id} onPress={() => router.push({ pathname: '/kirat/post', params: { type: firstKind(f.id, isTab(tab) ? tab : '') } } as never)} accessibilityLabel={`${say(f.title)}. ${say(f.line)}`} style={{ marginTop: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={{ flex: 1 }}>
                <Text style={[typo('heading', say(f.title)), { color: t.ink }]}>{say(f.title)}</Text>
                <Text style={[typo('body', say(f.line)), { color: t.sub, marginTop: 4 }]}>{say(f.line)}</Text>
              </View>
              <Icon name="chevron-forward" size={20} color={t.icon} />
            </View>
          </Card>
        ))}
      </Screen>
    );
  }

  if (state === 'sent') {
    return (
      <Screen>
        {title}
        <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={[typo('heading', editId ? TEXT.editedTitle : TEXT.sentTitle), { color: t.ink, textAlign: 'center', marginTop: 24 }]}>{editId ? TEXT.editedTitle : TEXT.sentTitle}</Text>
        <P style={{ textAlign: 'center', marginTop: 8 }}>{editId ? TEXT.editedBody : TEXT.sentBody}</P>
        <Divider />
        <Row style={{ justifyContent: 'center' }}>
          {editId ? null : <Button title={TEXT.another} tone="ghost" onPress={() => { setDraft(emptyDraft(isType(draft.type) ? draft.type : form.kinds[0].id)); setState('idle'); }} />}
          {/* After a change, Done itself goes back to My posts: one button, not two for the same page. */}
          {editId ? null : <Button title={TEXT.mine} tone="ghost" icon="list-outline" onPress={toMine} />}
          <Button title={TEXT.done} onPress={() => router.dismissTo((editId ? '/kirat/mine' : '/kirat') as never)} />
        </Row>
      </Screen>
    );
  }

  const shape = shapeOf(draft.type);
  const day = whenTyped(draft, w);
  // A new post chooses among its own form's kinds. A post being changed may become any kind, as before.
  const kinds: readonly { id: string; label: string }[] = editId ? TYPES.map((x) => ({ id: x.id, label: x.pick })) : form.kinds;
  const wanted = !editId && form.id !== 'sangat';
  const hints = TEXT.workHints[draft.type] ?? { title: TEXT.titleHintFor(shape), description: TEXT.descriptionHintFor(shape) };
  const set = <K extends keyof Draft>(k: K) => (v: Draft[K]) => {
    // A new kind may have other categories: keep the chosen one only if the new kind has it.
    setDraft((d) => ({ ...d, [k]: v, ...(k === 'type' && !categoriesOf(String(v)).some((c) => c.id === d.category) ? { category: '', customCategory: '' } : {}) }));
    if (error?.field === k) setError(null);
  };
  // The kind chooser: a listed kind, a name this phone or the sangat typed before, or a new name typed under Other.
  const OWN = 'own:';
  const chooseKind = (id: string) => setDraft((d) => {
    const next = id.startsWith(OWN) ? { type: OTHER_KIND, customType: id.slice(OWN.length) } : { type: id, customType: '' };
    return { ...d, ...next, ...(!categoriesOf(next.type).some((c) => c.id === d.category) ? { category: '', customCategory: '' } : {}) };
  });
  const saveKind = (text: string) => {
    chooseKind(OWN + text);
    addOwnNameKept({ kind: 'type', scope: '', label: text }).then(setOwn).catch(() => {});
    if (error?.field === 'type' || error?.field === 'customType') setError(null);
  };
  const chooseCategory = (id: string) => {
    setDraft((d) => (id.startsWith(OWN) ? { ...d, category: OTHER_CATEGORY, customCategory: id.slice(OWN.length) } : { ...d, category: id, customCategory: '' }));
    if (error?.field === 'category' || error?.field === 'customCategory') setError(null);
  };
  const saveCategory = (text: string) => {
    chooseCategory(OWN + text);
    addOwnNameKept({ kind: 'category', scope: scopeOf(draft.type), label: text }).then(setOwn).catch(() => {});
  };
  const addPhotos = async () => {
    const room = LIMITS.photos - draft.photos.length - adding;
    if (room <= 0) { setPhotoError(EN.photoLimit); return; }
    setPhotoError('');
    let picked: Awaited<ReturnType<typeof choosePhotos>> = [];
    try { picked = await choosePhotos(room); } catch { setPhotoError(EN.photoDenied); return; }
    if (!picked.length) return;
    if (picked.length > room) { setPhotoError(EN.photoLimit); picked = picked.slice(0, room); }
    setAdding((n) => n + picked.length);
    for (const p of picked) {
      try {
        const id = await uploadPhoto(API_URL, p);
        setPreviews((m) => ({ ...m, [id]: p.uri }));
        setDraft((d) => (d.photos.length < LIMITS.photos && !d.photos.includes(id) ? { ...d, photos: [...d.photos, id] } : d));
        if (error?.field === 'photos') setError(null);
      } catch (e) { setPhotoError(e instanceof Error && e.message ? e.message : EN.photoFailed); }
      setAdding((n) => n - 1);
    }
  };
  const removePhoto = (id: string) => { setDraft((d) => ({ ...d, photos: d.photos.filter((x) => x !== id) })); setPhotoError(''); };
  const send = async () => {
    const ready = asTyped(draft), e = draftError(ready); // the day and time may be typed as people write them
    if (e) { setError(e); return; }
    setError(null); setState('sending');
    try {
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), 15000);
      const payload = buildPayload(ready);
      const r = editId && mine
        ? await fetch(`${API_URL}/api/kirat/posts/${encodeURIComponent(mine.id)}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, signal: ctl.signal, body: JSON.stringify({ ...payload, key: mine.key }) })
        : await fetch(`${API_URL}/api/kirat/posts`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctl.signal, body: JSON.stringify(payload) });
      clearTimeout(timer);
      const j = await r.json().catch(() => ({}));
      if (r.ok) {
        // Kept on this phone so the author can change or delete the post later (My posts). A storage failure does not
        // undo the post: it was sent and will be read.
        if (editId && mine) await retitleMine(mine.id, payload.title, payload.type).catch(() => {});
        else { const sent = parseSent(j); if (sent) await addMine({ ...sent, title: payload.title, type: payload.type, sentAt: Date.now() }).catch(() => {}); }
        setState('sent'); return;
      }
      setError({ field: j.field || 'form', msg: r.status === 429 ? (editId ? EN.mineLimited : EN.limited) : r.status === 503 ? EN.busy : r.status === 404 ? (editId ? EN.editGone : EN.off) : j.error || EN.failedSend });
    } catch {
      setError({ field: 'form', msg: EN.failedSend });
    }
    setState('idle');
  };

  const input = (bad: boolean) => [type.body, { color: t.ink, minHeight: MIN_TOUCH, borderWidth: 1, borderColor: bad ? t.danger : t.line, borderRadius: radius.chip, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: t.card }];
  const fieldError = (k: FieldName | 'form') => (error?.field === k ? <Text accessibilityLiveRegion="polite" style={[typo('small', say(error.msg)), { color: t.danger, marginTop: 6 }]}>{say(error.msg)}</Text> : null);
  const bad = (k: FieldName) => error?.field === k;
  const label = (s: string, first = false) => <Text style={[typo('label', s), { color: t.ink, marginTop: first ? 20 : 16, marginBottom: 6 }]}>{s}</Text>;
  const count = (v: string, max: number) => <Text style={[type.small, { color: t.sub, marginTop: 4, textAlign: 'right' }]}>{`${v.length} / ${max}`}</Text>;

  return (
    <Screen>
      {title}
      <P>{editId ? TEXT.editIntro : TEXT.formIntro}</P>

      <Text accessibilityRole="header" style={[typo('label', wanted ? TEXT.lookingFor : TEXT.kind), { color: t.ink, marginTop: 20, marginBottom: 8 }]}>{wanted ? TEXT.lookingFor : TEXT.kind}</Text>
      <Picker
        label={wanted ? TEXT.lookingForLine : TEXT.kindLine} empty={TEXT.pickerChoose} invalid={bad('type') || bad('customType')}
        value={draft.type === OTHER_KIND ? draft.customType : say(kinds.find((x) => x.id === draft.type)?.label ?? '')}
        selected={draft.type === OTHER_KIND ? OWN + draft.customType : draft.type}
        options={[...kinds.map((x) => ({ id: x.id, label: say(x.label) })), ...(form.id === 'hiring' && !editId ? [] : namesFor('type', '', saved, own).map((n) => ({ id: OWN + n, label: n })))]}
        onSelect={chooseKind}
        other={form.id === 'hiring' && !editId ? undefined : { title: TEXT.otherTypeKind, hint: TEXT.otherKindHint, onSave: saveKind }}
      />
      {fieldError('type')}
      {fieldError('customType')}

      {label(TEXT.titleLabel)}
      {/* Above the box, not in it: the examples are longer than one line on a phone and were cut. */}
      <Text style={[typo('small', hints.title), { color: t.sub, marginBottom: 6 }]}>{hints.title}</Text>
      <TextBox value={draft.title} onChangeText={set('title')} accessibilityLabel={TEXT.titleLabel} accessibilityHint={hints.title} maxLength={LIMITS.title} style={input(bad('title'))} />
      {count(draft.title, LIMITS.title)}
      {fieldError('title')}

      {label(TEXT.descriptionLabel)}
      <TextBox value={draft.description} onChangeText={set('description')} accessibilityLabel={TEXT.descriptionLabel} accessibilityHint={hints.description} placeholder={hints.description} placeholderTextColor={t.sub} multiline maxLength={LIMITS.description} textAlignVertical="top" style={[...input(bad('description')), { minHeight: 140 }]} />
      <LangHint />
      {count(draft.description, LIMITS.description)}
      {fieldError('description')}

      {shape === 'work' || shape === 'seva' ? (
        <>
          <Text accessibilityRole="header" style={[typo('label', TEXT.category), { color: t.ink, marginTop: 16, marginBottom: 8 }]}>{TEXT.category}</Text>
          <Picker
            label={TEXT.categoryLine} empty={TEXT.pickerChoose} invalid={bad('category') || bad('customCategory')}
            value={draft.category === OTHER_CATEGORY ? draft.customCategory || TEXT.otherLabel : say(categoriesOf(draft.type).find((c) => c.id === draft.category)?.label ?? '')}
            selected={draft.category === OTHER_CATEGORY ? (draft.customCategory ? OWN + draft.customCategory : '') : draft.category}
            options={[...categoriesOf(draft.type).filter((c) => c.id !== OTHER_CATEGORY).map((c) => ({ id: c.id, label: say(c.label) })), ...namesFor('category', scopeOf(draft.type), saved, own).map((n) => ({ id: OWN + n, label: n }))]}
            onSelect={chooseCategory}
            other={{ title: TEXT.otherTypeCategory, hint: TEXT.otherCategoryHint, onSave: saveCategory }}
          />
          {fieldError('category')}
          {fieldError('customCategory')}
        </>
      ) : null}
      {shape === 'seva' ? <Text style={[typo('small', TEXT.sevaNote), { color: t.sub, marginTop: 8 }]}>{TEXT.sevaNote}</Text> : null}

      {shape === 'satsang' ? (
        <>
          {label(TEXT.venue)}
          <TextBox value={draft.venue} onChangeText={set('venue')} accessibilityLabel={TEXT.venue} accessibilityHint={TEXT.venueHint} placeholder={TEXT.venueHint} placeholderTextColor={t.sub} maxLength={LIMITS.venue} style={input(bad('venue'))} />
          {fieldError('venue')}
          {label(TEXT.startsOn)}
          <TextBox value={draft.startsOn} onChangeText={set('startsOn')} accessibilityLabel={TEXT.startsOn} accessibilityHint={TEXT.startsOnHint} placeholder={TEXT.startsOnHint} placeholderTextColor={t.sub} keyboardType="numbers-and-punctuation" autoCorrect={false} maxLength={10} style={input(bad('startsOn'))} />
          {fieldError('startsOn')}
          {/* The day (and the time below) read back in words, so a day and a month put the wrong way round are seen before sending. */}
          {day ? <Text accessibilityLiveRegion="polite" style={[typo('bodyStrong', day), { color: t.ink, marginTop: 6 }]}>{day}</Text> : null}
          {label(TEXT.startTime)}
          <TextBox value={draft.startTime} onChangeText={set('startTime')} accessibilityLabel={TEXT.startTime} accessibilityHint={TEXT.startTimeHint} placeholder={TEXT.startTimeHint} placeholderTextColor={t.sub} autoCorrect={false} maxLength={20} style={input(bad('startTime'))} />
          {fieldError('startTime')}
        </>
      ) : null}

      {shape === 'ardas' ? (
        <>
          <Text style={[typo('small', TEXT.ardasNote), { color: t.sub, marginTop: 8 }]}>{TEXT.ardasNote}</Text>
          <Pressable
            onPress={() => set('anonymous')(!draft.anonymous)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: draft.anonymous }}
            aria-checked={draft.anonymous}
            accessibilityLabel={TEXT.anonymous}
            style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'flex-start', gap: 12, minHeight: MIN_TOUCH, marginTop: 16, paddingVertical: 8, opacity: pressed ? 0.7 : 1 })}
          >
            <View style={{ width: 28, height: 28, borderRadius: radius.chip, borderWidth: 2, borderColor: t.ink, alignItems: 'center', justifyContent: 'center', backgroundColor: draft.anonymous ? t.primary : 'transparent' }}>
              {draft.anonymous ? <Icon name="checkmark" size={18} color={t.onPrimary} /> : null}
            </View>
            <Text style={[typo('body', TEXT.anonymous), { color: t.ink, flex: 1 }]}>{TEXT.anonymous}</Text>
          </Pressable>
          {draft.anonymous ? null : (
            <>
              {label(TEXT.firstName)}
              <TextBox value={draft.firstName} onChangeText={set('firstName')} accessibilityLabel={TEXT.firstName} accessibilityHint={TEXT.firstNameHint} placeholder={TEXT.firstNameHint} placeholderTextColor={t.sub} autoCorrect={false} maxLength={LIMITS.firstName} style={input(bad('firstName'))} />
            </>
          )}
          {fieldError('firstName')}
        </>
      ) : null}

      {shape !== 'ardas' ? (
        <>
          {label(TEXT.cityLabel)}
          <TextBox value={draft.city} onChangeText={set('city')} accessibilityLabel={TEXT.cityLabel} maxLength={LIMITS.city} style={input(bad('city'))} />
          {fieldError('city')}
          {label(TEXT.countryLabel)}
          <TextBox value={draft.country} onChangeText={set('country')} accessibilityLabel={TEXT.countryLabel} maxLength={LIMITS.country} style={input(bad('country'))} />
          {fieldError('country')}
        </>
      ) : null}

      {shape !== 'ardas' ? (
        <>
          <View style={{ marginTop: 28 }}><Fold label={TEXT.photosFold} startOpen={!!(draft.photos.length || draft.videoUrl || bad('photos') || bad('videoUrl'))}>
          <P muted>{TEXT.photosNote}</P>
          {draft.photos.map((id, i) => (
            <View key={id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12 }}>
              <Image
                source={previews[id] ? { uri: previews[id] } : { uri: photoUrl(API_URL, id), headers: mine ? { 'X-Kirat-Key': mine.key } : undefined }}
                accessibilityLabel={TEXT.photoN(i + 1)}
                style={{ width: 72, height: 72, borderRadius: radius.chip, backgroundColor: t.sunk, borderWidth: 1, borderColor: t.line }}
              />
              <Text style={[typo('body', TEXT.photoN(i + 1)), { color: t.ink, flex: 1 }]}>{TEXT.photoN(i + 1)}</Text>
              <Button title={TEXT.photoRemove} tone="ghost" icon="trash" accessibilityLabel={TEXT.photoRemoveN(i + 1)} onPress={() => removePhoto(id)} />
            </View>
          ))}
          {adding > 0 ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12, minHeight: MIN_TOUCH }}>
              <ActivityIndicator color={t.icon} />
              <Text accessibilityLiveRegion="polite" style={[typo('body', TEXT.photoUploading), { color: t.sub }]}>{TEXT.photoUploading}</Text>
            </View>
          ) : null}
          {draft.photos.length + adding < LIMITS.photos ? (
            <View style={{ marginTop: 12, alignItems: 'flex-start' }}>
              <Button title={draft.photos.length ? TEXT.photoAddMore : TEXT.photoAdd} tone="ghost" icon="image" onPress={addPhotos} disabled={adding > 0} />
            </View>
          ) : null}
          {photoError ? <Text accessibilityLiveRegion="polite" style={[typo('small', say(photoError)), { color: t.danger, marginTop: 6 }]}>{say(photoError)}</Text> : null}
          {fieldError('photos')}
          {label(TEXT.videoLabel)}
          <TextBox value={draft.videoUrl} onChangeText={set('videoUrl')} accessibilityLabel={TEXT.videoLabel} accessibilityHint={TEXT.videoHint} placeholder="https://www.youtube.com/watch?v=" placeholderTextColor={t.sub} keyboardType="url" autoCapitalize="none" autoCorrect={false} maxLength={LIMITS.video} style={input(bad('videoUrl'))} />
          <Text style={[typo('small', TEXT.videoHint), { color: t.sub, marginTop: 4, marginBottom: 12 }]}>{TEXT.videoHint}</Text>
          {fieldError('videoUrl')}
          </Fold></View>
        </>
      ) : null}

      {shape !== 'ardas' ? (<>
      <Text accessibilityRole="header" style={[typo('heading', TEXT.contactHeading), { color: t.ink, marginTop: 28 }]}>{TEXT.contactHeading}</Text>
      <P muted style={{ marginTop: 4 }}>{TEXT.contactIntro}</P>
      {label(TEXT.contactName)}
      <TextBox value={draft.contactName} onChangeText={set('contactName')} accessibilityLabel={TEXT.contactName} maxLength={LIMITS.contactName} style={input(bad('contactName'))} />
      {fieldError('contactName')}
      {label(TEXT.phone)}
      <TextBox value={draft.phone} onChangeText={set('phone')} accessibilityLabel={TEXT.phone} keyboardType="phone-pad" autoCorrect={false} maxLength={LIMITS.phone} style={input(bad('phone'))} />
      {fieldError('phone')}
      {label(TEXT.whatsapp)}
      {draft.phone.trim() && !draft.whatsapp ? <View style={{ alignSelf: 'flex-start', marginBottom: 8 }}><Button title={TEXT.samePhone} tone="ghost" onPress={() => set('whatsapp')(draft.phone)} /></View> : null}
      <TextBox value={draft.whatsapp} onChangeText={set('whatsapp')} accessibilityLabel={TEXT.whatsapp} keyboardType="phone-pad" autoCorrect={false} maxLength={LIMITS.phone} style={input(bad('whatsapp'))} />
      {fieldError('whatsapp')}
      {label(TEXT.email)}
      <TextBox value={draft.email} onChangeText={set('email')} accessibilityLabel={TEXT.email} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} maxLength={LIMITS.email} style={input(bad('email'))} />
      {fieldError('email')}
      </>) : null}

      <Text style={[typo('small', shape === 'satsang' ? `${say(endsNoteFor(draft.type))} ${TEXT.satsangNote}` : say(endsNoteFor(draft.type))), { color: t.sub, marginTop: 16 }]}>{shape === 'satsang' ? `${say(endsNoteFor(draft.type))} ${TEXT.satsangNote}` : say(endsNoteFor(draft.type))}</Text>
      <Pressable
        onPress={() => set('consent')(!draft.consent)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: draft.consent }}
        aria-checked={draft.consent}
        accessibilityLabel={shape === 'ardas' ? TEXT.consentArdas : TEXT.consent}
        style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'flex-start', gap: 12, minHeight: MIN_TOUCH, marginTop: 24, paddingVertical: 8, opacity: pressed ? 0.7 : 1 })}
      >
        <View style={{ width: 28, height: 28, borderRadius: radius.chip, borderWidth: 2, borderColor: bad('consent') ? t.danger : t.ink, alignItems: 'center', justifyContent: 'center', backgroundColor: draft.consent ? t.primary : 'transparent' }}>
          {draft.consent ? <Icon name="checkmark" size={18} color={t.onPrimary} /> : null}
        </View>
        <Text style={[typo('body', shape === 'ardas' ? TEXT.consentArdas : TEXT.consent), { color: t.ink, flex: 1 }]}>{shape === 'ardas' ? TEXT.consentArdas : TEXT.consent}</Text>
      </Pressable>
      {fieldError('consent')}

      {/* What is missing is said here too: the box it belongs to may be far up the page. */}
      {error && error.field !== 'consent' ? <Text accessibilityLiveRegion="polite" style={[typo('bodyStrong', say(error.msg)), { color: t.danger, marginTop: 12 }]}>{say(error.msg)}</Text> : null}
      <View style={{ marginTop: 20, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Button title={state === 'sending' ? TEXT.sending : editId ? TEXT.editSend : TEXT.send} icon="send" onPress={send} disabled={state === 'sending' || adding > 0} style={{ flex: 1 }} />
        {state === 'sending' ? <ActivityIndicator color={t.icon} /> : null}
      </View>
      <Text style={[typo('small', TEXT.safety), { color: t.sub, marginTop: 16 }]}>{TEXT.safety}</Text>
    </Screen>
  );
}
