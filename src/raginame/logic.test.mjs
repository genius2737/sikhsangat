import assert from 'node:assert/strict';
import { cleanName, parseName, sortKey, matchName, splitPerformer, splitScripts, groupPeople, personName, filterPeople, reviewRows, UNKNOWN_RAGI } from './logic.ts';
const eq = assert.equal;
eq(cleanName('bhai avtar singh ji'), 'Bhai Avtar Singh');
eq(cleanName('Bhai Aavtar Singh'), 'Bhai Aavtar Singh');
eq(cleanName('GIANI RAM SINGH'), 'Giani Ram Singh');
eq(cleanName('Sant Singh Maskeen'), 'Sant Singh Maskeen');
eq(cleanName('Bhai Sahib Randhir Singh'), 'Bhai Randhir Singh');
eq(cleanName('Dr. Gurnam Singh'), 'Dr. Gurnam Singh');
eq(cleanName('ਭਾਈ ਅਵਤਾਰ ਸਿੰਘ ਜੀ'), 'ਭਾਈ ਅਵਤਾਰ ਸਿੰਘ');
eq(cleanName('भाई अवतार सिंह'), 'भाई अवतार सिंह');
eq(cleanName(''), 'Unknown ragi'); eq(cleanName('Various', 'pa'), UNKNOWN_RAGI.pa); eq(cleanName(null, 'hi'), UNKNOWN_RAGI.hi);
eq(cleanName('Bhai Harjinder Singh Srinagar Wale'), 'Bhai Harjinder Singh (Srinagar Wale)');
// sort and search ignore titles
eq(sortKey('Bhai Avtar Singh'), sortKey('Avtar Singh ji'));
assert.ok(matchName('Bhai Harjinder Singh', 'harj')); assert.ok(matchName('Bhai Harjinder Singh', 'giani harj')); assert.ok(!matchName('Bhai Harjinder Singh', 'bhai'.concat('zzz')));
assert.ok(matchName('Bhai Harjinder Singh', 'harjender'));
// The ragi box of the Kirtan library finds a name by its sound, in any of the three scripts (30 Dec 2026: only letters as shown were found).
{
  const { findChoice, ragaNames } = await import('../kirtanlibrary/logic.ts');
  const box = groupPeople([{ name: 'Bhai Harjinder Singh Ji', gurmukhi: 'ਭਾਈ ਹਰਜਿੰਦਰ ਸਿੰਘ ਜੀ', count: 9 }, { name: 'Bhai Nirmal Singh', gurmukhi: '', count: 4 }])
    .map((p) => ({ value: p.id, label: personName(p, 'pa'), keywords: [p.name, p.gurmukhi, p.hindi, ...p.aliases].join(' ') }));
  for (const q of ['harjinder', 'harjindr', 'ਹਰਜਿੰਦਰ', 'हरजिंदर']) assert.deepEqual(findChoice(box, q).map((c) => c.label), ['ਭਾਈ ਹਰਜਿੰਦਰ ਸਿੰਘ'], q);
  for (const q of ['nirmal', 'ਨਿਰਮਲ', 'निर्मल']) assert.equal(findChoice(box, q)[0]?.label, 'Bhai Nirmal Singh', q);
  assert.equal(findChoice(box, 'zzqq').length, 0);
  const raags = ['asa', 'gauri', 'sorath'].map((id) => ({ label: ragaNames(id).split(' ')[0], keywords: ragaNames(id) }));
  for (const q of ['asa', 'ਆਸਾ', 'आसा']) assert.deepEqual(findChoice(raags, q).map((c) => c.label), ['Asa'], q);
}
// bani vs person
assert.deepEqual(splitPerformer('Indira Prasad Sawaiya'), { performer: '', sung: 'Indira Prasad Sawaiya' });
assert.deepEqual(splitPerformer('Bhai Harjinder Singh - Sukhmani Sahib'), { performer: 'Bhai Harjinder Singh', sung: 'Sukhmani Sahib' });
assert.deepEqual(splitPerformer('Bhai Avtar Singh'), { performer: 'Bhai Avtar Singh', sung: '' });
assert.deepEqual(splitScripts('Bhai Avtar Singh ਭਾਈ ਅਵਤਾਰ ਸਿੰਘ'), { latin: 'Bhai Avtar Singh', gurmukhi: 'ਭਾਈ ਅਵਤਾਰ ਸਿੰਘ' });
// grouping
const items = [
  { name: 'Bhai Avtar Singh', count: 5 }, { name: 'avtar singh ji', count: 2 }, { name: 'Bhai Aavtar Sing', count: 1 },
  { name: 'Giani Ram Singh', count: 3 }, { name: 'Bhai Ram Singh', count: 1 },
  { name: 'Harjinder Singh Srinagar Wale', count: 4 }, { name: 'Harjinder Singh Delhi Wale', count: 2 },
  { name: 'Bhai Balbir Singh', gurmukhi: 'ਭਾਈ ਬਲਬੀਰ ਸਿੰਘ', count: 2 }, { name: '', gurmukhi: 'ਭਾਈ ਬਲਬੀਰ ਸਿੰਘ', count: 1 },
  { name: 'Unknown', count: 2 }, { name: 'Various', count: 1 },
];
const people = groupPeople(items);
const by = (n) => people.find((p) => p.name === n);
eq(by('Bhai Avtar Singh').count, 8); eq(by('Bhai Avtar Singh').names.length, 3);
eq(by('Giani Ram Singh').count, 3); eq(by('Bhai Ram Singh').count, 1); // conflicting titles stay apart
eq(people.filter((p) => /Harjinder/.test(p.name)).length, 2);
eq(by('Bhai Balbir Singh').count, 3); eq(personName(by('Bhai Balbir Singh'), 'pa'), 'ਭਾਈ ਬਲਬੀਰ ਸਿੰਘ');
eq(personName(by('Bhai Avtar Singh'), 'hi'), 'Bhai Avtar Singh'); // never translated
const last = people[people.length - 1]; assert.ok(last.unknown); eq(last.count, 3); eq(personName(last, 'en'), 'Unknown ragi');
eq(people[0].name.startsWith('Bhai Avtar') || people[0].name.startsWith('Bhai Balbir'), true); // A..B first, ignoring titles
eq(filterPeople(people, 'avtar').length, 1);
const r = reviewRows(items);
assert.ok(r.merges.some((m) => m.from === 'avtar singh ji' && m.to === 'Bhai Avtar Singh'));
assert.ok(r.unsure.some((u) => u.reason.includes('different title')));
assert.ok(r.unsure.some((u) => u.reason.includes('different place')));
console.log('raginame ok');
