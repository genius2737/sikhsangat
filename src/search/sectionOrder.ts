// The order of the sections on the Search screen when it searches everywhere (feat_search_scopes): the same rule as the
// plain list (groupRank in ./logic), so "vaisakhi" shows the day and "nanak" shows Guru Nanak Dev Ji before any verse.
// Sections of one rank keep the order of the chips (SCOPES), except the first rank, where the best match leads.
import { groupRank, keyOf, type Hit, type Kind } from './logic.ts';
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
