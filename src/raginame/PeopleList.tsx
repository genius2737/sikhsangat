// The By ragi box with clean names (feat_clean_names): one choice per person with a count, searchable ignoring titles and
// by any spelling or script of the name. A person with several spellings opens every recording of all of them (names
// joined by "|", see backend query()). One drop-down (src/dropdown) in place of the long list.
import React, { useMemo } from 'react';
import { Dropdown } from '@/dropdown/Dropdown';
import { groupPeople, personName, type Lang } from './logic';
import { findChoice } from '@/kirtanlibrary/logic';

export function PeopleList({ ragis, lang, label, placeholder = label, onPick }: {
  ragis: { name: string; gurmukhi: string; count: number }[]; lang: Lang; label: string; placeholder?: string;
  onPick: (names: string, shown: string) => void;
}) {
  const people = useMemo(() => groupPeople(ragis.map((r) => ({ name: r.name, gurmukhi: r.gurmukhi, count: r.count }))), [ragis]);
  const choices = useMemo(() => people.map((p) => ({
    value: p.id,
    label: personName(p, lang),
    detail: p.count.toLocaleString(),
    keywords: [p.name, p.gurmukhi, p.hindi, ...p.aliases].filter(Boolean).join(' '),
  })), [people, lang]);
  return (
    <Dropdown
      label={label}
      placeholder={placeholder}
      value={null}
      choices={choices}
      filter={findChoice}
      onChange={(id) => {
        const p = people.find((x) => x.id === id);
        if (p) onPick((p.unknown ? '|' : '') + p.names.join('|'), personName(p, lang));
      }}
    />
  );
}
