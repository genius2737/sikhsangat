// Panj Takht group on Historical Gurdwaras (feat_panj_takht, off by default; the page itself needs
// feat_historic_gurdwaras). It gathers the entries we already have for the five Takhts, found by their id, and writes
// no text of its own. A Takht with no entry (removed, or not yet written) is simply left out; docs/NEEDS-HUMAN-gapsA.md
// is where the owner is asked to supply reviewed text for it. No React Native imports, so Node can test it.
import { filterHistoric, type HistoricGurdwara } from './logic.ts';

// The ids of the five Takht entries in src/data/seed/historic_gurdwaras.json (and the dashboard list made from it).
export const PANJ_TAKHT_IDS = ['hg-akal-takht', 'hg-kesgarh', 'hg-damdama', 'hg-patna', 'hg-hazur-sahib'] as const;
export const PANJ_TAKHT = 'Panj Takht';

// The Takht entries present, in the order the list itself has them.
export const panjTakht = (list: HistoricGurdwara[]) => list.filter((g) => (PANJ_TAKHT_IDS as readonly string[]).includes(g.id));
// Which Takht ids have no entry in the list (for the owner, never shown in the app).
export const missingTakhts = (list: HistoricGurdwara[]) => PANJ_TAKHT_IDS.filter((id) => !list.some((g) => g.id === id));

// The chips over the list: the countries, then Panj Takht when the switch is on and at least one Takht entry exists.
export function historicGroups(countries: readonly string[], list: HistoricGurdwara[], groupOn: boolean): string[] {
  return groupOn && panjTakht(list).length ? [...countries, PANJ_TAKHT] : [...countries];
}
// The list for the chosen chip and search words. Panj Takht with its switch off reads as All.
export function historicIn(list: HistoricGurdwara[], q: string, group: string, groupOn: boolean): HistoricGurdwara[] {
  if (group === PANJ_TAKHT) return groupOn ? filterHistoric(panjTakht(list), q, 'All') : filterHistoric(list, q, 'All');
  return filterHistoric(list, q, group);
}
