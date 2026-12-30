// What the Family tree screens show when the saved trees were damaged or could not be read (./saved.ts, fault H20): what
// happened, the offer to put the last good copy back, and the copies that are kept until the person deletes them.
import React, { useState } from 'react';
import { View } from 'react-native';
import { SectionTitle } from '@/ui';
import { BigButton, Block, Notice, T } from './components';
import { useSavedCopies, useWords } from './hooks';
import { saveDamaged } from './files';
import { dateText, localDate } from './logic';

export function SavedTrouble() {
  const S = useWords();
  const C = S.copies;
  const { trouble, kept, retry, restore, leave, damaged } = useSavedCopies();
  const [msg, setMsg] = useState<{ text: string; bad?: boolean }>({ text: '' });
  if (!trouble) return <Notice text={msg.text} bad={msg.bad} />;
  const copy = kept.filter((c) => !c.good).pop();
  const what = trouble.kind === 'unread' ? C.unread
    : trouble.kind === 'notKept' ? `${trouble.some ? C.damagedSome : C.damagedAll} ${C.notKept}`
    : [!copy ? C.missing : trouble.some ? C.damagedSome : C.damagedAll, copy ? C.keptAsWas : '', trouble.good ? C.good(trouble.good.trees, trouble.good.people) : C.noGood].filter(Boolean).join(' ');
  const save = async () => {
    const text = await damaged();
    if (text === null) return setMsg({ text: S.fileError, bad: true });
    try { await saveDamaged(text, copy?.at ?? Date.now(), S); setMsg({ text: '' }); } catch (e) { setMsg({ text: (e as Error).message || S.shareError, bad: true }); }
  };
  const step = async (f: () => Promise<boolean>, done: string) => setMsg((await f()) ? { text: done } : { text: C.noRoom, bad: true });
  return (
    <View>
      <Notice text={what} bad />
      <Notice text={msg.text} bad={msg.bad} />
      <View style={{ gap: 10, marginBottom: 12 }}>
        {trouble.kind === 'damaged' && trouble.good ? <BigButton wide label={C.restore} icon="refresh" tone="primary" onPress={() => step(() => restore(), C.restored)} /> : null}
        {trouble.kind !== 'damaged' ? <BigButton wide label={C.tryAgain} icon="refresh" tone="primary" onPress={() => { retry(); }} /> : null}
        {trouble.kind === 'notKept' || copy ? <BigButton wide label={C.saveDamaged} icon="save-outline" onPress={save} /> : null}
        {trouble.kind === 'damaged' ? <BigButton wide label={C.notNow} onPress={() => step(leave, '')} /> : null}
      </View>
    </View>
  );
}

// The copies kept from earlier, at the end of the first page. Nothing is shown when there are none.
export function KeptCopies() {
  const S = useWords();
  const C = S.copies;
  const { trouble, kept, restore, damaged, forget } = useSavedCopies();
  const [ask, setAsk] = useState('');
  const [msg, setMsg] = useState<{ text: string; bad?: boolean }>({ text: '' });
  if (trouble || (!kept.length && !msg.text)) return null;
  const save = async (key: string, at: number) => {
    const text = await damaged(key);
    if (text === null) return setMsg({ text: S.fileError, bad: true });
    try { await saveDamaged(text, at, S); } catch (e) { setMsg({ text: (e as Error).message || S.shareError, bad: true }); }
  };
  const putBack = async (key: string) => setMsg((await restore(key)) ? { text: C.restored } : { text: C.noRoom, bad: true });
  return (
    <>
      <SectionTitle title={C.title} />
      <Notice text={msg.text} bad={msg.bad} />
      {kept.map((c) => (
        <Block key={c.key}>
          <T>{(c.good ? C.goodOn : C.damagedOn)(dateText(localDate(new Date(c.at))))}</T>
          {ask === c.key ? <T style={{ marginTop: 6 }}>{C.deleteAsk}</T> : null}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10, marginTop: 8 }}>
            {ask === c.key ? (
              <>
                <BigButton label={S.yesDelete} icon="trash" tone="danger" onPress={() => { setAsk(''); setMsg({ text: '' }); forget(c.key); }} />
                <BigButton label={S.cancel} onPress={() => setAsk('')} />
              </>
            ) : (
              <>
                {c.good ? <BigButton label={C.restore} icon="refresh" onPress={() => putBack(c.key)} /> : <BigButton label={C.saveDamaged} icon="save-outline" onPress={() => save(c.key, c.at)} />}
                <BigButton label={C.deleteCopy} icon="trash-outline" onPress={() => setAsk(c.key)} />
              </>
            )}
          </View>
        </Block>
      ))}
    </>
  );
}
