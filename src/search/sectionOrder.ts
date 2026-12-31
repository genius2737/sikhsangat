// The order of the sections on the Search screen when it searches everywhere (feat_search_scopes): the same rule as the
// plain list (groupRank in ./logic), so "vaisakhi" shows the day and "nanak" shows Guru Nanak Dev Ji before any verse.
// Sections of one rank keep the order of the chips (SCOPES), except the first rank, where the best match leads.
import { findRows, groupRank, keyOf, type Hit, type Kind } from './logic.ts';
import type { ScopeId } from './scopes';

// The kinds of result a section leads with; the others (kirtan, library, katha, learn, radio, names) stay in their place.
const LEADS: Partial<Record<ScopeId, Kind[]>> = { other: ['go', 'person'], gurus: ['guru'], calendar: ['event'], banis: ['bani'], sakhis: ['sakhi'], granths: ['line'] };

export function leadSections<T extends { scope: { id: ScopeId }; hits: Hit[] }>(sections: T[], query: string): T[] {
  const q = keyOf(query);
  const place = sections.map((s, i) => {
    const kinds = LEADS[s.scope.id] ?? [];
    const rank = kinds.length ? Math.min(...kinds.map((k) => groupRank(q, k, s.hits))) : 5;
    const top = Math.max(0, ...s.hits.filter((h) => kinds.includes(h.item.kind)).map((h) => h.score));
    return { s, i, rank, top };
  });
  return place.sort((a, b) => a.rank - b.rank || (a.rank === 0 ? b.top - a.top : 0) || a.i - b.i).map((x) => x.s);
}

// "radio" listed baby names with "radiance" and stories with "ready": every section fell back to words spelled a little like it, each by
// itself. A typing slip is only guessed at when no section holds the words themselves. near: a section (or its server) had only guesses.
export function holdsWords(hit: Hit, query: string): boolean {
  const f = findRows([hit], query, (h) => [...h.item.names, ...(h.item.extra ?? [])].filter(Boolean).join(' '));
  return f.rows.length > 0 && !f.near;
}
export function sureSections<T extends { scope: { id: ScopeId }; hits: Hit[]; total: number; near?: boolean }>(sections: T[], query: string, jump: boolean): T[] {
  const sureOnes = new Map(sections.filter((s) => s.scope.id === 'other').map((s) => [s, s.hits.filter((h) => holdsWords(h, query))]));
  // Gurbani lines are found by BaniDB in its own way: they neither stay nor go by this.
  const any = jump || sections.some((s) => s.scope.id !== 'granths' && s.total > 0 && (sureOnes.get(s) ? sureOnes.get(s)!.length > 0 : !s.near));
  if (!any) return sections;
  return sections.map((s) => { const sure = sureOnes.get(s); return sure ? { ...s, hits: sure, total: sure.length } : s.near ? { ...s, hits: [], total: 0 } : s; });
}
